// Scheletro comune delle guardie: perni, prese delle armi, tinte.
import * as T from "../vendor/three.module.min.js";
import { Sculpt } from "./sculpt.js?v=16";
import { DARK, PETROL, STEEL, WOOD } from "./palette.js";
import * as pm from "./makarov.js?v=16";
import * as sks from "./sks.js?v=16";

export const shade = (hex, k) => new T.Color(hex).multiplyScalar(k),
  MUD = 0x4d4335;

export const SHOULDER = [0.27, 1.385, 0],
  HIP = [0.125, 0.86, 0],
  RIFLE = [-0.1, 1.24, 0.235],
  // Presa delle guardie: origine dell'arma, gomiti e mani rispetto all'origine, scala
  HOLDS = [
    {
      grip: RIFLE,
      elbows: [[0.35, 1.13, 0.13], [-0.37, 1.12, 0.01]],
      hands: [[0.02, -0.035, 0.25], [-0.01, -0.07, -0.035]],
      scale: 1,
      carried: carriedSculpt,
    },
    {
      // Due mani davanti al petto; arma al 135% per restare leggibile nella nebbia
      grip: [-0.02, 1.31, 0.46],
      elbows: [[0.36, 1.13, 0.17], [-0.36, 1.13, 0.17]],
      hands: [[0.045, -0.03, -0.015], [-0.02, 0, -0.045]],
      scale: 1.35,
      carried: pm.carried,
    },
    {
      grip: [-0.1, 1.25, 0.21],
      elbows: [[0.35, 1.13, 0.17], [-0.38, 1.12, -0.01]],
      hands: [[0.015, -0.04, 0.3], [-0.015, -0.035, -0.05]],
      scale: 1,
      carried: sks.carried,
    },
  ];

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
