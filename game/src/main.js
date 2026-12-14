import { createSeededRandom } from "./random.js";
import { createInputState, bindInput, consumeInputEdges } from "./input.js";
import { createWorld, updateWorld, startCastCharge, releaseCast, cycleSpot, cycleLure, advanceTime } from "./world.js";
import { drawScene } from "./render.js";
import { applyShotScene } from "./shots.js";
import { recordCatch } from "./log.js";
import { buyNextLine, buyNextReel, buyNextRod, sellAllCatch } from "./shop.js";
import { LINE_TIERS, REEL_TIERS, ROD_TIERS, START_STATE } from "./config.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = 1280;
canvas.height = 720;

const params = new URLSearchParams(window.location.search);
const seed = params.get("seed") || "driftline";
const shotName = params.get("shot") || "";

const rand = createSeededRandom(seed);
const input = createInputState(canvas);
bindInput(canvas, input);

const world = createWorld(rand);
const state = {
  cash: START_STATE.cash,
  rodIndex: START_STATE.rodIndex,
  lineIndex: START_STATE.lineIndex,
  reelIndex: START_STATE.reelIndex,
  lureIndex: START_STATE.lureIndex,
  timeIndex: 1,
  spotIndex: 0,
  castsToday: 0,
  catchesToday: 0,
  catchLog: {},
  totalCatches: 0,
  totalValueAllTime: 0,
  daySummary: { soldCount: 0, earnedToday: 0 },
  muted: false,
};

let audioCtx = null;
function ensureAudio() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audioCtx = new AC();
}
function playBlip(freq, dur, type = "sine", gain = 0.08) {
  if (state.muted || !audioCtx) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + dur);
}
function playNoiseBurst(dur, gain = 0.05) {
  if (state.muted || !audioCtx) return;
  const bufferSize = Math.floor(audioCtx.sampleRate * dur);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const src = audioCtx.createBufferSource();
  const g = audioCtx.createGain();
  src.buffer = buffer; g.gain.value = gain;
  src.connect(g); g.connect(audioCtx.destination);
  src.start();
}

applyShotScene(shotName, world, state);

let lastTime = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  ensureAudio();
  const edges = consumeInputEdges(input);

  // M mute toggle
  if (edges.mute) {
    state.muted = !state.muted;
    world.lastNotice = state.muted ? "Audio muted." : "Audio on.";
  }

  if (edges.log) { world.logOpen = !world.logOpen; world.shopOpen = false; }
  if (edges.shop) { world.shopOpen = !world.shopOpen; world.logOpen = false; }
  if (edges.esc) { world.shopOpen = false; world.logOpen = false; }

  if (!world.shopOpen && !world.logOpen) {
    if (edges.wait) { advanceTime(world); state.timeIndex = world.timeIndex; }
    if (edges.left) { cycleSpot(world, -1, LINE_TIERS[state.lineIndex].maxSpotIndex); state.spotIndex = world.spotIndex; }
    if (edges.right) { cycleSpot(world, 1, LINE_TIERS[state.lineIndex].maxSpotIndex); state.spotIndex = world.spotIndex; }
    if (edges.lurePrev) { cycleLure(world, -1); state.lureIndex = world.lureIndex; }
    if (edges.lureNext) { cycleLure(world, 1); state.lureIndex = world.lureIndex; }

    // click signs to change spot (only when idle and click is high on screen near signs)
    let signClicked = false;
    if (edges.click && world.phase === "idle") {
      const spots = [260, 640, 1020];
      for (let i = 0; i < spots.length; i++) {
        if (Math.abs(input.mouseX - spots[i]) < 60 && input.mouseY > 330 && input.mouseY < 410) {
          if (i <= LINE_TIERS[state.lineIndex].maxSpotIndex) { world.spotIndex = i; state.spotIndex = i; world.lastNotice = `Moved to ${['Shallows','Deep Pool','Overhang'][i]}.`; }
          else { world.lastNotice = "Need a longer line to reach that spot."; }
          signClicked = true;
          break;
        }
      }
    }

    const pointerPressed = input.isPointerDown;
    if (world.phase === "idle" && !signClicked && (pointerPressed || input.keysDown.has(" "))) {
      startCastCharge(world);
    }
    if (world.phase === "charging" && !pointerPressed && !input.keysDown.has(" ")) {
      releaseCast(world);
      state.castsToday += 1;
      playNoiseBurst(0.08, 0.04);
    }
  }

  const prevPhase = world.phase;
  updateWorld(world, dt, input, {
    holdReel: input.keysDown.has(" ") || input.isPointerDown,
    hookNow: (edges.space || edges.click) && world.phase === "bite",
    reelBoost: false,
    rodTier: ROD_TIERS[state.rodIndex],
    reelTier: REEL_TIERS[state.reelIndex],
    strikeWindowSec: (ROD_TIERS[state.rodIndex].strikeWindowMs / 1000),
  });
  state.spotIndex = world.spotIndex;
  state.timeIndex = world.timeIndex % 4;
  state.lureIndex = world.lureIndex;

  if (prevPhase !== "bite" && world.phase === "bite") { playBlip(880, 0.12, "square", 0.06); playBlip(660, 0.08, "square", 0.04); }
  if (prevPhase !== "landed" && world.phase === "landed") {
    playBlip(660, 0.15, "sine", 0.07);
    if (world.landed) { recordCatch(state, world.landed); state.catchesToday += 1; }
  }
  if (prevPhase !== "snapped" && world.phase === "snapped") playNoiseBurst(0.2, 0.08);
  if (prevPhase === "waiting" && world.phase === "waiting" && world.phaseTimer < 0.1) { /* no-op */ }

  if (world.shopOpen) {
    if (edges.action || edges.sell) {
      const earned = sellAllCatch(state);
      world.lastNotice = earned > 0 ? `Sold catch for $${earned}.` : "Nothing to sell yet.";
    }
    if (edges.buyRod) { const ok = buyNextRod(state); world.lastNotice = ok ? `Bought ${ROD_TIERS[state.rodIndex].label}.` : "Cannot buy rod (maxed or low cash)."; }
    if (edges.buyLine) { const ok = buyNextLine(state); world.lastNotice = ok ? "Bought River Line." : "Cannot buy line (maxed or low cash)."; }
    if (edges.buyReel) { const ok = buyNextReel(state); world.lastNotice = ok ? `Bought ${REEL_TIERS[state.reelIndex].label}.` : "Cannot buy reel (maxed or low cash)."; }
  }

  drawScene(ctx, world, state, now / 1000);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
