import test from "node:test";
import assert from "node:assert/strict";
import {
  capacity,
  transfer,
  weight,
  value,
  mobility,
  caches,
} from "../gameplay/inventory.js";
import { patient } from "../gameplay/survival.js";
import { Scene } from "../vendor/three.module.min.js";
import { buildWorld } from "../world/depot.js";
import { blocked } from "../gameplay/raid.js";
test("Peso limite, trasferimenti parziali e nessuna duplicazione", () => {
  const s = patient(),
    bag = { cell: 3, reserve: 200 };
  assert.equal(transfer(bag, s, "cell"), 2);
  assert.equal(transfer(bag, s, "cell"), 0);
  assert.equal(value(s), 11200);
  assert(mobility(s) < 1);
  assert.equal(transfer(bag, s, "reserve"), 102);
  assert(weight(s) <= capacity);
  assert.equal(transfer(s, bag, "cell"), 2);
  assert.equal(transfer(s, bag, "cell"), 0);
  assert.equal(bag.cell, 3);
  assert.equal(mobility(s), 1);
});
test("Tutti i punti di raccolta sono fuori dai solidi", () => {
  const walls = [];
  buildWorld({
    scene: new Scene(),
    box(x, y, z, w, h, d, m, solid = true) {
      if (solid) walls.push({ x, z, w, d });
    },
  });
  for (const [x, z, name, items] of caches) {
    assert(!blocked(walls, x, z), name);
    assert(weight(items) > 0);
  }
});
