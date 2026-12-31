// Colori comuni ad armi e uniformi.
import * as T from "../vendor/three.module.min.js";

export const STEEL = 0x4c5860,
  DARK = 0x2b3136,
  PETROL = 0x3f6670,
  WOOD = 0x9a5a34,
  GLOVE = 0x74604a,
  GLOVE_DARK = 0x695642,
  CUFF = 0x54473a,
  TAPE = 0xb9ab8c,
  // Oltre 1: la fascia resta satura anche in ombra e nella nebbia
  ORANGE = new T.Color(0xff6a14).multiplyScalar(2.6);

// Dito guantato: falangi esagonali fra punti consecutivi.
export function digit(s, points, r, tint = GLOVE) {
  for (let i = 1; i < points.length; i++) {
    const w = 2 * r * (1 - 0.06 * i);
    s.loft([[...points[i - 1], w * 1.04, w * 1.04], [...points[i], w, w]], { cell: "leather", tint });
  }
}

// Polso, manica e cinturino: parte finale comune delle mani guantate di A4.
export function sleeve(s, [wrist, cuff, elbow]) {
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  s.loft(
    [
      [...wrist, 0.052, 0.054, GLOVE],
      [...cuff, 0.053, 0.053, CUFF],
    ],
    { cell: "leather" },
  );
  s.loft(
    [
      [...mix(wrist, cuff, 0.85), 0.067, 0.067, 0x5e6047],
      [...mix(cuff, elbow, 0.26), 0.082, 0.083, 0x6b6c50],
      [...elbow, 0.107, 0.11, 0x54563f],
    ],
    { cell: "cloth" },
  );
  s.loft(
    [
      [...cuff, 0.072, 0.072],
      [...mix(cuff, elbow, 0.07), 0.075, 0.075],
    ],
    { cell: "webbing", tint: 0x3b3d33 },
  );
}
