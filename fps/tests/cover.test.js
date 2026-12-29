import test from "node:test";
import assert from "node:assert/strict";
import { overhead } from "../engine/cover.js";
import { buildWorld } from "../world/depot.js";
import { Scene, Raycaster, Vector3 } from "../vendor/three.module.min.js";
test("Pioggia sulle falde, apertura nel tetto e passaggio sotto l’architrave", () => {
  const roof = overhead();
  buildWorld({ scene: new Scene(), box() {}, cover: roof.cover });
  assert(roof.floor(-9, -3) > 7);
  assert(roof.floor(-17, -6) > 6);
  assert.equal(roof.floor(-14, -6), 0);
  assert.equal(roof.floor(0, 18), 0);
  const hits = (y) =>
    new Raycaster(
      new Vector3(-8, y, 9),
      new Vector3(0, 0, -1),
    ).intersectObjects(roof.sheets).length;
  assert.equal(hits(1.65), 0);
  assert(hits(5) > 0);
});
