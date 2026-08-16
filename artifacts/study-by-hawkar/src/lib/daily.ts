// Deterministic daily selection utilities
export function daySeed(date = new Date()) {
  const s = date.toISOString().slice(0,10).replace(/-/g,'');
  return Number(s) % 2147483647;
}

function lcg(seed: number) {
  let state = seed || 1;
  return function() {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

export function getDailyIndices(total: number, count: number, date = new Date()) {
  if (total <= 0 || count <= 0) return [];
  const seed = daySeed(date);
  const rand = lcg(seed);
  const indices: number[] = [];
  const used = new Set<number>();
  while (indices.length < Math.min(count, total)) {
    const r = Math.floor(rand() * total);
    if (!used.has(r)) {
      used.add(r);
      indices.push(r);
    }
  }
  return indices;
}
