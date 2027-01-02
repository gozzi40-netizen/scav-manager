import test from "node:test";
import assert from "node:assert/strict";
import { sample, list, read, validate, parts } from "../editor/layout.js";
import { objective, buildTest } from "../editor/world.js";
import { advance, blocked } from "../gameplay/raid.js";
import { route } from "../gameplay/combat.js";
test("Scalo Est conserva coordinate, accesso al capannone e collisioni", () => {
  const map = sample();
  assert.deepEqual(read(JSON.stringify(map)), map);
  assert.equal(validate(map), "");
  const walls = [];
  buildTest(
    map,
    (x, y, z, w, h, d, c, solid) => {
      if (solid) walls.push({ x, z, w, d });
    },
    () => {},
  );
  assert(!blocked(walls, -13, -2));
  assert(blocked(walls, -9, -2));
  assert(!blocked(walls, ...objective(map).intel));
  const rotated = [];
  parts({ x: 0, z: 0, type: "wall", r: 1 }, (x, y, z, w, h, d) =>
    rotated.push([w, d]),
  );
  assert.deepEqual(rotated, [[1, 8]]);
});
test("Importazione rifiuta ruoli e tipi sconosciuti", () => {
  const m = sample();
  list(m, "guard")[0].role = "inventato";
  assert.throws(() => read(JSON.stringify(m)));
  assert.throws(() =>
    read(
      '{"version":1,"name":"x","size":64,"objects":[{"type":"constructor","x":0,"z":0,"r":0}]}',
    ),
  );
});
test("Blocco della prova con punti mancanti, sovrapposti o isolati", () => {
  const m = sample();
  m.objects = m.objects.filter((o) => o.type !== "exit");
  assert.match(validate(m), /estrazione/);
  const e = { type: "exit", x: 0, z: 26, r: 0 };
  m.objects.push(e);
  assert.match(validate(m), /ostacolo/);
  e.z = -26;
  for (const d of [-3, 3])
    m.objects.push(
      { type: "wall", x: 0, z: -26 + d, r: 0 },
      { type: "wall", x: d, z: -26, r: 1 },
    );
  assert.match(validate(m), /irraggiungibile/);
});
test("Mappa 160 m · percorso IA e obiettivi oltre i confini di Deposito 17", () => {
  const m = sample();
  m.size = 160;
  list(m, "exit")[0].x = -72;
  const { intel, exits } = objective(m);
  assert.equal(validate(m), "");
  assert(
    route({ x: -68, z: -26 }, { x: -72, z: -26 }, () => false).length >= 4,
  );
  const s = { loot: false, hold: 0 };
  assert(!advance(s, -72, -26, 11, intel, exits).won);
  s.loot = true;
  assert(advance(s, -72, -26, 11, intel, exits).won);
});
