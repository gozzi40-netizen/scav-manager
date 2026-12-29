import test from "node:test";
import assert from "node:assert/strict";
import {
  patient,
  wound,
  startCare,
  advanceCare,
} from "../gameplay/survival.js";
import { track } from "../gameplay/combat.js";
test("Emorragia dopo due impatti, cure a tempo e scorte", () => {
  const s = patient();
  wound(s);
  assert.equal(s.hp, 75);
  assert(!s.bleed);
  wound(s, () => 0.2);
  assert(s.bleed);
  advanceCare(s, 5);
  assert.equal(s.hp, 21);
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
  assert.equal(s.hits, 1);
  assert(s.hp > 50 && s.hp < 60);
});
test("Il kit non rianima", () => {
  const s = patient();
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

test("Secondo colpo critico o terzo letale anche dopo benda", () => {
  for (const roll of [0.19, 0.2, 0.99]) {
    const s = patient();
    wound(s);
    wound(s, () => roll);
    if (roll >= 0.2) {
      assert.equal(s.hp, 25);
      assert(startCare(s, "bandage"));
      advanceCare(s, 1.6);
      assert(!s.bleed);
      wound(s);
    }
    assert.equal(s.hp, 0);
  }
});
