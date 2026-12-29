import * as T from "../vendor/three.module.min.js";
export function grain() {
  const data = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < data.length; i += 4) {
    const n = 110 + Math.random() * 145;
    data.set([n, n, n, 255], i);
  }
  const t = new T.DataTexture(data, 64, 64);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(18, 18);
  t.needsUpdate = true;
  return t;
}
