export function pace(state, dt, moving, shift, crouch, aim, steady = false) {
  const run = moving && shift && !crouch && !aim && !state.exhausted;
  state.energy = Math.max(
    0,
    Math.min(
      100,
      state.energy + dt * (steady ? -21 : run ? -17 : moving ? 9 : 15),
    ),
  );
  if (!state.energy) state.exhausted = true;
  if (state.energy >= 30) state.exhausted = false;
  return crouch ? 1.55 : aim ? 2.1 : run ? 6 : 3.5;
}
const response = { bare: 1, brake: 0.5, suppressor: 0.3 };
export function hear(guards, pos, now, attachment = "bare") {
  const count = Math.max(1, Math.round(guards.length * response[attachment]));
  const distance = ({ model: { position: p } }) =>
    Math.hypot(pos.x - p.x, pos.z - p.z);
  const nearest = [...guards]
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, count);
  for (const g of nearest) {
    // Keep an existing detour if the shooter hasn't moved appreciably.
    if (!g.last || Math.hypot(pos.x - g.last.x, pos.z - g.last.z) > 0.75) {
      g.path = null;
      g.retry = now;
    }
    g.last = { x: pos.x, z: pos.z };
    g.until = now + 9 + distance(g) * 0.55;
  }
}

export function enemyShot(g, now, distance, random = Math.random) {
  if (!g.sees || now < (g.nextShot ?? 0)) return null;
  const near = Math.max(0, Math.min(1, (20 - distance) / 16));
  g.nextShot = now + 1.65 - 0.8 * near + random() * 0.18;
  const bias =
    { recruit: -0.17, marksman: 0.23, veteran: 0.07, boss: 0.1 }[g.kind] ?? 0;
  return { hit: random() < Math.min(0.93, 0.2 + 0.65 * near + bias) };
}
export function investigate(g, t, dt, collides) {
  const p = g.model.position,
    alert = t < g.until;
  const goal =
    g.order ?? (alert ? g.last : { x: g.x + Math.sin(t) * 1.8, z: g.z });
  const dx = goal.x - p.x,
    dz = goal.z - p.z,
    d = Math.hypot(dx, dz);
  if (d < (g.order ? 0.3 : alert ? (g.sees ? 4 : 1.6) : 0.05)) return;
  const f = Math.min(1, (dt * (alert ? 3.35 : 1.9)) / d);
  if (!collides(p.x + dx * f, p.z)) p.x += dx * f;
  if (!collides(p.x, p.z + dz * f)) p.z += dz * f;
}

// Search on a 1 m grid only when direct movement is obstructed.
export function route(start, goal, blocked) {
  const queue = [{ x: Math.round(start.x), z: Math.round(start.z) }],
    seen = new Set();
  let best = queue[0],
    distance = Infinity;
  for (const n of queue) {
    const key = n.x + 256 * n.z;
    if (
      seen.has(key) ||
      Math.abs(n.x) > 79 ||
      Math.abs(n.z) > 79 ||
      blocked(n.x, n.z)
    )
      continue;
    seen.add(key);
    const d = Math.hypot(n.x - goal.x, n.z - goal.z);
    if (d < distance) {
      distance = d;
      best = n;
    }
    if (d < 0.8) break;
    for (const [x, z] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (!blocked(n.x + x / 2, n.z + z / 2))
        queue.push({ x: n.x + x, z: n.z + z, prev: n });
    }
  }
  const path = [];
  for (let n = best; n; n = n.prev) path.push({ x: n.x, z: n.z });
  return path;
}
export function track(g, t, dt, collides) {
  const p = g.model.position;
  if (!g.order && g.sees && Math.hypot(g.last.x - p.x, g.last.z - p.z) <= 4) {
    g.path = null;
    return;
  }
  const goal = g.order ?? (t < g.until ? g.last : g);
  if (
    g.path?.length &&
    Math.hypot(g.destination.x - goal.x, g.destination.z - goal.z) > 0.75
  )
    g.path = null;
  if (g.path?.length) {
    const node = g.path.at(-1),
      d = Math.hypot(node.x - p.x, node.z - p.z);
    if (d < 0.09) {
      g.path.pop();
      return;
    }
    const f = Math.min(1, (dt * (t < g.until ? 3.15 : 2)) / d);
    const x = p.x + (node.x - p.x) * f,
      z = p.z + (node.z - p.z) * f;
    if (!collides(x, z)) {
      p.x = x;
      p.z = z;
      return;
    }
    g.path = null;
  }
  const x = p.x,
    z = p.z;
  investigate(g, t, dt, collides);
  if (
    t >= (g.retry ?? 0) &&
    Math.hypot(p.x - x, p.z - z) < dt * 0.6 &&
    Math.hypot(goal.x - x, goal.z - z) > (g.order ? 0.35 : 2.1)
  ) {
    g.destination = goal;
    g.retry = t + 1.5;
    g.path = route(p, goal, collides);
  }
}
