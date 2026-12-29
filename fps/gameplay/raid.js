export const spawn = [0, 18],
  intel = [-9, -3],
  exits = [
    [-25, -25],
    [25, -23],
  ],
  patrols = [
    [3, 1],
    [-6, -15],
    [18, -18],
  ];
export function blocked(walls, x, z) {
  return walls.some(
    (w) =>
      Math.abs(x - w.x) < w.w / 2 + 0.34 && Math.abs(z - w.z) < w.d / 2 + 0.34,
  );
}
export function advance(state, x, z, dt) {
  const distance = ([a, b]) => Math.hypot(x - a, z - b);
  if (distance(intel) < 1.5) state.loot = true;
  const goal = state.loot
    ? exits.reduce((a, b) => (distance(a) < distance(b) ? a : b))
    : intel;
  state.hold = state.loot && distance(goal) < 2 ? state.hold + dt : 0;
  return { goal, distance: distance(goal), won: state.hold >= 10 };
}
