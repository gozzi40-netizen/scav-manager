import { test } from "node:test";
import assert from "node:assert/strict";
import { pace, hear, investigate } from "../gameplay/combat.js";
test("Corsa interrotta da fatica, postura e mira", () => {
  const s = { energy: 100 };
  const run = (dt, c = false, a = false) => pace(s, dt, true, true, c, a);
  assert.equal(run(6), 6);
  assert.equal(s.energy, 0);
  assert.equal(run(1), 3.5);
  assert.equal(run(3), 3.5);
  assert.equal(run(0.1), 6);
  assert.equal(run(0.1, true), 1.55);
  assert.equal(run(0.1, false, true), 2.1);
});
test("Il rumore conserva la posizione, rispetta muri e distanza e scade", () => {
  const make = (x) => ({ x, z: 0, model: { position: { x, z: 0 } } });
  const g = make(8),
    far = make(26),
    pos = { x: 0, z: 0 };
  hear([g, far], pos, 2);
  pos.x = 15;
  assert(!far.last);
  assert.equal(g.last.x, 0);
  investigate(g, 3, 0.1, () => true);
  assert.equal(g.model.position.x, 8);
  investigate(g, 4, 0.1, () => false);
  assert(g.model.position.x < 8);
  const x = g.model.position.x;
  investigate(g, 13, 0.1, () => false);
  assert(g.model.position.x > x);
});
