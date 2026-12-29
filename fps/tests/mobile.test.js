import { test } from "node:test";
import assert from "node:assert/strict";
import { axis, qualityStep } from "../engine/mobile.js";
test("Joystick con zona morta e movimento diagonale limitato", () => {
  assert.deepEqual(axis(3, 4), [0, 0]);
  assert.deepEqual(axis(-50, 0), [-1, 0]);
  assert(Math.hypot(...axis(80, 100)) <= 1.00001);
  assert(axis(20, 0)[0] > 0 && axis(20, 0)[0] < 1);
});
test("Resa adattiva limitata tra 192 e 320 senza oscillazioni a 30 fps", () => {
  assert.equal(qualityStep(320, 22), 256);
  assert.equal(qualityStep(256, 30), 256);
  assert.equal(qualityStep(192, 15), 192);
  assert.equal(qualityStep(192, 55), 256);
  assert.equal(qualityStep(320, 60), 320);
});
