import { clamp, FISH_SPECIES, LURES, REEL_TIERS, ROD_TIERS, SPOTS, TIMES } from "./config.js";

function pickSpeciesForSpot(spotId, timeName, lureId, rand) {
  const table = {
    shallows: [
      { id: "sunfish", w: 0.33 },
      { id: "perch", w: 0.27 },
      { id: "chub", w: 0.22 },
      { id: "trout", w: 0.18 },
    ],
    deepPool: [
      { id: "trout", w: 0.28 },
      { id: "catfish", w: 0.3 },
      { id: "pike", w: 0.24 },
      { id: "perch", w: 0.18 },
    ],
    overhang: [
      { id: "pike", w: 0.34 },
      { id: "catfish", w: 0.28 },
      { id: "trout", w: 0.2 },
      { id: "chub", w: 0.18 },
    ],
  };
  const rows = table[spotId] || table.shallows;
  const lureBoost = {
    worm: { sunfish: 1.4, perch: 1.3, chub: 1.2 },
    spinner: { pike: 1.5, perch: 1.2, trout: 1.15 },
    fly: { trout: 1.6, sunfish: 1.2 },
    minnow: { pike: 1.7, catfish: 1.3, trout: 1.1 },
  };
  const timeBoost = {
    Dawn: { trout: 1.3, perch: 1.1 },
    Day: { sunfish: 1.25, chub: 1.15 },
    Dusk: { catfish: 1.35, pike: 1.2 },
    Night: { catfish: 1.6, pike: 1.2 },
  };
  const weighted = rows.map((r) => {
    let w = r.w;
    if (lureBoost[lureId] && lureBoost[lureId][r.id]) w *= lureBoost[lureId][r.id];
    if (timeBoost[timeName] && timeBoost[timeName][r.id]) w *= timeBoost[timeName][r.id];
    return { id: r.id, w };
  });
  const sum = weighted.reduce((a, b) => a + b.w, 0);
  let roll = rand() * sum;
  for (const row of weighted) {
    roll -= row.w;
    if (roll <= 0) return row.id;
  }
  return weighted[weighted.length - 1].id;
}

export function createWorld(rand) {
  return {
    rand,
    spotIndex: 0,
    timeIndex: 1,
    lureIndex: 0,
    phase: "idle",
    phaseTimer: 0,
    castPower: 0,
    chargeDir: 1,
    bobberX: 520,
    bobberY: 468,
    biteTimer: 0,
    strikeWindow: 0,
    tension: 0.5,
    tensionTarget: 0.52,
    tensionVelocity: 0,
    hookedFish: null,
    reelProgress: 0,
    shakeTime: 0,
    splashEmit: 0,
    lastNotice: "Cast toward the river. Hold click or SPACE to charge.",
    worldFishShadows: [],
    shadowTimer: 0,
    landed: null,
    shopOpen: false,
    logOpen: false,
    ripples: [],
    bitePulse: 0,
    fishX: 0,
    fishY: 0,
    fishAngle: 0,
    lineIntegrity: 1,
    reelGreen: 0.26,
  };
}

export function getSpot(world) { return SPOTS[world.spotIndex]; }
export function getTime(world) { return TIMES[world.timeIndex]; }
export function getLure(world) { return LURES[world.lureIndex]; }
export function advanceTime(world) { world.timeIndex = (world.timeIndex + 1) % TIMES.length; }
export function cycleSpot(world, dir, maxSpotIndex) { world.spotIndex = clamp(world.spotIndex + dir, 0, maxSpotIndex); }
export function cycleLure(world, dir) { world.lureIndex = clamp(world.lureIndex + dir, 0, LURES.length - 1); }

export function startCastCharge(world) {
  if (world.phase !== "idle") return;
  world.phase = "charging";
  world.castPower = 0.05;
  world.chargeDir = 1;
}

export function updateCastCharge(world, dt) {
  if (world.phase !== "charging") return;
  world.castPower += world.chargeDir * dt * 0.65;
  if (world.castPower >= 1) { world.castPower = 1; world.chargeDir = -1; }
  else if (world.castPower <= 0.12) { world.castPower = 0.12; world.chargeDir = 1; }
}

export function releaseCast(world) {
  if (world.phase !== "charging") return;
  const spot = getSpot(world);
  const targetX = spot.x + (world.rand() - 0.5) * 120 + (world.castPower - 0.5) * 140;
  world.bobberX = clamp(targetX, 240, 1120);
  world.bobberY = 448 + world.castPower * 95;
  world.phase = "waiting";
  world.phaseTimer = 0;
  world.biteTimer = 1.2 + world.rand() * 3.2;
  world.lastNotice = "Watch the bobber. Something may stir below.";
  world.ripples.push({ x: world.bobberX, y: world.bobberY, r: 4, maxR: 34, life: 1 });
  world.bobberXStart = world.bobberX;
}

export function beginReel(world, rodTier, reelTier) {
  const speciesId = pickSpeciesForSpot(getSpot(world).id, getTime(world), getLure(world).id, world.rand);
  const species = FISH_SPECIES.find((f) => f.id === speciesId) || FISH_SPECIES[0];
  const weight = species.weightMin + world.rand() * (species.weightMax - species.weightMin);
  world.hookedFish = {
    id: species.id,
    name: species.name,
    weight: Math.round(weight * 100) / 100,
    value: Math.round(species.baseValue * weight),
    color: species.color,
    stripe: species.stripe,
    shape: species.shape,
  };
  world.phase = "reeling";
  world.reelProgress = 0;
  world.tension = 0.5;
  world.tensionTarget = 0.52;
  world.tensionVelocity = 0;
  world.lineIntegrity = 1;
  world.reelGreen = (reelTier && reelTier.greenZone) || 0.26;
  world.lastNotice = `Hooked a ${species.name}! Keep tension in the green zone.`;
  world.fishX = world.bobberX;
  world.fishY = world.bobberY + 30;
  world.fishAngle = -0.2;
  world.ripples.push({ x: world.bobberX, y: world.bobberY, r: 8, maxR: 56, life: 1 });
}

export function updateWorld(world, dt, inputState, actions) {
  world.phaseTimer += dt;
  world.shadowTimer -= dt;
  if (world.shadowTimer <= 0) {
    world.shadowTimer = 2.0 + world.rand() * 3.2;
    world.worldFishShadows.push({
      x: 80 + world.rand() * 1120,
      y: 470 + world.rand() * 150,
      speed: 10 + world.rand() * 24,
      dir: world.rand() > 0.5 ? 1 : -1,
      size: 18 + world.rand() * 34,
      wiggle: world.rand() * Math.PI * 2,
    });
    if (world.worldFishShadows.length > 5) world.worldFishShadows.shift();
  }
  for (const sh of world.worldFishShadows) {
    sh.x += sh.speed * sh.dir * dt;
    sh.wiggle += dt * 2.2;
  }
  world.worldFishShadows = world.worldFishShadows.filter((sh) => sh.x > -100 && sh.x < 1380);

  // ripples
  for (const rp of world.ripples) { rp.r += dt * 55; rp.life -= dt * 0.9; }
  world.ripples = world.ripples.filter((rp) => rp.life > 0 && rp.r < rp.maxR + 20);
  if (world.bitePulse > 0) world.bitePulse = Math.max(0, world.bitePulse - dt);

  if (world.phase === "charging") {
    updateCastCharge(world, dt);
  } else if (world.phase === "waiting") {
    world.bobberY += Math.sin(world.phaseTimer * 2.2) * 0.08;
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      world.phase = "bite";
      world.phaseTimer = 0;
      world.strikeWindow = actions.strikeWindowSec || 1.25;
      world.shakeTime = 0.35;
      world.bitePulse = 0.9;
      world.lastNotice = "BITE! Press SPACE or click to hook!";
      world.ripples.push({ x: world.bobberX, y: world.bobberY, r: 6, maxR: 50, life: 1 });
      world.ripples.push({ x: world.bobberX, y: world.bobberY, r: 2, maxR: 30, life: 0.9 });
    }
  } else if (world.phase === "bite") {
    world.strikeWindow -= dt;
    world.bobberY = 448 + (world.castPower * 95) + Math.sin(world.phaseTimer * 24) * 4;
    if (world.phaseTimer % 0.18 < dt) world.ripples.push({ x: world.bobberX, y: world.bobberY, r: 3, maxR: 26, life: 0.7 });
    if (world.strikeWindow <= 0) {
      world.phase = "idle";
      world.lastNotice = "It got away. Try again.";
    }
    if (actions.hookNow) {
      beginReel(world, actions.rodTier, actions.reelTier);
    }
  } else if (world.phase === "reeling") {
    const pressing = inputState.isPointerDown || actions.holdReel;
    const pull = pressing ? 0.62 : -0.35;
    world.tensionVelocity += (pull - world.tensionVelocity * 0.55) * dt * 3.2;
    world.tension += world.tensionVelocity * dt;
    world.tension = clamp(world.tension, 0, 1);
    world.tensionTarget = 0.5 + Math.sin(world.phaseTimer * 1.6) * 0.1;
    const greenHalf = (world.reelGreen || 0.26) / 2;
    const inGreen = Math.abs(world.tension - world.tensionTarget) < greenHalf;
    if (inGreen) {
      world.reelProgress += dt * 0.20;
      world.lineIntegrity = clamp(world.lineIntegrity + dt * 0.06, 0, 1);
    } else {
      world.reelProgress += dt * 0.04;
      const danger = world.tension > 0.88 || world.tension < 0.12;
      if (danger) world.lineIntegrity = clamp(world.lineIntegrity - dt * 0.35, 0, 1);
      else world.lineIntegrity = clamp(world.lineIntegrity - dt * 0.08, 0, 1);
    }
    // fish position follows line end
    const startX = 760; // near cast
    const startY = 540;
    const endX = 430;
    const endY = 500;
    const p = clamp(world.reelProgress, 0, 1);
    // anchor based on bobber initial cast X but move toward angler
    const baseX = (world.bobberXStart || world.bobberX);
    if (!world.bobberXStart) world.bobberXStart = world.bobberX;
    const fishBaseX = world.bobberXStart + (endX - world.bobberXStart) * p;
    const fishBaseY = 520 + (endY - 520) * p;
    world.fishX = fishBaseX + Math.sin(world.phaseTimer * 5) * (1 - p) * 28;
    world.fishY = fishBaseY + Math.sin(world.phaseTimer * 3.5) * 10 + (1 - p) * 25;
    world.fishAngle = Math.sin(world.phaseTimer * 6) * 0.35 - 0.15 + (pressing ? -0.12 : 0.12);
    world.bobberX = world.fishX;
    world.bobberY = world.fishY - 18;
    if (Math.random() < dt * 4) world.ripples.push({ x: world.fishX, y: Math.min(700, world.fishY + 10), r: 4, maxR: 28, life: 0.8 });

    if (world.lineIntegrity <= 0) {
      world.phase = "snapped";
      world.phaseTimer = 0;
      world.lastNotice = "Line snapped! The fish escaped.";
      world.hookedFish = null;
      world.bobberXStart = null;
    }
    if (world.reelProgress >= 1 && world.phase === "reeling") {
      world.phase = "landed";
      world.phaseTimer = 0;
      world.landed = { ...world.hookedFish };
      world.lastNotice = `Landed a ${world.hookedFish.name} (${world.hookedFish.weight.toFixed(2)} lb)!`;
      world.hookedFish = null;
      world.bobberXStart = null;
      world.ripples.push({ x: 520, y: 500, r: 8, maxR: 70, life: 1 });
    }
  } else if (world.phase === "snapped" && world.phaseTimer > 1.4) {
    world.phase = "idle";
    world.bobberXStart = null;
  } else if (world.phase === "landed" && world.phaseTimer > 2.4) {
    world.phase = "idle";
  }

  if (world.shakeTime > 0) world.shakeTime = Math.max(0, world.shakeTime - dt);
}
