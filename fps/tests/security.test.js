import test from "node:test";
import assert from "node:assert/strict";
import { distribute, collect, unlock } from "../gameplay/security.js";
import { guard, weapon } from "../models/actors.js";
import { effects } from "../engine/motion.js";
import { Scene, Box3, Vector3 } from "../vendor/three.module.min.js";
test("Ogni pattuglia contiene chiave, tronchese e codice. La sola vicinanza non basta", () => {
  for (let n = 4; n <= 6; n++)
    for (let i = 0; i < n; i++) {
      const gs = Array.from({ length: n }, () => ({}));
      distribute(gs, () => i / n);
      const s = { ring: new Set() },
        bag = { kind: "case", lock: "code" };
      assert(!unlock(s, bag));
      gs.forEach((g) => collect(s, g));
      assert.equal(s.ring.size, 3);
      assert(!unlock(s, bag));
      assert(unlock(s, { kind: "gate", lock: i % 2 ? "key" : "cutter" }));
      assert(unlock(s, bag));
      assert(s.loot);
    }
});
test("Cinque cadute, contatto a terra e punto di raccolta al busto", () => {
  const scene = new Scene(),
    fx = effects(scene, weapon());
  for (let i = 0; i < 5; i++) {
    const m = guard(),
      a = new Vector3();
    m.position.set(3 * i, 0, 2);
    scene.add(m);
    fx.fall(m, i, () => false, a);
    fx.tick(1);
    m.updateMatrixWorld(true);
    const b = new Box3();
    for (const part of m.children)
      if (part.visible) b.expandByObject(part, true);
    assert(Math.abs(b.min.y - 0.003) < 0.001);
    assert(Math.abs(a.z - 1) < 0.01);
  }
});
