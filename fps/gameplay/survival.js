export function patient() {
  return {
    hp: 100,
    bleed: false,
    hits: 0,
    kits: 1,
    bandages: 2,
    action: null,
    searched: 0,
    rounds: 0,
  };
}
export function wound(s) {
  s.hp = Math.max(0, s.hp - 10);
  if (++s.hits % 3 === 0) s.bleed = true;
}
export function startCare(s, type) {
  if (s.action || s.hp <= 0) return false;
  if (type === "bandage" && s.bandages && s.bleed)
    s.action = { type, left: 1.6 };
  if (type === "kit" && s.kits && s.hp < 100) s.action = { type, left: 2.5 };
  return !!s.action;
}
export function advanceCare(s, dt) {
  if (s.bleed) s.hp = Math.max(0, s.hp - dt * 0.8);
  if (!s.action || !s.hp || (s.action.left -= dt) > 0) return false;
  if (s.action.type === "kit") {
    s.kits--;
    s.hp = Math.min(100, s.hp + 35);
  } else s.bandages--;
  s.bleed = false;
  s.action = null;
  return true;
}
export function collect(s, bag) {
  if (!bag || bag.taken || s.action || !s.hp) return 0;
  bag.taken = true;
  s.searched++;
  s.kits += bag.kits;
  s.bandages += bag.bandages;
  s.rounds += bag.rounds;
  return bag.rounds;
}
