// Modelli originali di A3: carabina con mani guantate e sentinelle.
// Agganci concordati in ARTLOG: fucile magazine/bolt/muzzle, guardia armL/armR/legL/legR.
import * as T from "../vendor/three.module.min.js";
import { Sculpt } from "./sculpt.js";
import { gear } from "../textures/gear.js";

const STEEL = 0x4c5860,
  DARK = 0x2b3136,
  PETROL = 0x3f6670,
  WOOD = 0x9a5a34,
  GLOVE = 0x74604a,
  TAPE = 0xb9ab8c,
  // Oltre 1: la fascia resta satura anche in ombra e nella nebbia
  ORANGE = new T.Color(0xff6a14).multiplyScalar(2.6);

// Geometrie e materiale si costruiscono una volta e si condividono fra i modelli.
let material;
const cache = new Map(),
  shared = (key, make) => cache.get(key) ?? cache.set(key, make()).get(key),
  skin = () => (material ??= new T.MeshLambertMaterial({ map: gear(), vertexColors: true }));

function mesh(name, geometry, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, skin());
  m.name = name;
  m.position.set(x, y, z);
  return m;
}

// ---- Carabina. Canna verso −Z, origine sull'impugnatura, linea di mira y = 0,104
const SIGHT = 0.104,
  MAGAZINE = [0, -0.028, -0.105],
  BOLT = [-0.031, 0.03, -0.03],
  MUZZLE = [0, 0.014, -0.47];

function frameSculpt() {
  const s = new Sculpt();
  // Castello e coperchio
  s.block(0, 0.002, -0.035, 0.056, 0.062, 0.29, { cell: "stamped", tint: PETROL, low: DARK });
  s.loft(
    [
      [0, 0.04, 0.108, 0.05, 0.034],
      [0, 0.043, -0.18, 0.05, 0.034],
    ],
    { sides: 6, cell: "metal", tint: STEEL },
  );
  s.block(0, 0.064, -0.05, 0.022, 0.012, 0.2, { cell: "rail", tint: DARK });
  // Finestra d'espulsione e selettore
  s.block(0.0285, 0.03, -0.045, 0.004, 0.018, 0.075, { cell: "plain", tint: 0x15191c });
  s.block(-0.03, -0.004, 0.035, 0.006, 0.01, 0.045, { tint: STEEL, rot: [0.25, 0, 0] });
  // Bocchettone, ponticello, grilletto
  s.block(0, -0.034, -0.105, 0.05, 0.022, 0.076, { tint: DARK });
  s.block(0, -0.066, -0.028, 0.012, 0.005, 0.07, { tint: DARK });
  s.block(0, -0.048, -0.062, 0.012, 0.036, 0.005, { tint: DARK });
  s.block(0, -0.045, -0.026, 0.007, 0.028, 0.007, { tint: STEEL, rot: [0.3, 0, 0] });
  // Impugnatura
  s.loft(
    [
      [0, -0.022, 0.024, 0.036, 0.05],
      [0, -0.075, 0.04, 0.034, 0.046],
      [0, -0.122, 0.057, 0.038, 0.052],
    ],
    { sides: 6, cell: "polymer", tint: 0x3a3532 },
  );
  // Astina in legno con nastro, tubo del gas, canna
  s.loft(
    [
      [0, 0.004, -0.178, 0.052, 0.058, 0x7d4728],
      [0, 0.002, -0.2, 0.058, 0.064, WOOD],
      [0, 0.004, -0.335, 0.05, 0.054, WOOD],
      [0, 0.006, -0.35, 0.044, 0.046, 0x7d4728],
    ],
    { sides: 6, cell: "wood" },
  );
  s.loft(
    [
      [0, 0.003, -0.292, 0.056, 0.06],
      [0, 0.004, -0.322, 0.054, 0.058],
    ],
    { sides: 6, cell: "tape", tint: TAPE },
  );
  s.loft(
    [
      [0, 0.043, -0.178, 0.022, 0.022],
      [0, 0.043, -0.372, 0.02, 0.02],
    ],
    { sides: 6, tint: DARK },
  );
  s.loft(
    [
      [0, 0.014, -0.34, 0.02, 0.02],
      [0, 0.014, -0.425, 0.018, 0.018],
    ],
    { sides: 6, tint: STEEL },
  );
  // Freno di bocca con feritoie
  s.loft(
    [
      [0, 0.014, -0.42, 0.027, 0.027],
      [0, 0.014, MUZZLE[2], 0.03, 0.03],
    ],
    { sides: 6, cell: "rail", tint: STEEL },
  );
  s.loft(
    [
      [0, 0.014, MUZZLE[2] + 0.001, 0.014, 0.014],
      [0, 0.014, MUZZLE[2] - 0.001, 0.014, 0.014],
    ],
    { sides: 6, cell: "plain", tint: 0x050607 },
  );
  // Mirino: palo sottile fra due alette, punta esattamente sulla linea di mira
  s.block(0, 0.05, -0.385, 0.026, 0.05, 0.026, { tint: DARK });
  s.block(0, (0.07 + SIGHT) / 2, -0.387, 0.0036, SIGHT - 0.07, 0.004, {
    cell: "plain",
    tint: 0x14181a,
  });
  // Tacca luminosa: aiuta contro sagome scure
  s.block(0, SIGHT - 0.004, -0.3845, 0.0042, 0.008, 0.002, { cell: "plain", tint: ORANGE });
  for (const x of [-0.0165, 0.0165])
    s.block(x, 0.09, -0.387, 0.0035, 0.036, 0.016, { tint: DARK, rot: [0, 0, -x * 9] });
  // Diottra: anello ottagonale aperto, raggio interno 13 mm
  s.block(0, 0.076, 0.062, 0.03, 0.014, 0.03, { tint: DARK });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    s.block(Math.cos(a) * 0.0148, SIGHT + Math.sin(a) * 0.0148, 0.062, 0.0032, 0.0128, 0.01, {
      cell: "plain",
      tint: 0x20262a,
      rot: [0, 0, a],
    });
  }
  // Calcio scheletrato: basso, non entra mai nel piano vicino della camera
  for (const x of [-0.017, 0.017]) {
    s.loft(
      [
        [x, 0.02, 0.105, 0.01, 0.012],
        [x, 0.004, 0.255, 0.01, 0.012],
      ],
      { sides: 4, tint: STEEL },
    );
    s.loft(
      [
        [x, -0.02, 0.105, 0.009, 0.01],
        [x, -0.075, 0.255, 0.009, 0.01],
      ],
      { sides: 4, tint: STEEL },
    );
  }
  s.block(0, -0.036, 0.262, 0.044, 0.108, 0.018, { cell: "polymer", tint: DARK });
  // Straccio arancio annodato all'anello: firma visiva dello scav
  s.block(-0.03, -0.012, -0.172, 0.008, 0.014, 0.01, { cell: "tape", tint: 0xc8642a });
  s.block(-0.034, -0.042, -0.168, 0.004, 0.05, 0.018, {
    cell: "cloth",
    tint: 0xc8642a,
    low: 0x7a3a1c,
    rot: [0.15, 0, 0.12],
  });
  return s;
}

function magazineSculpt() {
  const s = new Sculpt();
  s.loft(
    [
      [0, -0.026, -0.105, 0.03, 0.062],
      [0, -0.085, -0.112, 0.03, 0.062],
      [0, -0.14, -0.128, 0.03, 0.06],
      [0, -0.19, -0.152, 0.03, 0.058],
    ],
    { sides: 4, cell: "webbing", tint: 0x6f4a35 },
  );
  s.block(0, -0.192, -0.153, 0.036, 0.012, 0.066, { tint: DARK, rot: [0.42, 0, 0] });
  s.loft(
    [
      [0, -0.118, -0.1205, 0.034, 0.066],
      [0, -0.142, -0.1285, 0.034, 0.066],
    ],
    { sides: 4, cell: "tape", tint: TAPE },
  );
  return s;
}

function boltSculpt() {
  const s = new Sculpt();
  s.block(-0.027, 0.03, -0.03, 0.006, 0.014, 0.05, { tint: 0x9aa3a6 });
  s.loft(
    [
      [-0.026, 0.03, -0.048, 0.01, 0.01],
      [-0.056, 0.034, -0.048, 0.012, 0.012],
    ],
    { sides: 6, tint: 0xa9b1b3 },
  );
  return s;
}

// Mano guantata chiusa attorno a un punto: palmo, quattro dita, pollice, polso, manica.
function handSculpt(side) {
  const s = new Sculpt(),
    grip = side > 0;
  if (grip) {
    // Destra sull'impugnatura
    s.block(0.026, -0.07, 0.044, 0.026, 0.082, 0.062, { cell: "glove", tint: GLOVE, rot: [-0.3, 0, 0] });
    s.block(0, -0.07, 0.07, 0.056, 0.078, 0.022, { cell: "glove", tint: GLOVE, rot: [-0.3, 0, 0] });
    for (let i = 0; i < 3; i++)
      s.block(-0.004, -0.058 - i * 0.022, 0.006 + i * 0.0065, 0.062, 0.019, 0.026, {
        cell: "glove",
        tint: i % 2 ? 0x695642 : GLOVE,
      });
    s.block(0.029, -0.034, -0.012, 0.014, 0.017, 0.07, { cell: "glove", tint: GLOVE });
    s.block(-0.027, -0.03, 0.036, 0.016, 0.02, 0.052, { cell: "glove", tint: GLOVE, rot: [0.2, 0, 0] });
    s.loft(
      [
        [0.014, -0.088, 0.078, 0.05, 0.056, GLOVE],
        [0.03, -0.112, 0.118, 0.052, 0.054, 0x54473a],
      ],
      { cell: "glove" },
    );
    s.loft(
      [
        [0.028, -0.11, 0.112, 0.066, 0.068, 0x5e6047],
        [0.05, -0.145, 0.17, 0.08, 0.084, 0x6b6c50],
        [0.115, -0.25, 0.36, 0.105, 0.11, 0x54563f],
      ],
      { cell: "cloth" },
    );
    s.loft(
      [
        [0.03, -0.113, 0.118, 0.071, 0.073],
        [0.037, -0.123, 0.134, 0.074, 0.076],
      ],
      { cell: "webbing", tint: 0x3b3d33 },
    );
    return s;
  }
  // Sinistra sotto l'astina
  s.block(-0.006, -0.042, -0.246, 0.062, 0.022, 0.09, { cell: "glove", tint: GLOVE });
  s.block(-0.036, -0.018, -0.244, 0.018, 0.05, 0.084, { cell: "glove", tint: GLOVE, rot: [0, 0, 0.12] });
  for (let i = 0; i < 4; i++)
    s.block(0.031, -0.016 + (i === 3 ? -0.006 : 0), -0.278 + i * 0.0215, 0.016, 0.052, 0.0195, {
      cell: "glove",
      tint: i % 2 ? 0x695642 : GLOVE,
      rot: [0, 0, -0.1],
    });
  s.block(-0.034, 0.014, -0.262, 0.017, 0.02, 0.06, { cell: "glove", tint: GLOVE, rot: [-0.12, 0.1, 0] });
  s.block(-0.036, -0.046, -0.205, 0.05, 0.03, 0.03, { cell: "tape", tint: TAPE });
  s.loft(
    [
      [-0.026, -0.044, -0.206, 0.054, 0.05, GLOVE],
      [-0.052, -0.068, -0.158, 0.056, 0.052, 0x54473a],
    ],
    { cell: "glove" },
  );
  s.loft(
    [
      [-0.05, -0.066, -0.164, 0.068, 0.066, 0x5e6047],
      [-0.082, -0.1, -0.1, 0.084, 0.082, 0x6b6c50],
      [-0.2, -0.24, 0.14, 0.11, 0.11, 0x54563f],
    ],
    { cell: "cloth" },
  );
  s.loft(
    [
      [-0.052, -0.068, -0.158, 0.073, 0.071],
      [-0.061, -0.077, -0.141, 0.076, 0.074],
    ],
    { cell: "webbing", tint: 0x3b3d33 },
  );
  return s;
}

export function weapon() {
  const g = new T.Group();
  g.name = "weapon";
  g.add(
    mesh("body", shared("body", () => frameSculpt().geometry())),
    mesh("magazine", shared("magazine", () => magazineSculpt().geometry(...MAGAZINE)), ...MAGAZINE),
    mesh("bolt", shared("bolt", () => boltSculpt().geometry(...BOLT)), ...BOLT),
    mesh("handR", shared("handR", () => handSculpt(1).geometry(0, -0.07, 0.04)), 0, -0.07, 0.04),
    mesh("handL", shared("handL", () => handSculpt(-1).geometry(0, -0.03, -0.245)), 0, -0.03, -0.245),
  );
  const muzzle = new T.Object3D();
  muzzle.name = "muzzle";
  muzzle.position.set(...MUZZLE);
  g.add(muzzle);
  return g;
}

// ---- Sentinelle. Fronte +Z, piedi a y = 0, 1,8 m. La sinistra anatomica è +X.
const LOOKS = [
    { coat: 0x7b7658, trousers: 0x4a4f4b, vest: 0x3a4036, head: "helmet" },
    { coat: 0x5f7378, trousers: 0x4b4438, vest: 0x3f3a30, head: "hood" },
    { coat: 0x80684e, trousers: 0x41494c, vest: 0x363d3e, head: "cap" },
  ],
  SHOULDER = [0.27, 1.385, 0],
  HIP = [0.125, 0.86, 0],
  RIFLE = [-0.1, 1.24, 0.235],
  shade = (hex, k) => new T.Color(hex).multiplyScalar(k),
  MUD = 0x4d4335;

function torsoSculpt({ coat, trousers, vest }) {
  const s = new Sculpt();
  s.loft(
    [
      [0, 0.8, 0, 0.3, 0.2, trousers],
      [0, 0.92, 0, 0.37, 0.25, trousers],
    ],
    { sides: 8, cell: "cloth" },
  );
  // Giacca: orlo svasato e più sporco
  s.loft(
    [
      [0, 0.8, 0, 0.42, 0.3, shade(coat, 0.5)],
      [0, 0.98, 0, 0.38, 0.26, shade(coat, 0.8)],
      [0, 1.2, 0, 0.44, 0.28, coat],
      [0, 1.4, 0, 0.44, 0.25, coat],
      [0, 1.47, -0.01, 0.22, 0.18, shade(coat, 0.85)],
    ],
    { sides: 8, cell: "cloth" },
  );
  s.loft(
    [
      [0, 0.94, 0, 0.405, 0.285],
      [0, 0.985, 0, 0.4, 0.28],
    ],
    { sides: 8, cell: "webbing", tint: 0x4a3a2a },
  );
  // Corpetto con piastra, spallacci e tasche
  s.block(0, 1.2, 0.145, 0.32, 0.33, 0.05, { cell: "webbing", tint: vest, low: shade(vest, 0.7), taper: 0.9 });
  s.block(0, 1.2, -0.145, 0.32, 0.33, 0.05, { cell: "webbing", tint: vest, low: shade(vest, 0.7), taper: 0.9 });
  for (const x of [-0.125, 0.125])
    s.block(x, 1.395, 0, 0.055, 0.05, 0.27, { cell: "webbing", tint: vest });
  for (const x of [-0.105, 0, 0.105])
    s.block(x, 1.09, 0.185, 0.088, 0.13, 0.05, { cell: "webbing", tint: shade(vest, 1.35), low: vest });
  s.block(0.15, 0.93, 0.13, 0.09, 0.11, 0.07, { cell: "polymer", tint: 0x4a4438 });
  // Radio sul petto e zaino piatto
  s.block(0.1, 1.31, 0.18, 0.05, 0.1, 0.03, { cell: "polymer", tint: DARK });
  s.block(0.118, 1.4, 0.18, 0.008, 0.11, 0.008, { cell: "plain", tint: DARK });
  s.block(0, 1.2, -0.205, 0.27, 0.3, 0.09, { cell: "cloth", tint: shade(vest, 1.5), low: vest, taper: 0.86 });
  s.block(0, 1.27, -0.253, 0.15, 0.05, 0.012, { cell: "tape", tint: ORANGE });
  return s.widen(1.17, 1.22);
}

function headSculpt({ coat, head }) {
  const s = new Sculpt();
  s.loft(
    [
      [0, 1.44, -0.005, 0.14, 0.14, 0x2c3032],
      [0, 1.53, 0.005, 0.18, 0.2, 0x363b3d],
      [0, 1.64, 0.01, 0.21, 0.235, 0x363b3d],
      [0, 1.75, 0, 0.16, 0.18, 0x2c3032],
    ],
    { sides: 8, cell: "knit" },
  );
  // Fessura degli occhi e lenti
  s.block(0, 1.628, 0.12, 0.15, 0.048, 0.02, { cell: "plain", tint: 0x8d6a52 });
  for (const x of [-0.037, 0.037])
    s.block(x, 1.628, 0.133, 0.056, 0.036, 0.012, { cell: "plain", tint: 0x0f1517 });
  const ring = (y, w, d, h = 0.05, z = 0) =>
    s.loft(
      [
        [0, y, z, w, d],
        [0, y + h, z, w * 0.985, d * 0.985],
      ],
      { sides: 8, cell: "tape", tint: ORANGE },
    );
  if (head === "helmet") {
    s.loft(
      [
        [0, 1.655, -0.01, 0.285, 0.315, 0x46504a],
        [0, 1.74, -0.012, 0.26, 0.29, 0x4f5a53],
        [0, 1.795, -0.012, 0.13, 0.15, 0x4f5a53],
      ],
      { sides: 8, cell: "metal" },
    );
    ring(1.678, 0.29, 0.32, 0.048, -0.01);
  } else if (head === "hood") {
    s.loft(
      [
        [0, 1.43, -0.03, 0.27, 0.24, shade(coat, 0.7)],
        [0, 1.56, -0.045, 0.275, 0.235, coat],
        [0, 1.71, -0.035, 0.265, 0.26, coat],
        [0, 1.795, -0.03, 0.13, 0.15, shade(coat, 0.9)],
      ],
      { sides: 8, cell: "cloth" },
    );
    ring(1.672, 0.278, 0.275, 0.048, -0.025);
  } else {
    s.loft(
      [
        [0, 1.675, -0.005, 0.245, 0.265, 0x3e4643],
        [0, 1.77, -0.01, 0.25, 0.265, 0x4a534f],
        [0, 1.8, -0.01, 0.18, 0.19, 0x4a534f],
      ],
      { sides: 8, cell: "cloth" },
    );
    s.block(0, 1.683, 0.16, 0.18, 0.014, 0.1, { cell: "polymer", tint: 0x3e4643, rot: [0.2, 0, 0] });
    ring(1.692, 0.256, 0.276, 0.046, -0.007);
  }
  return s.widen(1.17, 1.14);
}

function legSculpt(side, { trousers }) {
  const s = new Sculpt(1.24),
    x = side * HIP[0];
  s.loft(
    [
      [x * 0.95, 0.88, 0, 0.19, 0.21, trousers],
      [x, 0.68, 0.005, 0.18, 0.2, trousers],
      [x * 1.08, 0.47, 0.018, 0.145, 0.16, shade(trousers, 0.85)],
      [x * 1.12, 0.28, -0.005, 0.145, 0.165, shade(trousers, 0.75)],
      [x * 1.14, 0.14, -0.012, 0.125, 0.135, MUD],
    ],
    { cell: "cloth" },
  );
  s.block(x * 1.08, 0.485, 0.112, 0.145, 0.15, 0.036, { cell: "polymer", tint: 0x33393a, taper: 0.82 });
  // Tascone, solo a destra: rompe la simmetria
  if (side < 0) s.block(x * 1.9, 0.64, 0.01, 0.045, 0.15, 0.12, { cell: "webbing", tint: shade(trousers, 1.2) });
  s.loft(
    [
      [x * 1.14, 0.06, -0.012, 0.135, 0.15, 0x6b5c49],
      [x * 1.14, 0.21, -0.012, 0.13, 0.142, 0x4a443c],
    ],
    { cell: "boot" },
  );
  s.block(x * 1.16, 0.055, 0.035, 0.155, 0.11, 0.3, { cell: "boot", tint: 0x6b5c49, taper: 0.86 });
  return s;
}

// Fucile delle guardie: stesso disegno, poche facce, incorporato nel braccio destro
function carriedSculpt() {
  const s = new Sculpt();
  s.block(0, 0.012, -0.035, 0.056, 0.085, 0.29, { cell: "stamped", tint: PETROL, low: DARK });
  s.loft(
    [
      [0, 0.006, -0.178, 0.058, 0.066],
      [0, 0.006, -0.35, 0.048, 0.052],
    ],
    { cell: "wood", tint: WOOD },
  );
  s.loft(
    [
      [0, 0.014, -0.34, 0.024, 0.024],
      [0, 0.014, -0.47, 0.03, 0.03],
    ],
    { sides: 4, tint: STEEL },
  );
  s.block(0, 0.07, -0.387, 0.012, 0.07, 0.014, { tint: DARK });
  s.block(0, 0.085, 0.062, 0.028, 0.036, 0.016, { tint: DARK });
  s.loft(
    [
      [0, -0.03, -0.105, 0.032, 0.062],
      [0, -0.19, -0.152, 0.032, 0.058],
    ],
    { sides: 4, cell: "webbing", tint: 0x6f4a35 },
  );
  s.block(0, -0.07, 0.038, 0.036, 0.1, 0.045, { cell: "polymer", tint: DARK, rot: [-0.3, 0, 0] });
  s.block(0, -0.015, 0.18, 0.022, 0.05, 0.16, { cell: "metal", tint: STEEL });
  s.block(0, -0.03, 0.262, 0.04, 0.11, 0.02, { cell: "polymer", tint: DARK });
  return s;
}

function armSculpt(side, { coat }) {
  const s = new Sculpt(1.2),
    [sx, sy] = SHOULDER,
    x = side * sx,
    [gx, gy, gz] = RIFLE,
    elbow = side > 0 ? [0.35, 1.13, 0.13] : [-0.37, 1.12, 0.01],
    hand = side > 0 ? [gx + 0.02, gy - 0.035, gz + 0.25] : [gx - 0.01, gy - 0.07, gz - 0.035],
    mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    top = [x, sy, 0],
    wrist = mix(elbow, hand, 0.8);
  s.loft(
    [
      [x * 0.86, sy + 0.035, 0, 0.13, 0.15, coat],
      [...mix(top, elbow, 0.25), 0.15, 0.155, coat],
      [...elbow, 0.12, 0.125, shade(coat, 0.8)],
      [...wrist, 0.088, 0.09, shade(coat, 0.65)],
    ],
    { cell: "cloth" },
  );
  // Fascia arancio al braccio
  s.loft(
    [
      [...mix(top, elbow, 0.36), 0.163, 0.168],
      [...mix(top, elbow, 0.64), 0.152, 0.157],
    ],
    { cell: "tape", tint: ORANGE },
  );
  s.loft(
    [
      [...mix(elbow, hand, 0.74), 0.082, 0.082, 0x33372f],
      [...hand, 0.085, 0.09, GLOVE],
      [...mix(elbow, hand, 1.14), 0.06, 0.065, GLOVE],
    ],
    { cell: "glove" },
  );
  if (side < 0)
    s.add(
      carriedSculpt(),
      new T.Matrix4().makeRotationY(Math.PI).setPosition(gx, gy, gz),
    );
  return s;
}

function shadowMesh() {
  const g = shared("shadow", () => {
      const disc = new T.CircleGeometry(0.42, 10).rotateX(-Math.PI / 2),
        c = new Float32Array(disc.attributes.position.count * 4);
      for (let i = 0; i < c.length; i += 4) c[i + 3] = i ? 0 : 0.62;
      return disc.setAttribute("color", new T.BufferAttribute(c, 4));
    }),
    m = shared(
      "shade",
      () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    ),
    disc = new T.Mesh(g, m);
  disc.name = "shadow";
  disc.position.y = 0.022;
  disc.renderOrder = 3;
  disc.raycast = () => {}; // decorativa: un colpo a terra non ferisce la guardia
  return disc;
}

let recruits = 0;
export function guard() {
  const g = new T.Group(),
    n = recruits++ % LOOKS.length,
    look = LOOKS[n],
    piece = (name, make, pivot = [0, 0, 0]) =>
      mesh(name, shared(name + n, () => make().geometry(...pivot)), ...pivot),
    at = ([x, y, z], side) => [x * side, y, z];
  g.name = "guard";
  g.add(
    piece("torso", () => torsoSculpt(look)),
    piece("head", () => headSculpt(look), [0, 1.47, 0]),
    piece("armL", () => armSculpt(1, look), at(SHOULDER, 1)),
    piece("armR", () => armSculpt(-1, look), at(SHOULDER, -1)),
    piece("legL", () => legSculpt(1, look), at(HIP, 1)),
    piece("legR", () => legSculpt(-1, look), at(HIP, -1)),
    shadowMesh(),
  );
  return g;
}
