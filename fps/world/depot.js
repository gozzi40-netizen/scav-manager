import * as T from "../vendor/three.module.min.js";
import { grain } from "../textures/grain.js";
export function buildWorld({ scene, box }) {
  const steel = 0x465059;
  box(
    0,
    -0.1,
    0,
    66,
    0.2,
    66,
    new T.MeshLambertMaterial({ color: 0x57534c, map: grain() }),
    false,
  );
  for (const i of [-32, 32]) {
    box(i, 1, 0, 0.4, 2, 64, steel);
    box(0, 1, i, 64, 2, 0.4, steel);
  }
  // Shed, entrance centred on x=-8
  box(-10, 6, -3, 16, 0.35, 18, 0x222a31, false);
  box(-10, 3, -12, 16, 6, 0.3, steel);
  for (const x of [-18, -2]) box(x, 3, -3, 0.3, 6, 18, steel);
  box(-15, 3, 6, 6, 6, 0.3, steel);
  box(-3, 3, 6, 2, 6, 0.3, steel);
  box(-8, 5, 6, 8, 2, 0.3, steel, false);
  const amber = new T.MeshBasicMaterial({ color: 0xffc475 });
  for (const [x, y, w, h] of [
    [-16, 3, 0.28, 2],
    [-14, 3, 0.28, 2],
    [-14.5, 4, 1.3, 0.28],
    [-8, 4, 2, 0.14],
  ])
    box(x, y, 6.21, w, h, 0.14, amber, false);
  for (const [x, z] of [
    [-8, 5],
    [-10, -4],
    [4, -16],
  ]) {
    const light = new T.PointLight(0xff973d, 45, 13);
    light.position.set(x, 3.6, z);
    scene.add(light);
  }
  for (const [x, z] of [
    [8, 8],
    [12, -5],
    [21, 12],
    [-22, 16],
    [-13, -21],
  ]) {
    box(x, 1.6, z, 4, 3.2, 10, 0x893e31);
    for (let i = -5; i <= 5; i++)
      box(x, 1.6, z + i, 4.12, 3.2, 0.15, 0x61362f, false);
  }
  for (const x of [1, 5])
    for (const z of [-17, -21]) box(x, 4, z, 0.3, 8, 0.3, steel);
  box(3, 8, -19, 6, 0.4, 6, steel, false);
  box(3, 9, -19, 4, 1.8, 4, steel, false);
  box(3, 9.5, -19, 4.1, 0.7, 4.1, amber, false);
  box(3, 10, -19, 5, 0.3, 5, steel, false);
  const pine = new T.ConeGeometry(3, 10, 6),
    leaves = new T.MeshLambertMaterial({ color: 0x162b25 });
  for (let i = 0; i < 80; i++) {
    const tree = new T.Mesh(pine, leaves),
      a = i * 2.4;
    tree.position.set(39 * Math.sin(a), 4, 39 * Math.cos(a));
    tree.scale.y = 1 + 0.8 * Math.sin(i) ** 2;
    scene.add(tree);
  }
  const lamp = new T.SpotLight(0xffe6be, 1400, 65, 0.21, 0.6);
  lamp.position.set(3, 9, -16);
  scene.add(lamp, lamp.target);
  return (t) => lamp.target.position.set(Math.sin(t * 0.6) * 18, 0, 7);
}
