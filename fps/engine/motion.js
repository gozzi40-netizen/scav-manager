import { weapons } from "../gameplay/weapons.js";
import * as T from "../vendor/three.module.min.js";
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export function animateGun(gun, reload, kick) {
  const id = gun.userData.weaponId ?? 0;
  const u = clamp(1 - reload / weapons[id].reload);
  const grip = smooth(u / 0.2) - smooth((u - 0.75) / 0.22);
  const pull = smooth((u - 0.18) / 0.21) - smooth((u - 0.5) / 0.23);
  const mag = gun.getObjectByName("magazine"),
    hand = gun.getObjectByName("handL");
  const bolt = gun.getObjectByName("bolt");
  const cycle = clamp((kick - 0.05) * 10);
  if (id === 1) {
    bolt.position.z =
      -0.035 +
      0.034 * Math.max(cycle, Math.sin(clamp((u - 0.74) / 0.2) * Math.PI));
    mag.position.set(0, 0.004 - 0.194 * pull, 0.036 + 0.05 * pull);
    hand.position.set(
      -0.02 + 0.012 * grip,
      -0.05 * grip - 0.19 * pull,
      0.045 * grip + 0.05 * pull,
    );
    hand.rotation.x = 0.45 * grip;
    return;
  }
  if (id === 2) {
    const clip = gun.getObjectByName("clip");
    const reach = smooth((u - 0.1) / 0.23) - smooth((u - 0.72) / 0.22);
    const insert = smooth((u - 0.29) / 0.17),
      press = smooth((u - 0.48) / 0.21);
    bolt.position.z =
      -0.064 +
      0.068 * Math.max(cycle, smooth(u / 0.12) - smooth((u - 0.82) / 0.12));
    clip.visible = u >= 0.29 && u < 0.7;
    clip.position.y = clip.visible
      ? 0.166 - 0.1 * insert - 0.098 * press
      : 0.066;
    hand.position.set(
      -0.05 * reach,
      -0.03 + reach * (0.155 - 0.075 * press),
      -0.29 + 0.262 * reach,
    );
    hand.rotation.set(0.75 * reach, 0, -0.55 * reach);
    return;
  }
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
  const dx = x - model.position.x,
    dz = z - model.position.z;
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
  function fire(hit, quiet, current = gun) {
    const muzzle = current.getObjectByName("muzzle");
    const tip = muzzle.localToWorld(new T.Vector3(0, 0, quiet ? -0.19 : -0.07));
    const eject =
      current.getObjectByName("ejection")?.getWorldPosition(new T.Vector3()) ??
      current.localToWorld(new T.Vector3(0.025, 0.038, -0.12));
    emit(
      shell,
      brass,
      eject,
      new T.Vector3(1.35, 1.15, 0.22).applyQuaternion(
        current.getWorldQuaternion(new T.Quaternion()),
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
  // Roll, left/right shoulder spread, left/right hip spread, head turn.
  const poses = [
    [0, 0.38, -0.3, 0.14, -0.16, 0.22],
    [-0.28, 0.96, -0.14, 0.36, -0.09, -0.42],
    [0.28, 0.14, -1.05, 0.08, -0.42, 0.48],
    [-1.22, 0.12, -0.45, 0.07, -0.13, -0.25],
    [1.22, 0.35, -0.1, 0.12, -0.06, 0.3],
  ];
  const up = new T.Vector3(0, 1, 0);
  function pose(f, u) {
    const m = f.model,
      [roll, left, right, l, r, head] = f.pose;
    m.rotation.set(0, f.yaw + f.turn * u, 0, "YXZ");
    m.rotateX((-Math.PI / 2) * u);
    m.rotateOnAxis(up, roll * u);
    for (const [i, name] of [
      "armL",
      "armR",
      "legL",
      "legR",
      "head",
    ].entries()) {
      const part = m.getObjectByName(name);
      part.rotation.x =
        f.start[i] * (1 - u) + (i === 2 ? 0.1 : i === 3 ? -0.08 : 0) * u;
      part.rotation.z = [left, right, l, r, head][i] * u;
    }
  }
  function fall(
    model,
    index = Math.floor(Math.random() * poses.length),
    blocked = () => false,
    anchor,
  ) {
    model.getObjectByName("shadow").visible = false;
    const yaw = model.rotation.y;
    const turn =
      [0, 0.78, -0.78, 1.57, -1.57, 2.36, -2.36, Math.PI].find((a) =>
        [0.35, 0.7, 1.05, 1.4, 1.78].every(
          (d) =>
            !blocked(
              model.position.x - d * Math.sin(yaw + a),
              model.position.z - d * Math.cos(yaw + a),
            ),
        ),
      ) ?? 0;
    const f = {
      model,
      time: 0,
      pose: poses[index],
      yaw,
      turn,
      anchor,
      start: ["armL", "armR", "legL", "legR", "head"].map(
        (n) => model.getObjectByName(n).rotation.x,
      ),
    };
    pose(f, 1);
    model.updateMatrixWorld(true);
    const bounds = new T.Box3();
    for (const part of model.children)
      if (part.visible) bounds.expandByObject(part, true);
    f.height = model.position.y - bounds.min.y + 0.003;
    pose(f, 0);
    falling.push(f);
  }
  function tick(dt) {
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i],
        m = f.model;
      const a = clamp((f.time += dt) / 0.74);
      const u = smooth(a * a);
      pose(f, u);
      m.position.y = f.height * u;
      if (f.anchor) {
        f.anchor.copy(m.localToWorld(new T.Vector3(0, 1, 0)));
        f.anchor.y = Math.max(0.22, f.anchor.y);
      }
      if (a === 1) {
        // Anchor the existing contact shadow to the ground beneath the torso.
        const shadow = m.getObjectByName("shadow");
        const centre = m.localToWorld(new T.Vector3(0, 0.92, 0));
        centre.y = 0.025;
        shadow.position.copy(m.worldToLocal(centre));
        shadow.quaternion
          .copy(m.quaternion)
          .invert()
          .multiply(new T.Quaternion().setFromAxisAngle(up, f.yaw + f.turn));
        shadow.scale.set(1.65, 1, 2.7);
        shadow.visible = true;
        falling.splice(i, 1);
      }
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
