import { weapons } from "./weapons.js";
// The manager owns roster changes. The FPS writes only its run marker and receipt.
export function readRaid(storage, id) {
  if (!id) return null;
  const s = JSON.parse(storage.getItem("scav1") || "null");
  const f = s?.fps;
  if (!f || f.id !== id || f.result) return null;
  const u = s.team.find((v) => v.uid === f.uid);
  if (!u || u.end || u.severe || u.missing) return null;
  return { f, u };
}
export function commit(storage, id, run, result) {
  const s = JSON.parse(storage.getItem("scav1") || "null");
  const f = s?.fps;
  if (!f || f.id !== id || f.result || f.run !== run) return false;
  if (result) f.result = { ...result, id, time: Date.now() };
  else {
    f.run = crypto.getRandomValues(new Uint32Array(4)).join("-");
    f.started = true;
  }
  storage.setItem("scav1", JSON.stringify(s));
  return f.run;
}
export function profile({ u, f }, now = Date.now()) {
  const [aim, stealth, medicine] = u.skills;
  const trait = u.id % 5;
  const hurt = u.hurt > now;
  return {
    mag: weapons[u.g[0]].size,
    attachment: u.mod === 14 ? "brake" : u.mod === 16 ? "suppressor" : "bare",
    limit: f.kg * 1000,
    hurt,
    recoil:
      weapons[u.g[0]].recoil *
      (u.mod === 15 ? 0.8 : 1) *
      (trait === 0 ? 0.9 : 1) *
      Math.max(0.65, 1 - 0.025 * aim - (u.role === 0 ? 0.1 : 0)) *
      (1 + (100 - u.dur[0]) * 0.002),
    stealth: Math.max(
      0.65,
      1 - stealth * 0.02 - (trait === 2 ? 0.1 : 0) - (u.role === 1 ? 0.1 : 0),
    ),
    care: Math.max(0.55, 1 - medicine * 0.035 - (u.role === 2 ? 0.15 : 0)),
    pace: trait === 3 ? 1.06 : trait === 4 && hurt ? 0.95 : 1,
    armor: (([0, 0, 0, 0.1, 0.24, 0.16][u.g[1]] || 0) * u.dur[1]) / 100,
    scope: u.g[0] !== 1 && (u.optic === 13 || u.mod === 13),
    kit: f.kit,
    greedy: trait === 1,
  };
}
