// SKS. Canna verso −Z, origine al polso del calcio, linea di mira y = 0,104.
import { Sculpt } from "./sculpt.js?v=16";
import { DARK, GLOVE, GLOVE_DARK, ORANGE, STEEL, TAPE, digit, sleeve } from "./palette.js";

const BLUED = 0x59626b,
  STOCK = 0x87603f,
  WORN = 0x64452d,
  BORE = 0.026,
  SIGHT = 0.104;

export const pivots = {
  magazine: [0, -0.03, -0.11],
  bolt: [0, 0.05, -0.064],
  muzzle: [0, BORE, -0.64],
  ejection: [0.019, 0.06, -0.066],
  clip: [0, 0.066, -0.036],
  handR: [0, -0.02, 0.05],
  handL: [0, -0.03, -0.29],
};

export function body() {
  const s = new Sculpt();
  // Calcio e astina in un solo pezzo di legno segnato
  s.loft(
    [
      [0, -0.054, 0.286, 0.037, 0.116, WORN],
      [0, -0.047, 0.2, 0.037, 0.098, STOCK],
      [0, -0.031, 0.112, 0.035, 0.062, STOCK],
      [0, -0.018, 0.052, 0.036, 0.046, WORN],
      [0, -0.005, -0.002, 0.048, 0.05, STOCK],
      [0, -0.006, -0.17, 0.052, 0.054, STOCK],
      [0, 0, -0.3, 0.047, 0.046, STOCK],
      [0, 0.004, -0.405, 0.039, 0.036, WORN],
    ],
    { sides: 8, cell: "oldwood" },
  );
  s.block(0, -0.054, 0.291, 0.039, 0.12, 0.009, { cell: "blued", tint: STEEL });
  // Riparazione da campo e filo arancio
  s.loft(
    [
      [0, -0.044, 0.182, 0.0395, 0.097],
      [0, -0.037, 0.145, 0.0385, 0.08],
    ],
    { sides: 8, cell: "tape", tint: TAPE },
  );
  s.loft(
    [
      [0, -0.0365, 0.143, 0.04, 0.08],
      [0, -0.0355, 0.136, 0.04, 0.078],
    ],
    { sides: 8, cell: "tape", tint: 0xc8642a },
  );
  // Castello, coperchio posteriore, vano di alimentazione, anello frontale
  s.block(0, 0.034, -0.05, 0.038, 0.036, 0.21, { cell: "stamped", tint: BLUED, low: DARK });
  s.loft(
    [
      [0, 0.047, 0.066, 0.03, 0.024, STEEL],
      [0, 0.05, 0.05, 0.037, 0.033, BLUED],
      [0, 0.05, -0.021, 0.037, 0.033, BLUED],
    ],
    { sides: 8, cell: "blued" },
  );
  s.block(0, 0.0525, -0.066, 0.022, 0.002, 0.086, { cell: "plain", tint: 0x0b0e10 });
  s.block(0, 0.04, -0.18, 0.031, 0.036, 0.062, { cell: "blued", tint: DARK });
  s.block(0, 0.049, -0.133, 0.038, 0.034, 0.044, { cell: "blued", tint: BLUED });
  // Ponticello e grilletto
  s.block(0, -0.055, -0.03, 0.012, 0.005, 0.066, { cell: "blued", tint: BLUED });
  s.block(0, -0.042, -0.061, 0.012, 0.028, 0.006, { cell: "blued", tint: BLUED });
  s.block(0, -0.041, 0.003, 0.012, 0.026, 0.006, { cell: "blued", tint: BLUED, rot: [-0.3, 0, 0] });
  s.block(0, -0.04, -0.026, 0.007, 0.024, 0.007, { cell: "blued", tint: STEEL, rot: [0.3, 0, 0] });
  // Copricanna, tubo e blocco del gas
  s.loft(
    [
      [0, 0.043, -0.205, 0.038, 0.044, WORN],
      [0, 0.043, -0.225, 0.04, 0.047, STOCK],
      [0, 0.042, -0.385, 0.034, 0.044, STOCK],
    ],
    { sides: 8, cell: "oldwood" },
  );
  s.loft(
    [
      [0, 0.049, -0.38, 0.02, 0.02],
      [0, 0.049, -0.425, 0.02, 0.02],
    ],
    { sides: 6, cell: "blued", tint: BLUED },
  );
  s.block(0, 0.036, -0.424, 0.025, 0.046, 0.03, { cell: "blued", tint: BLUED });
  s.loft(
    [
      [0, BORE, -0.4, 0.019, 0.019],
      [0, BORE, -0.58, 0.017, 0.017],
      [0, BORE, pivots.muzzle[2], 0.0165, 0.0165],
    ],
    { sides: 6, cell: "blued", tint: STEEL },
  );
  s.loft(
    [
      [0, BORE, pivots.muzzle[2] + 0.001, 0.009, 0.009],
      [0, BORE, pivots.muzzle[2] - 0.0006, 0.009, 0.009],
    ],
    { sides: 6, cell: "plain", tint: 0x050607 },
  );
  // Baionetta ripiegata: la firma della sagoma
  s.block(0, 0.004, -0.578, 0.018, 0.036, 0.026, { cell: "blued", tint: DARK });
  s.loft(
    [
      [0, -0.003, -0.57, 0.007, 0.018],
      [0, -0.005, -0.42, 0.007, 0.016],
      [0, -0.006, -0.385, 0.003, 0.005],
    ],
    { sides: 4, cell: "metal", tint: 0x9aa3a6 },
  );
  // Alzo a tangente con tacca larga 13 mm
  s.block(0, 0.069, -0.19, 0.022, 0.014, 0.07, { cell: "blued", tint: DARK });
  s.block(0, 0.08, -0.185, 0.013, 0.008, 0.055, { cell: "rail", tint: BLUED, rot: [-0.08, 0, 0] });
  s.block(0, 0.087, -0.162, 0.03, 0.011, 0.007, { cell: "plain", tint: 0x14181a });
  for (const x of [-0.0108, 0.0108])
    s.block(x, (0.092 + SIGHT) / 2, -0.162, 0.0084, SIGHT - 0.092, 0.007, {
      cell: "plain",
      tint: 0x14181a,
    });
  // Mirino in anello protettivo
  s.block(0, 0.054, -0.605, 0.013, 0.048, 0.026, { cell: "blued", tint: DARK });
  s.block(0, 0.09, -0.605, 0.0042, 0.028, 0.004, { cell: "plain", tint: 0x14181a });
  s.block(0, SIGHT - 0.003, -0.6028, 0.0046, 0.006, 0.0014, { cell: "plain", tint: ORANGE });
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    s.block(Math.cos(a) * 0.0165, 0.0955 + Math.sin(a) * 0.0165, -0.605, 0.003, 0.0143, 0.02, {
      cell: "plain",
      tint: 0x20262a,
      rot: [0, 0, a],
    });
  }
  return s;
}

// Otturatore con guida per la lastrina e manetta a destra: arretra lungo +Z.
export function bolt() {
  const s = new Sculpt();
  s.loft(
    [
      [0, 0.05, -0.022, 0.032, 0.027],
      [0, 0.05, -0.11, 0.032, 0.027],
    ],
    { sides: 8, cell: "metal", tint: 0x8b949a },
  );
  for (const x of [-0.0095, 0.0095])
    s.block(x, 0.0675, -0.034, 0.005, 0.012, 0.011, { cell: "blued", tint: STEEL });
  s.loft(
    [
      [0.012, 0.05, -0.092, 0.011, 0.011],
      [0.042, 0.053, -0.092, 0.012, 0.012],
      [0.05, 0.054, -0.092, 0.015, 0.015],
    ],
    { sides: 6, cell: "metal", tint: 0xa9b1b3 },
  );
  return s;
}

// Serbatoio fisso sotto il castello.
export function magazine() {
  const s = new Sculpt();
  s.loft(
    [
      [0, -0.024, -0.118, 0.037, 0.098, BLUED],
      [0, -0.06, -0.112, 0.035, 0.086, BLUED],
      [0, -0.084, -0.094, 0.03, 0.044, DARK],
    ],
    { sides: 4, cell: "blued" },
  );
  s.block(0, -0.04, -0.066, 0.016, 0.022, 0.008, { cell: "blued", tint: STEEL });
  return s;
}

// Lastrina da dieci colpi, cartucce orizzontali verso −Z.
export function clip() {
  const s = new Sculpt(),
    [, y, z] = pivots.clip;
  s.block(0, y + 0.054, z + 0.001, 0.013, 0.112, 0.004, { cell: "metal", tint: 0x8b949a });
  for (let i = 0; i < 10; i++) {
    const x = i % 2 ? 0.0028 : -0.0028,
      h = y + 0.005 + i * 0.0108;
    s.loft(
      [
        [x, h, z - 0.001, 0.0104, 0.0104, 0xb98a45],
        [x, h, z - 0.036, 0.0096, 0.0096, 0xc79a4e],
        [x, h, z - 0.042, 0.0072, 0.0072, 0xb06a3a],
        [x, h, z - 0.058, 0.002, 0.002, 0xb06a3a],
      ],
      { sides: 5, cell: "plain" },
    );
  }
  return s;
}

export function handR() {
  const s = new Sculpt();
  s.loft(
    [
      [0.022, -0.026, 0.1, 0.036, 0.05, GLOVE_DARK],
      [0.026, -0.022, 0.068, 0.032, 0.054, GLOVE],
      [0.028, -0.026, 0.026, 0.02, 0.046, GLOVE],
    ],
    { cell: "leather" },
  );
  for (let i = 0; i < 3; i++) {
    const z = 0.026 + i * 0.0195,
      y = -0.044 - i * 0.003;
    digit(
      s,
      [
        [0.03, y + 0.012, z],
        [0.015, y - 0.007, z],
        [-0.013, y - 0.007, z],
        [-0.0265, y + 0.014, z - 0.002],
      ],
      0.0095,
      i % 2 ? GLOVE_DARK : GLOVE,
    );
  }
  // Pollice sopra il polso del calcio, indice sul grilletto
  digit(s, [[0.02, 0.004, 0.088], [-0.012, 0.0105, 0.07], [-0.0265, -0.002, 0.034]], 0.0098);
  digit(s, [[0.031, -0.028, 0.03], [0.0315, -0.034, -0.008], [0.01, -0.041, -0.032]], 0.0088);
  sleeve(s, [
    [0.024, -0.034, 0.1],
    [0.044, -0.066, 0.142],
    [0.132, -0.23, 0.36],
  ]);
  return s;
}

// Sinistra sotto l'astina, davanti al serbatoio.
export function handL() {
  const s = new Sculpt();
  s.loft(
    [
      [-0.012, -0.04, -0.236, 0.054, 0.028, GLOVE_DARK],
      [-0.006, -0.036, -0.27, 0.054, 0.022, GLOVE],
      [-0.002, -0.034, -0.336, 0.044, 0.02, GLOVE],
    ],
    { cell: "leather" },
  );
  for (let i = 0; i < 4; i++) {
    const z = -0.262 - i * 0.0195;
    digit(
      s,
      [
        [0.008, -0.036, z],
        [0.027, -0.026, z],
        [0.0325, -0.006, z],
        [0.0275, 0.016, z],
      ],
      0.0094,
      i % 2 ? GLOVE_DARK : GLOVE,
    );
  }
  digit(s, [[-0.026, -0.03, -0.25], [-0.0325, -0.008, -0.276], [-0.0285, 0.016, -0.312]], 0.0098);
  sleeve(s, [
    [-0.016, -0.044, -0.238],
    [-0.046, -0.072, -0.19],
    [-0.2, -0.25, 0.1],
  ]);
  return s;
}

export function carried() {
  const s = new Sculpt();
  s.loft(
    [
      [0, -0.054, 0.286, 0.042, 0.118, WORN],
      [0, -0.031, 0.112, 0.04, 0.066, STOCK],
      [0, -0.012, 0.03, 0.044, 0.05, STOCK],
      [0, -0.004, -0.17, 0.056, 0.058, STOCK],
      [0, 0.004, -0.405, 0.044, 0.04, WORN],
    ],
    { cell: "oldwood" },
  );
  s.block(0, 0.044, -0.045, 0.04, 0.046, 0.215, { cell: "blued", tint: 0x6d7880, low: DARK });
  s.block(0, 0.043, -0.295, 0.038, 0.046, 0.18, { cell: "oldwood", tint: STOCK });
  s.block(0, 0.038, -0.424, 0.028, 0.05, 0.03, { cell: "blued", tint: BLUED });
  s.loft(
    [
      [0, BORE, -0.4, 0.024, 0.024],
      [0, BORE, -0.64, 0.022, 0.022],
    ],
    { sides: 4, cell: "blued", tint: STEEL },
  );
  s.block(0, -0.004, -0.49, 0.01, 0.02, 0.19, { cell: "metal", tint: 0x9aa3a6 });
  s.block(0, 0.068, -0.605, 0.022, 0.07, 0.02, { cell: "blued", tint: DARK });
  s.block(0, 0.084, -0.17, 0.026, 0.034, 0.05, { cell: "blued", tint: DARK });
  s.loft(
    [
      [0, -0.024, -0.118, 0.04, 0.1],
      [0, -0.086, -0.096, 0.034, 0.05],
    ],
    { sides: 4, cell: "blued", tint: BLUED },
  );
  s.block(0.036, 0.053, -0.092, 0.036, 0.013, 0.013, { cell: "metal", tint: 0xa9b1b3 });
  return s;
}
