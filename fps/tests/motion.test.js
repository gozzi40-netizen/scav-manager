import test from "node:test";
import assert from "node:assert/strict";
import { Scene } from "../vendor/three.module.min.js";
import { guard, weapon } from "../models/actors.js";
import { animateGun, gait, effects } from "../engine/motion.js";
test("Il caricatore torna in sede, otturatore e mano ritornano a riposo", () => {
  const gun = weapon();
  const parts = ["bolt", "handL", "magazine"].map((name) =>
    gun.getObjectByName(name),
  );
  const rest = parts.map((p) => p.position.clone());
  animateGun(gun, 0.7, 0.15);
  parts.forEach((p, i) => assert(p.position.distanceTo(rest[i]) > 0.01));
  animateGun(gun, 0, 0);
  parts.forEach((p, i) => assert(p.position.distanceTo(rest[i]) < 1e-6));
});
test("Passo alternato, caduta permanente e rimozione degli effetti transitori", () => {
  const scene = new Scene(),
    model = guard(),
    gun = weapon();
  scene.add(model, gun);
  gait({ model }, 0.2, 0.06);
  assert(model.getObjectByName("legL").rotation.x > 0);
  assert(model.getObjectByName("legR").rotation.x < 0);
  const fx = effects(scene, gun);
  fx.fire(null, false);
  fx.fall(model);
  assert(scene.children.length > 2);
  for (let i = 0; i < 80; i++) fx.tick(0.02);
  assert.equal(scene.children.length, 2);
  assert.equal(model.rotation.x, -Math.PI / 2);
});
