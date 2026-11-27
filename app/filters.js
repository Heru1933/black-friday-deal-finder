// DealSleuth filtering and sorting: pure functions over the deal list, so the
// list view and the counts strip always agree about what is shown.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saving(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function verdictRank(d) {
  return { "NEW LOW": 0, "STRONG DEAL": 1, "ROUTINE SALE": 2, INFLATED: 3 }[d.verdict] ?? 2;
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (q !== "" && `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const by = state.sort;
  out.sort((a, b) => {
    if (by === "discount") return percentOff(b) - percentOff(a) || saving(b) - saving(a);
    if (by === "price") return a.price - b.price;
    if (by === "saving") return saving(b) - saving(a);
    if (by === "verdict") return verdictRank(a) - verdictRank(b) || percentOff(b) - percentOff(a);
    return 0;
  });
  return out;
}

export function summaryStats(deals) {
  const total = deals.length;
  const stores = new Set(deals.map((d) => d.store)).size;
  const categories = new Set(deals.map((d) => d.category)).size;
  const biggest = deals.reduce((best, d) => (saving(d) > saving(best) ? d : best), deals[0]);
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  const totalSaved = deals.reduce((sum, d) => sum + saving(d), 0);
  return { total, stores, categories, biggest, newLows, totalSaved };
}
