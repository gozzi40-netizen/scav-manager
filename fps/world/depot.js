import * as T from "../vendor/three.module.min.js";
import { buildWarehouse } from "./warehouse.js";
import { buildYard } from "./yard.js";
import { createKit } from "./kit.js";
import { buildBuildings, footprints } from "./buildings.js";
import { buildExterior, containers, truck } from "./exterior.js";

export function buildWorld({ scene, box, cover }) {
  // Solidi invisibili: bloccano giocatore, vista e proiettili; la grafica è fusa a parte
  const proxy = new T.MeshBasicMaterial({ visible: false }),
    solid = (x, y, z, w, h, d) => box(x, y, z, w, h, d, proxy),
    kit = createKit(),
    ctx = { scene, solid, cover, kit };
  const lampFlicker = buildWarehouse(ctx);
  const searchlight = buildExterior(ctx);
  buildBuildings(ctx);
  kit.build(scene);

  const volume = ({ x, z, w, h, d }, colour) => [x, h / 2, z, w, h, d, colour];
  const water = buildYard({
    scene,
    // Il primo volume è il magazzino: lo shader ne conosce il varco
    boxes: [
      [-10, 3.2, -3, 16.3, 6.4, 18.3, 0x2f4a52],
      ...containers.map(([x, z, tint]) =>
        volume({ x, z, w: 4, h: 3.2, d: 10 }, (tint >> 1) & 0x7f7f7f),
      ),
      [3, 9, -19, 5, 2.2, 5, 0x3b444b],
      volume(truck, 0x343d33),
      volume(footprints.infirmary, 0x6a6e68),
      volume(footprints.workshop, 0x4d3129),
    ],
    lights: [
      [-8, 4.5, 6.9, 0xffa64d],
      [3, 9.5, -16.9, 0xb08a58],
      [-25, 2, -25, 0x3fbf90],
      [25, 2, -23, 0x3fbf90],
      [2.07, 1.2, -4.7, 0x8a6238],
      [-20, 6, 9.5, 0xb98a50],
    ],
  });
  const towerLight = new T.PointLight(0xff973d, 45, 13);
  towerLight.position.set(4, 3.6, -16);
  const lamp = new T.SpotLight(0xffe6be, 1400, 65, 0.21, 0.6);
  lamp.position.set(3, 9.2, -15.6);
  scene.add(towerLight, lamp, lamp.target);
  return (t) => {
    lamp.target.position.set(Math.sin(t * 0.6) * 18, 0, 7);
    searchlight.lookAt(lamp.target.position);
    lampFlicker(t);
    water(t);
  };
}
