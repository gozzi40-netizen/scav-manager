import test from "node:test";
import assert from "node:assert/strict";
import { deploy, report, decide } from "../gameplay/tactics.js";
import { Vector3 } from "../vendor/three.module.min.js";
const squad = (n) =>
  Array.from({ length: n }, (_, i) => ({
    hp: 2,
    model: { position: new Vector3(i, 0, 0) },
  }));
test("Squadre, imboscata e comunicazione locale senza tracciamento continuo", () => {
  for (const n of [4, 5, 6]) {
    const gs = squad(n);
    deploy(gs, () => 0);
    assert.equal(gs.filter((g) => g.team === 0).length, Math.ceil(n / 2));
    assert(gs[2].ambush);
    gs[2].model.position.set(12, 0, 0);
    const a = gs[0];
    a.sees = true;
    a.last = { x: 7, z: 3 };
    assert(report(a, gs, 1));
    a.last.x = 90;
    assert.equal(gs[2].last.x, 7);
    assert(!gs[1].last);
    assert(!report(a, gs, 2));
    gs[2].model.position.x = 60;
    report(a, gs, 6);
    assert.equal(gs[2].last.x, 7);
  }
});
test("Copertura, aggiramento e attacco diretto scelgono percorsi diversi", () => {
  const gs = squad(6);
  deploy(gs, () => 0.9);
  for (const g of gs) {
    g.last = { x: 0, z: 9 };
    g.until = 10;
    decide(
      g,
      1,
      0.05,
      () => false,
      () => true,
    );
    if (g.role === "rush") assert(!g.order);
    else assert(g.order);
  }
});
test("Una sola cura interrotta se torna il contatto visivo", () => {
  const [g] = squad(1);
  deploy([g], () => 0.9);
  Object.assign(g, { last: { x: 6, z: 0 }, until: 20, hp: 1 });
  const advance = (dt) =>
    decide(
      g,
      1,
      dt,
      () => false,
      () => true,
    );
  advance(2);
  assert(g.treating);
  g.sees = true;
  advance(0.1);
  assert(!g.treating);
  g.sees = false;
  advance(2);
  assert.equal(g.hp, 1);
  advance(1);
  assert.equal(g.hp, 2);
  assert(!g.med);
  g.hp = 1;
  advance(4);
  assert.equal(g.hp, 1);
});
