import * as T from "../vendor/three.module.min.js";
import { buildWorld } from "../world/depot.js";
import { weapon, guard } from "../models/actors.js";
import {
  spawn,
  intel,
  exits,
  patrols,
  blocked,
  advance,
} from "../gameplay/raid.js";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  menu = $("#menu");
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(72, 1, 0.025, 110);
const renderer = new T.WebGLRenderer({ canvas, antialias: false });
scene.background = new T.Color(0x788c99);
scene.fog = new T.FogExp2(0x70818d, 0.037);
scene.add(new T.HemisphereLight(0xd0e3ff, 0x514339, 1.65), camera);
camera.rotation.order = "YXZ";
camera.position.set(spawn[0], 1.65, spawn[1]);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(Math.round(320 * camera.aspect), 320, false);
}
onresize = resize;
resize();
const walls = [],
  solids = [],
  cube = new T.BoxGeometry();
function box(x, y, z, w, h, d, m, solid = true) {
  const o = new T.Mesh(
    cube,
    m.isMaterial ? m : new T.MeshLambertMaterial({ color: m }),
  );
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  scene.add(o);
  if (solid) {
    walls.push({ x, z, w, d });
    solids.push(o);
  }
  return o;
}
const environment = buildWorld({ scene, box });
const gun = weapon();
camera.add(gun);
const guards = patrols.map(([x, z]) => {
  const model = guard();
  scene.add(model);
  model.position.set(x, 0, z);
  return { model, x, z, hp: 2, cool: 2 };
});
const file = box(
  intel[0],
  0.83,
  intel[1],
  0.75,
  0.2,
  0.56,
  new T.MeshBasicMaterial({ color: 0xffa020 }),
  false,
);
box(intel[0], 0.36, intel[1], 1, 0.72, 0.8, 0x59432b, false);
for (const [x, z] of exits) {
  const mat = new T.MeshBasicMaterial({ color: 0x5dffc1 });
  box(x, 2, z, 0.17, 4, 0.17, mat, false);
  box(x, 0.02, z, 3, 0.04, 3, mat, false);
}
const rain = new T.BufferGeometry(),
  drops = new Float32Array(1800);
for (let i = 0; i < drops.length; i++)
  drops[i] = i % 3 === 1 ? Math.random() * 12 : Math.random() * 64 - 32;
rain.setAttribute("position", new T.BufferAttribute(drops, 3));
scene.add(
  new T.Points(rain, new T.PointsMaterial({ color: 0xd9eeff, size: 0.055 })),
);
const state = { loot: false, hold: 0 },
  keys = {},
  ray = new T.Raycaster();
let playing = false,
  over = false,
  hp = 100,
  ammo = 24,
  reserve = 72,
  reloading = 0,
  kick = 0,
  t = 0,
  stick = [0, 0];
const pos = camera.position;
function end(win) {
  playing = false;
  over = true;
  document.exitPointerLock?.();
  menu.hidden = false;
  $("h1").textContent = win ? "ESTRATTO" : "KIA";
  $("#brief").textContent = win
    ? "Dossier consegnato · Deposito 17"
    : "Contatto perso · Deposito 17";
  $("#play").textContent = "RIPROVA";
}
function reload() {
  if (playing && ammo < 24 && reserve && !reloading) reloading = 1.35;
}
function shoot() {
  if (!playing || reloading || kick > 0.06) return;
  if (!ammo) return reload();
  ammo--;
  kick = 0.15;
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  const hit = ray.intersectObjects(
    [...solids, ...guards.map((g) => g.model)],
    true,
  )[0];
  const g = guards.find((g) => hit && hit.object.parent === g.model);
  if (g) {
    $("#dot").style.background = "orange";
    if (--g.hp === 0) {
      scene.remove(g.model);
      guards.splice(guards.indexOf(g), 1);
    }
  }
}
function look(dx, dy) {
  camera.rotation.y -= dx * 0.003;
  camera.rotation.x = T.MathUtils.clamp(
    camera.rotation.x - dy * 0.003,
    -1.35,
    1.35,
  );
}
onkeydown = (e) => {
  keys[e.code] = 1;
  if (e.code === "KeyR") reload();
};
onkeyup = (e) => (keys[e.code] = 0);
onblur = () => {
  for (const k in keys) keys[k] = 0;
  stick = [0, 0];
  if (playing) {
    playing = false;
    menu.hidden = false;
    $("#play").textContent = "RIPRENDI";
  }
};
onmousemove = (e) => {
  if (playing && (document.pointerLockElement || e.buttons))
    look(e.movementX, e.movementY);
};
canvas.onmousedown = (e) => {
  if (!e.button && !e.sourceCapabilities?.firesTouchEvents) shoot();
};
$("#fire").onpointerdown = shoot;
$("#reload").onpointerdown = reload;
const touches = new Map();
canvas.onpointerdown = (e) => {
  if (e.pointerType === "mouse") return;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    left: e.clientX < innerWidth / 2,
  });
};
canvas.onpointermove = (e) => {
  const a = touches.get(e.pointerId);
  if (!a) return;
  if (a.left) stick = [(e.clientX - a.x) / 38, (e.clientY - a.y) / 38];
  else {
    look((e.clientX - a.x) * 2, (e.clientY - a.y) * 2);
    a.x = e.clientX;
    a.y = e.clientY;
  }
};
canvas.onlostpointercapture = (e) => {
  if (touches.get(e.pointerId)?.left) stick = [0, 0];
  touches.delete(e.pointerId);
};
$("#play").disabled = false;
$("#play").textContent = "ENTRA IN RAID";
$("#play").onclick = () => {
  if (over) return location.reload();
  menu.hidden = true;
  playing = true;
  if (matchMedia("(pointer:fine)").matches)
    canvas.requestPointerLock?.()?.catch(() => {});
};
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && playing) onblur();
};
function update(dt) {
  t += dt;
  const yaw = camera.rotation.y;
  const x = stick[0] + +!!keys.KeyD - +!!keys.KeyA,
    z = stick[1] + +!!keys.KeyS - +!!keys.KeyW;
  const speed =
    (dt * (keys.ShiftLeft ? 6 : 3.5)) / Math.max(1, Math.hypot(x, z));
  const dx = (Math.cos(yaw) * x + Math.sin(yaw) * z) * speed,
    dz = (Math.cos(yaw) * z - Math.sin(yaw) * x) * speed;
  if (!blocked(walls, pos.x + dx, pos.z)) pos.x += dx;
  if (!blocked(walls, pos.x, pos.z + dz)) pos.z += dz;
  if (reloading && (reloading = Math.max(0, reloading - dt)) === 0) {
    const n = Math.min(24 - ammo, reserve);
    ammo += n;
    reserve -= n;
  }
  kick = Math.max(0, kick - dt);
  if (!kick) $("#dot").style.background = "white";
  for (const g of guards) {
    const p = g.model.position;
    const nx = g.x + Math.sin(t) * 1.8;
    if (!blocked(walls, nx, g.z)) p.x = nx;
    g.model.lookAt(pos.x, 0, pos.z);
    const origin = p.clone();
    origin.y = 1.45;
    const distance = origin.distanceTo(pos);
    ray.set(origin, pos.clone().sub(origin).normalize());
    if (
      distance < 13 &&
      !(ray.intersectObjects(solids, false)[0]?.distance < distance)
    ) {
      if ((g.cool -= dt) <= 0) {
        g.cool = 2.3;
        hp -= 10;
        $("#hud").animate(
          [{ background: "#f323" }, { background: "transparent" }],
          400,
        );
      }
    }
  }
  if (hp <= 0) return end(false);
  const { goal, distance, won } = advance(state, pos.x, pos.z, dt);
  file.visible = !state.loot;
  if (won) return end(true);
  const angle = Math.atan2(goal[0] - pos.x, pos.z - goal[1]) + yaw;
  $("#target").textContent = state.hold
    ? "ESTRAZIONE · " + Math.ceil(10 - state.hold) + " s"
    : (state.loot ? "ESTRAZIONE" : "DOSSIER") +
      "  " +
      Math.ceil(distance) +
      " m  " +
      "↑↗→↘↓↙←↖"[((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8];
  $("#status").textContent =
    "♥ " + hp + "   /   " + (reloading ? "RICARICA" : ammo + " | " + reserve);
}
const clock = new T.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.08, clock.getDelta());
  if (playing) update(dt);
  gun.position.set(
    0.16,
    -0.16 + Math.sin(t * 7) * 0.006 - reloading * 0.12,
    -0.38 + kick * 0.35,
  );
  gun.rotation.set(kick, 0.16, 0);
  environment?.(clock.elapsedTime, dt);
  for (let i = 1; i < drops.length; i += 3)
    if ((drops[i] -= dt * 7) < 0) drops[i] = 12;
  rain.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
});
