import test from "node:test";
import assert from "node:assert/strict";
import {
  patient,
  wound,
  startCare,
  advanceCare,
  collect,
} from "../gameplay/survival.js";
import { track } from "../gameplay/combat.js";
test("Emorragia dopo tre impatti, cure a tempo e scorte", () => {
  const s = patient();
  for (let n = 0; n < 3; n++) wound(s);
  assert(s.bleed);
  advanceCare(s, 5);
  assert.equal(s.hp, 66);
  assert(startCare(s, "bandage"));
  assert(!startCare(s, "kit"));
  advanceCare(s, 1);
  assert(s.bleed);
  advanceCare(s, 0.7);
  assert(!s.bleed);
  assert.equal(s.bandages, 1);
  assert(startCare(s, "kit"));
  advanceCare(s, 3);
  assert(!s.kits);
  assert(!startCare(s, "kit"));
  assert(s.hp > 99 && s.hp <= 100);
});
test("Il kit non rianima e la sacca è monouso", () => {
  const s = patient(),
    bag = { rounds: 12, kits: 0, bandages: 1 };
  assert.equal(collect(s, bag), 12);
  assert.equal(collect(s, bag), 0);
  assert.equal(s.bandages, 3);
  s.hp = 1;
  s.bleed = true;
  startCare(s, "kit");
  advanceCare(s, 3);
  assert.equal(s.hp, 0);
});
test("La guardia cerca una via attorno a una barriera", () => {
  const g = {
    model: { position: { x: -4, z: 0 } },
    last: { x: 4, z: 0 },
    until: 10,
  };
  const blocks = (x, z) => Math.abs(x) < 0.7 && Math.abs(z) < 1.9;
  for (let i = 0; i < 180; i++) {
    track(g, i * 0.05, 0.05, blocks);
    assert(!blocks(g.model.position.x, g.model.position.z));
  }
  assert(g.model.position.x > 1);
});
