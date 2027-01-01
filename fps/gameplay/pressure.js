import { wound } from "./survival.js";
export const labels = {
  leader: "Caposquadra",
  medic: "Medico",
  veteran: "Veterano",
  recruit: "Recluta",
  marksman: "Tiratore",
  rival: "Rivale",
  boss: "Il Mastino",
  untar: "UNTAR",
};
export const events = [
  "Blackout",
  "Nebbia",
  "Pattuglia UNTAR",
  "Allarme valigetta",
  "Faida",
  "Il Mastino",
];
export function scenario(random = Math.random) {
  const roll = random();
  return {
    restricted: roll < 0.25 ? -1 : Math.floor(random() * 2),
    lock: random() < 0.5 ? "key" : "closed",
    event: events[Math.floor(random() * events.length)],
    starts: 12 + random() * 20,
    hunt: random() < 0.65,
    file: Math.floor(random() * 3),
  };
}
export function routes(state, exits) {
  return exits.filter(
    (_, i) => state.restricted !== i || state.ring.has(state.lock),
  );
}
export function radio(s, leader, t, random = Math.random) {
  if (s.arrival) {
    if (t < s.arrival) return;
    s.arrival = 0;
    return "wave";
  }
  if (s.called) return;
  if (s.callEnd) {
    if (!leader || leader.hp <= 0) {
      s.called = true;
      return "cancel";
    }
    if (t >= s.callEnd) {
      s.called = true;
      s.arrival = t + 60 + Math.floor(random() * 61);
      return "sent";
    }
  } else if (leader?.sees) {
    s.callEnd = t + 5;
    return "start";
  }
}
// Reserve is the inventory's weight-bearing total. Reconcile transfers before a swap.
export function exchange(mags, size, ammo, reserve, quick, fixed) {
  if (fixed) {
    const n = Math.min(size - ammo, reserve);
    return { ammo: ammo + n, reserve: reserve - n };
  }
  let delta = reserve - mags.reduce((a, b) => a + b, 0);
  while (delta > 0) {
    const n = Math.min(delta, size);
    mags.push(n);
    delta -= n;
  }
  mags.sort((a, b) => b - a);
  while (delta < 0) {
    const n = mags.pop();
    if (n + delta > 0) mags.push(n + delta);
    delta += n;
  }
  const next = mags.shift() || 0;
  if (!quick && ammo) mags.push(ammo);
  return { ammo: next, reserve: reserve - next + (quick ? 0 : ammo) };
}
export function injury(body, helmet, random = Math.random) {
  const r = random();
  const zone =
    r < 0.07 ? "Testa" : r < 0.37 ? "Braccio" : r < 0.64 ? "Gamba" : "Torace";
  if (zone === "Testa") {
    if (helmet) body.stun = 2;
    else body.hp = 0;
  } else {
    wound(body, random);
    (body.zones ??= []).push(zone);
    if (zone === "Torace") body.bleed = true;
  }
  return zone;
}
export function support(g, allies, dt, screened) {
  if (g.kind !== "medic" || g.sees || g.aidUsed) {
    g.aidTime = 0;
    return;
  }
  const p = g.model.position;
  const target = allies.find(
    (a) =>
      a !== g &&
      a.team === g.team &&
      a.hp === 1 &&
      a.kind !== "marksman" &&
      p.distanceTo(a.model.position) < 12 &&
      !screened(p, a.model.position),
  );
  if (target !== g.patient) g.aidTime = 0;
  g.patient = target;
  if (!target) return;
  g.order = target.model.position;
  if (p.distanceTo(g.order) > 1.8) {
    g.aidTime = 0;
    return;
  }
  g.treating = true;
  g.aidTime = (g.aidTime || 0) + dt;
  if (g.aidTime >= 2.5) {
    target.hp = 2;
    g.aidUsed = true;
  }
}
