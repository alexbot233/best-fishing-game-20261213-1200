export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const SPOTS = [
  { id: "shallows", label: "Shallows", depth: 1, x: 260 },
  { id: "deepPool", label: "Deep Pool", depth: 2, x: 640 },
  { id: "overhang", label: "Overhang", depth: 3, x: 1020 },
];

export const TIMES = ["Dawn", "Day", "Dusk", "Night"];

export const LURES = [
  { id: "worm", label: "Worm", cost: 0 },
  { id: "spinner", label: "Spinner", cost: 18 },
  { id: "fly", label: "Fly", cost: 24 },
  { id: "minnow", label: "Minnow", cost: 30 },
];

export const FISH_SPECIES = [
  { id: "trout", name: "Trout", color: "#d9a574", stripe: "#e86f6f", shape: "slim", baseValue: 14, weightMin: 1.1, weightMax: 4.8 },
  { id: "catfish", name: "Catfish", color: "#6f5b4a", stripe: "#3d3128", shape: "whisker", baseValue: 20, weightMin: 2.2, weightMax: 8.5 },
  { id: "pike", name: "Pike", color: "#5f7f57", stripe: "#394f35", shape: "long", baseValue: 24, weightMin: 2.8, weightMax: 10.2 },
  { id: "sunfish", name: "Sunfish", color: "#d8b14c", stripe: "#ef7f4f", shape: "round", baseValue: 10, weightMin: 0.5, weightMax: 2.4 },
  { id: "perch", name: "Perch", color: "#c68f4a", stripe: "#2f5f8f", shape: "banded", baseValue: 12, weightMin: 0.8, weightMax: 3.2 },
  { id: "chub", name: "Chub", color: "#8ea2a5", stripe: "#566a6f", shape: "sleek", baseValue: 9, weightMin: 0.7, weightMax: 2.9 },
];

export const ROD_TIERS = [
  { id: "starter", label: "Starter Rod", cost: 0, strikeWindowMs: 1200, hookEase: 1.0 },
  { id: "ash", label: "Ash Rod", cost: 80, strikeWindowMs: 1650, hookEase: 1.2 },
  { id: "cedar", label: "Cedar Rod", cost: 170, strikeWindowMs: 2100, hookEase: 1.35 },
];

export const LINE_TIERS = [
  { id: "short", label: "Short Line", cost: 0, maxSpotIndex: 1 },
  { id: "river", label: "River Line", cost: 60, maxSpotIndex: 2 },
];

export const REEL_TIERS = [
  { id: "wood", label: "Wood Reel", cost: 0, greenZone: 0.26 },
  { id: "steel", label: "Steel Reel", cost: 90, greenZone: 0.34 },
  { id: "breeze", label: "Breeze Reel", cost: 190, greenZone: 0.42 },
];

export const START_STATE = {
  cash: 35,
  rodIndex: 0,
  lineIndex: 0,
  reelIndex: 0,
  lureIndex: 0,
};

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
