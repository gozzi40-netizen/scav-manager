import { test } from "node:test";
import assert from "node:assert/strict";
import { axis, qualityStep, controls } from "../engine/mobile.js";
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

test("Movimento e fuoco con trascinamento indipendenti, stop al rilascio o pausa", (t) => {
  const button = () => ({ setPointerCapture() {}, style: {}, removeAttribute() {} });
  const canvas = button(), fire = button(), left = button();
  const pad = { ...button(), firstElementChild: button() };
  globalThis.document = { querySelector: id => id === "#pad" ? pad : left };
  globalThis.innerWidth = 852;
  t.after(() => { delete globalThis.document; delete globalThis.innerWidth; });
  let shots = 0, rotation = 0, speed = 0;
  const input = controls(canvas, fire, {
    active: () => true,
    move: ([x]) => speed = x,
    look: x => rotation += x,
    shoot: () => shots++,
  });
  const touch = (currentTarget, pointerId, clientX) => ({
    currentTarget, pointerId, clientX, clientY: 100, preventDefault() {}
  });
  canvas.onpointerdown(touch(canvas, 1, 100));
  canvas.onpointermove(touch(canvas, 1, 150));
  fire.onpointerdown(touch(fire, 2, 800));
  fire.onpointermove(touch(fire, 2, 700));
  input.tick(0.25);
  assert.equal(rotation, -200);
  assert.equal(shots, 2);
  fire.onpointerup(touch(fire, 2, 700));
  input.tick(1);
  assert.equal(shots, 2);
  assert.equal(speed, 1);
  left.onpointerdown(touch(left, 3, 60));
  input.reset();
  input.tick(1);
  assert.equal(speed, 0);
  assert.equal(shots, 3);
});
