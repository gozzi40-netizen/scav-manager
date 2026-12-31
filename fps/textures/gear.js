// Atlante 128×128 dell'equipaggiamento: 16 celle da 32 px in scala di grigi.
// Il colore arriva dai vertici, quindi un solo materiale serve fucile, mani e guardie.
import { Sheet, noise, rng } from "./ps1.js";

export const cells = {
  cloth: 0,
  metal: 1,
  polymer: 2,
  glove: 3,
  webbing: 4,
  wood: 5,
  knit: 6,
  rail: 7,
  plain: 8,
  boot: 9,
  stamped: 10,
  tape: 11,
  blued: 12,
  oldwood: 13,
  bakelite: 14,
  leather: 15,
};

export function gear(seed = 170) {
  const r = rng(seed),
    n = noise(seed, 32),
    m = noise(seed + 1, 8),
    s = new Sheet(128),
    paint = (cell, fn) => {
      const x0 = (cell % 4) * 32,
        y0 = (cell >> 2) * 32;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) s.set(x0 + x, y0 + y, 0xffffff, Math.min(1, fn(x, y)));
    };
  // Tela lisa: trama, pieghe, toppa consumata e macchie
  paint(cells.cloth, (x, y) => {
    const fold = Math.abs(((x + n(x / 3, y / 5) * 9) % 13) - 6) < 1 ? -0.13 : 0,
      stain = m(x / 5, y / 5) > 0.68 ? -0.2 : 0,
      patch = x > 17 && x < 28 && y > 8 && y < 19;
    if (patch && (x === 18 || x === 27 || y === 9 || y === 18)) return (x + y) % 2 ? 0.45 : 0.75;
    return 0.8 + fold + stain + (patch ? 0.12 : 0) + ((x + y) % 2) * 0.05 + r() * 0.06;
  });
  paint(cells.metal, (x, y) => {
    const scratch = n(x / 9, y * 1.7) > 0.86 ? 0.28 : 0,
      edge = y < 2 || y > 29 ? 0.26 : 0;
    return 0.62 + m(x / 6, y / 6) * 0.16 + scratch + edge + r() * 0.05;
  });
  paint(cells.polymer, (x, y) => 0.68 + ((x % 3 === 0) !== (y % 3 === 0) ? 0.1 : 0) + r() * 0.06);
  // Guanto: cuciture fra le dita e nocche chiare
  paint(cells.glove, (x, y) => {
    if (x % 8 === 0) return 0.42;
    return 0.72 + (y > 20 && y < 25 ? 0.2 : 0) + n(x / 2, y / 2) * 0.12 + r() * 0.05;
  });
  paint(cells.webbing, (x, y) => {
    if (y % 8 === 0) return 0.45;
    if (y % 8 === 1 || y % 8 === 7) return x % 2 ? 0.95 : 0.7;
    return 0.74 + (x % 2) * 0.07 + r() * 0.05;
  });
  paint(cells.wood, (x, y) => 0.6 + n(x / 9, y) * 0.36 + (y % 11 === 0 ? -0.2 : 0));
  paint(cells.knit, (x, y) => 0.66 + ((y + (x % 4 < 2 ? 0 : 1)) % 3 ? 0.14 : -0.06) + r() * 0.06);
  paint(cells.rail, (x, y) => (x % 6 < 2 ? 0.36 : 0.86) + (y > 27 ? 0.1 : 0));
  paint(cells.plain, () => 0.88 + r() * 0.08);
  // Stivale: suola, fango che risale, lacci
  paint(cells.boot, (x, y) => {
    if (y < 4) return 0.35;
    if (y < 7 + n(x / 3, 1) * 9) return 0.95;
    return x > 12 && x < 20 && y % 4 === 0 ? 0.9 : 0.55 + r() * 0.08;
  });
  // Castello stampato: nervatura, rivetti, tacche del selettore
  paint(cells.stamped, (x, y) => {
    if (y === 9 || y === 23) return 0.42;
    if (y === 10 || y === 24) return 0.98;
    if ((x === 5 || x === 26) && (y === 5 || y === 27)) return 1;
    const scratch = n(x * 1.3, y / 7) > 0.88 ? 0.24 : 0;
    return 0.64 + m(x / 7, y / 7) * 0.14 + scratch + r() * 0.05;
  });
  paint(cells.tape, (x, y) => ((x + (y >> 2)) % 9 === 0 ? 0.5 : 0.84 + r() * 0.1));
  // A4, aggiunte in coda: le celle di A3 restano identiche.
  // Brunitura: quasi nera, spigoli lucidi e aloni bruni di usura
  paint(cells.blued, (x, y) => {
    const edge = y < 2 || y > 29 || x < 1 || x > 30 ? 0.34 : 0,
      worn = m(x / 5, y / 6) > 0.7 ? 0.16 : 0,
      scratch = n(x / 8, y * 1.9) > 0.88 ? 0.26 : 0;
    return 0.5 + edge + worn + scratch + r() * 0.05;
  });
  // Legno di servizio: venatura lunga, ammaccature e tacche incise
  paint(cells.oldwood, (x, y) => {
    const grain = n(x / 10, y * 0.9) * 0.3,
      dent = n(x / 2.5, y / 2.5) > 0.87 ? -0.24 : 0,
      notch = x > 21 && x < 29 && x % 2 === 0 && y > 12 && y < 18 ? -0.32 : 0;
    return 0.62 + grain + dent + notch + (m(x / 6, y / 6) > 0.72 ? 0.14 : 0);
  });
  // Guancette: zigrino a rombi consumato al centro, bordo liscio
  paint(cells.bakelite, (x, y) => {
    if (x < 3 || x > 28 || y < 3 || y > 28) return 0.9;
    const rub = Math.hypot(x - 15.5, y - 17) < 6 + n(x / 3, y / 3) * 4;
    return rub ? 0.86 + r() * 0.06 : (x + y) % 4 === 0 || (x - y + 32) % 4 === 0 ? 0.46 : 0.76;
  });
  paint(cells.leather, (x, y) => {
    const stitch = (x === 2 || x === 29) && y % 3 ? 0.3 : 0;
    return 0.6 + n(x / 4, y / 4) * 0.2 + stitch + (y > 28 ? 0.18 : 0) + r() * 0.05;
  });
  return s.texture();
}
