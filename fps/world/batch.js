// Fonde molti box in un solo Mesh per materiale: UV in metri, colori per vertice.
import * as T from "../vendor/three.module.min.js";

const FACES = [
  // normale, asse U, asse V
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class Batch {
  // tile: metri coperti da una ripetizione. fit: una texture intera per faccia.
  constructor(material, { tile = 1, fit = false } = {}) {
    material.vertexColors = true;
    Object.assign(this, { material, tile, fit });
    this.position = [];
    this.normal = [];
    this.uv = [];
    this.color = [];
    this.index = [];
  }
  vertex(p, n, u, v, c) {
    this.position.push(...p);
    this.normal.push(...n);
    this.uv.push(u, v);
    this.color.push(c.r, c.g, c.b);
    return this.position.length / 3 - 1;
  }
  // Quattro punti in senso antiorario, da in basso a sinistra.
  quad(points, normal, uvs, tint = 0xffffff, low = tint) {
    const top = new T.Color(tint),
      bottom = new T.Color(low),
      i = points.map((p, k) =>
        this.vertex(p, normal, ...uvs[k], k < 2 ? bottom : top),
      );
    this.index.push(i[0], i[1], i[2], i[0], i[2], i[3]);
    return this;
  }
  // low: colore al bordo inferiore, per sporco e umidità. rot: Eulero [x,y,z].
  box(x, y, z, w, h, d, { tint = 0xffffff, low = tint, rot } = {}) {
    const size = [w, h, d],
      centre = [x, y, z],
      m = rot && new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)),
      v = new T.Vector3(),
      turn = (p) => (m ? v.set(...p).applyMatrix4(m).toArray() : p);
    for (const [n, u, up] of FACES) {
      const points = [],
        uvs = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 1, 2].map((k) => ((n[k] + u[k] * a + up[k] * b) * size[k]) / 2);
        // Origine UV nel mondo: i pannelli contigui restano allineati.
        const q = p.map((c, k) => c + (rot ? 0 : centre[k]));
        uvs.push(
          this.fit
            ? [(a + 1) / 2, (b + 1) / 2]
            : [dot(q, u) / this.tile, dot(q, up) / this.tile],
        );
        points.push(turn(p).map((c, k) => c + centre[k]));
      }
      this.quad(points, turn(n), uvs, n[1] < 0 ? low : tint, n[1] > 0 ? tint : low);
    }
    return this;
  }
  // Trave a sezione quadra fra due punti sul piano XY.
  beam(x0, y0, x1, y1, z, s, options) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    return this.box((x0 + x1) / 2, (y0 + y1) / 2, z, Math.hypot(x1 - x0, y1 - y0), s, s, {
      ...options,
      rot: [0, 0, a],
    });
  }
  build(scene) {
    const g = new T.BufferGeometry(),
      set = (name, size) =>
        g.setAttribute(name, new T.Float32BufferAttribute(this[name], size));
    set("position", 3);
    set("normal", 3);
    set("uv", 2);
    set("color", 3);
    g.setIndex(this.index);
    const mesh = new T.Mesh(g, this.material);
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    return mesh;
  }
}
