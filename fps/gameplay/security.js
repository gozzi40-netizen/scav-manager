export const tools = {
  key: "Chiave 17",
  cutter: "Tronchese",
  code: "Codice valigetta",
};
export const gates = [
  [-9, -1.5, "key"],
  [-9, -4.5, "cutter"],
];
export function distribute(guards, random = Math.random) {
  const offset = Math.floor(random() * guards.length);
  guards.forEach((g, i) => {
    const slot = (i + offset) % guards.length;
    g.tool = slot % 2 === 0 ? "code" : slot % 4 === 1 ? "key" : "cutter";
  });
}
export function collect(state, bag) {
  if (!bag.tool) return;
  state.ring.add(bag.tool);
  bag.tool = null;
}
export function unlock(state, bag) {
  if (!bag.lock) return true;
  if (!state.ring.has(bag.lock)) return false;
  if (bag.kind === "case") {
    if (!state.gate) return false;
    state.loot = true;
  }
  if (bag.kind === "gate") state.gate = true;
  bag.lock = null;
  return true;
}
