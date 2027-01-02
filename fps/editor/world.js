import { list, coords, parts, read, validate, storageKey } from "./layout.js";
export function loadTest() {
  try {
    const map = read(sessionStorage.getItem(storageKey));
    const error = validate(map);
    if (error) throw Error(error);
    return map;
  } catch (e) {
    location.replace("./editor/");
    throw e;
  }
}
export function buildTest(map, box, cover) {
  const n = map.size / 2;
  box(0, -0.1, 0, map.size, 0.2, map.size, 0x444c40, false);
  for (const i of [-1, 1]) {
    box(i * (n + 0.25), 2, 0, 0.5, 4, map.size, 0x344442);
    box(0, 2, i * (n + 0.25), map.size, 4, 0.5, 0x344442);
  }
  for (const o of map.objects)
    parts(o, (x, y, z, w, h, d, c, solid, roof) => {
      box(x, y, z, w, h, d, Number.parseInt(c.slice(1), 16), solid);
      if (roof) cover(x, y, z, w, h, d);
    });
}
export function objective(map) {
  return {
    spawn: coords(list(map, "spawn")[0]),
    intel: coords(list(map, "case")[0]),
    exits: list(map, "exit").map(coords),
  };
}
