import test from "node:test";
import assert from "node:assert/strict";
import { weapon, guard } from "../models/actors.js";
import { animateGun } from "../engine/motion.js";
import { weapons } from "../gameplay/weapons.js";

for (const [id, spec] of weapons.entries()) {
  test(spec.name + " · modello, ricarica e ritorno in posizione", () => {
    const gun = weapon(id);
    assert.equal(gun.userData.weaponId, id);
    assert.equal(guard(id).userData.weaponId, id);
    const mag = gun.getObjectByName("magazine");
    const clip = gun.getObjectByName("clip");
    animateGun(gun, 0, 0);
    const rest = mag.position.clone();
    animateGun(gun, spec.reload / 2, 0);
    if (id === 2) {
      assert.ok(clip.visible);
      assert.ok(rest.equals(mag.position));
    } else assert.ok(mag.position.y < rest.y);
    animateGun(gun, 0, 0);
    assert.ok(rest.distanceTo(mag.position) < 1e-6);
    if (clip) assert.equal(clip.visible, false);
  });
}
