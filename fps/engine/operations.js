import { events, radio, routes, support } from "../gameplay/pressure.js";
import { track, enemyShot } from "../gameplay/combat.js?v=21";
import { decide } from "../gameplay/tactics.js";

export function operations({
  guards,
  create,
  scene,
  fx,
  exits,
  state: s,
  collides,
  screened,
  pos,
  fall,
  body,
  lights,
}) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const point = ([x, z]) => ({ x, z });
  let message = "",
    expires = 0;
  function announce(t, text) {
    message = text;
    expires = t + 6;
    fx.radio(0);
  }
  function add(kind, t, target) {
    const points = [
      [-22, 3],
      [22, 5],
      [-20, -13],
      [18, -19],
      [-14, -15],
      [16, 3],
      [-8, -15],
      [10, -17],
    ];
    const spot = points
      .map(point)
      .find(
        (p) =>
          !collides(p.x, p.z) &&
          dist(p, pos) > 10 &&
          guards.every((g) => dist(g.model.position, p) > 2),
      );
    if (!spot) return;
    const g = create(spot.x, spot.z, kind);
    g.team = kind === "rival" ? 2 : kind === "untar" ? 3 : 0;
    g.side = spot.x < 0 ? -1 : 1;
    g.role = "rush";
    g.med = false;
    g.nextShot = t + 2;
    g.tool = kind === "untar" ? null : "key";
    if (target) {
      g.last = { x: target.x, z: target.z };
      g.until = t + 28;
    }
    guards.push(g);
    return g;
  }
  function wave(t, target) {
    add("veteran", t, target);
    add("recruit", t, target);
  }
  function tick(t) {
    const leader = guards.find((g) => g.kind === "leader");
    const action = radio(s, leader, t);
    if (action === "start")
      announce(t, "Caposquadra in radio · interrompi la chiamata");
    if (action === "cancel") announce(t, "Trasmissione interrotta");
    if (action === "sent") {
      s.report = { ...leader.last };
      announce(t, "Chiamata ricevuta · rinforzi in arrivo");
    }
    if (action === "wave") {
      wave(t, s.report);
      announce(t, "Rinforzi nel perimetro");
    }
    if (!s.active && (t >= s.starts || s.loot) && s.event !== events[3]) {
      s.active = true;
      announce(t, s.event);
      switch (s.event) {
        case events[0]:
          scene.traverse((o) => {
            if (o.isLight && !o.parent.isCamera) o.intensity *= 0.13;
          });
          break;
        case events[1]:
          scene.fog.density = 0.097;
          break;
        case events[2]:
          add("untar", t);
          add("untar", t);
          break;
        case events[4]:
          add("rival", t, { x: 0, z: 0 });
          add("rival", t, { x: 0, z: 0 });
          break;
        case events[5]:
          add("boss", t, { x: -9, z: 0 });
          break;
      }
    }
    if (s.loot && !s.exfil) {
      s.exfil = true;
      const alarm = s.event === events[3];
      if (alarm) {
        for (const g of guards)
          if (g.team < 2) {
            g.last = { x: -9, z: -3 };
            g.until = t + 24;
          }
        fx.radio(-0.5);
      }
      if (s.hunt || alarm) {
        const choices = routes(s, exits);
        const exit = point(choices[Math.floor(Math.random() * choices.length)]);
        wave(t, exit);
        announce(
          t,
          (alarm ? "ALLARME · " : "") +
            "Intercettazione a " +
            (exit.x < 0 ? "ovest" : "est"),
        );
      }
    }
    const limited = s.restricted >= 0 && !s.ring.has(s.lock);
    lights.forEach((mat, i) =>
      mat.color.set(limited && i === s.restricted ? 0xfd5736 : 0x5dffc1),
    );
    const hints = [];
    if (t < expires) hints.push(message);
    if (s.callEnd && !s.called)
      hints.push("Radio " + Math.ceil(s.callEnd - t) + " s");
    if (s.arrival) hints.push("Rinforzi " + Math.ceil(s.arrival - t) + " s");
    if (s.loot && limited)
      hints.push(
        (s.restricted ? "Est" : "Ovest") +
          (s.lock === "key" ? " · serve chiave" : " chiusa"),
      );
    if (s.clue != null) hints.push("Prova acquisita · estrai");
    if (body.stun > 0) hints.push("Stordito");
    return hints.join("  /  ");
  }
  function move(g, t, dt) {
    const p = g.model.position;
    decide(g, t, dt, collides, screened);
    support(g, guards, dt, screened);
    if (g.kind === "recruit" && g.sees && g.last) {
      const k = 5 / Math.max(0.1, dist(p, g.last));
      const x = p.x + (p.x - g.last.x) * k,
        z = p.z + (p.z - g.last.z) * k;
      if (!collides(x, z) && Math.max(Math.abs(x), Math.abs(z)) < 27)
        g.order = { x, z };
    }
    if (g.kind === "untar" && !s.hostile) {
      g.until = 0;
      g.last = null;
      g.order = null;
    }
    if (g.kind !== "marksman" && !g.treating)
      track(g, t, dt * (g.kind === "veteran" ? 1.2 : 1), collides);
  }
  function clash(g, t) {
    if (g.team === 3 || s.event !== events[4] || !s.active) return false;
    const p = g.model.position;
    const other = guards.find(
      (a) =>
        a.team !== 3 &&
        (a.team === 2) !== (g.team === 2) &&
        dist(p, a.model.position) < 19 &&
        !screened(p, a.model.position),
    );
    if (!other) return false;
    const q = other.model.position;
    g.last = { x: q.x, z: q.z };
    g.until = t + 4;
    g.sees = true;
    const shot = enemyShot(g, t, dist(p, q));
    g.sees = false;
    if (shot) {
      g.kick = 0.18;
      fx.shot(0.36, 0, g.model.userData.weaponId);
      if (shot.hit && --other.hp === 0) fall(other, false);
    }
    return true;
  }
  return { tick, move, clash };
}
