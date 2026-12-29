import test from "node:test";
import assert from "node:assert/strict";
import { spawn, intel, exits, blocked, advance } from "../gameplay/raid.js";
import { buildWorld } from "../world/depot.js";
import { Scene } from "../vendor/three.module.min.js";
test("Dossier obbligatorio e dieci secondi consecutivi", () => {
  for (const exit of exits) {
    const s = { loot: false, hold: 0 };
    assert(!advance(s, ...exit, 12).won);
    advance(s, ...intel, 1);
    assert(s.loot);
    assert(!advance(s, ...exit, 9).won);
    advance(s, ...spawn, 1);
    assert.equal(s.hold, 0);
    assert(advance(s, ...exit, 10).won);
  }
});
test("Percorsi accessibili dal punto di ingresso", () => {
  const walls = [];
  buildWorld({
    scene: new Scene(),
    box(x, y, z, w, h, d, m, solid = true) {
      if (solid) walls.push({ x, z, w, d });
    },
  });
  const queue = [spawn],
    seen = new Set();
  for (const [x, z] of queue) {
    if (
      Math.max(Math.abs(x), Math.abs(z)) > 31 ||
      seen.has(x + "," + z) ||
      blocked(walls, x, z)
    )
      continue;
    seen.add(x + "," + z);
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
  }
  for (const target of [intel, ...exits]) assert(seen.has(target.join(",")));
});
