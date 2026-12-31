import test from "node:test";
import assert from "node:assert/strict";
import {
  spawn,
  intel,
  exits,
  blocked,
  patrols,
  advance,
} from "../gameplay/raid.js";
import { buildWorld } from "../world/depot.js";
import { Scene } from "../vendor/three.module.min.js";
test("Valigetta obbligatoria e dieci secondi consecutivi", () => {
  for (const exit of exits) {
    const s = { loot: false, hold: 0 };
    assert(!advance(s, ...exit, 12).won);
    advance(s, ...intel, 1);
    assert(!s.loot);
    s.loot=true;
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
  for (const roll of [0, 0.4, 0.9]) {
    let first = true;
    const group = patrols(() => (first ? ((first = false), 0.9) : roll));
    assert.equal(patrols(() => roll).length, 4 + Math.floor(roll * 3));
    for (const [x, z] of group) {
      assert(seen.has([x, z].join(",")), "Posizione irraggiungibile " + [x, z]);
      assert(Math.hypot(x - spawn[0], z - spawn[1]) > 16);
    }
  }
  for (const target of [intel, ...exits, [-20, -21], [20, -19]])
    assert(seen.has(target.join(",")));
});
