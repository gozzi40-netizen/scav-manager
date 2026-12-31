const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function deploy(guards, random = Math.random) {
  const ambush = random() < 0.4 ? (random() < 0.5 ? 2 : 3) : -1;
  const roles = ["rush", "cover", "flank"];
  const offset = Math.floor(random() * 3);
  guards.forEach((g, i) => {
    g.team = i % 2;
    g.role = roles[(offset + Math.floor(i / 2) + (i % 2)) % 3];
    g.side = i % 2 ? 1 : -1;
    g.med = true;
    if (i === ambush) {
      g.ambush = true;
      g.role = "flank";
      g.x = i === 2 ? -20 : 20;
      g.z = i === 2 ? -21 : -19;
      g.model.position.set(g.x, 0, g.z);
    }
  });
}
// A visual report is a snapshot, never a reference to the player.
export function report(g, guards, t) {
  if (!g.sees || t < (g.radioAt ?? 0)) return false;
  let sent = false;
  for (const ally of guards) {
    if (
      ally === g ||
      ally.team !== g.team ||
      ally.sees ||
      dist(ally.model.position, g.model.position) > 22
    )
      continue;
    ally.last = { ...g.last };
    ally.until = Math.max(ally.until ?? 0, t + 8);
    sent = true;
  }
  g.radioAt = t + 3;
  return sent;
}
export function decide(g, t, dt, blocked, hidden) {
  const p = g.model.position;
  g.order = null;
  g.treating = false;
  if (!g.last || t >= g.until) {
    g.plan = null;
    g.heal = 0;
    return;
  }
  const threat = g.last;
  const wounded = g.hp === 1 && g.med;
  if (wounded && !g.sees && hidden(p, threat)) {
    g.treating = true;
    g.order = { x: p.x, z: p.z };
    g.path = null;
    g.heal = (g.heal || 0) + dt;
    if (g.heal >= 3) {
      g.hp = 2;
      g.med = false;
      g.heal = 0;
      g.plan = null;
    }
    return;
  }
  g.heal = 0;
  if (
    wounded !== g.wasHurt ||
    t >= (g.rethink ?? 0) ||
    dist(threat, g.reference ?? threat) > 3
  ) {
    g.wasHurt = wounded;
    g.reference = { ...threat };
    g.rethink = t + 2.4;
    g.plan = null;
    const d = dist(p, threat) || 1,
      dx = (p.x - threat.x) / d,
      dz = (p.z - threat.z) / d;
    if (wounded || (g.role === "cover" && d < 13 && t >= (g.peek ?? 0))) {
      // Seek a screened position, preferring to move away when wounded.
      for (const r of [3, 5, 7]) {
        for (const angle of [0, 0.8, -0.8, 1.57, -1.57, 2.4, -2.4]) {
          const a = angle * g.side;
          const q = {
            x: p.x + r * (dx * Math.cos(a) - dz * Math.sin(a)),
            z: p.z + r * (dx * Math.sin(a) + dz * Math.cos(a)),
          };
          if (
            Math.abs(q.x) < 26 &&
            Math.abs(q.z) < 26 &&
            !blocked(q.x, q.z) &&
            hidden(q, threat)
          ) {
            g.plan = q;
            break;
          }
        }
        if (g.plan) break;
      }
      if (!g.plan && wounded) {
        const q = { x: p.x + dx * 4, z: p.z + dz * 4 };
        if (!blocked(q.x, q.z)) g.plan = q;
      }
      g.peek = t + 5;
    } else if (
      g.role === "flank" &&
      d > 5 &&
      d < 18 &&
      t >= (g.directUntil ?? 0)
    ) {
      for (const side of [g.side, -g.side]) {
        const q = {
          x: threat.x + dx * 3 - dz * side * 5,
          z: threat.z + dz * 3 + dx * side * 5,
        };
        if (!blocked(q.x, q.z)) {
          g.plan = q;
          break;
        }
      }
      g.directUntil = t + 6;
    }
  }
  g.order = g.plan;
}
