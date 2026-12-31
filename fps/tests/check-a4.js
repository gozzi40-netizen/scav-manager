// Explicit acceptance check for the A4 branch. With --baseline, check A3 only.
import assert from "node:assert/strict";
import { weapon, guard } from "../models/actors.js";
import { Box3 } from "../vendor/three.module.min.js";

const baseline = process.argv.includes("--baseline");
for (const id of baseline ? [0] : [0, 1, 2]) {
  const gun = weapon(id),
    soldier = guard(id);
  function check(root, names) {
    assert(root.isGroup);
    if (!baseline)
      assert.equal(root.userData.weaponId, id, root.name + " ID " + id);
    for (const name of names.split(" ")) {
      assert.equal(
        root.children.filter((c) => c.name === name).length,
        1,
        root.name + " / " + name,
      );
    }
    const bounds = new Box3().setFromObject(root, true);
    assert(!bounds.isEmpty() && Number.isFinite(bounds.min.y + bounds.max.y));
  }
  check(
    gun,
    "body handL handR magazine bolt muzzle" +
      (id ? " ejection" : "") +
      (id === 2 ? " clip" : ""),
  );
  check(soldier, "torso head armL armR legL legR shadow");
  assert(gun.getObjectByName("muzzle").position.z < 0);
  if (id === 2) assert.equal(gun.getObjectByName("clip").visible, false);
  soldier.traverse((node) => {
    if (node.isMesh) assert.equal(node.parent === soldier, true, node.name);
  });
  assert(gun !== weapon(id) && soldier !== guard(id));
  console.log("OK", ["AK-74", "Makarov PM", "SKS"][id]);
}
