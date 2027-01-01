// Makarov PM. Canna verso −Z, origine nella parte bassa dell'impugnatura.
// Proporzioni reali aumentate del 15%: leggibile a 320 righe senza sembrare un giocattolo.
import { Sculpt } from "./sculpt.js?v=16";
import { DARK, GLOVE, GLOVE_DARK, ORANGE, STEEL, digit, sleeve } from "./palette.js";

const BLUED = 0x59626b,
  GRIP = 0x8a4a2c,
  BORE = 0.074, // 30 mm sotto la mira: il silenziatore (raggio 25 mm) non copre il bersaglio
  SIGHT = 0.104;

export const pivots = {
  magazine: [0, 0.004, 0.036],
  bolt: [0, BORE, -0.035],
  muzzle: [0, BORE, -0.129],
  ejection: [0.017, 0.084, -0.03],
  handR: [0, 0.005, 0.04],
  handL: [-0.02, 0, 0],
};

export function body() {
  const s = new Sculpt();
  // Fusto, ponticello, grilletto
  s.block(0, 0.049, 0.006, 0.025, 0.016, 0.092, { cell: "blued", tint: BLUED, low: DARK });
  // Il ponticello sale fino al carrello e ne prosegue la linea
  s.loft(
    [
      [0, 0.056, -0.066, 0.02, 0.026],
      [0, 0.034, -0.056, 0.013, 0.011],
      [0, 0.016, -0.046, 0.012, 0.008],
      [0, 0.009, -0.028, 0.012, 0.007],
      [0, 0.012, 0.01, 0.012, 0.007],
    ],
    { sides: 4, cell: "blued", tint: BLUED },
  );
  s.loft(
    [
      [0, 0.044, -0.016, 0.007, 0.008],
      [0, 0.028, -0.023, 0.007, 0.007],
      [0, 0.018, -0.02, 0.006, 0.006],
    ],
    { sides: 4, cell: "blued", tint: STEEL },
  );
  // Codolo e cane
  s.block(0, 0.052, 0.054, 0.022, 0.011, 0.024, { cell: "blued", tint: BLUED, rot: [-0.3, 0, 0] });
  s.block(0, 0.076, 0.059, 0.008, 0.02, 0.009, { cell: "blued", tint: STEEL, rot: [0.45, 0, 0] });
  // Impugnatura: telaio scuro, guancette brune che avvolgono il dorso
  s.loft(
    [
      [0, 0.046, 0.022, 0.024, 0.046],
      [0, -0.036, 0.044, 0.024, 0.046],
    ],
    { sides: 4, cell: "blued", tint: DARK },
  );
  s.loft(
    [
      [0, 0.043, 0.029, 0.031, 0.038],
      [0, 0.004, 0.04, 0.035, 0.042],
      [0, -0.034, 0.05, 0.034, 0.042],
    ],
    { sides: 8, cell: "bakelite", tint: GRIP },
  );
  for (const x of [-0.0178, 0.0178])
    s.block(x, 0.004, 0.04, 0.002, 0.008, 0.008, { cell: "plain", tint: 0x8f8a7c });
  // Canna fissa, visibile quando il carrello arretra
  s.loft(
    [
      [0, BORE, 0, 0.014, 0.014],
      [0, BORE, pivots.muzzle[2], 0.0145, 0.0145],
    ],
    { sides: 6, cell: "blued", tint: STEEL },
  );
  s.loft(
    [
      [0, BORE, pivots.muzzle[2] + 0.001, 0.008, 0.008],
      [0, BORE, pivots.muzzle[2] - 0.0006, 0.008, 0.008],
    ],
    { sides: 6, cell: "plain", tint: 0x050607 },
  );
  return s;
}

// Carrello con mire solidali: arretra lungo +Z.
export function bolt() {
  const s = new Sculpt();
  s.loft(
    [
      [0, 0.0755, 0.053, 0.0285, 0.04, BLUED],
      [0, 0.0755, -0.113, 0.0285, 0.04, BLUED],
      [0, 0.0755, -0.1235, 0.0235, 0.034, STEEL],
    ],
    { sides: 8, cell: "blued" },
  );
  // Fianchi piatti: arrivano alla volata, senza gradini
  s.block(0, 0.069, -0.031, 0.0292, 0.027, 0.166, { cell: "blued", tint: BLUED, low: DARK });
  s.block(0, 0.073, 0.036, 0.0302, 0.03, 0.022, { cell: "rail", tint: BLUED });
  s.block(0.0146, 0.084, -0.03, 0.0015, 0.013, 0.036, { cell: "plain", tint: 0x101417 });
  // Sicura a sinistra
  s.block(-0.0162, 0.082, 0.032, 0.004, 0.007, 0.024, { cell: "blued", tint: 0x8b949a, rot: [0.3, 0, 0] });
  // Bindella antiriflesso e mire
  s.block(0, 0.0962, -0.034, 0.009, 0.002, 0.132, { cell: "rail", tint: DARK });
  s.block(0, 0.0965, 0.042, 0.021, 0.004, 0.012, { cell: "blued", tint: DARK });
  for (const x of [-0.0083, 0.0083])
    s.block(x, 0.101, 0.042, 0.0072, 0.006, 0.009, { cell: "plain", tint: 0x14181a });
  s.block(0, 0.099, -0.106, 0.0038, 0.01, 0.009, { cell: "plain", tint: 0x14181a });
  s.block(0, SIGHT - 0.0025, -0.1012, 0.004, 0.005, 0.0012, { cell: "plain", tint: ORANGE });
  return s;
}

export function magazine() {
  const s = new Sculpt();
  s.loft(
    [
      [0, 0.034, 0.028, 0.018, 0.03],
      [0, -0.04, 0.0475, 0.018, 0.03],
    ],
    { sides: 4, cell: "blued", tint: 0x7d868b },
  );
  // Fondello sporgente: l'unica parte visibile a caricatore inserito
  s.block(0, -0.042, 0.046, 0.03, 0.007, 0.052, { cell: "blued", tint: STEEL, rot: [-0.25, 0, 0] });
  s.loft(
    [
      [0, 0.036, 0.036, 0.0095, 0.0095, 0xc79a4e],
      [0, 0.04, 0.014, 0.0085, 0.0085, 0xb06a3a],
    ],
    { sides: 6, cell: "plain" },
  );
  return s;
}

export function handR() {
  const s = new Sculpt();
  // Dorso e palmo dietro l'impugnatura
  s.loft(
    [
      [0.014, -0.036, 0.074, 0.044, 0.032, GLOVE_DARK],
      [0.014, 0, 0.066, 0.05, 0.036, GLOVE],
      [0.008, 0.036, 0.057, 0.04, 0.028, GLOVE],
    ],
    { cell: "leather" },
  );
  for (let i = 0; i < 3; i++) {
    const y = 0.014 - i * 0.0185,
      front = 0.008 + i * 0.0045;
    digit(
      s,
      [
        [0.03, y, front + 0.045],
        [0.0265, y, front + 0.004],
        [0.004, y - 0.001, front - 0.0035],
        [-0.024, y - 0.001, front + 0.012],
      ],
      0.0094,
      i % 2 ? GLOVE_DARK : GLOVE,
    );
  }
  // Indice lungo il fusto, fuori dal grilletto
  digit(s, [[0.027, 0.032, 0.05], [0.024, 0.037, 0.008], [0.0195, 0.036, -0.036]], 0.0088);
  digit(s, [[0.012, 0.04, 0.066], [-0.018, 0.043, 0.048], [-0.0215, 0.046, 0.01]], 0.0094);
  sleeve(s, [
    [0.02, -0.02, 0.08],
    [0.034, -0.044, 0.122],
    [0.112, -0.176, 0.36],
  ]);
  return s;
}

// Sinistra chiusa sopra le dita della destra, pollice in avanti.
export function handL() {
  const s = new Sculpt();
  s.loft(
    [
      [-0.036, -0.044, 0.042, 0.026, 0.052, GLOVE_DARK],
      [-0.04, -0.004, 0.032, 0.026, 0.06, GLOVE],
      [-0.034, 0.03, 0.026, 0.022, 0.046, GLOVE],
    ],
    { cell: "leather" },
  );
  for (let i = 0; i < 4; i++) {
    const y = 0.005 - i * 0.0178,
      front = -0.0085 + i * 0.0045;
    digit(
      s,
      [
        [-0.039, y, front + 0.03],
        [-0.025, y, front + 0.001],
        [0.018, y, front - 0.0015],
        [0.036, y, front + 0.018],
      ],
      0.009,
      i % 2 ? GLOVE_DARK : GLOVE,
    );
  }
  digit(s, [[-0.036, 0.026, 0.034], [-0.027, 0.042, 0.004], [-0.0205, 0.046, -0.034]], 0.009);
  sleeve(s, [
    [-0.044, -0.026, 0.05],
    [-0.07, -0.052, 0.096],
    [-0.19, -0.2, 0.34],
  ]);
  return s;
}

// Versione delle guardie: stessa sagoma, un quinto delle facce.
export function carried() {
  const s = new Sculpt();
  s.block(0, 0.075, -0.035, 0.03, 0.041, 0.176, { cell: "blued", tint: 0x6d7880, low: DARK });
  s.block(0, 0.049, 0.006, 0.025, 0.016, 0.092, { cell: "blued", tint: BLUED });
  s.block(0, 0.03, -0.034, 0.012, 0.044, 0.05, { cell: "blued", tint: DARK });
  s.block(0, BORE, -0.126, 0.015, 0.015, 0.014, { cell: "blued", tint: STEEL });
  s.block(0, 0.1, -0.105, 0.007, 0.012, 0.014, { cell: "plain", tint: DARK });
  s.block(0, 0.1, 0.042, 0.022, 0.01, 0.012, { cell: "plain", tint: DARK });
  s.loft(
    [
      [0, 0.045, 0.028, 0.034, 0.046],
      [0, -0.04, 0.05, 0.036, 0.05],
    ],
    { sides: 4, cell: "bakelite", tint: GRIP },
  );
  return s;
}
