// Texture procedurali originali in stile PS1. Nessun canvas: funzionano anche in Node.
import * as T from "../vendor/three.module.min.js";

// Generatore deterministico: lo stesso magazzino a ogni caricamento.
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rumore a valori ripetibile ogni `period` celle, risultato 0..1.
export function noise(seed, period) {
  const r = rng(seed),
    v = Array.from({ length: period * period }, r),
    wrap = (n) => ((n % period) + period) % period,
    at = (x, y) => v[wrap(y) * period + wrap(x)],
    ease = (f) => f * f * (3 - 2 * f);
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = ease(x - i),
      w = ease(y - j);
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w
    );
  };
}

const rgb = (hex) => [hex >> 16, (hex >> 8) & 255, hex & 255];

// y=0 è il bordo inferiore, come nelle coordinate UV.
export class Sheet {
  constructor(w, h = w) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
  }
  // Colori quantizzati a 5 bit per canale, come la palette PS1.
  set(x, y, hex, light = 1, alpha = 255) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const c = rgb(hex).map((v) =>
      Math.min(255, Math.round((v * light) / 8) * 8),
    );
    this.data.set([...c, alpha], (y * this.w + x) * 4);
  }
  fill(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const p = fn(x, y);
        if (p) this.set(x, y, ...p);
      }
    return this;
  }
  rect(x, y, w, h, hex, light, alpha) {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) this.set(i, j, hex, light, alpha);
  }
  texture() {
    const t = new T.DataTexture(this.data, this.w, this.h);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.NearestFilter;
    t.minFilter = T.NearestMipmapNearestFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  }
}

// Lamiera grecata: 128 px = 4 m, un'onda ogni 25 cm.
export function corrugated({ paint, primer, rust, wear, seed }) {
  const r = rng(seed),
    big = noise(seed + 1, 8),
    fine = noise(seed + 2, 32),
    streak = noise(seed + 3, 64),
    wave = [0.72, 0.86, 1.02, 1.16, 1.2, 1.04, 0.86, 0.68];
  return new Sheet(128)
    .fill((x, y) => {
      const chip = big(x / 16, y / 16) * 0.6 + fine(x / 4, y / 4) * 0.4,
        run = streak(x / 2, y / 32),
        light = wave[x % 8] * (0.93 + r() * 0.12);
      if (chip > 1 - wear) return [rust, light * (0.75 + run * 0.5)];
      if (chip > 0.98 - wear) return [primer, light];
      if (run > 0.82 && chip > 0.8 - wear) return [rust, light * 0.8];
      // Giunto orizzontale delle lastre con viti
      if (y % 64 === 0) return [paint, light * 0.5];
      if (y % 64 === 3 && x % 16 === 4) return [rust, 0.7];
      return [paint, light * (0.86 + run * 0.24)];
    })
    .texture();
}

export function metal(seed = 40) {
  const r = rng(seed),
    n = noise(seed, 8);
  return new Sheet(64)
    .fill((x, y) => {
      const v = n(x / 8, y / 8);
      if (v > 0.74) return [0x9a6248, 0.75 + r() * 0.35];
      return [0xd8dcdc, 0.72 + v * 0.3 + r() * 0.12];
    })
    .texture();
}

export function planks(seed = 50) {
  const r = rng(seed),
    n = noise(seed, 64),
    tone = Array.from({ length: 4 }, () => 0.78 + r() * 0.3);
  return new Sheet(64)
    .fill((x, y) => {
      if (y % 16 === 0) return [0x33281c];
      const grain = n(x / 16, y);
      return [0xa08259, tone[y >> 4] * (0.72 + grain * 0.38) + r() * 0.05];
    })
    .texture();
}

// Cassa: una faccia intera, telaio e traversa.
export function crate(seed = 60) {
  const r = rng(seed),
    n = noise(seed, 64);
  const s = new Sheet(64).fill((x, y) => {
    const edge = Math.min(x, y, 63 - x, 63 - y),
      brace = Math.abs(x - y) < 5,
      g = 0.72 + n(x, y / 16) * 0.35 + r() * 0.06;
    if (edge === 0 || edge === 8) return [0x2c2418];
    if (edge < 8) return [0xa08356, g * 1.06];
    if (brace) return [0x9a7d50, g];
    if (Math.abs(x - y) < 7 || x % 12 === 0) return [0x35291b];
    return [0x7c6642, g];
  });
  for (const a of [4, 59]) for (const b of [4, 59]) s.set(a, b, 0x24221f);
  return s.texture();
}

export function concrete(seed = 70) {
  const r = rng(seed),
    a = noise(seed, 8),
    b = noise(seed + 1, 32);
  const s = new Sheet(128).fill((x, y) => {
    if (x === 0 || y === 0) return [0x35383a];
    const v = a(x / 16, y / 16) * 0.55 + b(x / 4, y / 4) * 0.3;
    return [0x7f807a, 0.62 + v * 0.42 + r() * 0.08];
  });
  for (let k = 0; k < 4; k++) {
    let x = r() * 128,
      y = r() * 128;
    const dx = r() - 0.5;
    for (let i = 0; i < 46; i++) {
      s.set(Math.round(x), Math.round(y), 0x3a3c3b);
      x += dx + r() * 1.6 - 0.8;
      y += r();
    }
  }
  return s.texture();
}

// Asfalto bagnato: base fredda e scura, inerti lucidi e crepe.
export function asphalt(seed = 80) {
  const r = rng(seed),
    a = noise(seed, 8),
    b = noise(seed + 1, 32);
  const s = new Sheet(128).fill((x, y) => {
    const v = a(x / 16, y / 16) * 0.35 + b(x / 4, y / 4) * 0.3,
      k = r();
    if (k > 0.988) return [0x9fb0b8, 0.85];
    return [0x596168, 0.58 + v * 0.45 + k * 0.17];
  });
  for (let k = 0; k < 5; k++) {
    let x = r() * 128,
      y = r() * 128;
    const dy = r() - 0.5;
    for (let i = 0; i < 60; i++) {
      s.set(((x | 0) + 128) % 128, ((y | 0) + 128) % 128, 0x1d2226);
      x += r() * 1.3;
      y += dy + r() * 1.6 - 0.8;
    }
  }
  return s.texture();
}

export function hazard(seed = 90) {
  const r = rng(seed),
    n = noise(seed, 8);
  return new Sheet(32)
    .fill((x, y) => {
      const wear = n(x / 4, y / 4);
      if (wear > 0.8) return [0x5a4a40, 0.8 + r() * 0.3];
      return [(x + y) % 32 < 16 ? 0xc99a35 : 0x1f2122, 0.8 + r() * 0.2];
    })
    .texture();
}

// Impronta di pneumatico, trasparente ai bordi. V corre lungo la marcia.
export function tread(seed = 100) {
  const r = rng(seed);
  return new Sheet(32)
    .fill((x, y) => {
      const c = Math.abs(x - 15.5),
        groove = (y + Math.floor(c)) % 8 < 3 || c < 1.5;
      if (c > 12.5) return [0x7d6c56, 1, 0];
      // Fango chiaro nei tasselli, velo scuro negli intagli
      if (groove) return [0x14181a, 1, 70];
      return [0x7d6c56, 0.8 + r() * 0.3, 95 + Math.floor(r() * 85)];
    })
    .texture();
}

export function glow() {
  return new Sheet(32)
    .fill((x, y) => {
      const d = Math.max(0, 1 - Math.hypot(x - 15.5, y - 15.5) / 15.5);
      return [0xffffff, 1, Math.round(d * d * 15) * 17];
    })
    .texture();
}

// Alfabeto 5×7 disegnato per il gioco, solo i glifi necessari.
const glyphs = {
  A: "01110100011000111111100011000110001",
  C: "01111100001000010000100001000001111",
  D: "11110100011000110001100011000111110",
  E: "11111100001000011110100001000011111",
  F: "11111100001000011110100001000010000",
  I: "11111001000010000100001000010011111",
  L: "10000100001000010000100001000011111",
  M: "10001110111010110101100011000110001",
  N: "10001110011010110011100011000110001",
  O: "01110100011000110001100011000101110",
  P: "11110100011000111110100001000010000",
  R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110",
  T: "11111001000010000100001000010000100",
  X: "10001100010101000100010101000110001",
  Z: "11111000010001000100010001000011111",
  0: "01110100011001110101110011000101110",
  1: "00100011000010000100001000010001110",
  2: "01110100010000100010001000100011111",
  "!": "00100001000010000100001000000000100",
};
function write(s, text, x, y, hex, scale = 1, wear = () => false) {
  for (const ch of text) {
    const g = glyphs[ch];
    if (g)
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 5; i++)
          if (g[j * 5 + i] === "1")
            for (let q = 0; q < scale; q++)
              for (let p = 0; p < scale; p++) {
                const px = x + i * scale + p,
                  py = y + (6 - j) * scale + q;
                if (!wear(px, py)) s.set(px, py, hex);
              }
    x += 6 * scale;
  }
}

// Atlante 128×128: 17 a stencil e cartelli. Rettangoli [x,y,w,h] dal basso.
export const signRects = {
  number: [0, 64, 64, 64],
  depot: [68, 106, 56, 18],
  load: [64, 80, 64, 24],
  stop: [0, 32, 32, 32],
  danger: [32, 32, 32, 32],
  max: [64, 48, 64, 32],
  arrow: [0, 0, 32, 32],
  notice: [32, 0, 32, 32],
};
export function signs(seed = 110) {
  const r = rng(seed),
    n = noise(seed, 64),
    s = new Sheet(128),
    worn = (x, y) => n(x / 5, y / 5) > 0.86 || r() > 0.985,
    white = 0xe4e6de;
  // Cifre piene con ponticelli da stencil
  const digit = (x, y) => {
    y -= 64;
    if (y < 4 || y > 59) return false;
    const one =
        (x >= 13 && x < 23) ||
        (x >= 5 && x < 13 && y > 42 && y < 42 + (x - 2) * 1.6),
      seven =
        x >= 29 &&
        x < 61 &&
        (y >= 50 || Math.abs(x - (37 + (y - 4) * 0.36)) < 5.5);
    if (one) return !(y > 29 && y < 33);
    if (seven) return !(y >= 50 && x > 43 && x < 47) && !(y > 25 && y < 29);
    return false;
  };
  for (let y = 64; y < 128; y++)
    for (let x = 0; x < 64; x++)
      if (digit(x, y) && !worn(x, y)) s.set(x, y, white);
  write(s, "DEPOSITO", 72, 112, white);
  const plate = ([x, y, w, h], face, border) => {
    s.rect(x, y, w, h, border);
    for (let j = y + 2; j < y + h - 2; j++)
      for (let i = x + 2; i < x + w - 2; i++)
        s.set(i, j, n(i / 4, j / 4) > 0.88 ? 0x6b4534 : face, 0.9 + r() * 0.12);
  };
  plate(signRects.load, 0xc99a35, 0x1f2122);
  write(s, "ZONA", 84, 94, 0x1b1c1c);
  write(s, "CARICO", 78, 84, 0x1b1c1c);
  plate(signRects.stop, 0xd9d8cc, 0x8d2f25);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5);
      if ((d < 12 && d > 8.5) || (d < 9 && Math.abs(x + y - 31) < 3))
        s.set(x, y + 32, 0x9b2f24);
    }
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 32; x++) {
      const e = Math.abs(x - 15.5) - (29 - y) * 0.53;
      if (e < 0)
        s.set(32 + x, 33 + y, e > -2.6 || y < 3 ? 0x1f2122 : 0xc99a35);
    }
  write(s, "!", 43, 37, 0x1f2122, 2);
  plate(signRects.max, 0xd9d8cc, 0x1f3f4c);
  write(s, "CARICO", 78, 67, 0x1f3f4c);
  write(s, "MAX 1200", 72, 54, 0x8d2f25);
  plate(signRects.arrow, 0x1f4654, 0xd9d8cc);
  for (let i = 0; i < 9; i++) s.rect(6 + i, 15 - i, 1, 2 * i + 2, 0xd9d8cc);
  s.rect(15, 13, 11, 6, 0xd9d8cc);
  plate(signRects.notice, 0xd9d8cc, 0x55534b);
  for (let i = 0; i < 6; i++)
    s.rect(37, 6 + i * 3, 10 + Math.floor(r() * 12), 1, 0x55534b);
  s.rect(36, 24, 24, 4, 0x8d2f25);
  return s.texture();
}

// Lamiera chiara da tingere per vertice: container, officina, camion.
export const panel = () =>
  corrugated({
    paint: 0xd2cdc4,
    primer: 0x9c8f84,
    rust: 0x8a5a45,
    wear: 0.31,
    seed: 61,
  });

// Intonaco sopra, piastrelle fino a 1,5 m. 128 px = 4 m, origine a terra.
export function ward(seed = 120) {
  const r = rng(seed),
    a = noise(seed, 8),
    b = noise(seed + 1, 32),
    drip = noise(seed + 2, 64);
  return new Sheet(128)
    .fill((x, y) => {
      const v = a(x / 16, y / 16) * 0.6 + b(x / 4, y / 4) * 0.4,
        run = drip(x / 2, y / 48);
      if (y < 48) {
        if (x % 8 === 0 || y % 8 === 0) return [0x56625f];
        if (v > 0.74) return [0x7b766a, 0.8 + r() * 0.15];
        return [0x9fb5ae, 0.84 + v * 0.22 + r() * 0.05];
      }
      if (y < 51) return [0x35606a];
      if (v > 0.7) return [0x8d8672, 0.8 + r() * 0.1];
      return [0xc6c6b4, 0.86 + v * 0.12 - (run > 0.7 ? 0.16 : 0) + r() * 0.04];
    })
    .texture();
}

export function checker(seed = 130) {
  const r = rng(seed),
    n = noise(seed, 16);
  return new Sheet(64)
    .fill((x, y) => {
      const v = n(x / 4, y / 4),
        dark = ((x >> 4) + (y >> 4)) & 1;
      if (x % 16 === 0 || y % 16 === 0) return [0x3b4140];
      if (v > 0.8) return [0x5d584d, 0.8 + r() * 0.2];
      return [dark ? 0x5b6f6c : 0x9da39a, 0.78 + v * 0.25 + r() * 0.06];
    })
    .texture();
}

// Rete a rombi, trasparente. 32 px = 0,8 m.
export function chainlink() {
  return new Sheet(32)
    .fill((x, y) => {
      const wire = (x + y) % 8 === 0 || (x - y + 32) % 8 === 0;
      return [0x8d989b, 1, wire ? 255 : 0];
    })
    .texture();
}

export function sandbag(seed = 140) {
  const r = rng(seed),
    n = noise(seed, 32);
  return new Sheet(32)
    .fill((x, y) => {
      const edge = Math.min(x, y, 31 - x, 31 - y),
        round = Math.min(1, 0.68 + edge / 14);
      return [
        0x9b8e6c,
        round * (0.78 + n(x, y) * 0.2 + ((x + y) % 2) * 0.08 + r() * 0.06),
      ];
    })
    .texture();
}

export function needles(seed = 150) {
  const r = rng(seed),
    n = noise(seed, 32);
  return new Sheet(32)
    .fill((x, y) => {
      const v = n(x, y / 3);
      return [0xc8d8c8, 0.5 + v * 0.55 + r() * 0.15];
    })
    .texture();
}

// Seconda tavola 128×64: insegne degli edifici.
export const plateRects = {
  medical: [0, 40, 84, 24],
  workshop: [0, 16, 64, 24],
  halt: [84, 32, 40, 32],
  no: [64, 0, 64, 16],
  n12: [0, 0, 16, 16],
  n21: [16, 0, 16, 16],
  n07: [32, 0, 16, 16],
};
export function plates(seed = 160) {
  const r = rng(seed),
    n = noise(seed, 64),
    s = new Sheet(128, 64);
  const plate = ([x, y, w, h], face, border) => {
    s.rect(x, y, w, h, border);
    for (let j = y + 2; j < y + h - 2; j++)
      for (let i = x + 2; i < x + w - 2; i++)
        s.set(i, j, n(i / 4, j / 4) > 0.88 ? 0x6b4534 : face, 0.9 + r() * 0.12);
  };
  plate(plateRects.medical, 0x1f4654, 0xd9d8cc);
  // Croce bianca su petrolio, generica
  s.rect(9, 46, 4, 12, 0xe4e6de);
  s.rect(5, 50, 12, 4, 0xe4e6de);
  write(s, "INFERMERIA", 21, 49, 0xe4e6de);
  plate(plateRects.workshop, 0xc99a35, 0x1f2122);
  write(s, "OFFICINA", 8, 25, 0x1b1c1c);
  plate(plateRects.halt, 0x8d2f25, 0xd9d8cc);
  write(s, "ALT", 87, 41, 0xe4e6de, 2);
  plate(plateRects.no, 0xd9d8cc, 0x8d2f25);
  write(s, "PERICOLO", 72, 5, 0x8d2f25);
  for (const [k, text] of [
    ["n12", "12"],
    ["n21", "21"],
    ["n07", "07"],
  ])
    write(s, text, plateRects[k][0] + 2, 4, 0xdfe0d6);
  return s.texture();
}
