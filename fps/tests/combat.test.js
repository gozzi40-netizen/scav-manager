import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pace,
  hear,
  investigate,
  enemyShot,
  track,
} from "../gameplay/combat.js";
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
  hear([g, far], pos, 2, "brake");
  pos.x = 15;
  assert(!far.last);
  assert.equal(g.last.x, 0);
  investigate(g, 3, 0.1, () => true);
  assert.equal(g.model.position.x, 8);
  investigate(g, 4, 0.1, () => false);
  assert(g.model.position.x < 8);
  const x = g.model.position.x;
  investigate(g, 20, 0.1, () => false);
  assert(g.model.position.x > x);
});

test("Risposta allo sparo per prossimità, ultimo punto e numero di superstiti", () => {
  for (const [type, count] of [
    ["bare", 6],
    ["brake", 3],
    ["suppressor", 2],
  ]) {
    const guards = [40, 1, 7, 9, 14, 30].map((x) => ({
      model: { position: { x, z: 0 } },
    }));
    hear(guards, { x: 0, z: 0 }, 1, type);
    assert.deepEqual(
      guards
        .filter((g) => g.last)
        .map((g) => g.model.position.x)
        .sort((a, b) => a - b),
      [1, 7, 9, 14, 30, 40].slice(0, count),
    );
    hear(guards, { x: 40, z: 0 }, 2, type);
    assert.equal(guards[0].last.x, 40);
    assert.equal(guards[1].last.x, type === "bare" ? 40 : 0);
  }
  const g = { model: { position: { x: 50, z: 0 } } };
  hear([g], { x: 0, z: 0 }, 0, "suppressor");
  assert(g.last);
});
test("A vista avanza e spara subito, poi più spesso e con più precisione da vicino", () => {
  const g = {
    sees: false,
    model: { position: { x: 15, z: 0 } },
    last: { x: 0, z: 0 },
    until: 20,
  };
  const roll = () => 0.5;
  assert.equal(enemyShot(g, 1, 18, roll), null);
  g.sees = true;
  assert(!enemyShot(g, 1, 18, roll).hit);
  const farDelay = g.nextShot - 1;
  assert.equal(enemyShot(g, 1.1, 18, roll), null);
  track(g, 1, 0.05, () => false);
  assert(g.model.position.x < 15);
  assert(enemyShot(g, 3, 4, roll).hit);
  assert(g.nextShot - 3 < farDelay);
});
