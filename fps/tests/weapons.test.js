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

import { profile } from "../gameplay/campaign.js";
import { pace } from "../gameplay/combat.js";
import { mountScope } from "../models/pso.js";

test("PSO compatibile con i fucili e indipendente dalla volata", () => {
  for (const id of [0,1,2]) {
    const u = { id, g:[id,3], skills:[1,1,1], dur:[100,100], optic:13, mod:16 };
    const loadout = profile({u,f:{kg:10}});
    assert.equal(loadout.scope, id !== 1);
    assert.equal(loadout.attachment, "suppressor");
    if (loadout.scope) {
      const gun = weapon(id);
      mountScope(gun);
      animateGun(gun, .7, 0);
      assert.ok(gun.getObjectByName("PSO"));
    }
  }
});

test("Trattenere il respiro esaurisce la stamina anche da fermi", () => {
  const state = {energy:10, exhausted:false};
  pace(state, 1, false, true, false, true, true);
  assert.equal(state.energy,0);
  assert.ok(state.exhausted);
  pace(state, 2, false, false, false, true);
  assert.equal(state.exhausted,false);
});
