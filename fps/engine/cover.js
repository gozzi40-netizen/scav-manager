import * as T from "../vendor/three.module.min.js";

// These invisible proxies stop weather and shots but allow walking underneath.
export function overhead() {
  const sheets = [];
  const cube = new T.BoxGeometry();
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const ray = new T.Raycaster();
  function cover(x, y, z, w, h, d, angle = 0) {
    const mesh = new T.Mesh(cube, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.z = angle;
    mesh.updateMatrixWorld();
    sheets.push(mesh);
  }
  function floor(x, z) {
    ray.ray.origin.set(x, 12, z);
    ray.ray.direction.set(0, -1, 0);
    return ray.intersectObjects(sheets, false)[0]?.point.y ?? 0;
  }
  return { sheets, cover, floor };
}
