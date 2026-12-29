// Esterni di A2: torre, container, camion, recinzione, cavi, barricate e pini.
import * as T from "../vendor/three.module.min.js";
import * as tex from "../textures/ps1.js";

const DARK = 0x39434a,
  STEEL = 0x6d7f86,
  OXIDE = 0x9a4a38,
  AMBER = 0xffbd66;

// Griglia: route() lavora su celle intere con raggio 0,34 m. Una faccia deve
// cadere 0,16–0,60 m oltre un intero verso l'esterno, altrimenti chi la tocca
// arrotonda a una cella occupata. Con centro intero: lati 0,4–1,2 o 2,4–3,2 m.
// Con centro a mezzo metro: lati 1,4–2,2 o 3,4–4,2 m.
// [x, z, colore, numero]
export const containers = [
  [8.5, 8.5, 0xa84a38, "n12"],
  [12.5, -5.5, 0x8f4433, "n07"],
  [21.5, 12.5, 0x4b7078, "n21"],
  [-22.5, 16.5, 0xa84a38, "n07"],
  [-13.5, -21.5, 0x56715c, "n12"],
];
export const truck = { x: 3, z: -8.2, w: 2.4, h: 3, d: 6.8 };

function buildContainers({ kit, solid }) {
  for (const [x, z, tint, number] of containers) {
    solid(x, 1.6, z, 4, 3.2, 10);
    kit.panel.box(x, 1.62, z, 3.84, 2.96, 9.84, { tint, low: 0x4f3a34 });
    // Telaio e blocchi d'angolo
    for (const a of [-1.94, 1.94]) {
      for (const y of [0.1, 3.12]) kit.metal.box(x + a, y, z, 0.12, 0.18, 10, { tint, low: DARK });
      for (const b of [-4.94, 4.94])
        kit.metal.box(x + a, 1.6, z + b, 0.14, 3.2, 0.14, { tint, low: DARK });
    }
    for (const b of [-4.94, 4.94])
      for (const y of [0.1, 3.12]) kit.metal.box(x, y, z + b, 4, 0.18, 0.12, { tint });
    // Porte con barre di chiusura verso +Z
    kit.metal.box(x, 1.6, z + 4.95, 0.05, 2.9, 0.06, { tint: DARK });
    for (const a of [-1.3, -0.45, 0.45, 1.3]) {
      kit.metal.box(x + a, 1.6, z + 4.98, 0.06, 2.8, 0.06, { tint: 0x6b6f6d });
      kit.metal.box(x + a + 0.14, 1.25, z + 5, 0.34, 0.06, 0.05, { tint: 0x6b6f6d });
    }
    for (const s of [-1, 1])
      kit.plate(number, x + s * 1.94, 2.25, z + 3.4, 1.5, s > 0 ? "x+" : "x-");
    kit.plate(number, x, 2.4, z - 4.94, 1.3, "z-");
  }
}

function buildTower({ kit, solid, cover, scene }) {
  const X = 3,
    Z = -19;
  for (const x of [1, 5])
    for (const z of [-17, -21]) {
      solid(x, 4, z, 0.4, 8, 0.4);
      kit.metal.box(x, 4, z, 0.26, 8, 0.26, { tint: STEEL, low: 0x6b4a3c });
      kit.concrete.box(x, 0.14, z, 0.7, 0.28, 0.7, { tint: 0x9a9b94 });
    }
  // Controventi: la base resta percorribile, i primi partono da 2,6 m
  for (const [y0, y1] of [
    [2.6, 5.2],
    [5.2, 7.8],
  ]) {
    for (const z of [-17, -21]) {
      kit.metal.strut([1, y0, z], [5, y1, z], 0.09, { tint: OXIDE });
      kit.metal.strut([5, y0, z], [1, y1, z], 0.09, { tint: OXIDE });
      kit.metal.box(X, y0, z, 4, 0.12, 0.12, { tint: STEEL });
    }
    for (const x of [1, 5]) {
      kit.metal.strut([x, y0, -17], [x, y1, -21], 0.09, { tint: OXIDE });
      kit.metal.strut([x, y0, -21], [x, y1, -17], 0.09, { tint: OXIDE });
      kit.metal.box(x, y0, Z, 0.12, 0.12, 4, { tint: STEEL });
    }
  }
  // Scala a pioli spezzata: comunica che la torre non è accessibile
  for (const z of [-19.3, -18.7]) kit.metal.box(5.35, 5.4, z, 0.06, 5.2, 0.06, { tint: STEEL });
  for (let y = 3; y < 8; y += 0.36) kit.metal.box(5.35, y, Z, 0.05, 0.05, 0.6, { tint: STEEL });
  // Piattaforma, parapetto, cabina
  cover?.(X, 8, Z, 6, 0.4, 6);
  cover?.(X, 9.3, Z, 4, 2.2, 4);
  cover?.(X, 10.5, Z, 5, 0.3, 5);
  kit.wood.box(X, 8.1, Z, 6, 0.14, 6, { tint: 0x8d8371 });
  for (const s of [-2.9, 2.9]) {
    kit.metal.box(X + s, 7.95, Z, 0.16, 0.3, 6, { tint: STEEL });
    kit.metal.box(X, 7.95, Z + s, 6, 0.3, 0.16, { tint: STEEL });
    for (const y of [8.6, 9.05]) {
      kit.metal.box(X + s, y, Z, 0.05, 0.05, 5.8, { tint: STEEL });
      kit.metal.box(X, y, Z + s, 5.8, 0.05, 0.05, { tint: STEEL });
    }
    for (const o of [-2.9, -1, 1, 2.9]) {
      kit.metal.box(X + s, 8.6, Z + o, 0.06, 0.95, 0.06, { tint: STEEL });
      kit.metal.box(X + o, 8.6, Z + s, 0.06, 0.95, 0.06, { tint: STEEL });
    }
  }
  kit.panel.box(X, 8.7, Z, 4, 1.1, 4, { tint: 0x5b7f86, low: 0x54453e });
  kit.lamps.box(X, 9.6, Z, 3.8, 0.75, 3.8, { tint: 0xd79a50 });
  for (const a of [-1.95, -0.65, 0.65, 1.95])
    for (const s of [-1.95, 1.95]) {
      kit.metal.box(X + a, 9.62, Z + s, 0.12, 0.85, 0.12, { tint: DARK });
      kit.metal.box(X + s, 9.62, Z + a, 0.12, 0.85, 0.12, { tint: DARK });
    }
  kit.panel.box(X, 10.1, Z, 4.1, 0.24, 4.1, { tint: 0x5b7f86 });
  for (const s of [-1, 1])
    kit.panel.box(X + s * 1.3, 10.5, Z, 2.75, 0.1, 5.2, {
      tint: 0x6a5750,
      rot: [0, 0, -s * 0.24],
    });
  kit.metal.box(X + 1.4, 11.7, Z - 1.4, 0.05, 2.2, 0.05, { tint: DARK });
  kit.halo(X, 9.6, Z + 2.1, 5, "z+", 0x9a5a22);

  // Faro: testa e fascio seguono il bersaglio, senza luci aggiuntive
  kit.metal.box(X, 8.7, -15.95, 0.12, 0.9, 0.12, { tint: DARK });
  const head = new T.Group(),
    lens = new T.Mesh(
      new T.CylinderGeometry(0.34, 0.24, 0.5, 8).rotateX(Math.PI / 2),
      new T.MeshLambertMaterial({ color: 0x4d5a60, emissive: 0x3a3428 }),
    ),
    length = 24,
    cone = new T.CylinderGeometry(length * 0.2, 0.28, length, 14, 1, true)
      .rotateX(Math.PI / 2)
      .translate(0, 0, length / 2),
    fade = new Float32Array(cone.attributes.position.count * 3),
    beam = new T.Mesh(
      cone,
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false, // solo facce esterne: da dentro il fascio non abbaglia
      }),
    );
  for (let i = 0; i < fade.length; i += 3) {
    const k = 0.045 * (1 - cone.attributes.position.array[i + 2] / length) ** 1.5;
    fade.set([k, k * 0.9, k * 0.7], i);
  }
  cone.setAttribute("color", new T.BufferAttribute(fade, 3));
  head.position.set(X, 9.2, -15.95);
  head.add(lens, beam);
  scene.add(head);
  return head;
}

function buildTruck({ kit, solid }) {
  // Camion abbandonato, muso verso lo spawn
  const { x, z, w, h, d } = truck,
    front = z + d / 2,
    GREEN = 0x5c7059;
  solid(x, h / 2, z, w, h, d);
  kit.metal.box(x, 0.72, z, 1, 0.2, d - 0.4, { tint: 0x2b2d2e });
  // Cabina
  kit.panel.box(x, 1.4, front - 1.3, 2.2, 1.1, 1.5, { tint: GREEN, low: 0x54453a });
  kit.panel.box(x, 2.25, front - 1.45, 2.1, 0.75, 1.2, { tint: GREEN });
  kit.panel.box(x, 1.25, front - 0.35, 1.5, 0.85, 0.65, { tint: GREEN, low: 0x54453a });
  kit.lamps.box(x - 0.5, 2.26, front - 0.84, 0.88, 0.52, 0.04, { tint: 0x182226 });
  kit.lamps.box(x + 0.5, 2.26, front - 0.84, 0.88, 0.52, 0.04, { tint: 0x263238 });
  for (const s of [-1, 1]) {
    kit.lamps.box(x + s * 1.06, 2.26, front - 1.4, 0.03, 0.5, 0.75, { tint: 0x182226 });
    kit.metal.box(x + s * 0.93, 1.02, front - 0.45, 0.42, 0.1, 0.95, { tint: GREEN });
    kit.metal.box(x + s * 1.16, 2.2, front - 0.8, 0.06, 0.4, 0.2, { tint: DARK });
    // Ruote anteriori a terra, posteriori gemellate
    for (const [b, y] of [
      [front - 0.5, 0.4],
      [z - 1.2, 0.46],
      [z - 2.3, 0.46],
    ])
      for (const r of [0, Math.PI / 4])
        kit.metal.box(x + s * 0.94, y, b, 0.34, 0.68, 0.68, { tint: 0x1a1c1d, rot: [r, 0, 0] });
  }
  for (let i = 0; i < 6; i++)
    kit.metal.box(x - 0.5 + i * 0.2, 1.25, front - 0.01, 0.07, 0.6, 0.04, { tint: DARK });
  kit.metal.box(x, 0.72, front + 0.02, 2.3, 0.22, 0.14, { tint: 0x8a8a80 });
  // Un solo faro ancora vivo, debole
  kit.lamps.box(x - 0.93, 1.2, front - 0.02, 0.26, 0.24, 0.1, { tint: 0xffd9a0 });
  kit.lamps.box(x + 0.93, 1.2, front - 0.02, 0.26, 0.24, 0.1, { tint: 0x2a2c2a });
  kit.halo(x - 0.93, 1.2, front + 0.12, 1.9, "z+", 0xc98a45);
  // Cassone telonato con centine e telo strappato
  const back = z - d / 2,
    bed = 4.4,
    mid = back + bed / 2;
  kit.wood.box(x, 0.98, mid, 2.36, 0.12, bed, { tint: 0x8d8371 });
  for (const s of [-1, 1]) {
    kit.wood.box(x + s * 1.14, 1.35, mid, 0.08, 0.65, bed, { tint: 0x7d8a70, low: 0x5a4c3e });
    kit.sand.box(x + s * 1.1, 2.1, mid + 0.55, 0.05, 0.9, bed - 1.1, { tint: 0x74836a, low: 0x565c4c });
    kit.sand.box(x + s * 0.55, 2.77, mid + 0.55, 1.14, 0.05, bed - 1.1, {
      tint: 0x7f8f74,
      rot: [0, 0, -s * 0.38],
    });
    kit.metal.box(x + s * 1.1, 2.05, back + 0.08, 0.06, 0.9, 0.06, { tint: DARK });
  }
  kit.wood.box(x, 1.35, back + 0.04, 2.3, 0.6, 0.08, { tint: 0x7d8a70 });
  kit.metal.box(x, 2.5, back + 0.08, 2.2, 0.06, 0.06, { tint: DARK });
}

function buildFence({ kit, solid, wires }) {
  // Muro pieno di 2 m, come nel prototipo, con rete e filo spinato sopra
  for (const i of [-32, 32]) {
    solid(i, 1, 0, 0.4, 2, 64);
    solid(0, 1, i, 64, 2, 0.4);
    kit.concrete.box(i, 1, 0, 0.36, 2, 64, { tint: 0x929a9a, low: 0x545650, cut: 4 });
    kit.concrete.box(0, 1, i, 64, 2, 0.36, { tint: 0x929a9a, low: 0x545650, cut: 4 });
  }
  const missing = new Set(["z-3", "x4", "z11"]); // tratti di rete caduti
  for (const [axis, sign] of [
    ["x", -1],
    ["x", 1],
    ["z", -1],
    ["z", 1],
  ]) {
    const at = (o) => (axis === "x" ? [sign * 32, o] : [o, sign * 32]);
    for (let k = 0; k <= 16; k++) {
      const o = -32 + k * 4,
        [x, z] = at(o);
      kit.metal.box(x, 1.8, z, 0.12, 3.6, 0.12, { tint: 0x7f8a8c, low: 0x5b4b42 });
      kit.concrete.box(x, 1, z, 0.5, 2.06, 0.5, { tint: 0x7d8484, low: 0x4b4d48 });
      if (k === 16) break;
      const gone = missing.has((sign < 0 ? axis : "") + k) || missing.has(axis + (sign * k)),
        [mx, mz] = at(o + 2),
        facing = axis + (sign > 0 ? "-" : "+");
      if (!gone) {
        const u = 4 / 0.8,
          v = 1.4 / 0.8;
        kit.upright(kit.chain, mx, 2.75, mz, 4, 1.4, facing, [
          [0, 0],
          [u, 0],
          [u, v],
          [0, v],
        ], 0x9fabad);
      }
      const [nx, nz] = at(o + 4);
      for (const y of gone ? [3.55] : [3.5, 3.62])
        for (let s = 0; s < 4; s++) {
          const p = (t) => [
            x + (nx - x) * t,
            y - (gone ? 0.9 : 0.06) * Math.sin(Math.PI * t),
            z + (nz - z) * t,
          ];
          wires.push(...p(s / 4), ...p((s + 1) / 4));
        }
    }
  }
  // Cancello sud, chiuso alle spalle dello spawn
  for (const s of [-1, 1]) {
    kit.panel.box(s * 2.05, 1.7, 31.72, 4, 3.1, 0.1, { tint: 0x5b7f86, low: 0x54453e });
    kit.stripes.box(s * 2.05, 0.55, 31.65, 3.9, 0.3, 0.05);
    kit.metal.box(s * 4.3, 2, 31.7, 0.35, 4, 0.35, { tint: DARK });
    kit.plate("halt", s * 2.05, 2.3, 31.66, 1.4, "z-");
  }
  kit.metal.box(0, 1.5, 31.62, 1.3, 0.14, 0.12, { tint: 0x9a9d98 });
}

function buildBarricades({ kit, solid }) {
  const r = tex.rng(909);
  // Sacchi: 1,2 m. Accovacciati si resta coperti, in piedi si spara sopra.
  const sandbags = (x, z, length, alongX) => {
    solid(x, 0.6, z, alongX ? length : 0.6, 1.2, alongX ? 0.6 : length);
    const n = Math.round(length / 0.55),
      step = length / n;
    for (let row = 0; row < 6; row++)
      for (let i = 0; i < n - (row % 2); i++) {
        const o = -length / 2 + step * (i + 0.5 + (row % 2) * 0.5),
          k = 0.86 + r() * 0.2,
          tint = (Math.round(0xb8 * k) << 16) | (Math.round(0xb0 * k) << 8) | Math.round(0x98 * k),
          turn = (r() - 0.5) * 0.2,
          slip = (r() - 0.5) * 0.08;
        // Due box sfalsati danno al sacco un profilo bombato
        for (const [l, h, t] of [
          [step * 1.04, 0.13, 0.42],
          [step * 0.84, 0.215, 0.56],
        ])
          kit.sand.box(
            x + (alongX ? o : slip),
            0.1 + row * 0.2,
            z + (alongX ? slip : o),
            alongX ? l : t,
            h,
            alongX ? t : l,
            { tint, low: 0x6f6754, rot: [0, turn, 0] },
          );
      }
  };
  const barrier = (x, z, alongX) => {
    solid(x, 0.55, z, alongX ? 2.4 : 0.6, 1.1, alongX ? 0.6 : 2.4);
    const put = (batch, y, h, t, options) =>
      batch.box(x, y, z, alongX ? 2.4 : t, h, alongX ? t : 2.4, options);
    put(kit.concrete, 0.16, 0.32, 0.6, { tint: 0xb0b3ab, low: 0x5b5d57 });
    put(kit.concrete, 0.44, 0.26, 0.38, { tint: 0xb0b3ab });
    put(kit.concrete, 0.83, 0.54, 0.24, { tint: 0xbcbfb6 });
    put(kit.stripes, 0.88, 0.2, 0.26, {});
  };
  const hedgehog = (x, z) => {
    solid(x, 0.55, z, 0.9, 1.1, 0.9);
    for (const [a, b] of [
      [[-0.55, 0, -0.35], [0.55, 1.1, 0.35]],
      [[0.55, 0, -0.35], [-0.55, 1.1, 0.35]],
      [[0, 0, 0.6], [0, 1.1, -0.6]],
    ])
      kit.metal.strut(
        [x + a[0], a[1], z + a[2]],
        [x + b[0], b[1], z + b[2]],
        0.14,
        { tint: 0x5b4a45, low: 0x3d3430 },
      );
  };
  sandbags(3, -15, 2.75, true); // piede della torre
  sandbags(-21, -17, 2.75, true); // avvicinamento all'uscita ovest
  sandbags(17, -12, 2.75, true); // avvicinamento all'uscita est
  sandbags(-4, 25, 2.75, true); // posto di blocco sud
  barrier(4, 25, true);
  barrier(16, 8, false);
  barrier(17, -1, false);
  barrier(-15, 18, true);
  barrier(9, -15, true);
  hedgehog(0, 28);
  hedgehog(13, 19);
  hedgehog(-9, 24);
  hedgehog(-27, 7);
}

function buildPolesAndCables({ kit, solid, wires }) {
  const pole = (x, z, lit) => {
    solid(x, 3.6, z, 0.4, 7.2, 0.4);
    kit.concrete.box(x, 0.12, z, 0.4, 0.24, 0.4, { tint: 0x8d918a });
    kit.wood.box(x, 3.6, z, 0.22, 7.2, 0.22, { tint: 0x7d7264, low: 0x4a4238 });
    kit.metal.box(x, 6.7, z, 1.7, 0.12, 0.12, { tint: DARK });
    for (const s of [-0.7, 0.7]) kit.metal.box(x + s, 6.86, z, 0.1, 0.2, 0.1, { tint: 0xa9b3b0 });
    if (lit === undefined) return;
    // Proiettori: luce simulata, nessuna PointLight in più
    for (const s of [-0.45, 0.45]) {
      kit.metal.box(x + s, 6, z + 0.25, 0.6, 0.45, 0.25, { tint: DARK });
      kit.lamps.box(x + s, 6, z + 0.39, 0.5, 0.35, 0.04, { tint: lit ? 0xffe2b0 : 0x3a4142 });
      if (lit) kit.halo(x + s, 6, z + 0.5, 3.2, "z+", 0xc98a45);
    }
  };
  pole(-20, 9, true);
  pole(5, 2);
  pole(16, 16, false);
  pole(18, -15, true);
  pole(-20, -15);
  const cable = (a, b, sag) => {
    for (let i = 0; i < 10; i++)
      for (const t of [i / 10, (i + 1) / 10])
        wires.push(
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
          a[2] + (b[2] - a[2]) * t,
        );
  };
  for (const s of [-0.7, 0.7]) {
    cable([-20 + s, 6.95, 9], [-10 + s, 8.15, 6.4], 0.5);
    cable([-10 + s, 8.15, 6.4], [5 + s, 6.95, 2], 0.9);
    cable([5 + s, 6.95, 2], [16 + s, 6.95, 16], 1);
    cable([5 + s, 6.95, 2], [3 + s, 10.2, -16.6], 1);
    cable([3 + s, 10.2, -19], [18 + s, 6.95, -15], 0.9);
    cable([18 + s, 6.95, -15], [23 + s, 3.7, -8.9], 0.3);
    cable([3 + s, 10.2, -19], [-20 + s, 6.95, -15], 1.2);
    cable([-20 + s, 6.95, -15], [-24 + s, 4.5, -9.8], 0.3);
  }
}

function buildPines(scene) {
  // Tre palchi e un tronco fusi in una sola geometria, poi istanze
  const parts = [
      [new T.ConeGeometry(2.9, 4.6, 7, 1, true), 3.6, 0x24473b, 0x10201c],
      [new T.ConeGeometry(2.2, 4, 7, 1, true), 6, 0x2a5043, 0x142822],
      [new T.ConeGeometry(1.4, 3.6, 7, 1, true), 8.4, 0x335c4c, 0x1a332b],
      [new T.CylinderGeometry(0.22, 0.34, 2.4, 5, 1, true), 1.1, 0x3b3026, 0x241d18],
    ],
    position = [],
    normal = [],
    uv = [],
    color = [],
    c = new T.Color();
  for (const [part, y, top, low] of parts) {
    const g = part.toNonIndexed(),
      p = g.attributes.position,
      h = part.parameters.height,
      a = new T.Color(top),
      b = new T.Color(low);
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i) + y, p.getZ(i));
      normal.push(...[0, 1, 2].map((k) => g.attributes.normal.array[i * 3 + k]));
      uv.push(g.attributes.uv.getX(i) * 4, g.attributes.uv.getY(i) * 2);
      c.copy(b).lerp(a, p.getY(i) / h + 0.5);
      color.push(c.r, c.g, c.b);
    }
    g.dispose();
    part.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  // Sempre fuori dal muro: il cerchio del prototipo entrava negli angoli
  const r = tex.rng(4040),
    spots = [];
  for (const [near, gap] of [
    [35.6, 4.4],
    [40.5, 5],
  ])
    for (let o = -near; o < near; o += gap)
      for (const side of [0, 1, 2, 3]) {
        const a = o + r() * 2.4,
          b = near + r() * 2.6;
        spots.push([[a, b], [b, -a], [-a, -b], [-b, a]][side]);
      }
  const pines = new T.InstancedMesh(
      g,
      new T.MeshLambertMaterial({ map: tex.needles(), vertexColors: true }),
      spots.length,
    ),
    m = new T.Object3D();
  spots.forEach(([x, z], i) => {
    const s = 0.85 + r() * 0.35;
    m.position.set(x, -0.2, z);
    m.rotation.set((r() - 0.5) * 0.06, r() * 6.3, (r() - 0.5) * 0.06);
    m.scale.set(s, s * (0.95 + r() * 0.55), s);
    m.updateMatrix();
    pines.setMatrixAt(i, m.matrix);
    pines.setColorAt(i, c.setScalar(0.75 + r() * 0.5));
  });
  pines.computeBoundingSphere();
  scene.add(pines);
}

export function buildExterior(ctx) {
  const { scene } = ctx,
    wires = [];
  buildContainers(ctx);
  buildTruck(ctx);
  buildFence({ ...ctx, wires });
  buildBarricades(ctx);
  buildPolesAndCables({ ...ctx, wires });
  buildPines(scene);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(wires, 3));
  scene.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x171d20 })));
  return buildTower(ctx);
}
