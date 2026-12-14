export function recordCatch(state, fish) {
  if (!fish) return;
  const name = fish.name;
  if (!state.catchLog[name]) {
    state.catchLog[name] = { count: 0, bestWeight: 0, valueSum: 0 };
  }
  state.catchLog[name].count += 1;
  state.catchLog[name].bestWeight = Math.max(state.catchLog[name].bestWeight, fish.weight);
  state.catchLog[name].valueSum += fish.value;
  state.totalCatches += 1;
  state.totalValueAllTime += fish.value;
}

export function getDaySummaryText(state) {
  return `Sold ${state.daySummary.soldCount} fish, earned $${state.daySummary.earnedToday}.`;
}
