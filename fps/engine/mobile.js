export function axis(dx, dy) {
  const length = Math.hypot(dx, dy);
  if (length <= 5) return [0, 0];
  const scale = Math.min(1, (length - 5) / 34) / length;
  return [dx * scale, dy * scale];
}
export function qualityStep(height, fps) {
  if (fps < 27) return Math.max(192, height - 64);
  if (fps > 48) return Math.min(320, height + 64);
  return height;
}
export function controls(canvas, fire, { move, look, shoot, active }) {
  const pad = document.querySelector("#pad"),
    thumb = pad.firstElementChild;
  const pointers = new Map();
  let trigger = null, delay = 0;
  function tick(dt) {
    if (trigger === null || !active()) return;
    delay -= dt;
    if (delay <= 0) {
      shoot();
      delay = 0.16;
    }
  }
  function reset() {
    trigger = null;
    pointers.clear();
    move([0, 0]);
    pad.removeAttribute("style");
    thumb.removeAttribute("style");
  }
  function down(e) {
    if (!active() || e.pointerType === "mouse") return;
    e.preventDefault();
    const left = e.currentTarget === canvas && e.clientX < innerWidth / 2;
    if (left && [...pointers.values()].some((p) => p.left)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { left, x: e.clientX, y: e.clientY });
    if (left) {
      pad.style.left = e.clientX + "px";
      pad.style.top = e.clientY + "px";
      pad.style.opacity = "1";
    }
    if (e.currentTarget !== canvas && trigger === null) {
      trigger = e.pointerId;
      delay = 0.24;
      shoot();
    }
  }
  function drag(e) {
    const p = pointers.get(e.pointerId);
    if (!p || !active()) return;
    const x = e.clientX - p.x,
      y = e.clientY - p.y;
    if (p.left) {
      const output = axis(x, y);
      thumb.style.transform =
        "translate(" + output[0] * 32 + "px," + output[1] * 32 + "px)";
      move(output);
    } else {
      look(x * 2, y * 2);
      p.x = e.clientX;
      p.y = e.clientY;
    }
  }
  function release(e) {
    if (pointers.get(e.pointerId)?.left) {
      move([0, 0]);
      pad.removeAttribute("style");
      thumb.removeAttribute("style");
    }
    if (trigger === e.pointerId) trigger = null;
    pointers.delete(e.pointerId);
  }
  for (const target of [canvas, fire, document.querySelector("#fireLeft")]) {
    target.onpointerdown = down;
    target.onpointermove = drag;
    target.onpointercancel =
      target.onlostpointercapture =
      target.onpointerup =
        release;
  }
  return { reset, tick };
}
