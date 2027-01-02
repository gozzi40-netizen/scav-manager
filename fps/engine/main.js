import { loadTest, buildTest, objective } from "../editor/world.js";
import { list } from "../editor/layout.js";
import { hitGuard } from "../gameplay/hit.js";
import { operations } from "./operations.js?v=21";
import { labels, scenario, exchange, injury } from "../gameplay/pressure.js";
import { mountScope } from "../models/pso.js";
import { weapons } from "../gameplay/weapons.js";
import { readRaid, commit, profile } from "../gameplay/campaign.js?v=16";
const raidId = new URLSearchParams(location.search).get("raid");
const campaign = raidId ? readRaid(localStorage, raidId) : null;
const loadout = campaign ? profile(campaign) : null;
let run = campaign?.f.run;
let weaponId = campaign?.u.g[0] ?? 0;
let spec = weapons[weaponId],
  mag = spec.size,
  triggerHeld = false,
  nextAuto = 0;
if (raidId && !campaign) {
  location.replace("../");
  throw Error("Spedizione già chiusa");
}
import { tools, distribute, collect, unlock } from "../gameplay/security.js";
import { vault } from "../world/vault.js";
import { deploy, report } from "../gameplay/tactics.js";
import { animateGun, gait, effects, face } from "./motion.js?v=15";
import { controls, qualityStep } from "./mobile.js?v=6";
import {
  capacity,
  goods,
  caches,
  weight,
  value,
  mobility,
  transfer,
} from "../gameplay/inventory.js?v=14";
import {
  patient,
  wound,
  startCare,
  advanceCare,
} from "../gameplay/survival.js?v=17";
import { overhead } from "./cover.js";
import * as fx from "../audio/effects.js?v=15";
import { pace, hear, enemyShot } from "../gameplay/combat.js?v=21";
import * as T from "../vendor/three.module.min.js";
import { buildWorld } from "../world/depot.js";
import { weapon, guard, radio as animateRadio } from "../models/actors.js?v=19";
import {
  spawn as baseSpawn,
  intel as baseIntel,
  exits as baseExits,
  patrols,
  blocked,
  advance,
} from "../gameplay/raid.js?v=21";
const custom =
  !campaign && new URLSearchParams(location.search).get("editor") === "1"
    ? loadTest()
    : null;
const { spawn, intel, exits } = custom
  ? objective(custom)
  : { spawn: baseSpawn, intel: baseIntel, exits: baseExits };
const extent = custom?.size ?? 64;
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  menu = $("#menu");
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(72, 1, 0.025, 110);
const desktop = matchMedia("(pointer:fine) and (hover:hover)").matches;
const renderer = new T.WebGLRenderer({ canvas, antialias: desktop });
scene.background = new T.Color(0x788c99);
scene.fog = new T.FogExp2(0x70818d, 0.037);
scene.add(new T.HemisphereLight(0xd0e3ff, 0x514339, 1.65), camera);
camera.rotation.order = "YXZ";
camera.position.set(spawn[0], 1.65, spawn[1]);
let height = 320,
  frames = 0,
  elapsed = 0,
  lastDraw = -Infinity;
const quality = $("#quality"),
  sensitivity = $("#sensitivity");
if (desktop) {
  for (const [label, v] of [
    ["Full HD · 1080p", "1080"],
    ["HD · 720p", "720"],
  ])
    quality.add(new Option(label, v));
  quality.options[0].text = "Auto · PC";
  canvas.style.imageRendering = "auto";
}
function settings() {
  height = Number(quality.value) || (desktop ? 1080 : 320);
  frames = elapsed = 0;
  $("#sense").textContent = sensitivity.value + "%";
  try {
    localStorage.setItem(
      desktop ? "fps.controls.pc" : "fps.controls",
      JSON.stringify([quality.value, sensitivity.value]),
    );
  } catch {}
  resize();
}
try {
  const [q, v] = JSON.parse(
    localStorage.getItem(desktop ? "fps.controls.pc" : "fps.controls") || "[]",
  );
  if (Array.from(quality.options).some((o) => o.value === q)) quality.value = q;
  if (v) sensitivity.value = v;
} catch {}
quality.onchange = settings;
sensitivity.oninput = () => ($("#sense").textContent = sensitivity.value + "%");
sensitivity.onchange = settings;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(Math.round(height * camera.aspect), height, false);
}
onresize = resize;
settings();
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
const roof = overhead();
const environment = custom
  ? buildTest(custom, box, roof.cover)
  : buildWorld({ scene, box, cover: roof.cover });
solids.push(...roof.sheets);
if (desktop) {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  scene.traverse((o) => {
    const tex = o.material?.map;
    if (tex?.isTexture && tex.generateMipmaps) {
      tex.anisotropy = anisotropy;
      tex.minFilter = T.LinearMipmapLinearFilter;
      tex.needsUpdate = true;
    }
  });
}
let gun = weapon(weaponId);
camera.add(gun);
let attachment = "bare";
let scoped = false,
  driftX = 0,
  driftY = 0;
const optic = document.querySelector("#optic");
function syncScope() {
  optic.disabled = !!campaign || weaponId === 1;
  if (optic.disabled) optic.value = loadout?.scope ? "pso" : "iron";
}
syncScope();
function equip() {
  scoped = weaponId !== 1 && optic.value === "pso";
  if (scoped) mountScope(gun);
  const select = $("#attachment");
  attachment = select.value;
  select.disabled = true;
  if (attachment === "bare") return;
  const quiet = attachment === "suppressor";
  const length = quiet ? 0.18 : 0.065;
  const radius = quiet ? 0.025 : 0.019;
  const part = new T.Mesh(
    new T.CylinderGeometry(radius, radius, length, 10),
    new T.MeshStandardMaterial({
      color: quiet ? 0x262b29 : 0x655e51,
      flatShading: true,
    }),
  );
  part.rotation.x = Math.PI / 2;
  part.position.z = -length / 2;
  gun.getObjectByName("muzzle").add(part);
}
const torch = new T.SpotLight(0xffefd5, 0, 23, 0.32, 0.55, 1.35);
torch.position.set(0, 0.15, -0.65);
torch.target.position.set(0, 0, -12);
const flash = new T.PointLight(0xffa143, 0, 5);
flash.position.set(0.1, 0.04, -1);
camera.add(torch, torch.target, flash);
let aiming = false,
  crouched = false,
  sprint = false,
  ads = 0,
  recoil = 0,
  steps = 0,
  breath = 0,
  muted = false;
const stamina = { energy: 100, exhausted: false };
function toggle(id) {
  if (id === "sound") {
    muted = !muted;
    fx.mute(muted);
  } else if (!playing) return;
  else if (id === "aim") aiming = !aiming;
  else if (id === "low") crouched = !crouched;
  else if (id === "run") sprint = !sprint;
  else if (id === "lamp") {
    torch.intensity = torch.intensity ? 0 : 115;
    fx.click();
  }
}
for (const id of ["low", "run", "aim", "lamp", "sound"])
  $("#" + id).onclick = () => toggle(id);

function create(x, z, kind) {
  const id =
    kind === "marksman"
      ? 2
      : kind === "recruit"
        ? 1
        : kind === "boss"
          ? 0
          : Math.floor(Math.random() * 3);
  const model = guard(id, kind);
  scene.add(model);
  model.position.set(x, 0, z);
  return { model, x, z, kind, hp: kind === "boss" ? 4 : 2 };
}
const roster = ["leader", "recruit", "marksman", "veteran", "medic", "veteran"];
if (Math.random() < 0.5) [roster[1], roster[4]] = [roster[4], roster[1]];
const guards = custom
  ? list(custom, "guard").map((o) => create(o.x, o.z, o.role))
  : patrols().map(([x, z], i) => create(x, z, roster[i]));
deploy(guards, custom ? () => 0.6 : Math.random);
if (custom) {
  for (const g of guards) {
    if (g.kind === "untar") g.team = 3;
    if (g.kind === "rival") g.team = 2;
  }
  document.title = custom.name + " · Prova FPS";
  $("#menu small").textContent = "OFFICINA / " + custom.name;
  $("#brief").textContent =
    "E per perquisire le guardie e recuperare il codice. Prendi la valigetta e resta 10 secondi sul segnale verde. Eventi casuali disattivati.";
  $("#home").textContent = "Torna all’editor";
  $("#home").onclick = () => (location.href = "./editor/");
}
$("#editor").hidden = !!campaign || !!custom;
for (const g of guards) {
  if (g.kind === "veteran") g.role = "cover";
  g.med = g.kind === "veteran";
  if (g.kind === "marksman") {
    box(g.x, 0.57, g.z, 1.4, 1.14, 1.4, 0x514539);
    g.model.position.y = 1.14;
  }
}
if (custom) {
  const squad = guards.filter((g) => g.team < 2);
  distribute(squad, () => 0);
  squad[0].tool = "code";
  squad[0].extra = ["key", "cutter"].filter(
    (tool) => !squad.some((g) => g.tool === tool),
  );
} else distribute(guards);
const visuals = effects(scene, gun);
const collides = (x, z) => blocked(walls, x, z);
const coverRay = new T.Raycaster();
function screened(from, to) {
  const start = new T.Vector3(from.x, 1.4, from.z);
  const line = new T.Vector3(to.x, 1.4, to.z).sub(start);
  coverRay.far = line.length();
  coverRay.set(start, line.normalize());
  return coverRay.intersectObjects(solids, false).length > 0;
}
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
const lights = [];
for (const [x, z] of exits) {
  const mat = new T.MeshBasicMaterial({ color: 0x5dffc1 });
  lights.push(mat);
  box(x, 2, z, 0.17, 4, 0.17, mat, false);
  box(x, 0.02, z, 3, 0.04, 3, mat, false);
}
const rain = new T.BufferGeometry(),
  drops = new Float32Array(1800);
// Drops fall vertically, so sample each column only at startup.
const floors = new Float32Array(drops.length / 3);
for (let i = 0; i < drops.length; i += 3) {
  const x = (drops[i] = Math.random() * extent - extent / 2);
  const z = (drops[i + 2] = Math.random() * extent - extent / 2);
  const floor = (floors[i / 3] = roof.floor(x, z));
  drops[i + 1] = floor + Math.random() * (12 - floor);
}
rain.setAttribute("position", new T.BufferAttribute(drops, 3));
scene.add(
  new T.Points(rain, new T.PointsMaterial({ color: 0xd9eeff, size: 0.055 })),
);
const state = {
    ...scenario(),
    ...(custom
      ? {
          restricted: -1,
          hunt: false,
          starts: Infinity,
          called: true,
          event: guards.some((g) => g.team === 2) ? "Faida" : "Prova",
          active: true,
        }
      : {}),
    ring: new Set(),
    gate: !!custom,
    loot: false,
    hold: 0,
  },
  keys = {},
  ray = new T.Raycaster();
let playing = false,
  over = false,
  ammo = mag,
  reloading = 0,
  kick = 0,
  t = 0,
  stick = [0, 0];
const pos = camera.position;
const body = patient(),
  bags = [];
body.reserve = 96 - mag;
const ops = operations({
  guards,
  create,
  scene,
  fx,
  exits,
  state,
  collides,
  screened,
  pos,
  fall,
  body,
  lights,
});
const mags = [];
let quick = false,
  jammed = false,
  clearing = false,
  shots = 0,
  checkUntil = 0;
const selector = $("#weapon");
for (const [id, w] of weapons.entries())
  selector.add(
    new Option(
      w.name + " · " + w.size + " · " + (w.auto ? "Auto" : "Singolo"),
      id,
    ),
  );
selector.value = weaponId;
selector.disabled = !!campaign;
selector.onchange = () => {
  if (campaign || !firstStart) return;
  weaponId = Number(selector.value);
  syncScope();
  spec = weapons[weaponId];
  mag = spec.size;
  ammo = mag;
  body.reserve = 96 - mag;
  camera.remove(gun);
  gun = weapon(weaponId);
  camera.add(gun);
};
if (campaign) {
  body.limit = loadout.limit;
  body.kits = loadout.kit;
  if (loadout.hurt) wound(body);
  const f = campaign.f;
  $("#attachment").value = loadout.attachment;
  $("#attachment").disabled = true;
  $("#mass").max = body.limit;
  $("#campaign").hidden = false;
  $("#campaign").textContent =
    f.scav +
    " · " +
    f.trait +
    " · " +
    f.gun +
    " · " +
    f.kg +
    " kg" +
    (loadout.hurt ? " · FERITA LIEVE" : "") +
    " · Morte permanente";
  $("#home").textContent = "Rientra al comando";
} else {
  $("#campaign").hidden = false;
  $("#campaign").textContent = "Allenamento · Nessun rischio per la squadra";
}
if (campaign?.f.job != null)
  $("#campaign").textContent +=
    " · Il Segnalatore · " + campaign.f.jobText + " (+12.000 ₽)";
let kills = 0,
  headshots = 0,
  source = null;
const pack = $("#pack");
function cache(x, z, name, items, field = false) {
  const mesh = box(
    x,
    0.21,
    z,
    0.72,
    0.42,
    0.48,
    field ? 0x344c49 : 0x53573b,
    false,
  );
  const strap = new T.Mesh(
    cube,
    new T.MeshBasicMaterial({ color: field ? 0x83dbc7 : 0xffaf49 }),
  );
  strap.scale.set(0.18, 1.04, 1.04);
  mesh.add(strap);
  const bag = { mesh, name, items };
  bags.push(bag);
  return bag;
}
if (custom)
  bags.push({
    kind: "case",
    name: "Valigetta",
    lock: "code",
    mesh: file,
    open() {
      file.visible = false;
    },
  });
const animateGates = custom ? () => {} : vault(box, walls, solids, bags, file);
const locations = custom
  ? custom.objects
      .filter((o) => ["med", "radio"].includes(o.type))
      .map((o) => [o.x, o.z, ...caches[+(o.type === "radio")].slice(2)])
  : caches;
for (const [x, z, name, items, lock] of locations) {
  const bag = cache(x, z, name, { ...items }, true);
  bag.lock = lock;
  bag.kind = "chest";
  const lid = box(x, 0.46, z, 0.78, 0.1, 0.54, 0x293535, false);
  const latch = box(
    x,
    0.32,
    z + 0.255,
    0.13,
    0.16,
    0.04,
    new T.MeshBasicMaterial({ color: 0xffae38 }),
    false,
  );
  bag.open = () => {
    lid.position.set(x, 0.69, z - 0.22);
    lid.rotation.x = 1.48;
    latch.visible = false;
  };
}
const kg = (n) => (n / 1000).toFixed(2).replace(".", ",") + " kg";
const rub = (n) => n.toLocaleString("it-IT") + " ₽";
function drawPack(message = "") {
  const grams = weight(body);
  $("#load").textContent =
    kg(grams) +
    " / " +
    (body.limit || capacity) / 1000 +
    " kg · " +
    rub(value(body));
  $("#mass").value = grams;
  $("#capacity").textContent =
    message ||
    "Velocità " +
      Math.round(100 * mobility(body)) +
      "% · Rallenti oltre 6,5 kg";
  $("#origin").textContent = source?.name || "A terra";
  $("#take").disabled = !source || !weight(source.items);
  for (const own of [false, true]) {
    const data = own ? body : source?.items || {};
    const area = $(own ? "#mine" : "#near");
    area.replaceChildren();
    if (own)
      area.textContent = [
        ...(campaign?.f.job != null
          ? [
              "Il Segnalatore · " +
                campaign.f.jobText +
                ([body.watch, state.radioCache, state.medCache][campaign.f.job]
                  ? " ✓ Estrai"
                  : ""),
            ]
          : []),
        ...Array.from(state.ring, (k) => tools[k]),
        ...(state.clue != null
          ? [
              "Documento · " +
                ["Cartografo", "Sorella Ruggine", "Il Conte"][state.clue],
            ]
          : []),
        ...(state.loot ? ["▣ Valigetta 17"] : []),
      ].join(" · ");
    for (const [key, [label, mass, price, tag]] of Object.entries(goods)) {
      const count = data[key];
      if (!count) continue;
      const n = key === "reserve" ? Math.min(count, 12) : 1;
      const button = document.createElement("button");
      button.innerHTML =
        "<small>" +
        tag +
        "</small><span>" +
        label +
        " ×" +
        count +
        "<br><em>" +
        kg(mass * count) +
        (price ? " · " + rub(price * count) : "") +
        "</em></span><b>" +
        (own ? "Posa" : "Prendi") +
        (n > 1 ? " " + n : "") +
        "</b>";
      button.onclick = () => moveItem(key, own, n);
      area.append(button);
    }
    if (!area.childNodes.length)
      area.textContent = own ? "Zaino vuoto" : "Nessun oggetto";
  }
}
function moveItem(key, own, n) {
  if (!source) source = cache(pos.x, pos.z, "A terra", {});
  const moved = own
    ? transfer(body, source.items, key, n)
    : transfer(source.items, body, key, n);
  if (!moved) return drawPack("Capienza insufficiente · posa un oggetto");
  fx.click();
  drawPack();
}
$("#take").onclick = () => {
  if (!source) return;
  for (const k in goods) transfer(source.items, body, k);
  fx.click();
  drawPack(
    weight(source.items)
      ? "Spazio insufficiente per il resto"
      : "Raccolta completata",
  );
};
function openPack(bag) {
  if (!playing) return;
  if (body.action || reloading) return notify("Termina prima l’azione");
  if (bag?.lock) return notify("Usa E · " + tools[bag.lock]);
  if (bag?.intel != null) {
    state.clue = bag.intel;
    bag.intel = null;
  }
  if (bag?.tool) {
    collect(state, bag);
    for (const k of bag.extra || []) state.ring.add(k);
    fx.click();
  }
  playing = false;
  source = bag;
  for (const key in keys) keys[key] = 0;
  stick = [0, 0];
  triggerHeld = false;
  resetTouch();
  aiming = sprint = false;
  if (source && !source.opened) {
    source.opened = true;
    body.searched++;
  }
  document.exitPointerLock?.();
  drawPack();
  pack.showModal();
}
function closePack() {
  if (!pack.open) return;
  if (source && source.kind !== "chest" && !weight(source.items)) {
    scene.remove(source.mesh);
    bags.splice(bags.indexOf(source), 1);
  }
  source = null;
  pack.close();
  $("#play").click();
}
pack.oncancel = (e) => {
  e.preventDefault();
  closePack();
};
$("#back").onclick = closePack;
$("#bag").onclick = () => openPack(availableBag(true));

let feedback = "",
  until = 0;
function notify(msg) {
  feedback = msg;
  until = t + 2;
}
function care(type) {
  if (!playing || reloading) return;
  if (startCare(body, type)) {
    if (loadout) body.action.left *= loadout.care;
    aiming = sprint = false;
    fx.click();
  } else if (!body.action)
    notify(
      type === "kit"
        ? body.kits
          ? "Salute piena"
          : "Kit esauriti"
        : body.bleed
          ? "Bende esaurite"
          : "Nessuna emorragia",
    );
}
function availableBag(inventoryOnly = false) {
  let nearest,
    range = 2;
  for (const bag of bags) {
    if (inventoryOnly && bag.lock) continue;
    if (
      bag.kind === "gate" &&
      state.gate &&
      !state.loot &&
      Math.abs(pos.z + 3) < 1.2 &&
      Math.abs(pos.x + 9) < 1.25
    )
      continue;
    if (
      bag.kind === "case" &&
      (!state.gate ||
        Math.abs(pos.x - intel[0]) > 1.25 ||
        Math.abs(pos.z - intel[1]) > 1.25)
    )
      continue;
    const delta = bag.mesh.position.clone().sub(pos);
    const d = Math.hypot(delta.x, delta.z);
    if (
      d >= 2 ||
      (nearest && (bag.tool ? 0 : 1) > (nearest.tool ? 0 : 1)) ||
      (nearest && !!bag.tool === !!nearest.tool && d >= range)
    )
      continue;
    const distance = delta.length();
    ray.set(pos, delta.normalize());
    if (
      ray
        .intersectObjects(solids, false)
        .some((h) => h.object !== bag.barrier && h.distance < distance)
    )
      continue;
    nearest = bag;
    range = d;
  }
  return nearest;
}
function search() {
  const bag = availableBag();
  if (!playing || body.action || reloading) return;
  if (!bag) return notify("Nessun oggetto a portata");
  if (bag.lock) {
    const lock = bag.lock;
    if (!unlock(state, bag))
      return notify("Serve " + tools[bag.lock] + " · Cerca sui corpi");
    if (bag.kind === "chest")
      state[lock === "cutter" ? "radioCache" : "medCache"] = true;
    bag.open();
    fx.click();
    if (bag.kind !== "chest") {
      bags.splice(bags.indexOf(bag), 1);
      return notify(
        bag.kind === "case" ? "Valigetta presa · Estrai" : "Cancelletto aperto",
      );
    }
  }
  openPack(bag);
}
$("#search").onclick = search;
$("#kit").onclick = () => care("kit");
$("#bandage").onclick = () => care("bandage");
function end(win) {
  playing = false;
  over = true;
  document.exitPointerLock?.();
  menu.hidden = false;
  $("h1").textContent = win ? "ESTRATTO" : "KIA";
  $("#brief").textContent = win
    ? "Valigetta consegnata · " + (custom?.name ?? "Deposito 17")
    : "Contatto perso · " + (custom?.name ?? "Deposito 17");
  $("#brief").textContent +=
    " · Guardie eliminate " +
    kills +
    " · Headshot " +
    headshots +
    " · Contenitori aperti " +
    body.searched +
    " · " +
    (win ? "Valore estratto " : "Valore perso ") +
    rub(value(body)) +
    " · " +
    kg(weight(body));
  if (state.clue != null)
    $("#brief").textContent += win ? " · Prova consegnata" : " · Prova persa";
  if (state.fatal) $("#brief").textContent += " · " + state.fatal;
  if (campaign) {
    const items = {};
    for (const k of Object.keys(goods)) items[k] = body[k] || 0;
    const receipt = {
      win,
      kills,
      hits: body.hits,
      items,
      clue: win ? state.clue : null,
      medCache: !!state.medCache,
      radioCache: !!state.radioCache,
      rounds: body.reserve + ammo,
    };
    const stored = commit(localStorage, raidId, run, receipt);
    $("#campaign").textContent = stored
      ? "Rapporto salvato · " + campaign.f.scav
      : "Spedizione già chiusa o ripresa altrove";
    $("#home").hidden = true;
    $("#play").textContent = "TORNA AL COMANDO";
  } else $("#play").textContent = "RIPROVA";
}
function reload(fast = false) {
  if (!playing || body.action || reloading) return;
  clearing = jammed;
  if (!clearing && (ammo === mag || !body.reserve))
    return notify(ammo === mag ? "Già pieno" : "Riserva esaurita");
  quick = fast === true && weaponId !== 2 && !clearing;
  reloading = spec.reload * (clearing ? 0.6 : quick ? 0.68 : 1);
  fx.click();
}
function inspect() {
  if (playing && !reloading) checkUntil = t + 2;
}
function shoot() {
  if (!playing || body.action || reloading || kick > 0.06 || body.stun > 0)
    return;
  if (jammed) return notify("Inceppata · R per sbloccare");
  if (!ammo) return reload();
  const wear = Math.min(
    100,
    100 - (campaign?.u.dur[0] ?? 100) + shots++ * 0.15,
  );
  if (Math.random() < wear * 0.00045) {
    jammed = true;
    triggerHeld = false;
    fx.click();
    return notify("Inceppata · R");
  }
  ammo--;
  fx.shot(spec.volume * (attachment === "suppressor" ? 0.22 : 1), 0, weaponId);
  hear(
    guards.filter((g) => g.kind !== "untar" || state.hostile),
    pos,
    t,
    attachment,
  );
  const impulse =
    (attachment === "brake" ? 0.65 : 1) *
    (1 - 0.48 * ads) *
    (crouched ? 0.7 : 1) *
    (1 + recoil * 6) *
    (loadout?.recoil ?? spec.recoil);
  const lift = Math.min(1.35 - camera.rotation.x, impulse * 0.038);
  camera.updateMatrixWorld();
  camera.rotation.x += lift;
  recoil += lift;
  camera.rotation.y += (Math.random() - 0.5) * 0.021 * impulse;
  kick = 0.15;
  const dispersion =
    spec.spread *
    (body.zones?.includes("Braccio") ? 3 : 1) *
    (1 - 0.85 * ads) *
    (crouched ? 0.7 : 1);
  ray.setFromCamera(
    {
      x: ((Math.random() * 2 - 1) * dispersion) / camera.aspect,
      y: (Math.random() * 2 - 1) * dispersion,
    },
    camera,
  );
  const hit = ray.intersectObjects(
    [...solids, ...guards.map((g) => g.model)],
    true,
  )[0];
  const g = guards.find((g) => hit && g.model.getObjectById(hit.object.id));
  visuals.fire(g ? null : hit, attachment === "suppressor", gun);
  if (g) {
    g.last = { x: pos.x, z: pos.z };
    g.until = t + 12;
    $("#dot").style.background = "orange";
    if (g.kind === "untar") {
      state.hostile = true;
      for (const a of guards)
        if (a.kind === "untar") {
          a.last = { x: pos.x, z: pos.z };
          a.until = t + 12;
        }
    }
    if (hitGuard(g, hit.object)) {
      headshots++;
      notify("HEADSHOT · " + labels[g.kind]);
    }
    if (!g.hp) fall(g, true);
    else notify(labels[g.kind] + " · colpito");
    if (g.kind === "untar") notify("UNTAR ostile");
  }
}
function fall(g, player) {
  const { x, z } = g.model.position;
  if (player) kills++;
  const loot = cache(
    x,
    z,
    labels[g.kind] + (g.kind === "leader" ? " · Documento riservato" : ""),
    {
      kits: +(g.kind === "medic"),
      reserve: loadout?.greedy ? 18 : 12,
      bandages: 1,
      [g.kind === "marksman"
        ? "optic"
        : g.kind === "leader"
          ? "chip"
          : "watch"]: 1,
    },
  );
  loot.mesh.visible = false;
  loot.tool = g.tool;
  loot.extra = g.extra;
  if (g.kind === "leader") loot.intel = state.file;
  if (g.kind === "marksman") {
    const edge = [
      [0, 1.3],
      [1.3, 0],
      [-1.3, 0],
      [0, -1.3],
    ].find(([dx, dz]) => !collides(x + dx, z + dz)) ?? [0, 1.3];
    g.model.position.x += edge[0];
    g.model.position.z += edge[1];
    g.model.position.y = 0;
  }
  visuals.fall(g.model, undefined, collides, loot.mesh.position);
  guards.splice(guards.indexOf(g), 1);
}
function look(dx, dy) {
  const scale = +sensitivity.value / 100;
  dx *= scale;
  dy *= scale;
  dx *= 1 - ads * 0.5;
  dy *= 1 - ads * 0.5;
  camera.rotation.y -= dx * 0.003;
  camera.rotation.x = T.MathUtils.clamp(
    camera.rotation.x - dy * 0.003,
    -1.35,
    1.35,
  );
}
onkeydown = (e) => {
  if (e.code === "KeyI" && !e.repeat) {
    if (pack.open) closePack();
    else openPack(availableBag(true));
    return;
  }
  if (!playing || e.repeat) return;
  keys[e.code] = 1;
  const id = { KeyC: "low", KeyF: "lamp", KeyM: "sound" }[e.code];
  if (id) toggle(id);
  if (e.code === "Escape") onblur();
  if (e.code === "KeyR") reload(e.shiftKey);
  if (e.code === "KeyT") inspect();
  if (e.code === "KeyE") search();
  if (e.code === "KeyB") care("bandage");
  if (e.code === "KeyH") care("kit");
};
onkeyup = (e) => (keys[e.code] = 0);
onblur = () => {
  if (document.pointerLockElement) document.exitPointerLock();
  for (const k in keys) keys[k] = 0;
  stick = [0, 0];
  aiming = sprint = false;
  triggerHeld = false;
  resetTouch();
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
canvas.oncontextmenu = (e) => e.preventDefault();
onmouseup = (e) => {
  if (!e.button) triggerHeld = false;
  if (e.button === 2) aiming = false;
};
canvas.onmousedown = (e) => {
  if (e.button === 2 && playing) aiming = true;
  if (playing && !e.button && !e.sourceCapabilities?.firesTouchEvents) {
    triggerHeld = spec.auto;
    nextAuto = t + 0.16;
    shoot();
  }
};
$("#reload").onpointerdown = () => reload();
$("#inspect").onclick = inspect;
$("#quick").onclick = () => reload(true);
const { reset: resetTouch, tick: tickFire } = controls(canvas, $("#fire"), {
  move: (v) => (stick = v),
  look,
  shoot,
  active: () => playing,
});
$("#pause").onclick = () => onblur();
document.addEventListener("visibilitychange", () => {
  if (document.hidden) onblur();
});
window.addEventListener("resize", resetTouch);
// Keep native scrolling in the inventory and settings.
function preventGesture(e) {
  if (e.cancelable) e.preventDefault();
}
for (const name of ["gesturestart", "gesturechange", "dblclick"])
  document.addEventListener(name, preventGesture, { passive: false });
document.addEventListener(
  "touchmove",
  (e) => {
    if (playing || e.touches.length > 1) preventGesture(e);
  },
  { passive: false },
);
for (const target of [canvas, $("#fire"), $("#fireLeft")])
  target.addEventListener("touchstart", preventGesture, { passive: false });
const standalone =
  navigator.standalone || matchMedia("(display-mode: standalone)").matches;
$("#iosTip").hidden = standalone || !/iPhone|iPod/.test(navigator.userAgent);
let firstStart = true;
const full = $("#full");
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.textContent = "Non disponibile";
  }
};
document.onfullscreenchange = () =>
  (full.textContent = document.fullscreenElement ? "Riduci" : "Schermo intero");
$("#play").disabled = false;
$("#play").textContent = "ENTRA IN RAID";
$("#play").onclick = () => {
  if (over) return campaign ? location.replace("../") : location.reload();
  if (firstStart && campaign) {
    run = commit(localStorage, raidId, run);
    if (!run) return location.replace("../");
    $("#home").textContent = "Interrompi e torna al comando";
  }
  if (
    firstStart &&
    !standalone &&
    matchMedia("(pointer:coarse)").matches &&
    document.fullscreenEnabled &&
    !document.fullscreenElement
  )
    full.click();
  if (firstStart) {
    selector.disabled = true;
    $("#quick").hidden = weaponId === 2;
    equip();
  }
  firstStart = false;
  fx.enable();
  fx.mute(muted);
  menu.hidden = true;
  playing = true;
  if (matchMedia("(pointer:fine)").matches)
    canvas.requestPointerLock?.()?.catch(() => {});
};
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && playing) onblur();
};
let nextHud = 0;
function update(dt) {
  t += dt;
  body.stun = Math.max(0, (body.stun || 0) - dt);
  const bulletin = ops.tick(t);
  visuals.tick(dt);
  animateGates(dt);
  if (advanceCare(body, dt)) {
    fx.click();
    notify("Cura completata");
  }
  if (!body.hp) return end(false);
  const yaw = camera.rotation.y;
  const x = stick[0] + +!!keys.KeyD - +!!keys.KeyA,
    z = stick[1] + +!!keys.KeyS - +!!keys.KeyW;
  const move = Math.hypot(x, z),
    aim = aiming && !body.stun && !reloading && !body.action;
  ads = T.MathUtils.damp(ads, aim ? 1 : 0, scoped ? 12 : 17, dt);
  const steady =
    scoped &&
    aim &&
    !stamina.exhausted &&
    !!(keys.ShiftLeft || keys.ShiftRight || sprint);
  const amplitude =
    scoped || body.zones?.includes("Braccio")
      ? (body.zones?.includes("Braccio") ? 2.3 : 1) *
        ads *
        (steady ? 0.00045 : 0.0025) *
        (2 - stamina.energy / 100 + body.hits * 0.55)
      : 0;
  const xDrift = amplitude * Math.sin(t * 1.7),
    yDrift = amplitude * Math.sin(t * 2.4);
  camera.rotation.x += xDrift - driftX;
  camera.rotation.y += yDrift - driftY;
  driftX = xDrift;
  driftY = yDrift;
  camera.fov = 72 - ads * (scoped ? 0 : 24);
  camera.zoom = scoped ? 1 + ads : 1;
  const through = scoped && ads > 0.8;
  $("#lens").hidden = !through;
  $("#dot").hidden = through;
  gun.visible = !through;
  camera.updateProjectionMatrix();
  const recovery = recoil * (1 - Math.exp(-7 * dt));
  camera.rotation.x = Math.max(-1.35, camera.rotation.x - recovery);
  recoil -= recovery;
  const limp = body.zones?.includes("Gamba");
  const stride = pace(
    stamina,
    dt,
    move > 0.05,
    !limp && !body.action && (keys.ShiftLeft || keys.ShiftRight || sprint),
    crouched,
    aim,
    steady,
  );
  if (body.zones?.includes("Torace"))
    stamina.energy = Math.min(45, stamina.energy);
  const speed =
    (dt *
      (loadout?.pace ?? 1) *
      mobility(body) *
      (limp ? 0.52 : 1) *
      (body.stun ? 0.25 : 1) *
      (body.action ? 1.2 : stride)) /
    Math.max(1, move);
  const oldX = pos.x,
    oldZ = pos.z;
  const dx = (Math.cos(yaw) * x + Math.sin(yaw) * z) * speed,
    dz = (Math.cos(yaw) * z - Math.sin(yaw) * x) * speed;
  if (!blocked(walls, pos.x + dx, pos.z)) pos.x += dx;
  if (!blocked(walls, pos.x, pos.z + dz)) pos.z += dz;
  const moved = Math.hypot(pos.x - oldX, pos.z - oldZ);
  steps += moved;
  if (steps > 1.55) {
    steps -= 1.55;
    fx.step(stride / 4);
  }
  pos.y = T.MathUtils.damp(
    pos.y,
    (crouched ? 1.06 : 1.65) + Math.sin(steps * 4) * 0.032 * (1 - ads),
    15,
    dt,
  );
  if ((stamina.energy < 40 || body.hits === 2) && t >= breath) {
    fx.breathe();
    breath = t + 1.65;
  }
  if (reloading > 0.5 && reloading - dt <= 0.5) fx.click();
  if (reloading && (reloading = Math.max(0, reloading - dt)) === 0) {
    if (clearing) {
      jammed = clearing = false;
      notify("Arma sbloccata");
    } else {
      const result = exchange(
        mags,
        mag,
        ammo,
        body.reserve,
        quick,
        weaponId === 2,
      );
      ammo = result.ammo;
      body.reserve = result.reserve;
      if (quick) notify("Caricatore abbandonato");
    }
  }
  kick = Math.max(0, kick - dt);
  if (spec.auto) tickFire(dt);
  if (triggerHeld && t >= nextAuto) {
    nextAuto = t + 0.16;
    shoot();
  }
  if (!kick) $("#dot").style.background = "white";
  for (const g of [...guards]) {
    if (!body.hp) break;
    if (g.hp <= 0) continue;
    const p = g.model.position;
    const beforeX = p.x,
      beforeZ = p.z;
    ops.move(g, t, dt);
    const travel = Math.hypot(p.x - beforeX, p.z - beforeZ);
    gait(g, travel, dt);
    if (g.kind === "leader" && state.callEnd)
      animateRadio(g.model, state.called ? -1 : t - state.callEnd + 5, 3.85);
    if (g.kind === "marksman") p.y = 1.14;
    if (g.kind === "untar" && !state.hostile) {
      g.sees = false;
      continue;
    }
    if (ops.clash(g, t)) {
      face(g.model, g.last.x, g.last.z);
      continue;
    }
    const range = Math.hypot(p.x - pos.x, p.z - pos.z);
    const pan =
      ((p.x - pos.x) * Math.cos(yaw) - (p.z - pos.z) * Math.sin(yaw)) /
      Math.max(0.01, range);
    g.steps = (g.steps || 0) + travel;
    if (g.steps > 1.3) {
      g.steps = 0;
      if (range < 15) fx.step(0.85 * (1 - range / 15), pan);
    }
    const looking = t < g.until ? g.last : null;
    if (g.ambush && !looking) face(g.model, 0, 0);
    else if (looking) face(g.model, looking.x, looking.z);
    else if (p.x !== beforeX || p.z !== beforeZ)
      face(g.model, 2 * p.x - beforeX, 2 * p.z - beforeZ);
    const origin = p.clone();
    origin.y += 1.45;
    const distance = origin.distanceTo(pos);
    ray.set(origin, pos.clone().sub(origin).normalize());
    const inView =
      t < g.until ||
      distance < 4 ||
      g.model.getWorldDirection(new T.Vector3()).dot(ray.ray.direction) > 0;
    g.sees =
      (inView || g.kind === "marksman") &&
      !(state.active && state.event === "Nebbia" && distance > 10) &&
      distance <
        (g.kind === "marksman"
          ? 26
          : t < g.until
            ? 20
            : torch.intensity
              ? 16
              : crouched
                ? 10
                : 15) *
          (loadout?.stealth ?? 1) &&
      !(ray.intersectObjects(solids, false)[0]?.distance < distance);
    if (g.sees) {
      g.last = { x: pos.x, z: pos.z };
      g.until = t + 10;
      face(g.model, pos.x, pos.z);
      if (g.kind === "leader" && t >= (g.commandAt || 0)) {
        for (const a of guards)
          if (a.team < 2 && !a.sees) {
            a.last = { ...g.last };
            a.until = t + 12;
          }
        g.commandAt = t + 5;
      }
      if (report(g, guards, t)) fx.radio(pan);
      if (g.kind === "leader" && state.callEnd && !state.called) continue;
      const shot = enemyShot(g, t, distance);
      if (shot) g.kick = 0.18;
      if (shot)
        fx.shot(
          (0.65 - distance * 0.02) * weapons[g.model.userData.weaponId].volume,
          pan,
          g.model.userData.weaponId,
        );
      if (shot?.hit && loadout?.armor && Math.random() < loadout.armor)
        notify("Colpo assorbito dalla protezione");
      else if (shot?.hit) {
        const zone = injury(body, campaign?.u.g[1] === 4 && !body.helmetSpent);
        if (zone === "Testa") body.helmetSpent = true;
        if (!body.hp) state.fatal = zone;
        notify(body.stun ? "Elmetto 6B · stordito" : "Ferita · " + zone);
        $("#hud").animate(
          [{ background: "#f323" }, { background: "transparent" }],
          400,
        );
      }
    }
  }
  if (body.hp <= 0) return end(false);
  const { goal, distance, won } = advance(
    state,
    pos.x,
    pos.z,
    dt,
    intel,
    exits,
  );
  file.visible = !state.loot;
  if (won) return end(true);
  const angle = Math.atan2(goal[0] - pos.x, pos.z - goal[1]) + yaw;
  if (t < nextHud) return;
  nextHud = t + 0.065;
  $("#target").textContent = state.hold
    ? "ESTRAZIONE · " + Math.ceil(10 - state.hold) + " s"
    : (state.loot ? "ESTRAZIONE" : "VALIGETTA") +
      "  " +
      Math.ceil(distance) +
      " m  " +
      "↑↗→↘↓↙←↖"[((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8];
  $("#health").textContent =
    "+ " + Math.ceil(body.hp) + " " + (body.zones || []).join(" · ");
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  const sight = ray.intersectObjects(
    [...solids, ...guards.map((g) => g.model)],
    true,
  )[0];
  const identified = guards.find(
    (g) => sight && g.model.getObjectById(sight.object.id),
  );
  const tag =
    identified &&
    sight.distance <= (state.active && state.event === "Nebbia" ? 10 : 26)
      ? labels[identified.kind] +
        (identified.kind === "untar" && !state.hostile ? " · NEUTRALE" : "")
      : "";
  $("#bulletin").textContent = [tag, bulletin].filter(Boolean).join(" · ");
  const bag = availableBag();
  $("#search").hidden = !bag;
  $("#med").textContent =
    "B · Bende " + body.bandages + "   H · Kit " + body.kits;
  $("#prompt").textContent = body.action
    ? (body.action.type === "kit" ? "KIT" : "BENDAGGIO") +
      " · " +
      body.action.left.toFixed(1) +
      " s"
    : t < until
      ? feedback
      : bag
        ? "E · " +
          bag.name +
          (bag.lock
            ? " · " + (state.ring.has(bag.lock) ? "APRI" : tools[bag.lock])
            : bag.tool
              ? " · " + tools[bag.tool]
              : "")
        : "";
  const injuryStatus = body.bleed
    ? body.hp <= 10
      ? "critical"
      : "bleeding"
    : body.hits === 2
      ? "stable"
      : body.hits
        ? "light"
        : "";
  const hud = $("#hud");
  if (hud.dataset.wound !== injuryStatus) hud.dataset.wound = injuryStatus;
  $("#blood").textContent = body.bleed
    ? (body.hits === 1 ? "TORACE" : "GRAVE") + " · EMORRAGIA · B / H"
    : body.hits === 2
      ? "FERITA GRAVE"
      : body.hits
        ? "FERITA LIEVE"
        : "";
  $("#health").style.color = body.bleed || body.hp <= 30 ? "#ff8269" : "";
  $("#carry").textContent = "I · " + kg(weight(body));
  $("#energy").value = stamina.energy;
  $("#ammo").textContent = reloading
    ? clearing
      ? "SBLOCCO"
      : "RICARICA"
    : jammed
      ? "BLOCCATA · R"
      : t < checkUntil
        ? ammo + " / " + body.reserve
        : !ammo
          ? "VUOTA · R"
          : ammo <= mag * 0.25
            ? "QUASI VUOTA"
            : ammo === mag
              ? "PIENA"
              : "IN USO";
  $("#mode").textContent = [
    spec.name,
    steady ? "RESPIRO SOSPESO" : scoped ? "PSO 2×" : "",
    crouched ? "BASSO" : stride === 6 ? "CORSA" : "",
    torch.intensity ? "LUCE" : "",
    muted ? "MUTO" : "",
    guards.some((g) => g.sees)
      ? "AVVISTATO"
      : guards.some((g) => g.until > t)
        ? "RICERCA"
        : "",
  ]
    .filter(Boolean)
    .join(" · ");
  for (const [id, value] of Object.entries({
    run: sprint,
    aim: aiming,
    low: crouched,
    lamp: !!torch.intensity,
    sound: muted,
  }))
    $("#" + id).setAttribute("aria-pressed", value);
}
const clock = new T.Clock();
renderer.setAnimationLoop(() => {
  if (document.hidden) return;
  const now = performance.now();
  if (!playing && now - lastDraw < 100) return;
  lastDraw = now;
  const delta = clock.getDelta();
  const dt = Math.min(0.08, delta);
  if (playing && quality.value === "0" && delta < 1) {
    elapsed += delta;
    frames++;
    if (elapsed >= 2) {
      const next = desktop
        ? frames / elapsed < 27
          ? 720
          : frames / elapsed > 52
            ? 1080
            : height
        : qualityStep(height, frames / elapsed);
      if (next !== height) {
        height = next;
        resize();
      }
      frames = elapsed = 0;
    }
  }
  if (playing) update(dt);
  rain.setDrawRange(0, height === 192 ? 250 : height === 256 ? 420 : 600);
  const phase = reloading / (clearing ? 0.6 : quick ? 0.68 : 1);
  animateGun(gun, phase, kick);
  const drop = body.action
    ? 1
    : (weaponId === 1 ? 0.275 : 0.55) *
      Math.sin((Math.PI * phase) / spec.reload);
  const sway = (1 - ads) * Math.sin(t * 3) * 0.003;
  gun.position.set(
    (0.16 + sway) * (1 - ads),
    -0.16 +
      (scoped ? 0.014 : 0.056) * ads +
      sway +
      drop * (weaponId === 1 && !body.action ? 0.32 : -0.055),
    -0.38 +
      kick * 0.35 +
      drop * (weaponId === 1 && !body.action ? -0.34 : 0.06),
  );
  gun.rotation.set(
    kick + drop * 0.24,
    0.16 * (1 - ads) + drop * 0.38,
    drop * 0.87,
  );
  flash.intensity = kick > 0.105 ? (attachment === "suppressor" ? 1 : 9) : 0;
  environment?.(clock.elapsedTime, dt);
  for (let i = 1; i < drops.length; i += 3)
    if ((drops[i] -= dt * 7) < floors[(i - 1) / 3]) drops[i] = 12;
  rain.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
});
