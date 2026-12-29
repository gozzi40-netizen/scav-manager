// Infermeria e officina, solo piano terra.
// Pareti spesse 0,4 m su coordinate intere, varchi centrati su interi e larghi 1,6 o
// 3,6 m: compatibili con la griglia da 1 m usata dalle guardie (vedi exterior.js).
const PETROL = 0x35606a,
  DARK = 0x39434a,
  AMBER = 0xffbd66,
  COLD = 0xcfe6df;

export const footprints = {
  infirmary: { x: 25.5, z: -5, w: 9, d: 8, h: 3.4 },
  workshop: { x: -26.5, z: -4, w: 9, d: 12, h: 4.3 },
};

// Parete con varchi: solidi solo dove c'è muro, architravi con cover().
// axis "x": corre lungo X a z fissa. gaps: [centro, larghezza, altezza]
function wall({ solid, cover }, axis, fixed, from, to, height, gaps, skins) {
  const place = (a, b, y0, y1, blocking) => {
    const mid = (a + b) / 2,
      len = b - a,
      y = (y0 + y1) / 2,
      h = y1 - y0,
      [x, z, w, d] = axis === "x" ? [mid, fixed, len, 0.4] : [fixed, mid, 0.4, len];
    if (blocking) solid(x, y, z, w, h, d);
    else cover?.(x, y, z, w, h, d);
    for (const { batch, side, tint, low } of skins)
      batch.box(
        x + (axis === "x" ? 0 : side * 0.1),
        y,
        z + (axis === "x" ? side * 0.1 : 0),
        axis === "x" ? len : 0.2,
        h,
        axis === "x" ? 0.2 : len,
        { tint, low: y0 === 0 ? low : tint, cut: 1 },
      );
  };
  let at = from;
  for (const [centre, width, top] of [...gaps].sort((a, b) => a[0] - b[0])) {
    place(at, centre - width / 2, 0, height, true);
    place(centre - width / 2, centre + width / 2, top, height, false);
    at = centre + width / 2;
  }
  place(at, to, 0, height, true);
}

function frame(kit, axis, fixed, centre, width, top, tint) {
  for (const s of [-1, 1]) {
    const o = centre + (s * width) / 2;
    if (axis === "x") kit.metal.box(o, top / 2, fixed, 0.1, top, 0.48, { tint });
    else kit.metal.box(fixed, top / 2, o, 0.48, top, 0.1, { tint });
  }
  if (axis === "x") kit.metal.box(centre, top + 0.05, fixed, width + 0.1, 0.1, 0.48, { tint });
  else kit.metal.box(fixed, top + 0.05, centre, 0.48, 0.1, width + 0.1, { tint });
}

function infirmary({ kit, solid, cover }) {
  const { x, z, w, d, h } = footprints.infirmary,
    x0 = x - w / 2,
    x1 = x + w / 2,
    z0 = z - d / 2,
    z1 = z + d / 2,
    ctx = { solid, cover },
    skins = (out) => [
      { batch: kit.concrete, side: out, tint: 0xf0f2e4, low: 0x857d6e },
      { batch: kit.ward, side: -out, tint: 0xffffff, low: 0xc0b9a8 },
    ];
  // Ingresso a ovest, uscita a nord verso l'estrazione est
  wall(ctx, "z", x0, z0, z1, h, [[-4, 1.6, 2.3]], skins(-1));
  wall(ctx, "z", x1, z0, z1, h, [], skins(1));
  wall(ctx, "x", z1, x0 + 0.2, x1 - 0.2, h, [], skins(1));
  wall(ctx, "x", z0, x0 + 0.2, x1 - 0.2, h, [[27, 1.6, 2.3]], skins(-1));
  wall(ctx, "z", 25, z0 + 0.2, z1 - 0.2, h, [[-6, 1.6, 2.4]], [
    { batch: kit.ward, side: -1, tint: 0xffffff, low: 0xc0b9a8 },
    { batch: kit.ward, side: 1, tint: 0xffffff, low: 0xc0b9a8 },
  ]);
  frame(kit, "z", x0, -4, 1.6, 2.3, PETROL);
  frame(kit, "x", z0, 27, 1.6, 2.3, PETROL);
  frame(kit, "z", 25, -6, 1.6, 2.4, PETROL);
  // Tetto piano con cornicione
  cover?.(x, h + 0.12, z, w + 0.8, 0.24, d + 0.8);
  kit.concrete.box(x, h + 0.16, z, w + 0.8, 0.2, d + 0.8, { tint: 0x8b9088, low: 0x5b605c });
  kit.concrete.box(x, h + 0.02, z, w, 0.05, d, { tint: 0xa9ada0, cut: 1 });
  kit.metal.box(28, h + 0.6, -7, 1.3, 0.7, 1, { tint: 0x87959a, low: 0x5a4a40 });
  kit.floor(kit.checker, x0, z0, x1, z1, 0.02);
  kit.concrete.box(x0 - 0.7, 0.02, -4, 1, 0.05, 2.4, { tint: 0xa7aaa2 });

  // Finestre: vetro opaco sbarrato, il muro resta pieno
  const window = (wx, wz, facing) => {
    const alongX = facing[0] === "z",
      s = facing[1] === "+" ? 1 : -1,
      px = alongX ? wx : wx + s * 0.22,
      pz = alongX ? wz + s * 0.22 : wz;
    kit.metal.box(px, 1.85, pz, alongX ? 1.5 : 0.06, 1.1, alongX ? 0.06 : 1.5, { tint: DARK });
    kit.lamps.box(px, 1.85, pz, alongX ? 1.34 : 0.09, 0.94, alongX ? 0.09 : 1.34, {
      tint: 0x5d7f80,
    });
    for (const [y, a] of [
      [1.62, 0.07],
      [2.06, -0.1],
    ])
      kit.wood.box(px + (alongX ? 0 : s * 0.07), y, pz + (alongX ? s * 0.07 : 0), alongX ? 1.8 : 0.05, 0.2, alongX ? 0.05 : 1.8, {
        tint: 0xb3a48a,
        rot: alongX ? [0, 0, a] : [a, 0, 0],
      });
  };
  window(x0, -7, "x-");
  window(22.8, z1, "z+");
  window(27.4, z1, "z+");
  window(22.8, z0, "z-");
  kit.plate("medical", x0 - 0.22, 2.85, -4, 2.7, "x-");
  kit.plate("medical", 23, 2.95, z1 + 0.22, 2.7, "z+");
  kit.metal.box(x0 - 0.45, 3.3, -4, 0.5, 0.08, 0.7, { tint: DARK });
  kit.lamps.box(x0 - 0.45, 3.24, -4, 0.3, 0.06, 0.5, { tint: AMBER });
  kit.halo(x0 - 0.72, 3.15, -4, 2, "x-", 0xff9a42);

  // Accettazione, sala ovest
  solid(23, 0.5, -8, 2.4, 1, 0.8);
  kit.metal.box(23, 0.48, -8, 2.4, 0.96, 0.7, { tint: 0x86a09b, low: 0x55625f });
  kit.wood.box(23, 0.99, -8, 2.5, 0.06, 0.85, { tint: 0xc3b597 });
  kit.metal.box(23.7, 1.16, -8.05, 0.42, 0.3, 0.36, { tint: 0x9c9f8d });
  kit.lamps.box(23.7, 1.17, -7.855, 0.32, 0.2, 0.02, { tint: 0x24423f });
  kit.plates.box(22.3, 1.03, -7.9, 0.3, 0.02, 0.24, { tint: 0xd9d8cc });
  // Panca lungo la parete sud
  solid(23, 0.3, -1.4, 2.6, 0.6, 0.4);
  for (let i = 0; i < 4; i++) {
    kit.metal.box(22.05 + i * 0.63, 0.45, -1.42, 0.55, 0.06, 0.4, { tint: PETROL });
    kit.metal.box(22.05 + i * 0.63, 0.8, -1.24, 0.55, 0.5, 0.05, { tint: PETROL });
  }
  for (const a of [21.9, 24.1]) kit.metal.box(a, 0.2, -1.42, 0.06, 0.42, 0.34, { tint: DARK });
  // Letti in corsia, sala est
  for (const [k, bz] of [-2, -4].entries()) {
    solid(28.6, 0.45, bz, 2, 0.9, 0.9);
    kit.metal.box(28.6, 0.38, bz, 2, 0.08, 0.86, { tint: 0xa9b3b0 });
    kit.wood.box(28.55, 0.52, bz, 1.86, 0.2, 0.8, { tint: k ? 0x9fb0a4 : 0xc9c6b4 });
    kit.ward.box(29.28, 0.66, bz, 0.4, 0.12, 0.6, { tint: 0xf1eee0 });
    for (const [a, high] of [
      [27.62, 0.8],
      [29.58, 1.1],
    ]) {
      kit.metal.box(a, high / 2 + 0.1, bz, 0.05, 0.08, 0.86, { tint: 0xa9b3b0 });
      kit.metal.box(a, high, bz, 0.05, 0.06, 0.86, { tint: 0xa9b3b0 });
      for (const s of [-0.41, 0.41])
        kit.metal.box(a, high / 2, bz + s, 0.05, high, 0.05, { tint: 0xa9b3b0 });
    }
  }
  // Separé fra i letti e asta portaflebo
  kit.metal.box(28.6, 2.1, -3, 2.1, 0.04, 0.04, { tint: DARK });
  for (let i = 0; i < 5; i++)
    kit.ward.box(28.05 + i * 0.36, 1.25, -3 + (i % 2) * 0.06, 0.36, 1.65, 0.03, {
      tint: i % 2 ? 0x86a59c : 0x9dbab0,
      low: 0x68776f,
    });
  kit.metal.box(29.4, 1, -4.7, 0.04, 2, 0.04, { tint: 0xa9b3b0 });
  kit.metal.box(29.4, 1.95, -4.7, 0.3, 0.04, 0.04, { tint: 0xa9b3b0 });
  kit.ward.box(29.28, 1.75, -4.7, 0.14, 0.3, 0.06, { tint: 0xdfe9e0 });
  // Armadio farmaci e carrello
  solid(29.6, 1, -7, 0.4, 2, 1.2);
  kit.metal.box(29.6, 1, -7, 0.4, 2, 1.2, { tint: 0xb9c4bd, low: 0x7c8580 });
  for (const s of [-0.29, 0.29]) {
    kit.lamps.box(29.39, 1.42, -7 + s, 0.02, 0.85, 0.48, { tint: 0x2c4a4a });
    kit.metal.box(29.37, 1.4, -7 + s, 0.04, 0.04, 0.48, { tint: 0xb9c4bd });
  }
  solid(26, 0.45, -2, 0.6, 0.9, 1);
  for (const y of [0.3, 0.85])
    kit.metal.box(26, y, -2, 0.6, 0.05, 1, { tint: 0xa9b3b0 });
  for (const a of [-0.27, 0.27])
    for (const b of [-0.46, 0.46])
      kit.metal.box(26 + a, 0.45, -2 + b, 0.04, 0.9, 0.04, { tint: 0xa9b3b0 });
  kit.ward.box(25.95, 0.97, -2.2, 0.3, 0.18, 0.3, { tint: 0xe8e4d4 });

  // Plafoniere: due accese, una spenta
  const lamps = [
    [23, -5, true],
    [27.5, -3, true],
    [27.5, -7, false],
  ];
  for (const [a, b, on] of lamps) {
    kit.metal.box(a, h - 0.06, b, 1.4, 0.08, 0.3, { tint: 0x9aa39c });
    kit.lamps.box(a, h - 0.12, b, 1.25, 0.05, 0.18, { tint: on ? 0xe6fff4 : 0x3a4444 });
  }
  return {
    min: [x0 + 0.001, 0.001, z0 + 0.001],
    max: [x1 - 0.001, h + 0.001, z1 - 0.001],
    ambient: 0.72,
    lamps: lamps
      .filter((l) => l[2])
      .map(([a, b]) => [a, h - 0.5, b, 7.5, COLD, 2.6]),
  };
}

function workshop({ kit, solid, cover }) {
  const { x, z, w, d, h } = footprints.workshop,
    x0 = x - w / 2,
    x1 = x + w / 2,
    z0 = z - d / 2,
    z1 = z + d / 2,
    ctx = { solid, cover },
    RUST = 0xa05a45,
    skins = (out) => [
      { batch: kit.panel, side: out, tint: RUST, low: 0x57403a },
      { batch: kit.panel, side: -out, tint: 0x8d9490, low: 0x5b554e },
    ];
  // Portone a sud verso il piazzale, porta a est verso il magazzino
  wall(ctx, "x", z1, x0 + 0.2, x1 - 0.2, h, [[-27, 3.6, 3.3]], skins(1));
  wall(ctx, "x", z0, x0 + 0.2, x1 - 0.2, h, [], skins(-1));
  wall(ctx, "z", x0, z0, z1, h, [], skins(-1));
  wall(ctx, "z", x1, z0, z1, h, [[-6, 1.6, 2.3]], skins(1));
  frame(kit, "x", z1, -27, 3.6, 3.3, DARK);
  frame(kit, "z", x1, -6, 1.6, 2.3, DARK);
  for (const s of [-1, 1]) kit.stripes.box(-27 + s * 1.88, 0.9, z1 + 0.02, 0.16, 1.8, 0.5);
  // Tetto a falda unica quasi piana
  cover?.(x, h + 0.1, z, w + 0.6, 0.2, d + 0.8);
  kit.panel.box(x, h + 0.13, z, w + 0.6, 0.12, d + 0.8, { tint: 0x7d6a62, low: 0x4c4744 });
  kit.panel.box(x, h + 0.03, z, w, 0.05, d, { tint: 0x777d7b, cut: 1 });
  for (const b of [-8, -4, 0]) {
    kit.metal.box(x, h - 0.12, b, w - 0.3, 0.22, 0.12, { tint: PETROL });
    for (const a of [x0 + 0.29, x1 - 0.29])
      kit.metal.box(a, h / 2, b, 0.16, h, 0.2, { tint: PETROL, low: 0x2b3b40 });
  }
  kit.floor(kit.concrete, x0, z0, x1, z1, 0.02, 0xa59d92);
  kit.plate("workshop", -27, 3.8, z1 + 0.22, 2.4, "z+");
  kit.plate("workshop", x1 + 0.22, 2.8, -6, 1.8, "x+");
  kit.plate("no", -23.55, 2, z1 + 0.22, 2.2, "z+");
  kit.metal.box(-27, 3.5, z1 + 0.35, 0.8, 0.08, 0.5, { tint: DARK });
  kit.lamps.box(-27, 3.44, z1 + 0.35, 0.6, 0.06, 0.3, { tint: AMBER });
  kit.halo(-27, 3.4, z1 + 0.64, 2.4, "z+", 0xff9a42);
  // Finestra a nastro, sporca
  for (const b of [-3.2, -1.2, 0.6]) {
    kit.metal.box(x1 + 0.21, 2.5, b, 0.06, 0.8, 1.5, { tint: DARK });
    kit.lamps.box(x1 + 0.22, 2.5, b, 0.08, 0.64, 1.34, { tint: 0x6d6345 });
  }

  // Furgone smontato sul ponte: scocca, senza ruote anteriori
  const vx = -26.5,
    vz = -4.5;
  solid(vx, 0.95, vz, 1.9, 1.9, 4);
  kit.metal.box(vx, 0.34, vz, 1.1, 0.16, 3.6, { tint: 0x2b2d2e });
  kit.panel.box(vx, 0.85, vz + 0.1, 1.86, 0.75, 3.7, { tint: 0x5f8287, low: 0x4d3a33 });
  kit.panel.box(vx, 1.56, vz - 0.55, 1.76, 0.7, 2.4, { tint: 0x5f8287 });
  kit.lamps.box(vx, 1.55, vz + 0.67, 1.5, 0.5, 0.05, { tint: 0x141a1c });
  for (const s of [-1, 1]) {
    kit.lamps.box(vx + s * 0.885, 1.58, vz + 0.2, 0.03, 0.44, 0.7, { tint: 0x141a1c });
    kit.metal.box(vx + s * 0.8, 0.32, vz - 1.2, 0.24, 0.64, 0.64, { tint: 0x1a1c1d });
    kit.metal.box(vx + s * 0.8, 0.2, vz + 1.3, 0.3, 0.4, 0.3, { tint: 0xb98a34 });
    kit.lamps.box(vx + s * 0.62, 0.95, vz + 1.96, 0.3, 0.2, 0.03, { tint: 0x4a4b43 });
  }
  // Cofano sollevato
  kit.panel.box(vx, 1.55, vz + 1.05, 1.6, 0.05, 0.95, { tint: 0x6d9095, rot: [-1.1, 0, 0] });
  // Banco da lavoro con pannello utensili, lato ovest
  solid(-30.3, 0.5, -4, 1, 1, 4.6);
  kit.wood.box(-30.3, 0.95, -4, 1, 0.09, 4.6, { tint: 0xa8957a });
  for (const b of [-6.1, -4, -1.9])
    kit.metal.box(-30.3, 0.46, b, 0.85, 0.92, 0.1, { tint: DARK });
  kit.metal.box(-30.3, 0.4, -5, 0.6, 0.7, 1.1, { tint: 0x9b4736 });
  kit.wood.box(-30.77, 1.85, -4, 0.04, 1.1, 3.6, { tint: 0x8d7d66 });
  for (let i = 0; i < 9; i++)
    kit.metal.box(-30.71, 1.95 - (i % 3) * 0.12, -5.5 + i * 0.38, 0.05, 0.35 + (i % 2) * 0.25, 0.08, {
      tint: i % 4 ? 0xaab1b0 : 0xb0573c,
    });
  kit.metal.box(-30.2, 1.13, -2.6, 0.3, 0.26, 0.42, { tint: 0x3e6571 });
  kit.metal.box(-30.2, 1.07, -4.4, 0.4, 0.16, 0.6, { tint: 0x9b4736 });
  // Scaffale ricambi a nord
  solid(-28, 1.1, -9.3, 3.2, 2.2, 1);
  for (const y of [0.15, 0.85, 1.55, 2.2])
    kit.metal.box(-28, y, -9.3, 3.2, 0.05, 0.95, { tint: 0x87959a });
  for (const a of [-29.55, -28, -26.45])
    for (const b of [-9.74, -8.86]) kit.metal.box(a, 1.1, b, 0.06, 2.2, 0.06, { tint: DARK });
  for (const [a, y, s, tint] of [
    [-29.1, 0.18, 0.5, 0x9b4736],
    [-27.4, 0.18, 0.55, 0x6f7a72],
    [-28.8, 0.88, 0.4, 0x3e6571],
    [-27.5, 0.88, 0.35, 0xb98a34],
    [-26.8, 0.88, 0.42, 0x6f7a72],
    [-29, 1.58, 0.42, 0x6f7a72],
    [-27.3, 1.58, 0.45, 0x9b4736],
  ])
    kit.metal.box(a, y + s / 2, -9.3, s * 1.2, s, 0.7, { tint });
  // Pneumatici impilati: ottagoni da due box incrociati
  const tyres = (a, b, n) => {
    for (let i = 0; i < n; i++)
      for (const r of [0, Math.PI / 4])
        kit.metal.box(a, 0.12 + i * 0.23, b, 0.58, 0.2, 0.58, {
          tint: i % 2 ? 0x24272a : 0x1b1d20,
          rot: [0, r + i * 0.2, 0],
        });
  };
  tyres(-22.6, -9.3, 5);
  tyres(-23.25, -9.3, 3);
  solid(-22.9, 0.55, -9.3, 1.4, 1.1, 1);
  // Bidoni d'olio
  for (const [b, tint] of [
    [1.28, 0x3e6571],
    [0.7, 0xb98a34],
  ])
    for (const r of [0, Math.PI / 4])
      kit.metal.box(-22.72, 0.45, b, 0.54, 0.9, 0.5, { tint, low: 0x3b322d, rot: [0, r, 0] });
  solid(-22.7, 0.45, 1, 1, 0.9, 1.2);
  // Paranco a catena sopra il vano motore
  kit.metal.box(vx, h - 0.35, vz + 1.6, 0.35, 0.3, 0.35, { tint: 0xb98a34 });
  kit.metal.box(vx, 3.05, vz + 1.6, 0.04, 1.8, 0.04, { tint: DARK });

  const lamps = [
    [-27, -1, true],
    [-29.3, -4.2, true],
    [-26, -7.8, false],
  ];
  for (const [a, b, on] of lamps) {
    kit.metal.box(a, h - 0.6, b, 0.03, 0.8, 0.03, { tint: DARK });
    kit.metal.box(a, h - 1, b, 0.62, 0.1, 0.62, { tint: DARK });
    kit.lamps.box(a, h - 1.07, b, 0.4, 0.06, 0.4, { tint: on ? AMBER : 0x2a2d2e });
  }
  return {
    min: [x0 + 0.001, 0.001, z0 + 0.001],
    max: [x1 - 0.001, h + 0.001, z1 - 0.001],
    ambient: 0.68,
    lamps: lamps
      .filter((l) => l[2])
      .map(([a, b]) => [a, h - 1.25, b, 8, AMBER, 3.6]),
  };
}

export function buildBuildings(ctx) {
  for (const room of [infirmary(ctx), workshop(ctx)]) ctx.kit.bake(room);
}
