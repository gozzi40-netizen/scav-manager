import test from "node:test";
import assert from "node:assert/strict";
import {
  radio,
  routes,
  exchange,
  injury,
  support,
  events,
} from "../gameplay/pressure.js";
import { operations } from "../engine/operations.js";
import { exits, advance } from "../gameplay/raid.js";
import { patient, advanceCare, startCare } from "../gameplay/survival.js";
import { Vector3, Scene } from "../vendor/three.module.min.js";

test("Radio · interruzione, ritardo e una sola pattuglia", () => {
  for (const r of [0, 0.999]) {
    const leader = { sees: true, hp: 2 },
      a = {},
      b = {};
    assert.equal(radio(a, leader, 1), "start");
    assert.equal(radio(a, null, 5), "cancel");
    assert.equal(radio(a, null, 500), undefined);
    radio(b, leader, 1);
    assert.equal(
      radio(b, leader, 6, () => r),
      "sent",
    );
    const eta = b.arrival;
    assert.equal(eta, r ? 126 : 66);
    assert.equal(radio(b, null, eta - 1), undefined);
    assert.equal(radio(b, null, eta), "wave");
    assert.equal(radio(b, null, eta + 1), undefined);
  }
});
test("Cambio tattico conserva il parziale, rapido lo perde, SKS rabbocca", () => {
  const m = [];
  assert.deepEqual(exchange(m, 8, 3, 8, false, false), { ammo: 8, reserve: 3 });
  assert.deepEqual(exchange(m, 8, 1, 3, true, false), { ammo: 3, reserve: 0 });
  assert.deepEqual(exchange([], 10, 6, 7, true, true), {
    ammo: 10,
    reserve: 3,
  });
  assert.deepEqual(exchange([8, 3], 8, 1, 7, false, false), {
    ammo: 7,
    reserve: 1,
  });
});
test("Uscita vincolata · nessuna estrazione dalla zona rossa", () => {
  for (const restricted of [0, 1]) {
    const s = { restricted, ring: new Set(), lock: "key", hold: 0, loot: true };
    assert.equal(routes(s, exits).length, 1);
    assert(!advance(s, ...exits[restricted], 11).won);
    s.ring.add("key");
    assert(advance(s, ...exits[restricted], 10).won);
  }
});
test("Ferite, protezione del capo e primo soccorso", () => {
  const a = patient(),
    b = patient();
  injury(a, false, () => 0);
  assert.equal(a.hp, 0);
  injury(b, true, () => 0);
  assert.equal(b.stun, 2);
  for (const [roll, name] of [
    [0.2, "Braccio"],
    [0.5, "Gamba"],
    [0.9, "Torace"],
  ]) {
    const u = patient();
    assert.equal(
      injury(u, false, () => roll),
      name,
    );
    assert.equal(u.bleed, name === "Torace");
    startCare(u, "kit");
    advanceCare(u, 3);
    assert.equal(u.zones.length, 0);
  }
});
const create = (x, z, kind) => ({
  kind,
  model: { position: new Vector3(x, 0, z) },
  hp: 2,
  team: 0,
});
test("Medico · un solo soccorso, nessuna rianimazione", () => {
  const g = create(0, 0, "medic"),
    a = create(1, 0, "recruit");
  a.hp = 0;
  support(g, [a], 3, () => false);
  assert.equal(a.hp, 0);
  a.hp = 1;
  support(g, [a], 3, () => false);
  assert.equal(a.hp, 2);
  a.hp = 1;
  support(g, [a], 3, () => false);
  assert.equal(a.hp, 1);
});
for (const event of events)
  test("Evento · " + event, () => {
    const state = {
      event,
      starts: 5,
      restricted: -1,
      ring: new Set(),
      hunt: true,
    };
    const guards = [],
      scene = new Scene();
    scene.fog = { density: 0.04 };
    const op = operations({
      state,
      guards,
      scene,
      exits,
      lights: [],
      create,
      fx: { radio() {} },
      pos: { x: 0, z: 18 },
      collides: () => false,
      body: {},
    });
    op.tick(6);
    if (event === "Nebbia") assert(scene.fog.density > 0.09);
    if (event === "Pattuglia UNTAR")
      assert.deepEqual(
        guards.map((g) => g.kind),
        ["untar", "untar"],
      );
    if (event === "Faida") assert(guards.some((g) => g.kind === "rival"));
    if (event === "Il Mastino") assert(guards.some((g) => g.kind === "boss"));
    const count = guards.length;
    state.loot = true;
    op.tick(7);
    op.tick(8);
    assert.equal(guards.length, count + 2);
    assert(
      exits.some(
        ([x, z]) => guards.at(-1).last.x === x && guards.at(-1).last.z === z,
      ),
    );
  });
