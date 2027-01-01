// A5 · Specialisti e fazioni. Stessi perni, nomi e prese delle sentinelle di A3 e A4:
// cambia solo ciò che indossano. Fronte +Z, sinistra anatomica a +X.
import * as T from "../vendor/three.module.min.js";
import { Sculpt } from "./sculpt.js?v=16";
import { CUFF, DARK, GLOVE, ORANGE, STEEL, TAPE } from "./palette.js";
import { HIP, HOLDS, MUD, SHOULDER, shade } from "./rig.js?v=16";

// Tinte oltre 1: restano leggibili nella nebbia, come la fascia arancio.
const vivid = (hex, k) => new T.Color(hex).multiplyScalar(k),
  WHITE = vivid(0xf4f2ea, 1.5),
  SKY = vivid(0x58a6e8, 1.75),
  RED = vivid(0xe01a1a, 2.3),
  EMBER = vivid(0xff8a1c, 3.2),
  BLACK = 0x23272a,
  SKIN = 0xb98a68;

// ---- Mattoni comuni
function trunk(s, { coat, cell = "cloth", trousers, under = "cloth", belt = 0x4a3a2a, hem = 0.42 }) {
  s.loft(
    [
      [0, 0.8, 0, 0.3, 0.2, trousers],
      [0, 0.92, 0, 0.37, 0.25, trousers],
    ],
    { sides: 8, cell: under },
  );
  s.loft(
    [
      [0, 0.8, 0, hem, 0.3, shade(coat, 0.55)],
      [0, 0.98, 0, 0.38, 0.26, shade(coat, 0.82)],
      [0, 1.2, 0, 0.44, 0.28, coat],
      [0, 1.4, 0, 0.44, 0.25, coat],
      [0, 1.47, -0.01, 0.22, 0.18, shade(coat, 0.85)],
    ],
    { sides: 8, cell },
  );
  s.loft(
    [
      [0, 0.94, 0, 0.405, 0.285],
      [0, 0.985, 0, 0.4, 0.28],
    ],
    { sides: 8, cell: "webbing", tint: belt },
  );
}
function carrier(s, tint, { pouches = 3, depth = 0.05, cell = "webbing", light = 1.35 } = {}) {
  const low = shade(tint, 0.7);
  for (const z of [1, -1])
    s.block(0, 1.2, z * (0.12 + depth / 2), 0.32, 0.33, depth, { cell, tint, low, taper: 0.9 });
  for (const x of [-0.125, 0.125]) s.block(x, 1.395, 0, 0.055, 0.05, 0.27, { cell: "webbing", tint });
  for (let i = 0; i < pouches; i++)
    s.block((i - (pouches - 1) / 2) * 0.105, 1.09, 0.135 + depth, 0.088, 0.13, 0.05, {
      cell: "webbing",
      tint: shade(tint, light),
      low: tint,
    });
}
function face(s, tint, cell = "knit") {
  s.loft(
    [
      [0, 1.44, -0.005, 0.14, 0.14, shade(tint, 0.8)],
      [0, 1.53, 0.005, 0.18, 0.2, tint],
      [0, 1.64, 0.01, 0.21, 0.235, tint],
      [0, 1.75, 0, 0.16, 0.18, shade(tint, 0.8)],
    ],
    { sides: 8, cell },
  );
}
function goggles(s, y = 1.628, frame = 0x8d6a52, lens = 0x0f1517, z = 0.12) {
  s.block(0, y, z, 0.15, 0.048, 0.02, { cell: "plain", tint: frame });
  for (const x of [-0.037, 0.037])
    s.block(x, y, z + 0.013, 0.056, 0.036, 0.012, { cell: "plain", tint: lens });
}
function ring(s, y, w, d, tint, { h = 0.048, z = 0, cell = "tape" } = {}) {
  s.loft(
    [
      [0, y, z, w, d],
      [0, y + h, z, w * 0.985, d * 0.985],
    ],
    { sides: 8, cell, tint },
  );
}
function helmet(s, tint, cell = "metal", k = 1) {
  s.loft(
    [
      [0, 1.648, -0.01, 0.298 * k, 0.33 * k, shade(tint, 0.8)],
      [0, 1.672, -0.01, 0.283 * k, 0.313 * k, tint],
      [0, 1.742, -0.012, 0.26 * k, 0.29 * k, tint],
      [0, 1.797, -0.012, 0.13 * k, 0.15 * k, tint],
    ],
    { sides: 8, cell },
  );
  for (const x of [-0.108, 0.108])
    s.block(x, 1.585, 0.03, 0.012, 0.13, 0.02, { cell: "webbing", tint: DARK, rot: [0.3, 0, 0] });
}
const eyes = (s) => {
  for (const x of [-0.042, 0.042])
    s.block(x, 1.642, 0.1245, 0.034, 0.014, 0.008, { cell: "plain", tint: 0x1a1512 });
};

// ---- Ruoli. tint/cell descrivono gli arti, torso e head aggiungono i volumi.
export const roles = {
  recruit: {
    arm: { coat: 0xffffff, cell: "plaid", glove: 0x8d7355, band: ORANGE, sides: [-1], slim: true },
    leg: { trousers: 0x5d7690, cell: "denim", boot: 0x8d8a80, pads: false, pouch: false },
    torso(s) {
      trunk(s, { coat: 0xffffff, cell: "plaid", trousers: 0x5d7690, under: "denim", hem: 0.44 });
      // Felpa sotto la camicia aperta, cappuccio arrotolato
      s.block(0, 1.18, 0.132, 0.15, 0.5, 0.026, { cell: "cloth", tint: 0x9aa09a, low: 0x6f736e });
      s.loft(
        [
          [0, 1.41, -0.02, 0.33, 0.26, 0x7d837e],
          [0, 1.475, -0.03, 0.25, 0.21, 0x8d938d],
        ],
        { sides: 8, cell: "cloth" },
      );
      // Corazza di fortuna: cartello stradale legato con corda e nastro
      s.block(0.005, 1.2, 0.158, 0.25, 0.22, 0.012, { cell: "armour", tint: 0xd8a63c, rot: [0, 0, 0.13] });
      for (const x of [-0.095, 0.1])
        s.block(x, 1.365, 0.14, 0.022, 0.15, 0.012, { cell: "burlap", tint: TAPE, rot: [-0.2, 0, x * 0.8] });
      s.block(0, 1.2, 0.166, 0.27, 0.035, 0.006, { cell: "tape", tint: 0x8f9698, rot: [0, 0, 0.13] });
      // Zaino di scuola e sacchetto alla cintura
      s.block(0, 1.2, -0.185, 0.24, 0.31, 0.1, { cell: "cloth", tint: 0x3f7f86, low: 0x2a5258, taper: 0.84 });
      s.block(0, 1.13, -0.242, 0.17, 0.13, 0.026, { cell: "cloth", tint: 0xc49a45 });
      s.block(-0.17, 0.88, 0.12, 0.1, 0.15, 0.06, { cell: "plain", tint: 0xcfd4d0, low: 0x9da39f, taper: 0.5 });
    },
    head(s) {
      face(s, SKIN, "plain");
      eyes(s);
      // Sciarpa sul viso e berretto di lana col risvolto
      s.loft(
        [
          [0, 1.43, -0.005, 0.25, 0.25, 0x6f5a3a],
          [0, 1.5, 0, 0.235, 0.25, 0x86704a],
          [0, 1.6, 0.012, 0.218, 0.248, 0x86704a],
        ],
        { sides: 8, cell: "knit" },
      );
      s.loft(
        [
          [0, 1.672, 0, 0.232, 0.25, 0x56606a],
          [0, 1.755, -0.008, 0.222, 0.238, 0x56606a],
          [0, 1.787, -0.014, 0.1, 0.11, 0x464f58],
        ],
        { sides: 8, cell: "knit" },
      );
      ring(s, 1.676, 0.243, 0.262, ORANGE, { h: 0.032 });
    },
  },

  veteran: {
    arm: { coat: 0xffffff, cell: "camo", glove: 0x5a5446, band: ORANGE, pads: 0x3a4036 },
    leg: { trousers: 0xe6e6e0, cell: "camo", boot: 0x54483a, pads: 0x3a4036, pouch: 0x4a5140 },
    torso(s) {
      trunk(s, { coat: 0xffffff, cell: "camo", trousers: 0xe6e6e0, under: "camo" });
      carrier(s, 0x4a5340, { depth: 0.062 });
      // Tasca alta, granate, piastre laterali
      s.block(0, 1.285, 0.192, 0.19, 0.075, 0.03, { cell: "webbing", tint: 0x667057, low: 0x4a5340 });
      for (const x of [-0.19, 0.19]) s.block(x, 1.15, 0, 0.05, 0.2, 0.2, { cell: "webbing", tint: 0x434b3a });
      for (const x of [-0.13, 0.135])
        s.loft(
          [
            [x, 1.275, 0.196, 0.036, 0.036, 0x4d5b3a],
            [x, 1.33, 0.196, 0.03, 0.03, 0x8b8f84],
          ],
          { sides: 6, cell: "polymer" },
        );
      // Zaino compatto con stuoia arrotolata
      s.block(0, 1.17, -0.21, 0.27, 0.27, 0.08, { cell: "webbing", tint: 0x59624a, low: 0x3f4636 });
      s.loft(
        [
          [-0.17, 1.35, -0.2, 0.09, 0.09],
          [0.17, 1.35, -0.2, 0.09, 0.09],
        ],
        { sides: 6, cell: "burlap", tint: 0x8d8158 },
      );
      for (const x of [-0.09, 0.09]) s.block(x, 1.35, -0.2, 0.018, 0.098, 0.1, { cell: "webbing", tint: DARK });
    },
    head(s) {
      face(s, 0x474d42);
      goggles(s, 1.628, 0x2b2e2b, 0x10181a);
      helmet(s, 0xf2f2ea, "camo", 1.03);
      ring(s, 1.683, 0.296, 0.327, ORANGE, { h: 0.034, z: -0.01 });
      // Attacco frontale per visore
      s.block(0, 1.735, 0.142, 0.055, 0.045, 0.03, { cell: "polymer", tint: DARK });
    },
  },

  marksman: {
    arm: { coat: 0xffffff, cell: "leaf", glove: 0x4b4a34, band: ORANGE, slim: true, rags: true },
    leg: { trousers: 0xd8d8cc, cell: "leaf", boot: 0x4d4536, pads: false, pouch: 0x5a5a3c, rags: true },
    torso(s) {
      trunk(s, { coat: 0xffffff, cell: "leaf", trousers: 0xd8d8cc, under: "leaf", hem: 0.46 });
      // Bandoliera di lastrine e astuccio del telemetro
      s.block(0, 1.235, 0.15, 0.47, 0.05, 0.016, { cell: "leather", tint: 0x6e4a30, rot: [0, 0, 0.72] });
      for (const o of [-0.14, -0.07, 0, 0.07, 0.14])
        s.block(o * 0.752, 1.235 + o * 0.659, 0.166, 0.056, 0.06, 0.03, {
          cell: "leather",
          tint: 0x9a6a42,
          low: 0x5c3d28,
          rot: [0, 0, 0.72],
        });
      s.block(0.15, 0.92, 0.13, 0.09, 0.12, 0.07, { cell: "leather", tint: 0x6e5636 });
      // Mantella di strisce sulle spalle e sulla schiena
      const TONES = [0x8d8a52, 0x5f6a3a, 0x6f5b38, 0x43492c];
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.05,
          drop = 0.3 + ((i * 7) % 5) * 0.035;
        s.block(x, 1.43 - drop / 2, -0.15 - (i % 2) * 0.022, 0.056, drop, 0.018, {
          cell: "burlap",
          tint: TONES[i % 4],
          low: shade(TONES[i % 4], 0.6),
          rot: [-0.07, 0, (i - 4) * 0.02],
        });
      }
      for (const x of [-0.19, -0.13, 0.13, 0.19])
        s.block(x, 1.36, 0.118, 0.05, 0.17, 0.016, {
          cell: "burlap",
          tint: TONES[Math.round(x * 50 + 10) % 4],
          low: 0x3a3a26,
          rot: [0.16, 0, -x * 0.5],
        });
    },
    head(s) {
      face(s, 0x3a3c2c);
      goggles(s, 1.63, 0x2b2b20, 0x0c1012);
      // Cappuccio profondo con visiera e strisce
      s.loft(
        [
          [0, 1.42, -0.035, 0.31, 0.27, 0xb8b8a8],
          [0, 1.56, -0.045, 0.29, 0.25, 0xffffff],
          [0, 1.7, -0.03, 0.28, 0.285, 0xffffff],
          [0, 1.795, -0.03, 0.13, 0.16, 0xd8d8cc],
        ],
        { sides: 8, cell: "leaf" },
      );
      s.block(0, 1.695, 0.125, 0.2, 0.03, 0.06, { cell: "leaf", tint: 0xd8d8cc, rot: [0.35, 0, 0] });
      for (const [x, y, z, a] of [
        [-0.125, 1.6, 0.06, 0.1],
        [0.125, 1.59, 0.055, -0.1],
        [-0.08, 1.6, -0.165, 0.05],
        [0.07, 1.62, -0.165, -0.06],
      ])
        s.block(x, y, z, 0.05, 0.19, 0.016, { cell: "burlap", tint: 0x77733f, low: 0x3f4026, rot: [0, 0, a] });
      ring(s, 1.706, 0.288, 0.292, ORANGE, { h: 0.024, z: -0.03 });
    },
  },

  leader: {
    arm: { coat: 0x5d6348, cell: "cloth", glove: 0x4d4336, band: ORANGE, stripes: true },
    leg: { trousers: 0x4a4d3c, cell: "cloth", boot: 0x4a3c2e, pads: 0x33393a, pouch: 0x5a5138 },
    torso(s) {
      trunk(s, { coat: 0x5d6348, trousers: 0x4a4d3c });
      carrier(s, 0x3b3f33, { pouches: 2 });
      // Aggancio della cornetta, cavo verso la schiena, torcia
      s.block(0.118, 1.27, 0.176, 0.05, 0.03, 0.02, { cell: "metal", tint: STEEL });
      s.loft(
        [
          [0.118, 1.28, 0.18, 0.014, 0.014],
          [0.15, 1.4, 0.13, 0.014, 0.014],
          [0.14, 1.43, -0.03, 0.014, 0.014],
          [0.08, 1.36, -0.17, 0.014, 0.014],
        ],
        { sides: 4, cell: "rail", tint: DARK },
      );
      s.block(-0.12, 1.31, 0.18, 0.035, 0.1, 0.03, { cell: "polymer", tint: DARK });
      // Portacarte al fianco
      s.block(-0.19, 0.87, 0.05, 0.03, 0.2, 0.17, { cell: "leather", tint: 0x8a6238, low: 0x5c3d28 });
      // Radio dorsale
      s.block(0, 1.2, -0.2, 0.26, 0.35, 0.1, { cell: "polymer", tint: 0x6a7656, low: 0x454d38 });
      s.block(0, 1.3, -0.253, 0.22, 0.13, 0.008, { cell: "grille", tint: 0xb9c0a8 });
      s.block(0, 1.11, -0.253, 0.2, 0.035, 0.008, { cell: "tape", tint: ORANGE });
      for (const x of [-0.09, 0.09]) s.block(x, 1.39, -0.2, 0.03, 0.03, 0.06, { cell: "metal", tint: STEEL });
    },
    head(s) {
      face(s, 0x3c4038);
      goggles(s);
      // Berretto con visiera sotto le cuffie
      s.loft(
        [
          [0, 1.675, -0.005, 0.24, 0.262, 0x4d5340],
          [0, 1.755, -0.01, 0.24, 0.255, 0x5d6348],
          [0, 1.782, -0.01, 0.17, 0.18, 0x5d6348],
        ],
        { sides: 8, cell: "cloth" },
      );
      s.block(0, 1.683, 0.16, 0.17, 0.014, 0.1, { cell: "polymer", tint: 0x4d5340, rot: [0.2, 0, 0] });
      ring(s, 1.688, 0.25, 0.272, ORANGE, { h: 0.036, z: -0.007 });
      // Cuffie: archetto, padiglioni, microfono davanti alla bocca
      s.block(0, 1.789, -0.01, 0.2, 0.018, 0.045, { cell: "polymer", tint: BLACK });
      for (const x of [-1, 1]) {
        s.block(x * 0.121, 1.735, -0.01, 0.018, 0.11, 0.04, { cell: "polymer", tint: BLACK, rot: [0, 0, x * 0.25] });
        s.loft(
          [
            [x * 0.1, 1.625, -0.01, 0.1, 0.1, BLACK],
            [x * 0.15, 1.625, -0.01, 0.085, 0.085, 0x59615a],
          ],
          { sides: 8, cell: "polymer" },
        );
      }
      s.loft(
        [
          [-0.135, 1.6, 0.03, 0.012, 0.012],
          [-0.105, 1.55, 0.13, 0.012, 0.012],
          [-0.04, 1.545, 0.15, 0.022, 0.022],
        ],
        { sides: 4, cell: "plain", tint: BLACK },
      );
    },
  },

  medic: {
    arm: { coat: 0x6f7466, cell: "cloth", glove: 0x9fb4ba, band: WHITE, cross: true },
    leg: { trousers: 0x50554e, cell: "cloth", boot: 0x54483a, pads: 0x4a5048, pouch: 0xb9b8a8 },
    torso(s) {
      trunk(s, { coat: 0x6f7466, trousers: 0x50554e });
      carrier(s, 0x565c50, { pouches: 3, light: 1.5 });
      s.block(-0.1, 1.3, 0.176, 0.085, 0.085, 0.012, { cell: "cross", tint: 0xffffff });
      // Rotoli di benda e forbici
      for (const x of [0.07, 0.125])
        s.loft(
          [
            [x, 1.28, 0.185, 0.045, 0.045, 0xe8e4d6],
            [x, 1.335, 0.185, 0.045, 0.045, 0xe8e4d6],
          ],
          { sides: 6, cell: "burlap" },
        );
      s.block(0.16, 0.92, 0.13, 0.1, 0.12, 0.07, { cell: "webbing", tint: 0xc9c7b8, low: 0x8f8d80 });
      // Zaino sanitario chiaro, croce visibile da dietro e di lato
      s.block(0, 1.2, -0.205, 0.31, 0.37, 0.11, { cell: "webbing", tint: 0xd6d3c4, low: 0x98968a, taper: 0.94 });
      s.block(0, 1.22, -0.264, 0.19, 0.19, 0.01, { cell: "cross", tint: WHITE });
      for (const x of [-0.157, 0.157]) s.block(x, 1.2, -0.205, 0.01, 0.1, 0.09, { cell: "cross", tint: WHITE });
      s.block(0, 1.405, -0.2, 0.25, 0.045, 0.08, { cell: "burlap", tint: 0x8f9a86 });
    },
    head(s) {
      // Mascherina chirurgica su viso scoperto
      face(s, SKIN, "plain");
      eyes(s);
      s.loft(
        [
          [0, 1.475, 0.005, 0.17, 0.19, 0x9fb9bd],
          [0, 1.53, 0.014, 0.196, 0.224, 0xb9d0d2],
          [0, 1.607, 0.014, 0.212, 0.246, 0xb9d0d2],
        ],
        { sides: 8, cell: "cloth" },
      );
      helmet(s, 0x6b7263);
      ring(s, 1.68, 0.29, 0.32, WHITE, { h: 0.046, z: -0.01 });
      s.block(0, 1.708, 0.154, 0.075, 0.075, 0.01, { cell: "cross", tint: WHITE });
    },
  },

  untar: {
    arm: { coat: 0x9a9a78, cell: "cloth", glove: 0x4a4d48, band: SKY },
    leg: { trousers: 0x8a8a6a, cell: "cloth", boot: 0x3c3a36, pads: 0x4f6f88, pouch: 0x6a7f8c },
    torso(s) {
      trunk(s, { coat: 0x9a9a78, trousers: 0x8a8a6a, belt: 0x3c4a54 });
      carrier(s, 0x4f8fc4, { depth: 0.064, pouches: 3, light: 0.8 });
      // Pannelli identificativi davanti e dietro, colletto balistico
      s.block(0, 1.285, 0.19, 0.24, 0.12, 0.012, { cell: "ident", tint: WHITE });
      s.block(0, 1.24, -0.192, 0.26, 0.2, 0.012, { cell: "ident", tint: WHITE });
      s.loft(
        [
          [0, 1.4, 0, 0.33, 0.25, 0x3f7aaa],
          [0, 1.48, 0, 0.25, 0.235, 0x4f8fc4],
        ],
        { sides: 8, cell: "webbing" },
      );
      s.block(0.14, 1.19, -0.21, 0.07, 0.17, 0.05, { cell: "polymer", tint: DARK });
    },
    head(s) {
      face(s, SKIN, "plain");
      goggles(s, 1.632, 0x24282b, 0x1a2a34, 0.116);
      helmet(s, SKY, "plain", 1.06);
      ring(s, 1.684, 0.303, 0.336, WHITE, { h: 0.022, z: -0.01 });
      s.block(0, 1.5, 0.095, 0.1, 0.02, 0.03, { cell: "webbing", tint: DARK });
    },
  },

  boss: {
    arm: { coat: 0x57504a, cell: "leather", glove: 0x3a322b, band: ORANGE, bulk: 1.62, plates: true, out: 0.085 },
    leg: { trousers: 0x3f3d3a, cell: "cloth", boot: 0x3c342c, pads: false, pouch: false, bulk: 1.72, plates: true, out: 0.04 },
    wide: [1.68, 1.5],
    skull: [1.34, 1.26],
    torso(s) {
      trunk(s, { coat: 0x57504a, cell: "leather", trousers: 0x3f3d3a, hem: 0.44 });
      // Corazza a lamelle saldate, davanti e dietro
      for (const [y, w, z] of [
        [1.34, 0.34, 0.135],
        [1.215, 0.36, 0.148],
        [1.09, 0.34, 0.158],
      ]) {
        s.block(0, y, z, w, 0.145, 0.034, { cell: "armour", tint: 0xc4c6c2, low: 0x8b8a84, rot: [-0.1, 0, 0] });
        s.block(0, y, -z, w, 0.145, 0.034, { cell: "armour", tint: 0xa9aba7, low: 0x77766f, rot: [0.1, 0, 0] });
      }
      for (const x of [-0.13, 0, 0.13])
        s.block(x, 0.93, 0.155, 0.115, 0.17, 0.022, { cell: "armour", tint: 0x9fa19d, low: 0x6b6a64, rot: [-0.1, 0, 0] });
      // Collare di pelo
      s.loft(
        [
          [0, 1.37, -0.01, 0.43, 0.31, 0x5a4632],
          [0, 1.43, -0.015, 0.44, 0.33, 0x7d6346],
          [0, 1.485, -0.015, 0.3, 0.26, 0x6a5239],
        ],
        { sides: 8, cell: "burlap" },
      );
      // Catena con il lucchetto del deposito
      for (let i = 0; i < 5; i++)
        s.block((i - 2) * 0.066, 1.02 - (2 - Math.abs(i - 2)) * 0.02, 0.192, 0.05, 0.022, 0.016, {
          cell: "metal",
          tint: 0xaeb4b4,
          rot: [0, 0, (i - 2) * -0.3],
        });
      s.block(0, 0.95, 0.196, 0.055, 0.06, 0.024, { cell: "metal", tint: 0xc49a45 });
    },
    head(s) {
      face(s, 0x2a2625);
      // Elmo-fornace: calotta rivettata, griglia a lamelle, fessura incandescente
      s.loft(
        [
          [0, 1.5, 0, 0.27, 0.29, 0x77766f],
          [0, 1.62, 0.002, 0.29, 0.315, 0xb9bbb6],
          [0, 1.73, -0.005, 0.275, 0.3, 0xb9bbb6],
          [0, 1.79, -0.008, 0.15, 0.17, 0x8b8a84],
        ],
        { sides: 8, cell: "armour" },
      );
      s.block(0, 1.655, 0.155, 0.19, 0.03, 0.02, { cell: "plain", tint: EMBER });
      s.block(0, 1.695, 0.162, 0.24, 0.034, 0.03, { cell: "armour", tint: 0xd0d2cc, rot: [0.25, 0, 0] });
      for (let i = 0; i < 4; i++)
        s.block(0, 1.622 - i * 0.032, 0.166 - i * 0.004, 0.2 - i * 0.022, 0.018, 0.034, {
          cell: "armour",
          tint: i % 2 ? 0x9a5a3e : 0xb0704c,
          rot: [-0.45, 0, 0],
        });
      for (const x of [-0.115, 0.115])
        s.block(x, 1.585, 0.14, 0.03, 0.17, 0.05, { cell: "armour", tint: 0xa4a6a0 });
      // Due sfiati laterali al posto delle orecchie
      for (const x of [-1, 1])
        s.loft(
          [
            [x * 0.13, 1.64, -0.03, 0.06, 0.06, 0x6b4a3a],
            [x * 0.172, 1.7, -0.05, 0.045, 0.045, 0x3a3230],
          ],
          { sides: 6, cell: "metal" },
        );
      ring(s, 1.735, 0.284, 0.31, ORANGE, { h: 0.026, z: -0.006 });
    },
  },

  rival: {
    arm: { coat: 0x3d4247, cell: "cloth", glove: 0x25282b, band: RED, pads: 0x1b1e20 },
    leg: { trousers: 0x33373b, cell: "cloth", boot: 0x26282a, pads: 0x1b1e20, pouch: 0x2a2e31 },
    torso(s) {
      trunk(s, { coat: 0x3d4247, trousers: 0x33373b, belt: 0x1b1e20 });
      carrier(s, 0x22262a, { depth: 0.058, light: 1.5 });
      s.block(0.1, 1.3, 0.186, 0.07, 0.07, 0.02, { cell: "polymer", tint: 0x3a4045 });
      s.block(-0.09, 1.31, 0.182, 0.1, 0.035, 0.01, { cell: "tape", tint: RED });
      s.block(0, 1.19, -0.205, 0.25, 0.32, 0.075, { cell: "polymer", tint: 0x33383c, low: 0x202427, taper: 0.88 });
      s.block(0, 1.27, -0.246, 0.15, 0.045, 0.01, { cell: "tape", tint: RED });
    },
    head(s) {
      face(s, 0x25282b);
      // Visore unico a fascia, filtro laterale
      s.block(0, 1.632, 0.118, 0.19, 0.06, 0.03, { cell: "polymer", tint: BLACK });
      s.block(0, 1.632, 0.135, 0.165, 0.034, 0.01, { cell: "plain", tint: vivid(0x9a1414, 1.5) });
      s.loft(
        [
          [0.03, 1.55, 0.11, 0.07, 0.07, 0x33383c],
          [0.055, 1.54, 0.165, 0.062, 0.062, 0x4a5055],
        ],
        { sides: 8, cell: "grille" },
      );
      helmet(s, 0x343a3f);
      ring(s, 1.678, 0.29, 0.32, RED, { z: -0.01 });
    },
  },
};
// Arma usata da guard(undefined, role)
export const PREFERRED = { marksman: 2 };

// ---- Arti
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// reach sostituisce gomito e mano: serve alle pose radio, stessa topologia della posa a riposo.
function armSculpt(side, look, id, reach) {
  const bulk = look.bulk ?? 1.2,
    s = new Sculpt(bulk),
    [sx, sy] = SHOULDER,
    // out: spalle più larghe senza spostare il perno
    out = side * (look.out ?? 0),
    x = side * sx + out,
    hold = HOLDS[id],
    n = side > 0 ? 0 : 1,
    elbow = reach?.[0] ?? [hold.elbows[n][0] + out * 1.25, ...hold.elbows[n].slice(1)],
    hand = reach?.[1] ?? hold.grip.map((v, i) => v + hold.hands[n][i]),
    top = [x, sy, 0],
    k = look.slim ? 0.9 : 1,
    { coat, cell } = look;
  s.loft(
    [
      [x * 0.86, sy + 0.035, 0, 0.13 * k, 0.15 * k, coat],
      [...mix(top, elbow, 0.25), 0.15 * k, 0.155 * k, coat],
      [...elbow, 0.12 * k, 0.125 * k, shade(coat, 0.8)],
      [...mix(elbow, hand, 0.8), 0.088, 0.09, shade(coat, 0.65)],
    ],
    { cell },
  );
  const wrap = (a, b, w, options) => {
    s.loft(
      [
        [...mix(top, elbow, a), w * k, (w + 0.005) * k],
        [...mix(top, elbow, b), w * 0.935 * k, (w + 0.005) * 0.935 * k],
      ],
      options,
    );
  };
  if (!look.sides || look.sides.includes(side)) {
    wrap(look.slim ? 0.42 : 0.36, look.slim ? 0.6 : 0.64, 0.163, { cell: "tape", tint: look.band });
    if (look.stripes) for (const a of [0.43, 0.53]) wrap(a, a + 0.035, 0.167, { cell: "plain", tint: BLACK });
  }
  if (look.cross) {
    const [cx, cy, cz] = mix(top, elbow, 0.5);
    s.block(cx + side * 0.094, cy, cz, 0.012, 0.085, 0.085, { cell: "cross", tint: WHITE, rot: [0, 0, side * 0.28] });
  }
  if (look.pads) {
    const [cx, cy, cz] = elbow;
    s.block(cx + side * 0.03, cy - 0.01, cz - 0.05, 0.1, 0.11, 0.07, { cell: "polymer", tint: look.pads, taper: 0.8 });
  }
  if (look.rags)
    for (const [a, tint] of [
      [0.2, 0x8d8a52],
      [0.75, 0x5f6a3a],
    ]) {
      const [cx, cy, cz] = mix(top, elbow, a);
      s.block(cx + side * 0.05, cy - 0.06, cz - 0.05, 0.05, 0.17, 0.05, { cell: "burlap", tint, low: 0x3a3a26 });
    }
  if (look.plates) {
    // Spallaccio a due lamelle e bracciale
    s.block(x + side * 0.03, sy + 0.075, 0, 0.27, 0.055, 0.31, { cell: "armour", tint: 0xc4c6c2, rot: [0, 0, side * -0.35] });
    s.block(x + side * 0.135, sy - 0.02, 0, 0.055, 0.18, 0.29, { cell: "armour", tint: 0xa9aba7, rot: [0, 0, side * 0.12] });
    s.loft(
      [
        [...mix(elbow, hand, 0.3), 0.118, 0.122, 0xa9aba7],
        [...mix(elbow, hand, 0.66), 0.1, 0.104, 0xc4c6c2],
      ],
      { cell: "armour" },
    );
  }
  s.loft(
    [
      [...mix(elbow, hand, 0.74), 0.082, 0.082, shade(CUFF, 0.7)],
      [...hand, 0.085, 0.09, look.glove ?? GLOVE],
      [...mix(elbow, hand, 1.14), 0.06, 0.065, look.glove ?? GLOVE],
    ],
    { cell: "glove" },
  );
  if (side < 0)
    s.add(
      hold.carried(),
      new T.Matrix4()
        .makeRotationY(Math.PI)
        .scale(new T.Vector3().setScalar(hold.scale))
        .setPosition(...hold.grip),
    );
  return s;
}

function legSculpt(side, look, id) {
  const s = new Sculpt(look.bulk ?? 1.24),
    x = side * (HIP[0] + (look.out ?? 0)),
    { trousers, cell } = look,
    wide = (look.bulk ?? 1.24) / 1.24;
  s.loft(
    [
      [x * 0.95, 0.88, 0, 0.19, 0.21, trousers],
      [x, 0.68, 0.005, 0.18, 0.2, trousers],
      [x * 1.08, 0.47, 0.018, 0.145, 0.16, shade(trousers, 0.85)],
      [x * 1.12, 0.28, -0.005, 0.145, 0.165, shade(trousers, 0.75)],
      [x * 1.14, 0.14, -0.012, 0.125, 0.135, cell === "cloth" ? MUD : shade(trousers, 0.5)],
    ],
    { cell },
  );
  if (look.pads)
    s.block(x * 1.08, 0.485, 0.112, 0.145, 0.15, 0.036, { cell: "polymer", tint: look.pads, taper: 0.82 });
  if (look.plates) {
    s.block(x * 1.1, 0.68, 0.172, 0.22, 0.2, 0.035, { cell: "armour", tint: 0xa9aba7, low: 0x77766f, rot: [-0.05, 0, 0] });
    s.block(x * 1.12, 0.48, 0.16, 0.2, 0.15, 0.055, { cell: "armour", tint: 0xc4c6c2, taper: 0.8 });
    s.block(x * 1.16, 0.3, 0.145, 0.18, 0.22, 0.035, { cell: "armour", tint: 0x9fa19d, low: 0x6b6a64 });
  }
  if (look.rags)
    s.block(x * 1.9, 0.6, -0.02, 0.03, 0.26, 0.13, { cell: "burlap", tint: 0x6f6a3e, low: 0x33341f });
  if (side < 0 && id === 1) {
    // Makarov: fondina sulla coscia, come in A4
    s.block(x + side * 0.119 * wide, 0.665, 0.015, 0.05, 0.17, 0.1, { cell: "leather", tint: 0x7a5236, low: 0x4c3322, taper: 1.15 });
    s.block(x + side * 0.1275 * wide, 0.74, 0.015, 0.055, 0.05, 0.125, { cell: "leather", tint: 0x8f6242 });
  } else if (side < 0 && look.pouch)
    s.block(x * 1.9, 0.64, 0.01, 0.045, 0.15, 0.12, { cell: "webbing", tint: look.pouch });
  s.loft(
    [
      [x * 1.14, 0.06, -0.012, 0.135, 0.15, look.boot],
      [x * 1.14, 0.21, -0.012, 0.13, 0.142, shade(look.boot, 0.7)],
    ],
    { cell: "boot" },
  );
  s.block(x * 1.16, 0.055, 0.035, 0.155 * wide, 0.11, 0.3 * (1 + (wide - 1) / 2), {
    cell: "boot",
    tint: look.boot,
    taper: 0.86,
  });
  return s;
}

// ---- Radio del caposquadra
// La mano va alla cornetta sul petto (grab), poi la porta alla bocca (talk).
const GRAB = [[0.44, 1.16, 0.12], [0.16, 1.305, 0.285]],
  TALK = [[0.48, 1.22, 0.16], [0.2, 1.455, 0.195]],
  HOOK = { at: new T.Vector3(0.138, 1.31, 0.245), turn: new T.Quaternion() },
  MOUTH = {
    at: new T.Vector3(0.15, 1.5, 0.195),
    turn: new T.Quaternion().setFromEuler(new T.Euler(-0.2, 0.6, 0.55)),
  },
  RAISE = 0.65,
  LOWER = 0.5,
  rigs = new WeakMap(), // fuori da userData, che deve restare serializzabile
  ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x));

function handsetSculpt() {
  const s = new Sculpt();
  s.block(0, 0, 0, 0.036, 0.17, 0.028, { cell: "polymer", tint: 0x4a5148 });
  for (const y of [-0.084, 0.084])
    s.block(0, y, -0.008, 0.054, 0.05, 0.046, { cell: "grille", tint: 0x9aa296 });
  return s;
}
function antennaSculpt() {
  const s = new Sculpt(),
    thin = (y0, y1, a, tint) =>
      s.loft(
        [
          [0, y0, 0, a, a],
          [0, y1, 0, a * 0.8, a * 0.8],
        ],
        { sides: 4, cell: "plain", tint },
      );
  thin(0, 0.09, 0.03, STEEL);
  thin(0.09, 0.62, 0.014, 0x1c2022);
  thin(0.62, 0.66, 0.026, ORANGE);
  return s;
}

/**
 * Animazione radio del caposquadra. Da chiamare dopo gait(), a ogni fotogramma.
 * time: secondi dall'inizio della chiamata. hold: secondi con la cornetta alla bocca.
 * Restituisce true finché l'animazione è in corso; fuori intervallo ripristina la posa.
 * Sugli altri ruoli non fa nulla. Nessuna allocazione.
 */
export function radio(model, time, hold = 1.6) {
  const rig = rigs.get(model);
  if (!rig) return false;
  const end = RAISE + hold + LOWER,
    active = time >= 0 && time < end,
    u = active ? Math.min(time / RAISE, (end - time) / LOWER, 1) : 0,
    reach = ease(u / 0.45),
    lift = ease((u - 0.45) / 0.55),
    // Fuori intervallo time può essere NaN o infinito: niente seno
    speak = active ? lift * Math.sin(time * 9) * 0.018 : 0,
    { arm, weaponArm, head, handset, antenna } = rig;
  arm.morphTargetInfluences[0] = reach * (1 - lift);
  arm.morphTargetInfluences[1] = lift;
  handset.position.lerpVectors(HOOK.at, MOUTH.at, lift);
  handset.quaternion.slerpQuaternions(HOOK.turn, MOUTH.turn, lift);
  if (active) {
    // gait() inclina il braccio: con la mano occupata deve restare fermo
    arm.rotation.x *= 1 - reach;
    handset.position.y += speak;
    antenna.rotation.z = lift * Math.sin(time * 5) * 0.03;
  } else antenna.rotation.z = 0;
  weaponArm.rotation.y = -0.22 * reach;
  head.rotation.y = 0.3 * lift;
  head.rotation.z = -0.13 * lift + speak;
  return active;
}

export function specialist(id, role, { shared, skin, shadow }) {
  const look = roles[role],
    wide = look.wide ?? [1.17, 1.22],
    g = new T.Group(),
    build = (name, varies, make, pivot = [0, 0, 0]) =>
      shared(role + name + (varies ? "w" + id : ""), () => make().geometry(...pivot)),
    piece = (name, varies, make, pivot = [0, 0, 0], material = skin()) => {
      const m = new T.Mesh(build(name, varies, make, pivot), material);
      m.name = name;
      m.position.set(...pivot);
      return m;
    },
    sculpt = (fill, kx, kz) => () => {
      const s = new Sculpt();
      fill(s);
      return s.widen(kx, kz);
    },
    at = ([x, y, z], side) => [x * side, y, z],
    leads = role === "leader";
  g.name = "guard";
  g.userData.weaponId = id;
  g.userData.role = role;
  const left = at(SHOULDER, 1);
  if (leads) {
    // Morph target sul braccio: nome, perno e raycast restano quelli di armL
    const arm = build("armL", true, () => armSculpt(1, look.arm, id), left);
    if (!arm.morphAttributes.position) {
      const poses = [GRAB, TALK].map((p) => armSculpt(1, look.arm, id, p).geometry(...left)),
        targets = (name) =>
          poses.map((p, i) => {
            const a = p.attributes[name];
            a.name = ["grab", "talk"][i];
            return a;
          });
      arm.morphAttributes.position = targets("position");
      arm.morphAttributes.normal = targets("normal");
      arm.computeBoundingSphere();
    }
  }
  g.add(
    piece("torso", false, sculpt(look.torso, ...wide)),
    piece("head", false, sculpt(look.head, ...(look.skull ?? [1.17, 1.14])), [0, 1.47, 0]),
    piece(
      "armL",
      true,
      () => armSculpt(1, look.arm, id),
      left,
      // Materiale gemello: quello comune non deve ricompilarsi fra mesh con e senza morph
      leads ? shared("morphSkin", () => skin().clone()) : skin(),
    ),
    piece("armR", true, () => armSculpt(-1, look.arm, id), at(SHOULDER, -1)),
    piece("legL", false, () => legSculpt(1, look.leg, id), at(HIP, 1)),
    piece("legR", id === 1, () => legSculpt(-1, look.leg, id), at(HIP, -1)),
    shadow(),
  );
  if (leads) {
    const handset = piece("handset", false, handsetSculpt),
      antenna = piece("antenna", false, antennaSculpt);
    handset.position.copy(HOOK.at);
    antenna.position.set(-0.105, 1.38, -0.235);
    antenna.raycast = () => {}; // sporge dalle coperture: non deve farlo colpire
    handset.raycast = () => {}; // davanti alla bocca non deve parare un colpo alla testa
    g.add(handset, antenna);
    rigs.set(g, {
      arm: g.getObjectByName("armL"),
      weaponArm: g.getObjectByName("armR"),
      head: g.getObjectByName("head"),
      handset,
      antenna,
    });
  }
  return g;
}
