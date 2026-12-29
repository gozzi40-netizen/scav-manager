import * as T from "../vendor/three.module.min.js";
import { buildWarehouse } from "./warehouse.js";
import { buildYard } from "./yard.js";

// Volumi provvisori fino ad A2, usati anche per i riflessi nelle pozzanghere
const containers = [
  [8, 8],
  [12, -5],
  [21, 12],
  [-22, 16],
  [-13, -21],
];
export function buildWorld({ scene, box, cover }) {
  const steel = 0x465059;
  // Solidi invisibili: bloccano giocatore, vista e proiettili; la grafica è fusa a parte
  const proxy = new T.MeshBasicMaterial({ visible: false }),
    solid = (x, y, z, w, h, d) => box(x, y, z, w, h, d, proxy);

  for (const i of [-32, 32]) {
    box(i, 1, 0, 0.4, 2, 64, steel);
    box(0, 1, i, 64, 2, 0.4, steel);
  }
  const lampFlicker = buildWarehouse({ scene, solid, cover });
  const water = buildYard({
    scene,
    boxes: [
      [-10, 3.2, -3, 16.3, 6.4, 18.3, 0x2f4a52],
      ...containers.map(([x, z]) => [x, 1.6, z, 4, 3.2, 10, 0x5d2c25]),
      [3, 9, -19, 5, 2.2, 5, 0x3b444b],
    ],
    lights: [
      [-8, 4.5, 6.9, 0xffa64d],
      [3, 9.5, -16.9, 0xb08a58],
      [-25, 2, -25, 0x3fbf90],
      [25, 2, -23, 0x3fbf90],
    ],
  });
  const amber = new T.MeshBasicMaterial({ color: 0xffc475 });
  const towerLight = new T.PointLight(0xff973d, 45, 13);
  towerLight.position.set(4, 3.6, -16);
  scene.add(towerLight);
  for (const [x, z] of containers) {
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
  return (t) => {
    lamp.target.position.set(Math.sin(t * 0.6) * 18, 0, 7);
    lampFlicker(t);
    water(t);
  };
}
