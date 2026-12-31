import test from "node:test";
import assert from "node:assert/strict";
import { readRaid, commit, profile } from "../gameplay/campaign.js";
import { transfer } from "../gameplay/inventory.js";
function setup() {
  let data = JSON.stringify({
    cash: 125000,
    team: [
      {
        uid: 7,
        id: 2,
        g: [2, 3, -1],
        dur: [100, 100],
        mod: 16,
        skills: [2, 2, 2, 2, 2],
        hurt: 400,
      },
    ],
    fps: { uid: 7, id: "x", kg: 14, kit: 1 },
  });
  return { getItem: () => data, setItem: (_, s) => (data = s) };
}
test("Un risultato applicabile per raid, anche riaprendo il gioco", () => {
  const db = setup();
  assert.equal(readRaid(db, "old"), null);
  const run = commit(db, "x", undefined);
  assert.ok(run);
  assert.equal(commit(db, "x", undefined, { win: true }), false);
  const next = commit(db, "x", run);
  assert.equal(commit(db, "x", run, { win: true }), false);
  assert.ok(commit(db, "x", next, { win: false }));
  assert.equal(commit(db, "x", next, { win: true }), false);
  assert.equal(readRaid(db, "x"), null);
  const s = JSON.parse(db.getItem());
  assert.equal(s.fps.result.win, false);
  assert.equal(s.cash, 125000);
});
test("Profilo del gestionale, ferite, zaino, volata e protezione", () => {
  const db = setup(),
    raid = readRaid(db, "x"),
    p = profile(raid, 300);
  assert(p.hurt);
  assert(!profile(raid, 500).hurt);
  assert.equal(p.mag, 10);
  assert.equal(p.attachment, "suppressor");
  assert(p.armor > 0);
  assert.equal(transfer({ cell: 6 }, { hp: 75, limit: p.limit }, "cell"), 4);
  assert.equal(transfer({ cell: 6 }, { hp: 75 }, "cell"), 2);
});
