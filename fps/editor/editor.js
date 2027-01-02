import {
  library,
  roles,
  parts,
  sample,
  list,
  storageKey,
  read,
  validate,
} from "./layout.js";
const $ = (id) => document.getElementById(id),
  plan = $("plan"),
  vp = $("viewport");
let map = sample(),
  selected = -1,
  tool = "",
  drag = null,
  zoom = 1;
const history = [],
  future = [];
try {
  const data = localStorage.getItem(storageKey);
  if (data) map = read(data);
} catch {}
const snapshot = () => JSON.stringify(map);
function record(before = snapshot()) {
  history.push(before);
  if (history.length > 60) history.shift();
  future.length = 0;
}
function undo(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  map = read(from.pop());
  selected = -1;
  render();
}
function save() {
  try {
    localStorage.setItem(storageKey, snapshot());
    $("saved").textContent = "✓ Salvato in locale";
  } catch {
    $("saved").textContent = "Esporta per salvare";
  }
}
function check() {
  const error = validate(map);
  $("message").textContent = error || "✓ Percorsi verificati";
  $("message").className = error ? "bad" : "";
  $("play").disabled = !!error;
  $("counts").textContent =
    map.objects.length +
    "/350 elementi · " +
    list(map, "guard").length +
    " soldati · " +
    list(map, "exit").length +
    " uscite";
  $("undo").disabled = !history.length;
  $("redo").disabled = !future.length;
}
function fit() {
  const size =
    Math.max(200, Math.min(vp.clientWidth, vp.clientHeight) - 4) * zoom;
  plan.style.width = plan.style.height = size + "px";
  $("fit").textContent = Math.round(zoom * 100) + "%";
}
function draw() {
  const n = map.size / 2;
  plan.setAttribute("viewBox", [-n, -n, n * 2, n * 2].join(" "));
  let svg =
    '<defs><pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" fill="none" stroke="#45554b" stroke-width=".08"/></pattern><pattern id="major" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="#728073" stroke-width=".12"/></pattern></defs>';
  for (const fill of ["#202e29", "url(#grid)", "url(#major)"])
    svg +=
      '<rect x="' +
      -n +
      '" y="' +
      -n +
      '" width="100%" height="100%" fill="' +
      fill +
      '"/>';
  const layer = (o) =>
    o.type === "road"
      ? 0
      : o.type === "house" || o.type === "hut"
        ? 1
        : Object.keys(library).indexOf(o.type) < 6
          ? 3
          : 2;
  for (const i of map.objects
    .map((_, i) => i)
    .sort((a, b) => layer(map.objects[a]) - layer(map.objects[b]))) {
    const o = map.objects[i],
      [label, w, d, c, s] = library[o.type],
      a = o.r % 2 ? d : w,
      b = o.r % 2 ? w : d;
    svg +=
      '<g data-i="' +
      i +
      '"><title>' +
      label +
      (o.role ? " · " + roles[o.role] : "") +
      "</title>";
    const rect = (x, z, w, d, fill, stroke = "none") =>
      '<rect x="' +
      (x - w / 2) +
      '" y="' +
      (z - d / 2) +
      '" width="' +
      w +
      '" height="' +
      d +
      '" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width=".19"/>';
    if (layer(o) === 3) {
      const r = map.size > 96 ? 1.9 : 1.28;
      svg +=
        '<circle cx="' +
        o.x +
        '" cy="' +
        o.z +
        '" r="' +
        r +
        '" fill="' +
        c +
        '" stroke="#0f1716" stroke-width=".17"/><text x="' +
        o.x +
        '" y="' +
        (o.z + 0.03) +
        '" font-family="monospace" font-size="' +
        r * 1.35 +
        '" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#121918">' +
        s +
        "</text>";
    } else {
      svg += rect(o.x, o.z, a, b, "#111918");
      parts(o, (x, y, z, w, h, d, color, solid, roof) => {
        if (!roof) svg += rect(x, z, w, d, color);
      });
      if (layer(o) === 1)
        parts(o, (x, y, z, w, h, d, color, solid) => {
          if (solid) svg += rect(x, z, w, d, "#b6c3b9");
        });
    }
    if (i === selected)
      svg += rect(
        o.x,
        o.z,
        Math.max(a + 0.5, 3.8),
        Math.max(b + 0.5, 3.8),
        "none",
        "#ffcd79",
      );
    svg += "</g>";
  }
  plan.innerHTML = svg;
}
function render() {
  $("name").value = map.name;
  $("size").value = map.size;
  const o = map.objects[selected];
  $("detail").innerHTML = o
    ? "<h3>Selezione</h3><strong>" +
      library[o.type][0] +
      '</strong><div class="row"><label>X<input type="number" id="x" value="' +
      o.x +
      '"></label><label>Z<input type="number" id="z" value="' +
      o.z +
      '"></label></div>' +
      (o.type === "guard"
        ? '<select id="role">' +
          Object.entries(roles)
            .map(
              ([v, n]) =>
                '<option value="' +
                v +
                '" ' +
                (v === o.role ? "selected" : "") +
                ">" +
                n +
                "</option>",
            )
            .join("") +
          "</select>"
        : "") +
      (Object.keys(library).indexOf(o.type) >= 6
        ? '<button id="rotate">↻ Ruota · R</button>'
        : "") +
      '<button id="copy">Duplica · D</button><button id="delete">Elimina</button>'
    : "<h3>Modifica</h3>Seleziona un oggetto per spostarlo o modificarlo.";
  if (o) {
    for (const axis of ["x", "z"])
      $(axis).onchange = (e) =>
        change(
          () =>
            (o[axis] = Math.round(
              Math.max(-80, Math.min(80, +e.target.value)),
            )),
        );
    if ($("role"))
      $("role").onchange = (e) => change(() => (o.role = e.target.value));
    if ($("rotate"))
      $("rotate").onclick = () => change(() => (o.r = (o.r + 1) % 4));
    $("copy").disabled = ["spawn", "case"].includes(o.type);
    $("copy").onclick = () => place(o.type, o.x + 3, o.z + 3, o);
    $("delete").onclick = () =>
      change(() => {
        map.objects.splice(selected, 1);
        selected = -1;
      });
  }
  draw();
  fit();
  check();
  save();
}
function change(fn) {
  record();
  fn();
  render();
}
function choose(t) {
  tool = t;
  selected = -1;
  for (const b of document.querySelectorAll("[data-tool]"))
    b.classList.toggle("active", b.dataset.tool === t);
  render();
}
function place(type, x, z, source = {}) {
  if (!Object.hasOwn(library, type)) return;
  const unique = ["spawn", "case"].includes(type) && list(map, type)[0];
  if (!unique && map.objects.length >= 350)
    return alert("Massimo 350 elementi");
  record();
  const o = unique || { type, r: source.r || 0 };
  if (!unique) map.objects.push(o);
  if (type === "guard") o.role = source.role || "veteran";
  o.x = Math.min(80, x);
  o.z = Math.min(80, z);
  choose("");
  selected = map.objects.indexOf(o);
  render();
}
function point(e) {
  const p = plan.getBoundingClientRect();
  return [e.clientX - p.left, e.clientY - p.top].map((v) =>
    Math.max(
      -map.size / 2,
      Math.min(map.size / 2, Math.round((v / p.width - 0.5) * map.size)),
    ),
  );
}
for (const [type, [name, , , color, symbol]] of Object.entries({
  "": ["Seleziona", 0, 0, "white", "↖"],
  ...library,
})) {
  const heading = { "": "Strumenti", spawn: "Missione", house: "Scenario" }[
    type
  ];
  if (heading)
    $("palette").insertAdjacentHTML("beforeend", "<h3>" + heading + "</h3>");
  const b = document.createElement("button");
  b.dataset.tool = type;
  b.draggable = !!type;
  b.innerHTML = '<b style="color:' + color + '">' + symbol + "</b>" + name;
  b.onclick = () => choose(type);
  b.ondragstart = (e) => e.dataTransfer.setData("text/plain", type);
  $("palette").append(b);
}
plan.ondragover = (e) => e.preventDefault();
plan.ondrop = (e) => {
  e.preventDefault();
  place(e.dataTransfer.getData("text/plain"), ...point(e));
};
plan.onpointerdown = (e) => {
  if (e.button !== 0 || drag) return;
  const [x, z] = point(e);
  if (tool) return place(tool, x, z);
  selected = Number(e.target.closest("[data-i]")?.dataset.i ?? -1);
  const o = map.objects[selected];
  if (o) {
    plan.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: x - o.x, z: z - o.z, before: snapshot() };
  }
  render();
};
plan.onpointermove = (e) => {
  const [x, z] = point(e);
  $("coords").textContent = "N ↑   X " + x + "   Z " + z;
  if (drag?.id !== e.pointerId) return;
  const o = map.objects[selected],
    n = map.size / 2;
  o.x = Math.min(n, Math.max(-n, x - drag.x));
  o.z = Math.min(n, Math.max(-n, z - drag.z));
  draw();
};
plan.onlostpointercapture = () => {
  if (drag && drag.before !== snapshot()) record(drag.before);
  drag = null;
  render();
};
$("name").onchange = (e) => change(() => (map.name = e.target.value));
$("size").onchange = (e) => change(() => (map.size = +e.target.value));
$("undo").onclick = () => undo(history, future);
$("redo").onclick = () => undo(future, history);
for (const [id, d] of [
  ["in", 1.5],
  ["out", 1 / 1.5],
  ["fit", 0],
])
  $(id).onclick = () => {
    zoom = Math.min(6, Math.max(1, zoom * d));
    fit();
  };
function replace(m) {
  if (
    confirm(
      "Sostituire la mappa corrente? Esportala prima per conservarne una copia.",
    )
  ) {
    record();
    map = m;
    zoom = 1;
    choose("");
  }
}
$("new").onclick = () =>
  replace({ version: 1, size: map.size, name: "Nuova zona", objects: [] });
$("sample").onclick = () => replace(sample());
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = (map.name || "zona") + ".json";
  link.href = URL.createObjectURL(
    new Blob([snapshot()], { type: "application/json" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("open").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  try {
    const f = e.target.files[0];
    if (f.size > 150000) throw Error("File troppo grande");
    replace(read(await f.text()));
  } catch (err) {
    alert("Importazione fallita · " + err.message);
  }
  e.target.value = "";
};
$("play").onclick = () => {
  if (validate(map)) return;
  sessionStorage.setItem(storageKey, snapshot());
  location.href = "../?editor=1";
};
onkeydown = (e) => {
  if (drag || e.target.matches("input,select")) return;
  const id = {
    r: "rotate",
    d: "copy",
    delete: "delete",
    backspace: "delete",
    z: e.shiftKey ? "redo" : "undo",
    y: "redo",
  }[e.key.toLowerCase()];
  if (e.key === "Escape") choose("");
  const move = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (move && selected >= 0) {
    e.preventDefault();
    const o = map.objects[selected];
    change(() => {
      o.x = Math.min(80, Math.max(-80, o.x + move[0]));
      o.z = Math.min(80, Math.max(-80, o.z + move[1]));
    });
  }
  if (id && $(id)) {
    e.preventDefault();
    $(id).click();
  }
};
new ResizeObserver(fit).observe(vp);
choose("");
