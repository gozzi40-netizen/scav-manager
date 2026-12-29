// Grams keep the capacity check exact even when ammo is split.
export const capacity = 10000;
export const goods = {
  reserve: ["Munizioni", 20, 0, "MUN"],
  bandages: ["Benda", 100, 0, "MED"],
  kits: ["Kit medico", 750, 0, "MED"],
  chip: ["Scheda radio", 450, 4600, "TEC"],
  coil: ["Bobina di rame", 2100, 3900, "MAT"],
  cell: ["Batteria", 3500, 5600, "MAT"],
  optic: ["Ottica", 850, 7200, "TEC"],
  watch: ["Orologio", 180, 8500, "RAR"],
  tools: ["Attrezzi", 2700, 4300, "MAT"],
};
export const caches = [
  [-1.4, 17, "Scorte di ingresso", { bandages: 1, reserve: 12, coil: 1 }],
  [-7, 3, "Banco del deposito", { kits: 1, tools: 1, chip: 1 }],
  [-11, -4, "Archivio 17", { cell: 1, watch: 1 }],
  [5, 6, "Cassa del convoglio", { reserve: 24, optic: 1, cell: 1 }],
  [4, -14, "Scorte della torre", { kits: 1, chip: 2, tools: 1 }],
];
export function weight(bag) {
  return Object.entries(goods).reduce(
    (n, [k, g]) => n + (bag[k] || 0) * g[1],
    0,
  );
}
export function value(bag) {
  return Object.entries(goods).reduce(
    (n, [k, g]) => n + (bag[k] || 0) * g[2],
    0,
  );
}
export function mobility(bag) {
  return 1 - Math.max(0, weight(bag) / capacity - 0.65) * 0.8;
}
export function transfer(from, to, key, max = Infinity) {
  if (!Object.hasOwn(goods, key) || from === to || !(from[key] > 0)) return 0;
  const room =
    to.hp !== undefined
      ? Math.floor((capacity - weight(to)) / goods[key][1])
      : Infinity;
  const n = Math.min(from[key], room, Math.floor(max));
  if (!(n > 0)) return 0;
  from[key] -= n;
  to[key] = (to[key] || 0) + n;
  return n;
}
