export function applyShotScene(shotName, world, state) {
  if (!shotName) return false;
  if (shotName === "start") {
    state.timeIndex = 1; // Day
    state.spotIndex = 0;
    state.lureIndex = 0;
    state.cash = 35;
    state.castsToday = 0;
    state.catchesToday = 0;
    state.catchLog = {};
    state.totalCatches = 0;
    state.totalValueAllTime = 0;
    state.daySummary = { soldCount: 0, earnedToday: 0 };
    world.phase = "idle";
    world.lastNotice = "Driftline: cast, read the bite, reel with care.";
    world.bobberX = 520;
    world.bobberY = 468;
    world.shopOpen = false;
    world.logOpen = false;
    world.ripples = [{x:520,y:468,r:10,maxR:40,life:0.8}];
    return true;
  }
  if (shotName === "play") {
    state.timeIndex = 2; // Dusk
    state.spotIndex = 1;
    state.lureIndex = 2;
    state.cash = 86;
    state.castsToday = 4;
    state.catchesToday = 2;
    state.catchLog = {
      "Perch": { count: 1, bestWeight: 2.4, valueSum: 22 },
      "Sunfish": { count: 1, bestWeight: 1.8, valueSum: 16 },
    };
    state.totalCatches = 2;
    state.totalValueAllTime = 38;
    world.phase = "reeling";
    world.phaseTimer = 1.1;
    world.lastNotice = "Hooked a Pike! Keep tension in the green zone.";
    world.reelProgress = 0.38;
    world.tension = 0.52;
    world.tensionTarget = 0.50;
    world.tensionVelocity = 0.0;
    world.lineIntegrity = 1.0;
    world.reelGreen = 0.28;
    world.shakeTime = 0;
    world.hookedFish = { id: "pike", name: "Pike", weight: 6.40, value: 120, color: "#5f7f57", stripe: "#cfe0a8", shape: "long" };
    // Mid-fight: fish pulled partway toward angler, line comes from rod tip to fish mouth area
    world.bobberXStart = 900;
    world.fishX = 690;
    world.fishY = 552;
    world.fishAngle = -0.35;
    world.bobberX = world.fishX;
    world.bobberY = world.fishY - 18;
    world.ripples = [
      {x:690,y:562,r:22,maxR:58,life:0.98},
      {x:718,y:568,r:12,maxR:40,life:0.75},
      {x:662,y:560,r:8,maxR:30,life:0.6},
      {x:700,y:570,r:6,maxR:24,life:0.5},
    ];
    world.worldFishShadows = [];
    world.shadowTimer = 9;
    world.landed = null;
    world.shopOpen = false;
    world.logOpen = false;
    return true;
  }
  if (shotName === "log") {
    state.timeIndex = 2; // Dusk
    state.spotIndex = 2;
    state.lureIndex = 3;
    state.cash = 142;
    state.castsToday = 7;
    state.catchesToday = 5;
    state.catchLog = {
      "Trout": { count: 2, bestWeight: 4.10, valueSum: 56 },
      "Sunfish": { count: 1, bestWeight: 1.90, valueSum: 18 },
      "Pike": { count: 1, bestWeight: 6.40, valueSum: 120 },
      "Catfish": { count: 1, bestWeight: 7.20, valueSum: 96 },
    };
    state.totalCatches = 5;
    state.totalValueAllTime = 290;
    state.daySummary = { soldCount: 2, earnedToday: 74 };
    world.phase = "idle";
    world.lastNotice = "Review your day: check the log, then sell at the shop.";
    world.bobberX = 760;
    world.bobberY = 470;
    world.shopOpen = false;
    world.logOpen = true;
    world.ripples = [];
    return true;
  }
  if (shotName === "shop" || shotName === "end") {
    state.timeIndex = 2; // Dusk
    state.spotIndex = 2;
    state.lureIndex = 3;
    state.cash = 142;
    state.castsToday = 7;
    state.catchesToday = 5;
    state.catchLog = {
      "Trout": { count: 2, bestWeight: 4.10, valueSum: 56 },
      "Sunfish": { count: 1, bestWeight: 1.90, valueSum: 18 },
      "Pike": { count: 1, bestWeight: 6.40, valueSum: 120 },
      "Catfish": { count: 1, bestWeight: 7.20, valueSum: 96 },
    };
    state.totalCatches = 5;
    state.totalValueAllTime = 290;
    state.daySummary = { soldCount: 2, earnedToday: 74 };
    world.phase = "idle";
    world.lastNotice = "Review your day: sell catch, upgrade gear, plan tomorrow.";
    world.bobberX = 760;
    world.bobberY = 470;
    world.shopOpen = true;
    world.logOpen = false;
    world.ripples = [];
    return true;
  }
  return false;
}
