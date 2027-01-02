export const library = {
  spawn: ["Ingresso", 1, 1, "#86c7ff", "S"],
  exit: ["Estrazione", 3, 3, "#8fe7a2", "E"],
  case: ["Valigetta", 1, 1, "#ffc25e", "V"],
  guard: ["Guardia", 1, 1, "#fa866e", "G"],
  med: ["Cassa medica", 1, 1, "#6dcabf", "+"],
  radio: ["Cassa radio", 1, 1, "#bd9ce9", "R"],
  house: ["Magazzino", 14, 10, "#738e91", "▤"],
  hut: ["Baracca", 8, 6, "#a18c68", "⌂"],
  container: ["Container", 4, 10, "#a45840", "▥"],
  truck: ["Camion", 3, 7, "#777e56", "▣"],
  crate: ["Cassa", 2, 2, "#b58a54", "×"],
  wall: ["Muro", 8, 1, "#9ba29f", "━"],
  tree: ["Pino", 1, 1, "#5a9666", "▲"],
  road: ["Strada", 8, 16, "#576066", "┆"],
};
export const roles = {
  leader: "Caposquadra",
  medic: "Medico",
  marksman: "Tiratore",
  recruit: "Recluta",
  veteran: "Veterano",
  boss: "Mastino",
  rival: "Rivale",
  untar: "UNTAR",
};
export const storageKey = "scav.editor.v1";
export const list = (map, type) => map.objects.filter((o) => o.type === type);
export const coords = (o) => [o.x, o.z];
export function sample() {
  const m = { version: 1, name: "Scalo Est", size: 64, objects: [] };
  function add(type, x, z, r = 0, role = "veteran") {
    m.objects.push({ type, x, z, r, ...(type === "guard" ? { role } : {}) });
  }
  for (const z of [-24, -8, 8, 24]) add("road", 0, z);
  add("house", -13, -7);
  add("hut", 14, 5, 2);
  add("container", 9, -11);
  add("container", -17, 12, 1);
  add("truck", 5, 15, 1);
  add("wall", -6, 17);
  add("wall", 16, -19);
  for (const [x, z] of [
    [-17, -9],
    [-8, 2],
    [8, 2],
    [19, -10],
    [3, -22],
  ])
    add("crate", x, z);
  for (const x of [-26, 26])
    for (const z of [-17, -11, 0, 9, 16, 23]) add("tree", x + (z % 3), z);
  add("spawn", 0, 26);
  add("exit", -25, -26);
  add("exit", 25, -26);
  add("case", -13, -9);
  add("med", 14, 6);
  add("radio", 15, -14);
  for (const [x, z, k] of [
    [-10, -5, "leader"],
    [8, 7, "recruit"],
    [17, -13, "marksman"],
    [-20, 6, "medic"],
    [1, -14, "veteran"],
  ])
    add("guard", x, z, 0, k);
  return m;
}
export function read(data) {
  const m = JSON.parse(data);
  if (
    m?.version !== 1 ||
    typeof m.name !== "string" ||
    m.name.length > 42 ||
    ![64, 96, 160].includes(m.size) ||
    !Array.isArray(m.objects) ||
    m.objects.length > 350
  )
    throw Error("Formato mappa non valido");
  for (const o of m.objects) {
    if (
      !o ||
      !Object.hasOwn(library, o.type) ||
      typeof o.type !== "string" ||
      ![0, 1, 2, 3].includes(o.r) ||
      ![o.x, o.z].every((n) => Number.isInteger(n) && Math.abs(n) <= 80) ||
      (o.type === "guard" &&
        (typeof o.role !== "string" || !Object.hasOwn(roles, o.role)))
    )
      throw Error("Oggetto non valido");
  }
  return m;
}
// Use identical dimensions for the tactical plan, movement and the rendered geometry.
export function parts(o, emit) {
  const [, w, d, c] = library[o.type];
  function part(
    x,
    z,
    a,
    b,
    h,
    color = c,
    y = h / 2,
    solid = true,
    roof = false,
  ) {
    for (let i = 0; i < o.r; i++) {
      [x, z] = [-z, x];
      [a, b] = [b, a];
    }
    emit(o.x + x, y, o.z + z, a, h, b, color, solid, roof);
  }
  switch (o.type) {
    case "house":
    case "hut": {
      const h = w === 14 ? 5 : 3.5;
      part(0, -d / 2 + 0.2, w, 0.4, h);
      for (const sign of [-1, 1]) {
        part(sign * (w / 2 - 0.2), 0, 0.4, d, h);
        part((sign * (w + 3)) / 4, d / 2 - 0.2, (w - 3) / 2, 0.4, h);
        part(sign * 1.6, d / 2, 0.2, 0.3, 2.7, "#cc883d", 1.35, false);
      }
      part(0, 0, w, d, 0.28, "#333d41", h, false, true);
      part(0, 0, w, d, 0.06, "#655f53", 0.04, false);
      break;
    }
    case "truck":
      part(0, 0, 3, 7, 1.3, "#303833");
      part(0, -2.3, 3, 2.4, 1.7, c, 2.1);
      part(0, -3.52, 2.7, 0.06, 0.65, "#182a34", 2.3, false);
      part(0, 1.2, 3, 4.6, 1.6, "#535e43", 2.05);
      for (const x of [-1.46, 1.46])
        for (const z of [-2, 2])
          part(x, z, 0.35, 1.3, 1.25, "#151918", 0.62, false);
      break;
    case "tree":
      part(0, 0, 1, 1, 5, "#483a30");
      for (let i = 0; i < 4; i++)
        part(
          0,
          0,
          3.8 - i * 0.8,
          3.8 - i * 0.8,
          1.5,
          ["#1d362c", "#284739", "#335642", "#42664a"][i],
          3 + i * 1.2,
          false,
        );
      break;
    case "container":
      part(0, 0, 4, 10, 3);
      for (let z = -4.5; z <= 4.5; z++)
        part(0, z, 4.09, 0.12, 3, "#743e30", 1.5, false);
      break;
    case "crate":
      part(0, 0, 2, 2, 1.55);
      for (const x of [-0.65, 0.65])
        part(x, 0, 0.12, 2.02, 1.58, "#493c30", 0.79, false);
      break;
    case "wall":
      part(0, 0, 8, 1, 2.2);
      break;
    case "road":
      part(0, 0, 8, 16, 0.02, "#333b40", 0.011, false);
      for (let z = -6; z < 8; z += 4)
        part(0, z, 0.14, 2, 0.02, "#b3a78a", 0.024, false);
      break;
  }
}
export function validate(m) {
  if (!m.name.trim()) return "Dai un nome alla mappa.";
  for (const k of ["spawn", "case"])
    if (list(m, k).length !== 1)
      return "Serve un solo elemento di tipo " + library[k][0] + ".";
  const guards = list(m, "guard");
  if (!list(m, "exit").length) return "Aggiungi almeno un’estrazione.";
  if (
    !guards.some((g) => !["untar", "rival"].includes(g.role)) ||
    guards.length > 24
  )
    return "Servono una guardia della guarnigione e al massimo 24 soldati.";
  if (guards.filter((g) => g.role === "leader").length > 1)
    return "Usa un solo caposquadra per la chiamata radio.";
  const n = m.size / 2,
    blocked = new Set(),
    markers = new Set();
  const key = (x, z) => x + 512 * z;
  for (const o of m.objects) {
    const [label, w, d] = library[o.type];
    if (
      Math.abs(o.x) + (o.r % 2 ? d : w) / 2 > n ||
      Math.abs(o.z) + (o.r % 2 ? w : d) / 2 > n
    )
      return label + " fuori dai confini.";
    parts(o, (x, y, z, w, h, d, c, solid) => {
      if (!solid) return;
      for (let a = Math.ceil(x - w / 2 - 0.34); a <= x + w / 2 + 0.34; a++)
        for (let b = Math.ceil(z - d / 2 - 0.34); b <= z + d / 2 + 0.34; b++)
          blocked.add(key(a, b));
    });
  }
  const points = m.objects.filter((o) =>
    ["spawn", "case", "exit", "guard", "radio", "med"].includes(o.type),
  );
  for (const o of points) {
    const k = key(o.x, o.z);
    if (markers.has(k) || blocked.has(k))
      return (
        library[o.type][0] +
        " su un ostacolo o un altro punto (" +
        o.x +
        ", " +
        o.z +
        ")."
      );
    markers.add(k);
    if (o.role === "marksman") blocked.add(k);
  }
  const q = list(m, "spawn").map(coords),
    seen = new Set();
  for (const [x, z] of q) {
    const k = key(x, z);
    if (
      seen.has(k) ||
      blocked.has(k) ||
      Math.max(Math.abs(x), Math.abs(z)) >= n
    )
      continue;
    seen.add(k);
    q.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
  }
  for (const o of points)
    if (
      !seen.has(key(o.x, o.z)) &&
      !(
        o.role === "marksman" &&
        [1, -1, 512, -512].some((d) => seen.has(key(o.x, o.z) + d))
      )
    )
      return (
        library[o.type][0] + " irraggiungibile (" + o.x + ", " + o.z + ")."
      );
  return "";
}
