import * as T from "../vendor/three.module.min.js";
function part(group, x, y, z, w, h, d, color) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    new T.MeshLambertMaterial({ color }),
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
}
export function weapon() {
  const g = new T.Group();
  part(g, 0, 0, 0, 0.095, 0.105, 0.48, 0x25272a);
  part(g, 0, 0, -0.32, 0.052, 0.054, 0.25, 0x161b22);
  part(g, 0, 0.06, -0.37, 0.015, 0.08, 0.02, 0x12161a);
  part(g, -0.05, -0.09, -0.09, 0.12, 0.13, 0.21, 0x595539);
  return g;
}
export function guard() {
  const g = new T.Group();
  for (const x of [-0.14, 0.14]) part(g, x, 0.4, 0, 0.21, 0.8, 0.24, 0x22272b);
  part(g, 0, 1.1, 0, 0.6, 0.75, 0.38, 0x605844);
  part(g, 0, 1.62, 0, 0.37, 0.38, 0.35, 0x242729);
  part(g, 0, 1.64, 0.18, 0.3, 0.07, 0.03, 0xff792d);
  part(g, 0, 1.23, 0.38, 0.13, 0.13, 0.63, 0x141619);
  return g;
}
