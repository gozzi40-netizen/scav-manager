import * as T from "../vendor/three.module.min.js";
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export function animateGun(gun, reload, kick) {
  const u = 1 - reload / 1.35;
  const grip = smooth(u / 0.2) - smooth((u - 0.75) / 0.22);
  const pull = smooth((u - 0.18) / 0.21) - smooth((u - 0.5) / 0.23);
  const mag = gun.getObjectByName("magazine"),
    hand = gun.getObjectByName("handL");
  mag.position.y = -0.028 - 0.23 * pull;
  mag.rotation.x = 0.24 * pull;
  hand.position.set(
    -0.018 * grip,
    -0.03 - 0.07 * grip - 0.23 * pull,
    -0.245 + 0.14 * grip,
  );
  hand.rotation.x = -0.45 * grip;
  gun.getObjectByName("bolt").position.z =
    -0.03 +
    0.06 *
      Math.max(
        clamp((kick - 0.05) * 10),
        Math.sin(clamp((u - 0.75) / 0.2) * Math.PI),
      );
}
// Only yaw the live model. A ground-level lookAt target pitches it on short steps.
export function face(model, x, z) {
  const dx = x - model.position.x, dz = z - model.position.z;
  if (dx * dx + dz * dz < 1e-12) return;
  model.rotation.set(0, Math.atan2(dx, dz), 0, "YXZ");
}
export function gait(g, d, dt) {
  const m = g.model;
  g.stride = (g.stride || 0) + d * 4.6;
  const walk =
    Math.sin(g.stride) * Math.min(0.62, (d / Math.max(0.001, dt)) * 0.2);
  m.getObjectByName("legL").rotation.x = walk;
  m.getObjectByName("legR").rotation.x = -walk;
  m.position.y = 0;
  const arms =
    (g.treating ? 0.85 : g.sees ? -0.07 : 0.26) +
    0.08 * Math.abs(walk) -
    (g.kick || 0);
  for (const side of ["armL", "armR"])
    m.getObjectByName(side).rotation.x = arms;
  m.getObjectByName("head").rotation.x = g.treating ? 0.45 : 0;
  g.kick = Math.max(0, (g.kick || 0) - dt);
}
export function effects(scene, gun) {
  const falling = [],
    bits = [];
  const cube = new T.BoxGeometry(),
    shell = new T.CylinderGeometry(0.006, 0.006, 0.034, 6);
  const brass = new T.MeshBasicMaterial({ color: 0xe9b864 });
  const dust = new T.MeshBasicMaterial({ color: 0xd9bb8a });
  const cloud = new T.IcosahedronGeometry(1, 0);
  function emit(geo, mat, point, velocity, life, size, smoke = false) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.copy(point);
    mesh.scale.setScalar(size);
    scene.add(mesh);
    bits.push({ mesh, velocity, life, smoke });
  }
  function fire(hit, quiet) {
    const muzzle = gun.getObjectByName("muzzle");
    const tip = muzzle.localToWorld(new T.Vector3(0, 0, quiet ? -0.19 : -0.07));
    const eject = gun.localToWorld(new T.Vector3(0.025, 0.038, -0.12));
    emit(
      shell,
      brass,
      eject,
      new T.Vector3(1.35, 1.15, 0.22).applyQuaternion(
        gun.getWorldQuaternion(new T.Quaternion()),
      ),
      1,
      1,
    );
    emit(
      cloud,
      new T.MeshBasicMaterial({
        color: 0xbab9ad,
        transparent: true,
        opacity: quiet ? 0.1 : 0.32,
        depthWrite: false,
      }),
      tip,
      new T.Vector3(0.08, 0.38, 0),
      0.48,
      0.022,
      true,
    );
    if (hit?.face) {
      const normal = hit.face.normal
        .clone()
        .transformDirection(hit.object.matrixWorld);
      for (let i = 0; i < 6; i++)
        emit(
          cube,
          dust,
          hit.point,
          normal
            .clone()
            .multiplyScalar(1 + Math.random())
            .add(new T.Vector3().randomDirection()),
          0.35,
          0.016 + Math.random() * 0.025,
        );
    }
  }
  function fall(model) {
    model.getObjectByName("shadow").visible = false;
    falling.push({ model, time: 0 });
  }
  function tick(dt) {
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i],
        m = f.model;
      const a = clamp((f.time += dt) / 0.64);
      m.rotation.order = "YXZ";
      m.rotation.x = -Math.PI * 0.5 * a * a;
      m.position.y = 0.18 * a;
      m.getObjectByName("armL").rotation.z = a * 0.52;
      m.getObjectByName("armR").rotation.z = -a * 0.32;
      if (a === 1) falling.splice(i, 1);
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i],
        m = b.mesh;
      b.life -= dt;
      if (b.smoke) {
        m.scale.addScalar(0.21 * dt);
        m.material.opacity *= Math.exp(-5 * dt);
      } else {
        b.velocity.y -= 9.81 * dt;
        m.rotation.x += 17 * dt;
        m.rotation.z += 9 * dt;
      }
      m.position.addScaledVector(b.velocity, dt);
      if (m.position.y < 0 || b.life <= 0) {
        scene.remove(m);
        if (b.smoke) m.material.dispose();
        bits.splice(i, 1);
      }
    }
  }
  return { fire, fall, tick };
}
