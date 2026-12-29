// Materiali condivisi da edifici ed esterni di A2: un solo Mesh per materiale.
import * as T from "../vendor/three.module.min.js";
import { Batch } from "./batch.js";
import * as tex from "../textures/ps1.js";

export function createKit() {
  const lambert = (map, extra) => new T.MeshLambertMaterial({ map, ...extra }),
    decal = {
      alphaTest: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    };
  const kit = {
    panel: new Batch(lambert(tex.panel()), { tile: 4 }),
    metal: new Batch(lambert(tex.metal(42)), { tile: 2 }),
    concrete: new Batch(lambert(tex.concrete(72)), { tile: 4 }),
    ward: new Batch(lambert(tex.ward()), { tile: 4 }),
    checker: new Batch(lambert(tex.checker()), { tile: 2 }),
    wood: new Batch(lambert(tex.planks(52)), { tile: 1 }),
    sand: new Batch(lambert(tex.sandbag()), { fit: true }),
    stripes: new Batch(lambert(tex.hazard(92)), { tile: 1 }),
    chain: new Batch(lambert(tex.chainlink(), { alphaTest: 0.5, side: T.DoubleSide }), {
      tile: 0.8,
    }),
    plates: new Batch(lambert(tex.plates(), decal)),
    lamps: new Batch(new T.MeshBasicMaterial()),
    halos: new Batch(
      new T.MeshBasicMaterial({
        map: tex.glow(),
        transparent: true,
        opacity: 0.5,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
        side: T.DoubleSide,
      }),
    ),
  };
  const batches = Object.values(kit);

  const AXES = { "z+": [0, 0, 1], "z-": [0, 0, -1], "x+": [1, 0, 0], "x-": [-1, 0, 0] };
  // Quadrilatero verticale rivolto verso `facing`
  kit.upright = (batch, x, y, z, w, h, facing, uv, tint) => {
    const n = AXES[facing],
      u = [n[2], 0, -n[0]],
      points = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => [
        x + (u[0] * a * w) / 2,
        y + (b * h) / 2,
        z + (u[2] * a * w) / 2,
      ]);
    batch.quad(points, n, uv, tint);
  };
  const UNIT = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  kit.plate = (name, x, y, z, w, facing, tint) => {
    const [rx, ry, rw, rh] = tex.plateRects[name];
    kit.upright(
      kit.plates,
      x,
      y,
      z,
      w,
      (w * rh) / rw,
      facing,
      UNIT.map(([a, b]) => [(rx + a * rw) / 128, (ry + b * rh) / 64]),
      tint,
    );
  };
  kit.halo = (x, y, z, size, facing, tint) =>
    kit.upright(kit.halos, x, y, z, size, size, facing, UNIT, tint);
  // Pavimento suddiviso in celle da un metro
  kit.floor = (batch, x0, z0, x1, z1, y, tint = 0xffffff) => {
    const nx = Math.ceil(x1 - x0),
      nz = Math.ceil(z1 - z0),
      sx = (x1 - x0) / nx,
      sz = (z1 - z0) / nz,
      t = batch.tile;
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = x0 + i * sx,
          b = a + sx,
          c = z0 + j * sz,
          d = c + sz;
        batch.quad(
          [
            [a, y, d],
            [b, y, d],
            [b, y, c],
            [a, y, c],
          ],
          [0, 1, 0],
          [
            [a / t, -d / t],
            [b / t, -d / t],
            [b / t, -c / t],
            [a / t, -c / t],
          ],
          tint,
        );
      }
  };
  kit.bake = (room) => batches.forEach((b) => b.bake(room));
  kit.build = (scene) => {
    for (const b of batches) if (b.index.length) b.build(scene);
  };
  return kit;
}
