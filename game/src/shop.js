import { LINE_TIERS, REEL_TIERS, ROD_TIERS } from "./config.js";

export function sellAllCatch(state) {
  let earned = 0;
  for (const row of Object.values(state.catchLog)) {
    earned += row.valueSum || 0;
  }
  if (earned <= 0) return 0;
  state.cash += earned;
  state.daySummary.earnedToday += earned;
  state.daySummary.soldCount += state.totalCatches;
  state.catchLog = {};
  state.totalValueAllTime = 0;
  state.totalCatches = 0;
  return earned;
}

export function buyNextRod(state) {
  const next = state.rodIndex + 1;
  if (next >= ROD_TIERS.length) return false;
  const cost = ROD_TIERS[next].cost;
  if (state.cash < cost) return false;
  state.cash -= cost;
  state.rodIndex = next;
  return true;
}

export function buyNextLine(state) {
  const next = state.lineIndex + 1;
  if (next >= LINE_TIERS.length) return false;
  const cost = LINE_TIERS[next].cost;
  if (state.cash < cost) return false;
  state.cash -= cost;
  state.lineIndex = next;
  return true;
}

export function buyNextReel(state) {
  const next = state.reelIndex + 1;
  if (next >= REEL_TIERS.length) return false;
  const cost = REEL_TIERS[next].cost;
  if (state.cash < cost) return false;
  state.cash -= cost;
  state.reelIndex = next;
  return true;
}
