import { routes } from "./pressure.js";
export const spawn = [0, 18],
  intel = [-9, -3],
  exits = [
    [-25, -25],
    [25, -23],
  ];

// Magazzino, piazzale, retro e lato est. Rinforzi sui due fianchi.
const sectors = [
  [
    [-14, -7],
    [-8, -9],
    [-6, 1],
  ],
  [
    [4, 1],
    [6, -3],
    [2, -1],
  ],
  [
    [-8, -15],
    [-4, -19],
    [-14, -15],
  ],
  [
    [14, -13],
    [18, -19],
    [10, -17],
  ],
  [
    [-22, 3],
    [-20, -13],
    [-22, -19],
  ],
  [
    [18, -5],
    [16, 3],
    [22, 5],
  ],
];
export function patrols(random = Math.random) {
  const count = 4 + Math.floor(random() * 3);
  const groups = sectors.slice();
  if (random() < 0.5) [groups[4], groups[5]] = [groups[5], groups[4]];
  return groups
    .slice(0, count)
    .map((group) => group[Math.floor(random() * group.length)]);
}
export function blocked(walls, x, z) {
  return walls.some(
    (w) =>
      Math.abs(x - w.x) < w.w / 2 + 0.34 && Math.abs(z - w.z) < w.d / 2 + 0.34,
  );
}
export function advance(state, x, z, dt, target = intel, zones = exits) {
  const distance = ([a, b]) => Math.hypot(x - a, z - b);

  const goal = state.loot
    ? routes(state, zones).reduce((a, b) => (distance(a) < distance(b) ? a : b))
    : target;
  state.hold = state.loot && distance(goal) < 2 ? state.hold + dt : 0;
  return { goal, distance: distance(goal), won: state.hold >= 10 };
}
