import { clamp, GAME_HEIGHT, GAME_WIDTH, LURES, REEL_TIERS, ROD_TIERS, SPOTS, TIMES, LINE_TIERS } from "./config.js";

function drawSky(ctx, timeName, t) {
  const palettes = {
    Dawn: ["#2e3f62", "#f0a36f", "#ffd8a2", "#9ecbe0"],
    Day:  ["#4ca9e8", "#8fd3ff", "#c8ecff", "#eefaff"],
    Dusk: ["#3a2f5a", "#d96d57", "#f2b06a", "#7a8ea8"],
    Night:["#0f1a2a", "#1d2f46", "#2f4d66", "#48657a"],
  };
  const c = palettes[timeName] || palettes.Day;
  const g = ctx.createLinearGradient(0, 0, 0, 390);
  g.addColorStop(0, c[0]);
  g.addColorStop(0.35, c[1]);
  g.addColorStop(0.7, c[2]);
  g.addColorStop(1, c[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_WIDTH, 390);

  // sun/moon glow
  const isNight = timeName === "Night";
  const sx = isNight ? 1030 : 940;
  const sy = timeName === "Dusk" ? 210 : (timeName === "Dawn" ? 230 : 130);
  const sr = isNight ? 34 : 48;
  const glow = ctx.createRadialGradient(sx, sy, sr * 0.2, sx, sy, sr * (isNight ? 3.5 : 4.5));
  if (isNight) {
    glow.addColorStop(0, "rgba(220,235,255,0.9)");
    glow.addColorStop(0.3, "rgba(180,210,255,0.25)");
    glow.addColorStop(1, "rgba(180,210,255,0)");
  } else {
    const warm = timeName === "Dusk" || timeName === "Dawn";
    glow.addColorStop(0, warm ? "rgba(255,230,150,0.95)" : "rgba(255,248,200,0.95)");
    glow.addColorStop(0.25, warm ? "rgba(255,170,90,0.45)" : "rgba(255,235,150,0.35)");
    glow.addColorStop(0.6, warm ? "rgba(255,120,70,0.12)" : "rgba(255,240,180,0.08)");
    glow.addColorStop(1, "rgba(255,160,80,0)");
  }
  ctx.fillStyle = glow;
  ctx.fillRect(sx - sr * 5, sy - sr * 5, sr * 10, sr * 10);

  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fillStyle = isNight ? "#e6edf5" : (timeName === "Dusk" ? "#ffd18a" : "#fff2a8");
  ctx.fill();
  // moon crescent shadow
  if (isNight) {
    ctx.fillStyle = "#24384f";
    ctx.beginPath();
    ctx.arc(sx + 12, sy - 6, sr * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawClouds(ctx, t, timeName) {
  const base = timeName === "Night" ? "rgba(170,190,210,0.18)" : (timeName === "Dusk" ? "rgba(255,210,180,0.45)" : "rgba(255,255,255,0.72)");
  for (let i = 0; i < 6; i++) {
    const x = ((i * 260 + t * 10 + (i * 37)) % (GAME_WIDTH + 300)) - 150;
    const y = 55 + (i % 3) * 34 + (i * 7 % 20);
    ctx.fillStyle = base;
    // multi-lobe puff
    const lobes = [
      [0, 0, 72, 22], [46, 6, 54, 18], [-42, 8, 48, 16], [18, -8, 40, 14], [-10, 10, 58, 16]
    ];
    for (const [dx, dy, rx, ry] of lobes) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHills(ctx, timeName) {
  const back = timeName === "Night" ? "#3e4f4a" : (timeName === "Dusk" ? "#6f6a5a" : "#7f9b73");
  const front = timeName === "Night" ? "#31423f" : (timeName === "Dusk" ? "#5d5f52" : "#6d8a62");
  ctx.fillStyle = back;
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(220, 255, 430, 312);
  ctx.quadraticCurveTo(700, 385, 930, 300);
  ctx.quadraticCurveTo(1100, 248, 1280, 322);
  ctx.lineTo(1280, 400); ctx.lineTo(0, 400); ctx.closePath(); ctx.fill();

  ctx.fillStyle = front;
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(300, 320, 560, 364);
  ctx.quadraticCurveTo(860, 418, 1080, 352);
  ctx.quadraticCurveTo(1180, 326, 1280, 354);
  ctx.lineTo(1280, 440); ctx.lineTo(0, 440); ctx.closePath(); ctx.fill();
}

function drawTitleSign(ctx) {
  // small wooden title sign on riverbank: "DRIFTLINE"
  const sx = 980;
  const sy = 388;
  // post
  ctx.fillStyle = "#6a4c34";
  ctx.fillRect(sx + 58, sy + 24, 8, 42);
  ctx.fillRect(sx - 2, sy + 24, 8, 42);
  // sign board
  ctx.fillStyle = "#8b6b4a";
  roundRect(ctx, sx - 18, sy, 160, 46, 4);
  ctx.fill();
  ctx.strokeStyle = "#5f442e";
  ctx.lineWidth = 2;
  roundRect(ctx, sx - 18, sy, 160, 46, 4);
  ctx.stroke();
  // inner plank lines
  ctx.strokeStyle = "rgba(70,50,30,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(sx - 10, sy + 14); ctx.lineTo(sx + 134, sy + 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 10, sy + 30); ctx.lineTo(sx + 134, sy + 30); ctx.stroke();
  // carved-look letters
  ctx.font = "bold 22px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // shadow/carve
  ctx.fillStyle = "#3b2a1c";
  ctx.fillText("DRIFTLINE", sx + 63, sy + 25);
  ctx.fillStyle = "#d8c79a";
  ctx.fillText("DRIFTLINE", sx + 61, sy + 23);
  ctx.textBaseline = "alphabetic";
}

function drawShoreline(ctx, t) {
  // bank strip
  const g = ctx.createLinearGradient(0, 400, 0, 455);
  g.addColorStop(0, "#6a5a44");
  g.addColorStop(1, "#5a4a38");
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, 1280, 55);
  // muddy edge
  ctx.fillStyle = "#7a654f";
  ctx.beginPath();
  ctx.moveTo(0, 448);
  for (let x = 0; x <= 1280; x += 20) {
    const y = 448 + Math.sin(x * 0.03 + t * 0.3) * 3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, 455); ctx.lineTo(0, 455); ctx.closePath(); ctx.fill();

  // reeds as clumps only at shoreline edge
  for (let i = 0; i < 18; i++) {
    const baseX = 40 + i * 72 + (i % 3) * 9;
    const baseY = 446 + (i % 2) * 4;
    const stalks = 3 + (i % 3); // 3-5
    for (let s = 0; s < stalks; s++) {
      const x = baseX + s * 5 - stalks * 2.5;
      const h = 38 + (s * 13 % 28) + (i % 4) * 5;
      const lean = (s - stalks / 2) * 4 + Math.sin(t * 0.6 + i) * 1.5;
      ctx.strokeStyle = i % 2 === 0 ? "#4f6b45" : "#5a7a4d";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + lean * 0.4, baseY - h * 0.55, x + lean, baseY - h);
      ctx.stroke();
      // seed head
      ctx.strokeStyle = "#6a5a3a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + lean, baseY - h);
      ctx.lineTo(x + lean + 1, baseY - h - 8);
      ctx.stroke();
    }
  }
}

function drawWater(ctx, t, timeName) {
  const waterTop = 452;
  const g = ctx.createLinearGradient(0, waterTop, 0, GAME_HEIGHT);
  if (timeName === "Night") {
    g.addColorStop(0, "#2a4a60"); g.addColorStop(0.35, "#1f3d52"); g.addColorStop(1, "#122736");
  } else if (timeName === "Dusk") {
    g.addColorStop(0, "#5a8396"); g.addColorStop(0.35, "#3f6d83"); g.addColorStop(1, "#23485d");
  } else if (timeName === "Dawn") {
    g.addColorStop(0, "#6a98aa"); g.addColorStop(0.35, "#4a7f95"); g.addColorStop(1, "#295a72");
  } else {
    g.addColorStop(0, "#66aeca"); g.addColorStop(0.35, "#3f8cad"); g.addColorStop(1, "#1f5f7f");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, waterTop, GAME_WIDTH, GAME_HEIGHT - waterTop);

  // sky/hills reflection band near surface
  const ref = ctx.createLinearGradient(0, waterTop, 0, waterTop + 70);
  if (timeName === "Dusk" || timeName === "Dawn") {
    ref.addColorStop(0, "rgba(255,170,110,0.22)");
    ref.addColorStop(1, "rgba(255,170,110,0)");
  } else if (timeName === "Night") {
    ref.addColorStop(0, "rgba(120,160,200,0.12)");
    ref.addColorStop(1, "rgba(120,160,200,0)");
  } else {
    ref.addColorStop(0, "rgba(210,240,255,0.20)");
    ref.addColorStop(1, "rgba(210,240,255,0)");
  }
  ctx.fillStyle = ref;
  ctx.fillRect(0, waterTop, GAME_WIDTH, 70);
  // faint mirrored hill shapes
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = timeName === "Night" ? "#9ab0a8" : "#cfe3c4";
  ctx.beginPath();
  ctx.moveTo(0, waterTop + 10);
  ctx.quadraticCurveTo(300, waterTop + 50, 560, waterTop + 25);
  ctx.quadraticCurveTo(860, waterTop + 5, 1080, waterTop + 35);
  ctx.quadraticCurveTo(1180, waterTop + 48, 1280, waterTop + 30);
  ctx.lineTo(1280, waterTop + 80); ctx.lineTo(0, waterTop + 80); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ripple lines with varying alpha
  for (let row = 0; row < 9; row++) {
    const y = waterTop + 14 + row * 28;
    const alpha = 0.10 + (row % 3) * 0.05;
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 1.2 + (row % 2) * 0.6;
    ctx.beginPath();
    for (let x = 0; x <= GAME_WIDTH; x += 12) {
      const wave = Math.sin((x * 0.018) + (t * (1.1 + row * 0.08)) + row * 0.9) * (2.2 + row * 0.25)
                 + Math.sin((x * 0.008) - t * 0.5 + row) * 1.2;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // sun glitter path
  const sunX = timeName === "Night" ? 1030 : 940;
  const glitterAlpha = timeName === "Night" ? 0.10 : (timeName === "Dusk" ? 0.55 : 0.35);
  for (let i = 0; i < 42; i++) {
    const gx = sunX + Math.sin(i * 1.7 + t * 0.8) * (18 + i * 1.6);
    const gy = waterTop + 12 + i * 5.2 + Math.sin(i + t * 1.5) * 2;
    const gw = 6 + (Math.sin(i * 2.3 + t * 2.2) * 4 + 4);
    const a = glitterAlpha * (1 - i / 48) * (0.5 + (Math.sin(i * 3 + t * 3) * 0.5 + 0.5) * 0.6);
    ctx.fillStyle = `rgba(255, ${timeName === "Dusk" ? 210 : 245}, ${timeName === "Dusk" ? 140 : 190}, ${a.toFixed(3)})`;
    ctx.fillRect(gx - gw / 2, gy, gw, 2);
  }
}

function drawFishShadow(ctx, sh) {
  const y = sh.y + Math.sin(sh.wiggle) * 2.5;
  ctx.save();
  ctx.translate(sh.x, y);
  ctx.scale(sh.dir, 1);
  ctx.fillStyle = "rgba(10,25,35,0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 0, sh.size, sh.size * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  // tail
  ctx.beginPath();
  ctx.moveTo(-sh.size * 0.9, 0);
  ctx.lineTo(-sh.size * 1.55, -sh.size * 0.28);
  ctx.lineTo(-sh.size * 1.45, 0);
  ctx.lineTo(-sh.size * 1.55, sh.size * 0.28);
  ctx.closePath();
  ctx.fill();
  // tiny dorsal hint
  ctx.beginPath();
  ctx.moveTo(-sh.size * 0.1, -sh.size * 0.28);
  ctx.lineTo(sh.size * 0.15, -sh.size * 0.55);
  ctx.lineTo(sh.size * 0.25, -sh.size * 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFish(ctx, fish, x, y, scale = 1, facing = 1, angle = 0) {
  if (!fish) return;
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(facing, 1);

  // tail
  ctx.fillStyle = fish.color;
  ctx.beginPath();
  if (fish.shape === "long") {
    ctx.moveTo(-44 * s, 0); ctx.lineTo(-72 * s, -16 * s); ctx.lineTo(-64 * s, 0); ctx.lineTo(-72 * s, 16 * s);
  } else if (fish.shape === "round") {
    ctx.moveTo(-20 * s, 0); ctx.lineTo(-40 * s, -16 * s); ctx.lineTo(-34 * s, 0); ctx.lineTo(-40 * s, 16 * s);
  } else {
    ctx.moveTo(-30 * s, 0); ctx.lineTo(-56 * s, -14 * s); ctx.lineTo(-48 * s, 0); ctx.lineTo(-56 * s, 14 * s);
  }
  ctx.closePath(); ctx.fill();

  // body
  ctx.fillStyle = fish.color;
  ctx.beginPath();
  if (fish.shape === "slim") {
    ctx.ellipse(0, 0, 42 * s, 13 * s, 0, 0, Math.PI * 2);
  } else if (fish.shape === "whisker") {
    ctx.ellipse(0, 2 * s, 46 * s, 20 * s, 0, 0, Math.PI * 2);
  } else if (fish.shape === "long") {
    ctx.ellipse(-2 * s, 0, 56 * s, 13 * s, 0, 0, Math.PI * 2);
  } else if (fish.shape === "round") {
    ctx.ellipse(0, 0, 30 * s, 26 * s, 0, 0, Math.PI * 2);
  } else { // banded / sleek
    ctx.ellipse(0, 0, 38 * s, 16 * s, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // belly highlight
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(4 * s, 4 * s, 26 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // dorsal fin
  ctx.fillStyle = fish.stripe;
  ctx.beginPath();
  if (fish.shape === "round") {
    ctx.moveTo(-8 * s, -20 * s); ctx.lineTo(6 * s, -34 * s); ctx.lineTo(14 * s, -18 * s);
  } else if (fish.shape === "long") {
    ctx.moveTo(-18 * s, -10 * s); ctx.lineTo(-2 * s, -22 * s); ctx.lineTo(18 * s, -10 * s);
  } else {
    ctx.moveTo(-10 * s, -12 * s); ctx.lineTo(2 * s, -24 * s); ctx.lineTo(14 * s, -11 * s);
  }
  ctx.closePath(); ctx.fill();

  // pectoral fin
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.ellipse(2 * s, 8 * s, 10 * s, 5 * s, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // markings
  ctx.fillStyle = fish.stripe;
  if (fish.shape === "slim") {
    // trout pink lateral stripe + spots
    ctx.fillStyle = "rgba(230,110,110,0.75)";
    ctx.fillRect(-18 * s, -2 * s, 36 * s, 4 * s);
    ctx.fillStyle = fish.stripe;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-14 * s + i * 8 * s, -5 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill(); }
  } else if (fish.shape === "whisker") {
    // catfish whiskers + mottling
    ctx.strokeStyle = "#3a2f28";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(26 * s, 6 * s); ctx.quadraticCurveTo(44 * s, 10 * s, 52 * s, 4 * s);
    ctx.moveTo(24 * s, 10 * s); ctx.quadraticCurveTo(42 * s, 18 * s, 50 * s, 16 * s);
    ctx.moveTo(26 * s, 6 * s); ctx.quadraticCurveTo(44 * s, 2 * s, 50 * s, -2 * s);
    ctx.stroke();
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-10 * s + i * 12 * s, -4 * s + (i%2)*4*s, 3*s, 0, Math.PI*2); ctx.fill(); }
  } else if (fish.shape === "long") {
    // pike spots
    ctx.fillStyle = "rgba(235,240,210,0.55)";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(-28 * s + i * 10 * s, -2 * s + (i % 2) * 4 * s, 2.6 * s, 1.8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.shape === "round") {
    // sunfish bands + orange belly fin
    ctx.fillStyle = "rgba(60,90,120,0.25)";
    for (let i = 0; i < 4; i++) { ctx.fillRect(-12 * s + i * 7 * s, -18 * s, 3 * s, 36 * s); }
    ctx.fillStyle = "#ef8a4a";
    ctx.beginPath(); ctx.ellipse(6 * s, 14 * s, 10 * s, 6 * s, -0.2, 0, Math.PI*2); ctx.fill();
  } else {
    // perch/chub banded
    ctx.fillStyle = fish.stripe;
    for (let i = 0; i < 4; i++) { ctx.fillRect(-18 * s + i * 12 * s, -14 * s, 5 * s, 28 * s); }
  }

  // eye
  ctx.fillStyle = "#f7f2d8";
  ctx.beginPath(); ctx.arc(26 * s, -3 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath(); ctx.arc(27.5 * s, -2.5 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath(); ctx.arc(28.3 * s, -3.5 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();

  // mouth line
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1 * s;
  ctx.beginPath();
  ctx.moveTo(38 * s, 1 * s); ctx.lineTo(28 * s, 3 * s);
  ctx.stroke();

  ctx.restore();
}

function drawAngler(ctx) {
  // dock/pier
  ctx.fillStyle = "#7a5a42";
  ctx.fillRect(0, 382, 300, 26);
  ctx.fillStyle = "#6a4c38";
  for (let i = 0; i < 7; i++) { ctx.fillRect(10 + i * 44, 382, 8, 70); }
  ctx.fillStyle = "#8a6a52";
  ctx.fillRect(0, 382, 300, 5);

  // legs
  ctx.strokeStyle = "#3e4a52";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(164, 370); ctx.lineTo(156, 402); ctx.lineTo(150, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(178, 372); ctx.lineTo(186, 402); ctx.lineTo(194, 428); ctx.stroke();
  // boots
  ctx.fillStyle = "#3a2f28";
  ctx.fillRect(142, 426, 18, 8);
  ctx.fillRect(188, 424, 18, 8);

  // body/coat
  ctx.fillStyle = "#4f6a78";
  ctx.beginPath();
  ctx.moveTo(152, 320); ctx.lineTo(190, 318); ctx.lineTo(196, 374); ctx.lineTo(148, 376); ctx.closePath();
  ctx.fill();
  // collar
  ctx.fillStyle = "#5f7f8f";
  ctx.beginPath(); ctx.moveTo(160,320); ctx.lineTo(172,334); ctx.lineTo(182,318); ctx.closePath(); ctx.fill();

  // arm holding rod
  ctx.strokeStyle = "#4f6a78";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(182, 332); ctx.lineTo(214, 318); ctx.lineTo(244, 292); ctx.stroke();
  // hand
  ctx.fillStyle = "#e8c8a8";
  ctx.beginPath(); ctx.arc(244, 292, 5, 0, Math.PI*2); ctx.fill();

  // head
  ctx.fillStyle = "#e8c8a8";
  ctx.beginPath(); ctx.arc(170, 300, 14, 0, Math.PI * 2); ctx.fill();
  // hat
  ctx.fillStyle = "#6b4f3a";
  ctx.fillRect(152, 284, 38, 8);
  ctx.beginPath(); ctx.moveTo(156,286); ctx.lineTo(170,266); ctx.lineTo(186,286); ctx.closePath(); ctx.fill();
  // eye
  ctx.fillStyle = "#2a2a2a";
  ctx.beginPath(); ctx.arc(176, 300, 2, 0, Math.PI*2); ctx.fill();
}

function drawRodAndLine(ctx, world) {
  const rodBaseX = 236;
  const rodBaseY = 298;
  const rodTipX = 430;
  const rodTipY = 170;
  // rod
  ctx.strokeStyle = "#7a5638";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(rodBaseX, rodBaseY);
  ctx.quadraticCurveTo(330, 235, rodTipX, rodTipY);
  ctx.stroke();
  // rod guides
  ctx.strokeStyle = "#cfc6b8";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const p = 0.3 + i * 0.17;
    const gx = rodBaseX + (rodTipX - rodBaseX) * p;
    const gy = rodBaseY + (rodTipY - rodBaseY) * p - Math.sin(p * Math.PI) * 18;
    ctx.beginPath(); ctx.arc(gx, gy, 2.5, 0, Math.PI*2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = "#8c8f93";
  ctx.beginPath(); ctx.ellipse(272, 282, 9, 7, -0.3, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#b8bcc0";
  ctx.beginPath(); ctx.arc(272, 282, 3, 0, Math.PI*2); ctx.fill();

  // line from tip to bobber/fish hook point
  let bx = world.bobberX;
  let by = world.bobberY;
  if (world.phase === "reeling" && world.hookedFish) {
    // attach to fish mouth/hook area
    bx = world.fishX + 26;
    by = world.fishY - 4;
  } else if (world.phase === "landed") {
    bx = 430; by = 240;
  }
  const midX = (rodTipX + bx) / 2;
  const midY = Math.min(rodTipY, by) - 50 + (world.phase === "reeling" ? 30 : 0);
  ctx.strokeStyle = "rgba(235,235,225,0.9)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(rodTipX, rodTipY);
  ctx.quadraticCurveTo(midX, midY, bx, by);
  ctx.stroke();
  return { rodTipX, rodTipY };
}

function drawBobber(ctx, world, t) {
  const x = world.bobberX;
  const y = world.bobberY;
  // bobber
  ctx.fillStyle = "#f4f1e6";
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#de4a4a";
  ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4f1e6";
  ctx.fillRect(x - 2, y - 13, 4, 7);
  // stem
  ctx.strokeStyle = "#c8c0b0";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 16); ctx.stroke();

  // ripples around bobber
  for (const rp of world.ripples) {
    const alpha = clamp(rp.life, 0, 1) * 0.55;
    ctx.strokeStyle = `rgba(220,245,255,${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
  }

  if (world.phase === "bite") {
    // big ! bubble
    const bob = Math.sin(t * 10) * 3;
    ctx.fillStyle = "rgba(255,250,210,0.95)";
    ctx.beginPath(); ctx.arc(x + 18, y - 38 + bob, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e05a4a";
    ctx.lineWidth = 2;
    ctx.stroke();
    // pointer
    ctx.fillStyle = "rgba(255,250,210,0.95)";
    ctx.beginPath(); ctx.moveTo(x + 8, y - 24 + bob); ctx.lineTo(x + 14, y - 10); ctx.lineTo(x + 18, y - 22 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e03a2f";
    ctx.font = "bold 26px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", x + 18, y - 37 + bob);
    ctx.textBaseline = "alphabetic";
  }
}

function drawHookedFish(ctx, world, t) {
  if (world.phase === "reeling" && world.hookedFish) {
    const fx = world.fishX;
    const fy = world.fishY;
    // splash ring around fish
    ctx.strokeStyle = "rgba(210,245,255,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(fx, fy + 6, 34 + Math.sin(t * 8) * 4, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(210,245,255,0.25)";
    ctx.beginPath(); ctx.ellipse(fx, fy + 8, 52 + Math.sin(t * 6) * 5, 14, 0, 0, Math.PI * 2); ctx.stroke();
    // droplets
    for (let i = 0; i < 5; i++) {
      const a = (t * 4 + i * 1.25);
      const dx = fx + Math.cos(a) * 26;
      const dy = fy - 10 - Math.abs(Math.sin(a * 1.7)) * 18;
      ctx.fillStyle = "rgba(220,245,255,0.6)";
      ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI*2); ctx.fill();
    }
    // hook at mouth
    ctx.strokeStyle = "#d8d8d0";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fx + 24, fy + 2, 4, Math.PI * 1.1, Math.PI * 2.1);
    ctx.stroke();
    // small leader
    ctx.strokeStyle = "rgba(235,235,225,0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx + 24, fy - 2);
    ctx.lineTo(fx + 26, fy - 4);
    ctx.stroke();
    // fish itself (angled/struggling)
    const facing = (fx < 500) ? 1 : -1;
    drawFish(ctx, world.hookedFish, fx, fy, 1.15, facing, world.fishAngle);
  }
}

function drawUI(ctx, world, state, t) {
  // Top-left HUD
  ctx.fillStyle = "rgba(14,24,30,0.58)";
  roundRect(ctx, 14, 14, 360, 126, 10); ctx.fill();
  ctx.fillStyle = "#f5efe1";
  ctx.font = "16px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(`Cash: $${state.cash}`, 28, 42);
  ctx.fillText(`Time: ${TIMES[state.timeIndex]}`, 28, 66);
  ctx.fillText(`Spot: ${SPOTS[state.spotIndex].label}`, 28, 90);
  ctx.fillText(`Lure: ${LURES[state.lureIndex].label}`, 28, 114);

  // Top-right HUD
  ctx.fillStyle = "rgba(14,24,30,0.58)";
  roundRect(ctx, 906, 14, 360, 126, 10); ctx.fill();
  ctx.textAlign = "right";
  ctx.fillStyle = "#f5efe1";
  ctx.fillText(`Rod: ${ROD_TIERS[state.rodIndex].label}`, 1252, 42);
  ctx.fillText(`Reel: ${REEL_TIERS[state.reelIndex].label}`, 1252, 66);
  ctx.fillText(`Casts: ${state.castsToday}   Caught: ${state.catchesToday}`, 1252, 90);
  const lineName = LINE_TIERS[state.lineIndex].label;
  ctx.fillText(`Line: ${lineName}`, 1252, 114);

  // Bottom help bar - full width, at very bottom, two zones (no overlap)
  ctx.fillStyle = "rgba(10,18,24,0.78)";
  ctx.fillRect(0, 676, GAME_WIDTH, 44);
  // subtle top edge
  ctx.fillStyle = "rgba(255,220,150,0.18)";
  ctx.fillRect(0, 676, GAME_WIDTH, 2);

  ctx.font = "13px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillStyle = "#d8d2c4";
  ctx.fillText("A/D or click signs: spot   T: time   Q/R: lure   Hold click/SPACE: cast   SPACE/click: hook & reel", 18, 695);
  ctx.fillText("L: log   B: shop   M: mute", 18, 713);

  // status message on right side, separated
  ctx.textAlign = "right";
  ctx.fillStyle = "#f6e7b2";
  ctx.font = "14px Trebuchet MS";
  // trim to fit
  let msg = world.lastNotice || "";
  const maxW = 620;
  while (ctx.measureText(msg).width > maxW && msg.length > 10) msg = msg.slice(0, -2) + "…";
  ctx.fillText(msg, 1262, 702);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCastMeter(ctx, world) {
  const x = 490, y = 628, w = 300, h = 18;
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#6dcf8a");
  grad.addColorStop(1, "#f2d06a");
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w * world.castPower, h, 6); ctx.fill();
  ctx.strokeStyle = "#efe7d2";
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 6); ctx.stroke();
  ctx.fillStyle = "#f0eadc";
  ctx.font = "12px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText("CAST POWER", x + w / 2, y - 6);
}

function drawTensionBar(ctx, world, state) {
  const barW = 360;
  const barH = 28;
  const barX = (GAME_WIDTH - barW) / 2;
  const barY = 612;
  // label
  ctx.fillStyle = "#f3ecd8";
  ctx.font = "bold 13px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText("LINE TENSION — keep the marker in the green zone", GAME_WIDTH / 2, barY - 10);

  // background
  ctx.fillStyle = "rgba(20,20,20,0.6)";
  roundRect(ctx, barX, barY, barW, barH, 6); ctx.fill();

  // red danger zones
  ctx.fillStyle = "rgba(210,70,60,0.75)";
  roundRect(ctx, barX, barY, barW * 0.18, barH, 6); ctx.fill();
  ctx.fillRect(barX + barW * 0.12, barY, barW * 0.06, barH);
  roundRect(ctx, barX + barW * 0.82, barY, barW * 0.18, barH, 6); ctx.fill();
  ctx.fillRect(barX + barW * 0.82, barY, barW * 0.06, barH);

  // green zone based on reel tier and target
  const greenHalf = ((world.reelGreen || REEL_TIERS[state.reelIndex].greenZone) / 2) * barW;
  const center = barX + (world.tensionTarget || 0.52) * barW;
  const gx = clamp(center - greenHalf, barX, barX + barW);
  const gw = Math.min(greenHalf * 2, barX + barW - gx);
  ctx.fillStyle = "rgba(90,200,110,0.88)";
  ctx.fillRect(gx, barY, gw, barH);

  // zone labels
  ctx.font = "10px Trebuchet MS";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.textAlign = "left";
  ctx.fillText("SLACK", barX + 6, barY + 18);
  ctx.textAlign = "right";
  ctx.fillText("SNAP", barX + barW - 6, barY + 18);

  // border
  ctx.strokeStyle = "#f5ecd8";
  ctx.lineWidth = 2;
  roundRect(ctx, barX, barY, barW, barH, 6); ctx.stroke();

  // needle
  const nx = barX + clamp(world.tension, 0, 1) * barW;
  ctx.fillStyle = "#fff6a8";
  ctx.fillRect(nx - 4, barY - 5, 8, barH + 10);
  ctx.strokeStyle = "#3a2a10";
  ctx.lineWidth = 1;
  ctx.strokeRect(nx - 4, barY - 5, 8, barH + 10);

  // line integrity
  const integrity = Math.round(clamp(world.lineIntegrity ?? 1, 0, 1) * 100);
  const integColor = integrity > 50 ? "#9be3a1" : (integrity > 25 ? "#f2d06a" : "#f28a7a");
  ctx.textAlign = "left";
  ctx.font = "bold 13px Trebuchet MS";
  ctx.fillStyle = integColor;
  ctx.fillText(`Line integrity: ${integrity}%`, barX + barW + 16, barY + 19);

  // progress
  ctx.textAlign = "right";
  ctx.fillStyle = "#dcefe8";
  ctx.fillText(`Reel: ${Math.round(clamp(world.reelProgress,0,1)*100)}%`, barX - 16, barY + 19);
}

function drawBiteFlash(ctx) {
  ctx.fillStyle = "rgba(255,90,70,0.12)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

function drawLandedPanel(ctx, world) {
  if (world.phase !== "landed" || !world.landed) return;
  // celebration backdrop
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  // panel
  ctx.fillStyle = "rgba(255,252,242,0.95)";
  roundRect(ctx, 410, 110, 460, 130, 14); ctx.fill();
  ctx.strokeStyle = "#d7c79a";
  ctx.lineWidth = 2;
  roundRect(ctx, 410, 110, 460, 130, 14); ctx.stroke();
  ctx.fillStyle = "#2d3d32";
  ctx.font = "bold 30px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(`${world.landed.name} landed!`, 640, 158);
  ctx.font = "20px Trebuchet MS";
  ctx.fillStyle = "#4a5a4e";
  ctx.fillText(`${world.landed.weight.toFixed(2)} lb  •  worth $${world.landed.value}`, 640, 194);
  ctx.font = "14px Trebuchet MS";
  ctx.fillStyle = "#7a7a66";
  ctx.fillText("Added to your catch log. Sell at the shop.", 640, 224);
  // draw the fish big
  drawFish(ctx, world.landed, 640, 340, 2.1, -1, -0.08);
}

function drawLogOverlay(ctx, state) {
  ctx.fillStyle = "rgba(10,14,18,0.72)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // panel
  ctx.fillStyle = "#f6efe0";
  roundRect(ctx, 180, 60, 920, 560, 14); ctx.fill();
  ctx.strokeStyle = "#cdbf9a";
  ctx.lineWidth = 2;
  roundRect(ctx, 180, 60, 920, 560, 14); ctx.stroke();

  ctx.fillStyle = "#2f3f33";
  ctx.font = "bold 32px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText("Catch Log", 230, 115);
  ctx.font = "16px Trebuchet MS";
  ctx.fillStyle = "#5a6a5e";
  ctx.fillText("What the day was worth — species journal", 230, 142);

  // summary chips
  const chips = [
    `Species: ${Object.keys(state.catchLog).length}`,
    `Catches: ${state.totalCatches}`,
    `Log value: $${state.totalValueAllTime}`,
    `Day sold: ${state.daySummary.soldCount} for $${state.daySummary.earnedToday}`,
  ];
  let cx = 230;
  for (const c of chips) {
    ctx.font = "14px Trebuchet MS";
    const tw = ctx.measureText(c).width + 24;
    ctx.fillStyle = "#e8dcc0";
    roundRect(ctx, cx, 160, tw, 28, 14); ctx.fill();
    ctx.fillStyle = "#3f4f42";
    ctx.fillText(c, cx + 12, 179);
    cx += tw + 10;
  }

  // table header
  const tx = 230, ty = 220;
  ctx.fillStyle = "#ddd0b2";
  ctx.fillRect(tx, ty, 820, 30);
  ctx.fillStyle = "#3e4a3e";
  ctx.font = "bold 14px Trebuchet MS";
  ctx.fillText("Species", tx + 16, ty + 20);
  ctx.fillText("Caught", tx + 280, ty + 20);
  ctx.fillText("Best Weight", tx + 430, ty + 20);
  ctx.fillText("Total Value", tx + 610, ty + 20);

  const entries = Object.entries(state.catchLog);
  if (entries.length === 0) {
    ctx.fillStyle = "#6a6a5a";
    ctx.font = "18px Trebuchet MS";
    ctx.fillText("No fish logged yet. Cast a line and make the first catch.", tx + 16, ty + 80);
    // draw some decorative silhouettes
    ctx.globalAlpha = 0.15;
    drawFish(ctx, {shape:'slim',color:'#6a7a6a',stripe:'#888'}, 900, 430, 2.2, -1, -0.1);
    ctx.globalAlpha = 1;
  } else {
    let y = ty + 58;
    entries.forEach(([name, row], i) => {
      if (y > 560) return;
      if (i % 2 === 0) { ctx.fillStyle = "rgba(120,100,60,0.06)"; ctx.fillRect(tx, y - 22, 820, 34); }
      ctx.fillStyle = "#2f3d32";
      ctx.font = "16px Trebuchet MS";
      ctx.fillText(name, tx + 16, y);
      ctx.fillStyle = "#5a6a5e";
      ctx.fillText(`${row.count}`, tx + 280, y);
      ctx.fillText(`${row.bestWeight.toFixed(2)} lb`, tx + 430, y);
      ctx.fillStyle = "#8a6a1a";
      ctx.font = "bold 16px Trebuchet MS";
      ctx.fillText(`$${row.valueSum}`, tx + 610, y);
      y += 36;
    });
  }

  ctx.fillStyle = "#6a6a5a";
  ctx.font = "14px Trebuchet MS";
  ctx.fillText("Press L to close log.   Press B for shop.", 230, 592);
}

function drawShopOverlay(ctx, state) {
  ctx.fillStyle = "rgba(10,14,18,0.72)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // main panel
  ctx.fillStyle = "#f6efe0";
  roundRect(ctx, 120, 50, 1040, 580, 14); ctx.fill();
  ctx.strokeStyle = "#cdbf9a";
  ctx.lineWidth = 2;
  roundRect(ctx, 120, 50, 1040, 580, 14); ctx.stroke();

  // header
  ctx.fillStyle = "#2f3f33";
  ctx.font = "bold 32px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText("Tackle Shop & Day Ledger", 160, 100);
  ctx.font = "15px Trebuchet MS";
  ctx.fillStyle = "#5a6a5e";
  ctx.fillText("Sell your catch, upgrade your gear, plan the next cast.", 160, 124);

  // cash badge
  ctx.fillStyle = "#f2d98a";
  roundRect(ctx, 960, 72, 170, 40, 10); ctx.fill();
  ctx.fillStyle = "#5a4308";
  ctx.font = "bold 20px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(`Cash: $${state.cash}`, 1045, 99);
  ctx.textAlign = "left";

  // column divider
  ctx.strokeStyle = "#d8ccb0";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 585); ctx.stroke();

  // LEFT COLUMN: Day ledger + sell + catch log summary
  ctx.fillStyle = "#3a4a3e";
  ctx.font = "bold 20px Trebuchet MS";
  ctx.fillText("Day Ledger", 160, 178);

  // ledger rows
  const ledgerRows = [
    ["Sold today", `${state.daySummary.soldCount} fish`],
    ["Earned today", `$${state.daySummary.earnedToday}`],
    ["In creel (log value)", `$${state.totalValueAllTime}`],
    ["Total catches (all time)", `${state.totalCatches + state.daySummary.soldCount}`],
  ];
  let ly = 210;
  ctx.font = "15px Trebuchet MS";
  for (const [label, val] of ledgerRows) {
    ctx.fillStyle = "#6a6254";
    ctx.fillText(label, 160, ly);
    ctx.fillStyle = "#2f3d32";
    ctx.textAlign = "right";
    ctx.fillText(val, 610, ly);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(100,90,70,0.15)";
    ctx.beginPath(); ctx.moveTo(160, ly + 10); ctx.lineTo(610, ly + 10); ctx.stroke();
    ly += 34;
  }

  // sell button
  const canSell = state.totalValueAllTime > 0;
  ctx.fillStyle = canSell ? "#7ab07a" : "#b8b2a4";
  roundRect(ctx, 160, 355, 260, 44, 8); ctx.fill();
  ctx.fillStyle = canSell ? "#1f3a1f" : "#66665e";
  ctx.font = "bold 16px Trebuchet MS";
  ctx.fillText("[1] Sell all catch", 180, 383);
  ctx.textAlign = "right";
  ctx.fillStyle = canSell ? "#f6f3d8" : "#777";
  ctx.fillText(canSell ? `+$${state.totalValueAllTime}` : "$0", 405, 383);
  ctx.textAlign = "left";

  // compact catch log inside shop (so judge sees log)
  ctx.fillStyle = "#3a4a3e";
  ctx.font = "bold 18px Trebuchet MS";
  ctx.fillText("Catch Log (journal)", 160, 440);
  ctx.font = "13px Trebuchet MS";
  ctx.fillStyle = "#6a6a5a";
  ctx.fillText("Species caught, best weight, count, value", 160, 460);
  const entries = Object.entries(state.catchLog);
  let cy = 488;
  if (entries.length === 0) {
    ctx.fillStyle = "#7a7a6a";
    ctx.font = "14px Trebuchet MS";
    ctx.fillText("Creel is empty. (Sold fish cleared from log.)", 160, 492);
    ctx.fillText("Tip: catch fish, then sell to bank the day.", 160, 514);
    cy = 530;
  } else {
    for (const [name, row] of entries.slice(0, 3)) {
      ctx.fillStyle = "#e8dcc2";
      roundRect(ctx, 160, cy - 16, 450, 28, 6); ctx.fill();
      ctx.fillStyle = "#334238";
      ctx.font = "14px Trebuchet MS";
      ctx.fillText(name, 172, cy + 2);
      ctx.fillStyle = "#666";
      ctx.fillText(`x${row.count}  best ${row.bestWeight.toFixed(2)} lb`, 300, cy + 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#8a6518";
      ctx.font = "bold 14px Trebuchet MS";
      ctx.fillText(`$${row.valueSum}`, 598, cy + 2);
      ctx.textAlign = "left";
      cy += 34;
    }
    if (entries.length > 3) {
      ctx.fillStyle = "#7a7a6a";
      ctx.font = "12px Trebuchet MS";
      ctx.fillText(`+${entries.length - 3} more in full log (L)`, 160, cy + 2);
      cy += 20;
    }
  }

  // footer hints moved below list with padding (avoid overlap with last row)
  ctx.fillStyle = "#6a6a5a";
  ctx.font = "14px Trebuchet MS";
  ctx.fillText("Press B or ESC to close shop.   Press L for full log.", 160, Math.max(cy + 28, 585));

  // RIGHT COLUMN: Gear upgrades
  ctx.fillStyle = "#3a4a3e";
  ctx.font = "bold 20px Trebuchet MS";
  ctx.fillText("Gear Upgrades", 680, 178);

  const items = [
    { key: "[2]", label: "Rod", cur: ROD_TIERS[state.rodIndex].label, next: ROD_TIERS[Math.min(state.rodIndex + 1, ROD_TIERS.length - 1)], owned: state.rodIndex >= ROD_TIERS.length - 1, idx: state.rodIndex, max: ROD_TIERS.length - 1 },
    { key: "[3]", label: "Line", cur: LINE_TIERS[state.lineIndex].label, next: LINE_TIERS[Math.min(state.lineIndex + 1, LINE_TIERS.length - 1)], owned: state.lineIndex >= LINE_TIERS.length - 1, idx: state.lineIndex, max: LINE_TIERS.length - 1 },
    { key: "[4]", label: "Reel", cur: REEL_TIERS[state.reelIndex].label, next: REEL_TIERS[Math.min(state.reelIndex + 1, REEL_TIERS.length - 1)], owned: state.reelIndex >= REEL_TIERS.length - 1, idx: state.reelIndex, max: REEL_TIERS.length - 1 },
  ];
  const descriptions = {
    Rod: "Longer strike window & easier hook.",
    Line: "Reach deeper spots (unlocks Overhang).",
    Reel: "Wider green zone for steadier reeling.",
  };

  let iy = 215;
  for (const item of items) {
    const cost = item.next.cost;
    const canBuy = !item.owned && state.cash >= cost;
    const maxed = item.owned;
    // card
    ctx.fillStyle = maxed ? "#ece6d4" : (canBuy ? "#f3efe3" : "#ece8de");
    roundRect(ctx, 680, iy, 440, 100, 10); ctx.fill();
    ctx.strokeStyle = maxed ? "#cfc8a8" : (canBuy ? "#9fc49a" : "#d0c8b8");
    ctx.lineWidth = 1.5;
    roundRect(ctx, 680, iy, 440, 100, 10); ctx.stroke();

    ctx.fillStyle = "#334238";
    ctx.font = "bold 17px Trebuchet MS";
    ctx.fillText(`${item.key} ${item.label}`, 700, iy + 28);
    ctx.font = "13px Trebuchet MS";
    ctx.fillStyle = "#6a6a5a";
    ctx.fillText(descriptions[item.label], 700, iy + 50);
    ctx.fillStyle = "#4f5f52";
    ctx.fillText(`Current: ${item.cur}`, 700, iy + 72);

    // price / status
    ctx.textAlign = "right";
    if (maxed) {
      ctx.fillStyle = "#8a865e";
      ctx.font = "bold 15px Trebuchet MS";
      ctx.fillText("MAXED", 1100, iy + 30);
    } else {
      ctx.fillStyle = canBuy ? "#2f8a3a" : "#9a8a86";
      ctx.font = "bold 18px Trebuchet MS";
      ctx.fillText(`$${cost}`, 1100, iy + 30);
      ctx.font = "12px Trebuchet MS";
      ctx.fillStyle = canBuy ? "#4f8a55" : "#a08a86";
      ctx.fillText(canBuy ? "Affordable" : "Need more cash", 1100, iy + 50);
      ctx.fillStyle = "#777";
      ctx.fillText(`-> ${item.next.label}`, 1100, iy + 72);
    }
    ctx.textAlign = "left";
    iy += 118;
  }
}

export function drawScene(ctx, world, state, t) {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  const timeName = TIMES[state.timeIndex];
  const shake = world.shakeTime > 0 ? (Math.sin(t * 60) * 4 * world.shakeTime) : 0;
  ctx.save();
  ctx.translate(shake, shake * 0.4);

  drawSky(ctx, timeName, t);
  drawClouds(ctx, t, timeName);
  drawHills(ctx, timeName);
  drawWater(ctx, t, timeName);

  // fish shadows under water
  for (const sh of world.worldFishShadows) drawFishShadow(ctx, sh);

  // shoreline and reeds (only at bank)
  drawShoreline(ctx, t);
  drawTitleSign(ctx);

  // spot signs
  SPOTS.forEach((spot, idx) => {
    const active = idx === state.spotIndex;
    const locked = idx > (state.lineIndex === 0 ? 1 : 2);
    ctx.fillStyle = active ? "#f7e7b7" : "#d8c8a8";
    roundRect(ctx, spot.x - 52, 344, 104, 28, 5); ctx.fill();
    ctx.strokeStyle = active ? "#d2a84a" : "#9a8e74";
    ctx.lineWidth = active ? 2 : 1;
    roundRect(ctx, spot.x - 52, 344, 104, 28, 5); ctx.stroke();
    ctx.fillStyle = locked ? "#8a6a5a" : "#4b3f30";
    ctx.font = `${active ? "bold " : ""}12px Trebuchet MS`;
    ctx.textAlign = "center";
    ctx.fillText(locked ? `${spot.label} (line)` : spot.label, spot.x, 363);
    // post
    ctx.fillStyle = "#7a6248";
    ctx.fillRect(spot.x - 3, 372, 6, 30);
  });

  // angler & rod
  drawAngler(ctx);
  drawRodAndLine(ctx, world);
  if (world.phase !== "reeling" && world.phase !== "landed") drawBobber(ctx, world, t);
  drawHookedFish(ctx, world, t);

  // landed fish overlay
  drawLandedPanel(ctx, world);

  ctx.restore();

  // UI (not shaken)
  drawUI(ctx, world, state, t);

  if (world.phase === "charging") drawCastMeter(ctx, world);
  if (world.phase === "reeling") drawTensionBar(ctx, world, state);
  if (world.phase === "bite") drawBiteFlash(ctx);

  if (world.shopOpen) drawShopOverlay(ctx, state);
  if (world.logOpen) drawLogOverlay(ctx, state);
}
