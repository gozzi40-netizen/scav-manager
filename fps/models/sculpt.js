// Scultore low-poly: ogni Sculpt diventa una sola geometria con facce piatte.
import * as T from "../vendor/three.module.min.js";
import { cells } from "../textures/gear.js?v=16";

const X = new T.Vector3(1, 0, 0),
  Z = new T.Vector3(0, 0, 1);

export class Sculpt {
  // bulk: moltiplica la sezione dei loft senza spostarne l'asse.
  constructor(bulk = 1) {
    this.bulk = bulk;
    this.position = [];
    this.normal = [];
    this.uv = [];
    this.color = [];
  }
  // Poligono convesso antiorario. uvs in 0..1 dentro la cella dell'atlante.
  face(points, uvs, cell, colors) {
    const n = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0]));
    if (n.lengthSq() < 1e-14) return;
    n.normalize();
    const id = cells[cell],
      cx = id % 4,
      cy = id >> 2;
    for (let i = 1; i < points.length - 1; i++)
      for (const k of [0, i, i + 1]) {
        this.position.push(...points[k].toArray());
        this.normal.push(n.x, n.y, n.z);
        // Mezzo texel di margine: le celle non sbavano fra loro
        this.uv.push(
          (cx + 0.016 + uvs[k][0] * 0.968) / 4,
          (cy + 0.016 + uvs[k][1] * 0.968) / 4,
        );
        this.color.push(colors[k].r, colors[k].g, colors[k].b);
      }
  }
  // Solido lungo una spezzata. path: [x, y, z, larghezza, spessore, colore]
  // La larghezza segue l'asse X, lo spessore l'altro asse della sezione.
  loft(path, { sides = 6, cell = "cloth", tint = 0xffffff } = {}) {
    const p = path.map((s) => new T.Vector3(s[0], s[1], s[2])),
      grow = this.bulk / Math.cos(Math.PI / sides);
    let length = 0;
    const along = p.map((q, i) => (length += i ? q.distanceTo(p[i - 1]) : 0));
    const rings = path.map((s, i) => {
      const dir = p[Math.min(i + 1, p.length - 1)].clone().sub(p[Math.max(i - 1, 0)]).normalize(),
        ref = Math.abs(dir.x) > 0.9 ? Z : X,
        side = ref.clone().addScaledVector(dir, -ref.dot(dir)).normalize(),
        other = dir.clone().cross(side),
        c = new T.Color(s[5] ?? tint);
      return Array.from({ length: sides }, (_, k) => {
        const a = ((k + 0.5) / sides) * Math.PI * 2;
        return {
          at: p[i]
            .clone()
            .addScaledVector(side, (Math.cos(a) * s[3] * grow) / 2)
            .addScaledVector(other, (Math.sin(a) * s[4] * grow) / 2),
          uv: [Math.cos(a) / 2 + 0.5, Math.sin(a) / 2 + 0.5],
          c,
        };
      });
    });
    for (let i = 0; i < rings.length - 1; i++)
      for (let k = 0; k < sides; k++) {
        const j = (k + 1) % sides,
          q = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]],
          u0 = k / sides,
          u1 = (k + 1) / sides,
          v0 = along[i] / length,
          v1 = along[i + 1] / length;
        this.face(
          q.map((o) => o.at),
          [
            [u0, v0],
            [u1, v0],
            [u1, v1],
            [u0, v1],
          ],
          cell,
          q.map((o) => o.c),
        );
      }
    for (const cap of [[...rings[0]].reverse(), rings.at(-1)])
      this.face(
        cap.map((o) => o.at),
        cap.map((o) => o.uv),
        cell,
        cap.map((o) => o.c),
      );
    return this;
  }
  // Box con rastremazione della faccia +Y e rotazione facoltative.
  block(x, y, z, w, h, d, { cell = "metal", tint = 0xffffff, low = tint, taper = 1, rot } = {}) {
    const m = rot && new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)),
      top = new T.Color(tint),
      base = new T.Color(low),
      corner = (a, b, c) => {
        const k = b > 0 ? taper : 1,
          v = new T.Vector3((a * w * k) / 2, (b * h) / 2, (c * d * k) / 2);
        if (m) v.applyMatrix4(m);
        return v.add(new T.Vector3(x, y, z));
      };
    for (const f of [
      [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]],
      [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]],
      [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
      [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]],
      [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
      [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]],
    ])
      this.face(
        f.map((c) => corner(...c)),
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        cell,
        f.map((c) => (c[1] > 0 ? top : base)),
      );
    return this;
  }
  // Copia un altro Sculpt trasformato.
  add(other, matrix, tint = 1) {
    const v = new T.Vector3(),
      n = new T.Matrix3().getNormalMatrix(matrix);
    for (let i = 0; i < other.position.length; i += 3) {
      this.position.push(...v.fromArray(other.position, i).applyMatrix4(matrix).toArray());
      this.normal.push(...v.fromArray(other.normal, i).applyMatrix3(n).normalize().toArray());
      this.color.push(...[0, 1, 2].map((k) => other.color[i + k] * tint));
    }
    this.uv.push(...other.uv);
    return this;
  }
  // Allarga tutto il pezzo attorno all'asse verticale.
  widen(kx, kz = kx) {
    for (let i = 0; i < this.position.length; i += 3) {
      this.position[i] *= kx;
      this.position[i + 2] *= kz;
    }
    return this;
  }
  // Sposta l'origine: (x,y,z) diventa il perno della geometria.
  geometry(x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry(),
      set = (name, size) =>
        g.setAttribute(name, new T.Float32BufferAttribute(this[name], size));
    set("position", 3);
    set("normal", 3);
    set("uv", 2);
    set("color", 3);
    g.translate(-x, -y, -z);
    g.computeBoundingSphere();
    return g;
  }
}
