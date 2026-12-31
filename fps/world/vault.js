import * as T from "../vendor/three.module.min.js";
import { gates } from "../gameplay/security.js";
export function vault(box, walls, solids, bags, file) {
  const moving = [];
  const metal = 0x455959;
  const amber = new T.MeshBasicMaterial({ color: 0xffae38 });
  function panel(x, z, side, lock) {
    const w = side ? 0.1 : 3.2,
      d = side ? 3 : 0.1;
    const barrier = box(
      x,
      1.22,
      z,
      w,
      2.44,
      d,
      new T.MeshBasicMaterial({ visible: false }),
    );
    const wall = walls.at(-1);
    const parts = [];
    function bar(offset, y, width, height, color) {
      parts.push(
        box(
          x + (side ? 0 : offset),
          y,
          z + (side ? offset : 0),
          side ? 0.09 : width,
          height,
          side ? width : 0.09,
          color,
          false,
        ),
      );
    }
    for (let i = -6; i <= 6; i++) bar(i * 0.245, 1.22, 0.04, 2.44, metal);
    for (const y of [0.07, 1.05, 2.37]) bar(0, y, side ? 3 : 3.2, 0.11, metal);
    if (!lock) return;
    const latch = box(x, 1.12, z, 0.36, 0.33, 0.16, amber, false);
    parts.push(latch, box(x, 1.34, z, 0.22, 0.16, 0.12, metal, false));
    bags.push({
      kind: "gate",
      mesh: latch,
      barrier,
      lock,
      name: "Cancelletto",
      open() {
        walls.splice(walls.indexOf(wall), 1);
        solids.splice(solids.indexOf(barrier), 1);
        moving.push({ parts, raised: 0 });
      },
    });
  }
  for (const x of [-10.6, -7.4]) panel(x, -3, true);
  for (const [x, z, key] of gates) panel(x, z, false, key);
  const trim = [];
  for (const x of [-9.24, -8.76])
    trim.push(box(x, 0.83, -3, 0.045, 0.21, 0.58, metal, false));
  trim.push(box(-9, 0.83, -2.67, 0.24, 0.065, 0.09, metal, false));
  bags.push({
    kind: "case",
    name: "Valigetta",
    lock: "code",
    mesh: file,
    open() {
      for (const part of [file, ...trim]) part.visible = false;
    },
  });
  return (dt) => {
    for (const gate of moving) {
      const dy = Math.min(2.6 - gate.raised, dt * 4);
      if (dy > 0) for (const part of gate.parts) part.position.y += dy;
      gate.raised += dy;
    }
  };
}
