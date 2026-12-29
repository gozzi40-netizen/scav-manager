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
  // cut: lato massimo delle celle in metri, serve alla luce cotta nei vertici.
  box(x, y, z, w, h, d, { tint = 0xffffff, low = tint, rot, cut = Infinity } = {}) {
    const size = [w, h, d],
      centre = [x, y, z],
      m = rot && new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)),
      v = new T.Vector3(),
      turn = (p) => (m ? v.set(...p).applyMatrix4(m).toArray() : p);
    const high = new T.Color(tint),
      base = new T.Color(low),
      shade = (n, b) =>
        n[1] ? (n[1] > 0 ? high : base) : base.clone().lerp(high, (b + 1) / 2);
    for (const [n, u, up] of FACES) {
      const nu = Math.ceil(Math.abs(dot(size, u)) / cut) || 1,
        nv = Math.ceil(Math.abs(dot(size, up)) / cut) || 1,
        facing = turn(n);
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const points = [],
            uvs = [],
            a0 = (2 * i) / nu - 1,
            a1 = (2 * (i + 1)) / nu - 1,
            b0 = (2 * j) / nv - 1,
            b1 = (2 * (j + 1)) / nv - 1;
          for (const [a, b] of [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]) {
            const p = [0, 1, 2].map(
              (k) => ((n[k] + u[k] * a + up[k] * b) * size[k]) / 2,
            );
            // Origine UV nel mondo: i pannelli contigui restano allineati.
            const q = p.map((c, k) => c + (rot ? 0 : centre[k]));
            uvs.push(
              this.fit
                ? [(a + 1) / 2, (b + 1) / 2]
                : [dot(q, u) / this.tile, dot(q, up) / this.tile],
            );
            points.push(turn(p).map((c, k) => c + centre[k]));
          }
          this.quad(points, facing, uvs, shade(n, b1), shade(n, b0));
        }
    }
    return this;
  }
  // Asta a sezione quadra fra due punti qualsiasi.
  strut(p, q, s, options) {
    const a = new T.Vector3(...p),
      b = new T.Vector3(...q),
      dir = b.clone().sub(a),
      length = dir.length(),
      e = new T.Euler().setFromQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), dir.normalize()),
      ),
      c = a.add(b).multiplyScalar(0.5);
    return this.box(c.x, c.y, c.z, length, s, s, { ...options, rot: [e.x, e.y, e.z] });
  }
  // Luce cotta nei vertici, come su PS1. room: {min,max,ambient,lamps:[[x,y,z,raggio,colore,potenza]]}
  bake({ min, max, ambient, lamps }) {
    const { position: p, normal: n, color: c } = this,
      list = lamps.map((l) => [...l.slice(0, 4), new T.Color(l[4]), l[5]]);
    for (let i = 0; i < p.length; i += 3) {
      if ([0, 1, 2].some((k) => p[i + k] < min[k] || p[i + k] > max[k])) continue;
      let r = ambient,
        g = ambient,
        b = ambient;
      for (const [x, y, z, range, tone, power] of list) {
        const dx = x - p[i],
          dy = y - p[i + 1],
          dz = z - p[i + 2],
          far = Math.hypot(dx, dy, dz);
        if (far >= range) continue;
        const face = (dx * n[i] + dy * n[i + 1] + dz * n[i + 2]) / (far || 1),
          k = power * (1 - far / range) ** 2 * (0.25 + 0.75 * Math.max(0, face));
        r += tone.r * k;
        g += tone.g * k;
        b += tone.b * k;
      }
      c[i] *= r;
      c[i + 1] *= g;
      c[i + 2] *= b;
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
