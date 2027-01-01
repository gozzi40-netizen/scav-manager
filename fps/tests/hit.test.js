import test from "node:test";
import assert from "node:assert/strict";
import { Vector3, Raycaster } from "../vendor/three.module.min.js";
import { guard, guardRoles, radio } from "../models/actors.js";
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

for (const role of guardRoles) {
  test("A5 · " + role + " con tutte e tre le armi", () => {
    for (const id of [0, 1, 2]) {
      const model = guard(id, role);
      assert.equal(model.userData.role, role);
      assert.equal(model.userData.weaponId, id);
      const phone = model.getObjectByName("handset");
      const rest = phone?.position.clone();
      assert.equal(radio(model, 2, 3.85), role === "leader");
      if (role === "leader") assert.ok(phone.position.y > rest.y);
      model.updateMatrixWorld(true);
      const g = { model, hp: role === "boss" ? 4 : 2 };
      for (const y of [1.1, 1.63]) {
        const ray = new Raycaster(new Vector3(0, y, -5), new Vector3(0, 0, 1));
        const hit = ray.intersectObject(model, true)[0];
        assert.equal(hitGuard(g, hit.object), y === 1.63);
      }
      assert.equal(g.hp, 0);
      assert.equal(radio(model, 5, 3.85), false);
      if (phone) assert.ok(phone.position.equals(rest));
    }
  });
}
