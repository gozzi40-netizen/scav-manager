// Magazzino 17: guscio x −18…−2, z −12…6, varco x −12…−4 alto 4 m.
import * as T from "../vendor/three.module.min.js";
import { Batch } from "./batch.js";
import * as tex from "../textures/ps1.js";

const EAVE = 6,
  RIDGE = 7.9,
  MID = -10,
  roofY = (x) => RIDGE - (Math.abs(x - MID) / 8) * (RIDGE - EAVE);

export function buildWarehouse({ scene, solid, cover }) {
  const lambert = (map, extra) => new T.MeshLambertMaterial({ map, ...extra }),
    outer = new Batch(
      lambert(
        tex.corrugated({
          paint: 0x35606a,
          primer: 0x6f8482,
          rust: 0x7c4230,
          wear: 0.29,
          seed: 17,
        }),
      ),
      { tile: 4 },
    ),
    inner = new Batch(
      lambert(
        tex.corrugated({
          paint: 0x66747a,
          primer: 0x525c60,
          rust: 0x6e4435,
          wear: 0.24,
          seed: 23,
        }),
      ),
      { tile: 4 },
    ),
    metal = new Batch(lambert(tex.metal()), { tile: 2 }),
    wood = new Batch(lambert(tex.planks()), { tile: 1 }),
    crates = new Batch(lambert(tex.crate()), { fit: true }),
    floor = new Batch(lambert(tex.concrete()), { tile: 4 }),
    stripes = new Batch(lambert(tex.hazard()), { tile: 1 }),
    signs = new Batch(
      lambert(tex.signs(), {
        alphaTest: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    ),
    lamps = new Batch(new T.MeshBasicMaterial()),
    batches = [outer, inner, metal, wood, crates, floor, stripes, signs, lamps];

  const GRIME = 0x6f655c,
    STEEL = 0x6d7f86,
    DARK = 0x39434a,
    OXIDE = 0x9a4a38;

  // ---- Guscio: 10 cm di margine per lato, così la cella intera accanto alla
  // parete resta libera e route() trova sempre un punto di partenza
  solid(-10, 3, -12, 16, 6, 0.5);
  for (const x of [-18, -2]) solid(x, 3, -3, 0.5, 6, 18);
  solid(-15, 3, 6, 6, 6, 0.5);
  solid(-3, 3, 6, 2, 6, 0.5);
  // Doppia pelle: fuori vernice petrolio, dentro zincato
  const wall = (x, z, w, d, y = 3, h = 6) => {
    const alongX = w > d,
      out = Math.sign(alongX ? z + 3 : x - MID) * 0.075,
      size = alongX ? [w, h, 0.15] : [0.15, h, d],
      at = (s) => (alongX ? [x, y, z + s] : [x + s, y, z]),
      low = y - h / 2 < 0.1 ? GRIME : 0xffffff;
    outer.box(...at(out), ...size, { low });
    inner.box(...at(-out), ...size, { low });
  };
  wall(-10, -12, 16.3, 0.3);
  wall(-18, -3, 0.3, 18);
  wall(-2, -3, 0.3, 18);
  wall(-15, 6, 6, 0.3);
  wall(-3, 6, 2, 0.3);
  wall(-8, 6, 8, 0.3, 5, 2);
  // Timpani
  for (const [z, n] of [
    [6.15, 1],
    [5.85, -1],
    [-12.15, -1],
    [-11.85, 1],
  ]) {
    const skin = Math.abs(z + 3) > 9 ? outer : inner,
      white = new T.Color(0xffffff),
      ids = [
        [MID - 8 * n, EAVE],
        [MID + 8 * n, EAVE],
        [MID, RIDGE],
      ].map(([x, y]) => skin.vertex([x, y, z], [0, 0, n], (x * n) / 4, y / 4, white));
    skin.index.push(...ids);
  }
  // Falde: lastra mancante a ovest, da cui entra la pioggia
  const pitch = Math.atan2(RIDGE - EAVE, 8),
    slope = Math.hypot(8.5, 8.5 * Math.tan(pitch));
  const sheet = (side, a, b, z0, z1) => {
    // a,b: frazione della falda dal colmo alla gronda
    const m = (a + b) / 2,
      x = MID + side * 8.5 * m,
      y = RIDGE - 8.5 * m * Math.tan(pitch),
      rot = [0, 0, -side * pitch],
      d = z1 - z0,
      z = (z0 + z1) / 2;
    cover?.(x, y + 0.10, z, slope * (b - a), 0.12, d, rot[2]);
    outer.box(x, y + 0.13, z, slope * (b - a), 0.06, d, { tint: 0x8d9a9f, rot });
    inner.box(x, y + 0.08, z, slope * (b - a), 0.05, d, { tint: 0x70787c, rot });
  };
  sheet(1, 0, 1, -12.5, 6.6);
  sheet(-1, 0, 1, -12.5, -7);
  sheet(-1, 0, 1, -4.5, 6.6);
  sheet(-1, 0, 0.28, -7, -4.5);
  sheet(-1, 0.68, 1, -7, -4.5);
  metal.box(MID, RIDGE + 0.16, -2.95, 0.7, 0.08, 19.1, { tint: STEEL });

  // ---- Struttura: portali rosso ossido, capriate e arcarecci
  for (const z of [-11.6, -7.6, -3.4, 0.8, 5.6]) {
    for (const x of [-17.7, -2.3]) {
      metal.box(x, 3, z, 0.12, 6, 0.26, { tint: OXIDE, low: 0x5b382f });
      for (const s of [-0.12, 0.12])
        metal.box(x, 3, z + s, 0.26, 6, 0.04, { tint: OXIDE, low: 0x5b382f });
    }
    metal.beam(-17.8, 5.72, -2.2, 5.72, z, 0.17, { tint: OXIDE });
    metal.beam(-17.8, 5.92, MID, 7.72, z, 0.15, { tint: OXIDE });
    metal.beam(MID, 7.72, -2.2, 5.92, z, 0.15, { tint: OXIDE });
    for (const [x0, y0, x1, y1] of [
      [-10, 5.7, -10, 7.7],
      [-14, 5.7, -14, 6.8],
      [-6, 5.7, -6, 6.8],
      [-14, 5.7, -10, 7.6],
      [-6, 5.7, -10, 7.6],
    ])
      metal.beam(x0, y0, x1, y1, z, 0.09, { tint: OXIDE });
  }
  for (const x of [-16.4, -14, -11.8, -8.2, -6, -3.6])
    metal.box(x, roofY(x) - 0.02, -3, 0.1, 0.12, 17.7, { tint: DARK });

  // ---- Pavimento interno e segnaletica orizzontale
  const flat = (batch, x, z, w, d, y, tint, uv) =>
    batch.quad(
      [
        [x - w / 2, y, z + d / 2],
        [x + w / 2, y, z + d / 2],
        [x + w / 2, y, z - d / 2],
        [x - w / 2, y, z - d / 2],
      ],
      [0, 1, 0],
      uv ?? [
        [0, 0],
        [w / batch.tile, 0],
        [w / batch.tile, d / batch.tile],
        [0, d / batch.tile],
      ],
      tint,
    );
  flat(floor, -10, -3, 16, 18.4, 0.006, 0xffffff);
  const YELLOW = 0xd0a03c;
  for (const x of [-11.6, -6.4]) flat(metal, x, 0.2, 0.12, 11.2, 0.014, YELLOW);
  flat(metal, -9, -5.4, 5.3, 0.12, 0.014, YELLOW);
  flat(stripes, -8, 6.05, 8, 0.45, 0.014, 0xffffff);
  // Cornice intorno al dossier: lo sguardo ci cade entrando
  for (const s of [-1, 1]) {
    flat(stripes, -9, -3 + s * 0.95, 2.1, 0.2, 0.016, 0xffffff);
    flat(stripes, -9 + s * 0.95, -3, 0.2, 1.7, 0.016, 0xffffff);
  }

  // ---- Varco: montanti, serranda avvolta, guide
  for (const x of [-12, -4]) {
    stripes.box(x, 1.1, 6, 0.2, 2.2, 0.42);
    metal.box(x, 3.1, 6, 0.18, 1.8, 0.4, { tint: STEEL });
  }
  cover?.(-8, 4.98, 6, 8, 2.04, 0.42);
  metal.box(-8, 4.03, 6, 8.1, 0.14, 0.42, { tint: STEEL });
  metal.box(-8, 4.45, 5.5, 8, 0.62, 0.62, { tint: DARK });
  inner.box(-8, 3.86, 5.62, 7.8, 0.36, 0.05, { tint: 0x9aa0a0 });
  metal.box(-8, 3.66, 5.62, 7.8, 0.07, 0.1, { tint: DARK });

  // ---- Cartelli e stencil
  const sign = (name, x, y, z, w, h, facing = "z+", tint = 0xffffff) => {
    const [rx, ry, rw, rh] = tex.signRects[name],
      uv = [
        [rx, ry],
        [rx + rw, ry],
        [rx + rw, ry + rh],
        [rx, ry + rh],
      ].map(([a, b]) => [a / 128, b / 128]),
      n = { "z+": [0, 0, 1], "z-": [0, 0, -1], "x+": [1, 0, 0], "x-": [-1, 0, 0] }[facing],
      u = [n[2], 0, -n[0]],
      pts = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => [
        x + (u[0] * a * w) / 2,
        y + (b * h) / 2,
        z + (u[2] * a * w) / 2,
      ]);
    signs.quad(pts, n, uv, tint);
  };
  sign("number", -10, 5.95, 6.18, 2.5, 2.5);
  sign("number", -15, 3.1, 6.18, 3.3, 3.3);
  sign("depot", -15, 5.15, 6.18, 3.2, 1.2);
  sign("number", -1.82, 3.4, 0, 3.6, 3.6, "x+");
  sign("load", -3, 2.7, 6.18, 1.5, 0.56);
  sign("danger", -3.4, 1.9, 6.18, 0.7, 0.7);
  sign("stop", -2.6, 1.9, 6.18, 0.7, 0.7);
  sign("number", -7.8, 3.7, -11.82, 2.6, 2.6, "z+", 0xb9bdb6);
  sign("max", -17.64, 3.75, -8.9, 1.5, 0.75, "x+");
  sign("max", -17.64, 3.75, -2.5, 1.5, 0.75, "x+");
  sign("danger", -2.18, 2.5, -1.3, 0.8, 0.8, "x-");
  sign("notice", -2.18, 1.7, 3.6, 0.7, 0.8, "x-");
  sign("arrow", -4.5, 2.6, -11.82, 0.8, 0.8);

  // ---- Arredi. Ogni ingombro visibile ha un solo box di collisione.
  const pallet = (x, z, y = 0) => {
    for (const i of [-0.5, 0, 0.5]) wood.box(x + i, y + 0.06, z, 0.12, 0.1, 1, { tint: 0x9c8f7c });
    for (let i = 0; i < 5; i++)
      wood.box(x, y + 0.13, z - 0.42 + i * 0.21, 1.2, 0.03, 0.15, { tint: 0xc8b89c });
  };
  const TINTS = [0xffffff, 0xb9c4a6, 0xcfb09a];
  const crate = (x, y, z, s, k = 0, h = s) =>
    crates.box(x, y + h / 2, z, s, h, s, { tint: TINTS[k % 3], low: 0x8d8375 });
  const drum = (x, z, tint) => {
    // Ottagono: due box incrociati bastano a 320 righe
    for (const a of [0, Math.PI / 4])
      metal.box(x, 0.45, z, 0.5, 0.9, 0.5, { tint, low: 0x4d3a33, rot: [0, a, 0] });
    for (const y of [0.3, 0.6])
      for (const a of [0, Math.PI / 4])
        metal.box(x, y, z, 0.54, 0.04, 0.54, { tint: DARK, rot: [0, a, 0] });
  };
  // Scaffale aperto: montanti blu, correnti arancio spento, tre ripiani
  const rack = (x, z, w, d, seed) => {
    solid(x, 1.6, z, w, 3.2, d);
    const r = tex.rng(seed),
      alongX = w > d,
      long = Math.max(w, d);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        metal.box(x + a * (w / 2 - 0.05), 1.6, z + b * (d / 2 - 0.05), 0.09, 3.2, 0.09, {
          tint: 0x37626f,
        });
    for (const y of [0.18, 1.3, 2.4]) {
      wood.box(x, y, z, w - 0.1, 0.05, d - 0.1, { tint: 0x8f8574 });
      for (const s of [-1, 1])
        metal.box(
          x + (alongX ? 0 : s * (w / 2 - 0.05)),
          y - 0.07,
          z + (alongX ? s * (d / 2 - 0.05) : 0),
          alongX ? w - 0.1 : 0.06,
          0.11,
          alongX ? 0.06 : d - 0.1,
          { tint: 0xa8623c },
        );
      for (let p = -long / 2 + 0.5; p < long / 2 - 0.3; p += 0.84) {
        const k = r();
        if (k < 0.22) continue;
        const s = 0.5 + r() * 0.22;
        crate(x + (alongX ? p : 0), y + 0.03, z + (alongX ? 0 : p), s, Math.floor(k * 9));
      }
    }
  };
  for (const [i, z] of [-10.3, -7.3, -4.3, -1.3].entries()) rack(-17.05, z, 1, 2.8, 200 + i);
  for (const [i, x] of [-13.9, -10.9].entries()) rack(x, -11.25, 2.8, 1, 300 + i);

  // Bancali carichi lungo il lato est
  const load = (x, z, layout) => {
    pallet(x, z);
    let top = 0.15;
    for (const [dx, y, dz, s, k] of layout) {
      crate(x + dx, 0.15 + y, z + dz, s, k);
      top = Math.max(top, 0.15 + y + s);
    }
    solid(x, top / 2, z, 1.24, top, 1.04);
  };
  load(-3.2, -10.6, [[0, 0, 0, 1, 1], [0.05, 1, 0, 0.8, 0]]);
  load(-3.2, -8.9, [[-0.05, 0, 0, 1, 0]]);
  load(-3.2, -5.2, [[0, 0, 0, 1, 2], [-0.1, 1, 0.05, 0.7, 1]]);
  // Coperture basse nella navata, fuori dalla linea ingresso–dossier
  load(-13.6, 2.2, [[0, 0, 0, 1, 0]]);
  load(-5, -7.2, [[0, 0, 0, 0.98, 1]]);
  // Pila di bancali vuoti
  for (let i = 0; i < 6; i++) pallet(-16.6 + (i % 2) * 0.05, 3.6, i * 0.15);
  solid(-16.6, 0.45, 3.6, 1.25, 0.9, 1.04);
  // Fusti: due dentro, tre in facciata
  drum(-2.75, 1, 0x8c4a38);
  drum(-2.8, 1.65, 0x3e6571);
  solid(-2.78, 0.45, 1.32, 0.6, 0.9, 1.25);
  drum(-13.1, 6.7, 0x3e6571);
  drum(-13.75, 6.75, 0x8c4a38);
  solid(-13.42, 0.45, 6.72, 1.25, 0.9, 0.6);
  for (let i = 0; i < 4; i++) pallet(-16.7, 6.95, i * 0.15);
  crate(-16.7, 0.6, 6.95, 0.8, 1);
  solid(-16.7, 0.7, 6.95, 1.24, 1.4, 1.04);

  // Carrello elevatore fermo, forche verso il varco
  const fx = -14.2,
    fz = -5;
  solid(fx, 1.05, fz - 0.25, 1.2, 2.1, 2.3);
  metal.box(fx, 0.62, fz - 0.5, 1.1, 0.6, 1.7, { tint: 0xb98a34, low: 0x6b4f2c });
  metal.box(fx, 1.05, fz - 1.1, 1.04, 0.35, 0.55, { tint: 0xb98a34 });
  metal.box(fx, 1.02, fz - 0.45, 0.5, 0.18, 0.5, { tint: 0x2b2d2e });
  metal.box(fx, 1.3, fz - 0.72, 0.5, 0.5, 0.1, { tint: 0x2b2d2e });
  for (const s of [-1, 1]) {
    metal.box(fx + s * 0.48, 1.5, fz + 0.25, 0.06, 1.2, 0.06, { tint: DARK });
    metal.box(fx + s * 0.48, 1.5, fz - 1.1, 0.06, 1.2, 0.06, { tint: DARK });
    metal.box(fx + s * 0.3, 1.05, fz + 0.45, 0.09, 2.1, 0.1, { tint: DARK });
    metal.box(fx + s * 0.25, 0.1, fz + 1, 0.12, 0.05, 1.05, { tint: 0x9aa0a0 });
    for (const z of [0, -1])
      metal.box(fx + s * 0.52, 0.26, fz + z, 0.2, 0.52, 0.52, { tint: 0x1c1e1f });
  }
  metal.box(fx, 2.08, fz - 0.42, 1.05, 0.06, 1.4, { tint: DARK });
  // Le forche sporgono: collisione dedicata, bassa
  solid(fx, 0.1, fz + 1.2, 0.8, 0.2, 0.7);

  // ---- Facciata: dissuasori, gronda, pluviale, quadro elettrico
  for (const x of [-12.5, -3.5]) {
    stripes.box(x, 0.5, 7.1, 0.24, 1, 0.24);
    solid(x, 0.5, 7.1, 0.24, 1, 0.24);
  }
  for (const x of [-18.45, -1.55]) metal.box(x, 5.86, -2.95, 0.2, 0.16, 19, { tint: DARK });
  for (const x of [-17.85, -2.12]) metal.box(x, 2.95, 6.26, 0.14, 5.9, 0.14, { tint: DARK });
  metal.box(-1.72, 1.6, 4.2, 0.24, 0.9, 0.6, { tint: STEEL });
  metal.box(-1.76, 3.9, 4.2, 0.06, 3.7, 0.06, { tint: DARK });

  // ---- Lampade: ambra sull'ingresso, campane sospese all'interno
  const AMBER = 0xffbd66;
  metal.box(-8, 4.72, 6.5, 0.08, 0.08, 0.75, { tint: DARK });
  metal.box(-8, 4.62, 6.86, 1.3, 0.1, 0.42, { tint: DARK });
  lamps.box(-8, 4.52, 6.86, 1.1, 0.1, 0.28, { tint: AMBER });
  for (const [x, z] of [
    [-9, -3],
    [-9, 2.9],
    [-9, -9],
  ]) {
    const on = z !== -9; // l'ultima è fulminata: fondo in penombra
    metal.box(x, 5.2, z, 0.03, 1, 0.03, { tint: DARK });
    metal.box(x, 4.7, z, 0.34, 0.16, 0.34, { tint: DARK });
    metal.box(x, 4.58, z, 0.72, 0.1, 0.72, { tint: STEEL });
    lamps.box(x, 4.5, z, 0.46, 0.07, 0.46, { tint: on ? AMBER : 0x23282b });
  }
  for (const b of batches) b.build(scene);

  const halo = new T.Mesh(
    new T.PlaneGeometry(4.2, 4.2),
    new T.MeshBasicMaterial({
      map: tex.glow(),
      color: 0xff9a42,
      transparent: true,
      opacity: 0.55,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  halo.position.set(-8, 4.5, 7.05);
  scene.add(halo);

  const light = (x, y, z, power, range) => {
    const l = new T.PointLight(0xff9d45, power, range);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const entrance = light(-8, 4.1, 7.5, 62, 15);
  light(-9, 4.1, -2.4, 62, 15);
  // Sfarfallio raro della lampada d'ingresso, mai del tutto spenta
  return (t) => {
    const k = Math.sin(t * 1.7) + Math.sin(t * 2.9) > 1.86 && Math.sin(t * 47) > 0 ? 0.55 : 1;
    entrance.intensity = 62 * k;
    halo.material.opacity = 0.55 * k;
  };
}
