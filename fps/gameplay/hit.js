// The first ray intersection already accounts for cover and pose.
export function hitGuard(guard, part) {
  const head = guard.model.getObjectByName("head");
  const lethal = !!head?.getObjectById(part.id);
  guard.hp = lethal ? 0 : Math.max(0, guard.hp - 1);
  return lethal;
}
