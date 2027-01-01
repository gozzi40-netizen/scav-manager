import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster } from "../vendor/three.module.min.js";
import { guard } from "../models/actors.js";
import { hitGuard } from "../gameplay/hit.js";

for (const id of [0, 1, 2]) {
  test("Testa letale e danno al busto invariato · arma " + id, () => {
    const model = guard(id);
    model.position.y = 1.14;
    model.updateMatrixWorld(true);
    const g = { model, hp: 4 };
    function fire(y) {
      const ray = new Raycaster(new Vector3(0, 1.14 + y, -5), new Vector3(0, 0, 1));
      return hitGuard(g, ray.intersectObject(model, true)[0].object);
    }
    assert.equal(fire(1.1), false);
    assert.equal(g.hp, 3);
    assert.equal(fire(1.63), true);
    assert.equal(g.hp, 0);
  });
}
