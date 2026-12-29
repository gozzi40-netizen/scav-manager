export function pace(state, dt, moving, shift, crouch, aim) {
  const run = moving && shift && !crouch && !aim && !state.exhausted;
  state.energy = Math.max(
    0,
    Math.min(100, state.energy + dt * (run ? -17 : moving ? 9 : 15)),
  );
  if (!state.energy) state.exhausted = true;
  if (state.energy >= 30) state.exhausted = false;
  return crouch ? 1.55 : aim ? 2.1 : run ? 6 : 3.5;
}
export function hear(guards, pos, now) {
  for (const g of guards) {
    const p = g.model.position;
    if (Math.hypot(pos.x - p.x, pos.z - p.z) <= 25) {
      g.last = { x: pos.x, z: pos.z };
      g.until = now + 7;
    }
  }
}
export function investigate(g, t, dt, collides) {
  const p = g.model.position,
    alert = t < g.until;
  const goal = alert ? g.last : { x: g.x + Math.sin(t) * 1.8, z: g.z };
  const dx = goal.x - p.x,
    dz = goal.z - p.z,
    d = Math.hypot(dx, dz);
  if (d < (alert ? 2 : 0.05)) return;
  const f = Math.min(1, (dt * (alert ? 2.35 : 1.9)) / d);
  if (!collides(p.x + dx * f, p.z)) p.x += dx * f;
  if (!collides(p.x, p.z + dz * f)) p.z += dz * f;
}
