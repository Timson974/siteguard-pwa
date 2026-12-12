import { startCamera, stopCamera } from "./camera.js";
import { loadModel, detect } from "./yolo.js";
import { t, applyI18n, setLang, getLang } from "./i18n.js";
import { displayName } from "./classnames.js";
import { readClassNames } from "./onnxmeta.js";

const $ = (id) => document.getElementById(id);
const video = $("video"), photo = $("photo"), canvas = $("overlay"), ctx = canvas.getContext("2d");
const SKEY = "siteguard:settings", NKEY = "siteguard:names", HKEY = "siteguard:hidden";
const COCO_URL = "models/yolov8n.onnx";
// COCO classes that matter for an office / site scene (highlighted in the class list)
const OFFICE = new Set(["person", "chair", "couch", "bed", "dining table", "tv", "laptop", "mouse", "keyboard", "cell phone", "remote", "book", "clock", "vase", "potted plant", "bottle", "cup", "scissors", "backpack", "handbag", "suitcase", "microwave", "refrigerator", "sink", "toilet"]);
const PALETTE = ["#F08A5D", "#3F3CC9", "#157A52", "#C0332A", "#B8860B", "#0E7C86", "#8E44AD", "#D35400"];

let settings = { conf: 0.35, iou: 0.45, size: 640, mirror: false, ...JSON.parse(localStorage.getItem(SKEY) || "{}") };
let session = null, names = [], modelLabel = "", running = false, busy = false, mode = "live"; // mode: live | photo
let hidden = new Set(JSON.parse(localStorage.getItem(HKEY) || "[]"));
let last = { boxes: [], w: 0, h: 0 };
let bannerS = { key: "msg.idle", p: {}, cls: "" }, statusS = "st.idle";

const banner = (key, p = {}, cls = "") => { bannerS = { key, p, cls }; renderBanner(); };
function renderBanner() { $("banner").textContent = t(bannerS.key, bannerS.p); $("banner").className = "banner " + bannerS.cls; }
function setStatus(k, extra = "") { statusS = k; $("status").textContent = t(k) + extra; }
const save = () => localStorage.setItem(SKEY, JSON.stringify(settings));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rawName = (i) => names[i] ?? `class ${i}`; // used for logic (violations)
const name = (i) => displayName(rawName(i), getLang()); // shown to the user

// ---------- model ----------
async function useCoco() {
  setStatus("st.loading"); banner("msg.loading");
  names = await (await fetch("models/coco-classes.json")).json();
  session = await loadModel(COCO_URL);
  modelLabel = "YOLOv8n COCO";
  localStorage.removeItem(NKEY);
  afterModel();
}
function afterModel() {
  $("modelName").textContent = t("set.current", { m: modelLabel + ` (${names.length})` });
  renderClasses();
  setStatus(running ? "st.running" : "st.idle");
  banner("loaded", { m: modelLabel }, "ok");
}
$("btnLoad").onclick = async () => {
  const f = $("modelFile").files[0];
  let list = $("names").value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
  if (!f) return banner("msg.err", { m: "no file" }, "bad");
  try {
    setStatus("st.loading"); banner("msg.loading");
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!list.length) list = readClassNames(bytes) ?? []; // typed names win, otherwise read them from the file
    if (!list.length) { setStatus("st.idle"); return banner("needNames", {}, "bad"); }
    session = await loadModel(bytes);
    names = list; modelLabel = f.name;
    localStorage.setItem(NKEY, JSON.stringify({ file: f.name, names: list }));
    hidden = new Set(); localStorage.setItem(HKEY, "[]");
    afterModel();
    // the file itself is kept in IndexedDB so it survives a reload
    await idbPut("model", f);
  } catch (e) { setStatus("st.error"); banner("msg.err", { m: e.message || String(e) }, "bad"); }
};
$("modelFile").onchange = async (e) => { // show the names found in the file so they can be checked
  const f = e.target.files[0]; if (!f) return;
  const found = readClassNames(new Uint8Array(await f.arrayBuffer()));
  $("names").value = found ? found.join(", ") : "";
  if (found) banner("namesFound", { n: found.length }, "ok");
};
$("btnReset").onclick = async () => { try { await idbDel("model"); await useCoco(); } catch (e) { banner("msg.err", { m: e.message }, "bad"); } };

// tiny IndexedDB helper for the custom model file
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("siteguard", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function idbPut(k, v) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
async function idbGet(k) { const db = await idb(); return new Promise((res, rej) => { const r = db.transaction("kv").objectStore("kv").get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbDel(k) { const db = await idb(); return new Promise((res) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").delete(k); tx.oncomplete = res; }); }

// ---------- classes tab ----------
function renderClasses() {
  const custom = modelLabel !== "YOLOv8n COCO";
  $("clsInfo").textContent = custom ? t("cls.custom", { n: names.length }) : `COCO: ${names.length}`;
  $("clsList").innerHTML = "";
  names.forEach((n, i) => {
    const l = document.createElement("label");
    l.className = "check";
    l.innerHTML = `<input type="checkbox" ${hidden.has(i) ? "" : "checked"} data-i="${i}" /><span>${esc(displayName(n, getLang()))}${!custom && OFFICE.has(n) ? `<span class="tag">${esc(t("cls.office"))}</span>` : ""}</span>`;
    $("clsList").appendChild(l);
  });
  $("missing").style.display = custom ? "none" : "";
  document.querySelector("[data-i18n='cls.missing']").style.display = custom ? "none" : "";
}
$("clsList").addEventListener("change", (e) => {
  const i = +e.target.dataset.i; e.target.checked ? hidden.delete(i) : hidden.add(i);
  localStorage.setItem(HKEY, JSON.stringify([...hidden])); redraw();
});
const setAll = (on) => { hidden = on ? new Set() : new Set(names.map((_, i) => i)); localStorage.setItem(HKEY, JSON.stringify([...hidden])); renderClasses(); redraw(); };
$("clsAll").onclick = () => setAll(true);
$("clsNone").onclick = () => setAll(false);

// ---------- drawing ----------
const isViolation = (n) => /^(no|without|missing)[\s_-]/i.test(n);
function redraw() {
  const { boxes, w, h } = last;
  canvas.width = w || canvas.width; canvas.height = h || canvas.height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!w) return;
  const k = Math.max(w, h) / 520, shown = boxes.filter((b) => !hidden.has(b.cls));
  ctx.lineWidth = 3 * k; ctx.font = `600 ${15 * k}px system-ui, sans-serif`; ctx.textBaseline = "top";
  const counts = {}, viol = new Set();
  for (const b of shown) {
    const n = name(b.cls), bad = isViolation(rawName(b.cls));
    if (bad) viol.add(n);
    counts[n] = (counts[n] || 0) + 1;
    const col = bad ? "#C0332A" : PALETTE[b.cls % PALETTE.length];
    ctx.strokeStyle = col; ctx.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
    const label = `${n} ${Math.round(b.score * 100)}%`, tw = ctx.measureText(label).width + 10 * k;
    ctx.fillStyle = col; ctx.fillRect(b.x1, Math.max(0, b.y1 - 22 * k), tw, 22 * k);
    ctx.fillStyle = "#fff"; ctx.fillText(label, b.x1 + 5 * k, Math.max(0, b.y1 - 22 * k) + 3 * k);
  }
  const sum = Object.entries(counts).map(([n, c]) => `${n} ×${c}`).join(", ");
  $("counts").textContent = shown.length ? t("cnt", { n: shown.length }) + " — " + sum : "";
  $("alert").classList.toggle("hidden", !viol.size);
  if (viol.size) $("alert").textContent = t("alert", { x: [...viol].join(", ") });
  if (running || mode === "photo") { if (!shown.length) banner("msg.none"); else banner("cnt", { n: shown.length }, viol.size ? "bad" : "ok"); }
}

// ---------- inference ----------
async function infer(src, w, h) {
  const t0 = performance.now();
  const { boxes } = await detect(session, src, w, h, { size: settings.size, conf: settings.conf, iouThr: settings.iou });
  last = { boxes, w, h };
  redraw();
  return Math.round(performance.now() - t0);
}
async function loop() {
  if (!running) return;
  if (!busy && video.readyState >= 2) {
    busy = true;
    try { const ms = await infer(video, video.videoWidth, video.videoHeight); setStatus("st.running", ` · ${ms} ms`); }
    catch (e) { running = false; banner("msg.err", { m: e.message }, "bad"); setStatus("st.error"); }
    busy = false;
  }
  if (running) requestAnimationFrame(loop);
}
$("btnStart").onclick = async () => {
  try {
    if (!session) await useCoco();
    mode = "live"; photo.classList.add("hidden"); video.classList.remove("hidden");
    await startCamera(video);
    running = true; $("btnStart").disabled = true; $("btnStop").disabled = false;
    applyMirror(); setStatus("st.running"); loop();
  } catch (e) { setStatus("st.error"); banner("msg.err", { m: e.message || String(e) }, "bad"); }
};
$("btnStop").onclick = () => {
  running = false; stopCamera(video); last = { boxes: [], w: 0, h: 0 }; ctx.clearRect(0, 0, canvas.width, canvas.height);
  $("btnStart").disabled = false; $("btnStop").disabled = true; $("counts").textContent = ""; $("alert").classList.add("hidden");
  setStatus("st.idle"); banner("msg.idle");
};
$("btnPhoto").onclick = () => $("photoFile").click();
$("photoFile").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    if (running) $("btnStop").click();
    if (!session) await useCoco();
    const bmp = await createImageBitmap(f);
    mode = "photo"; photo.src = URL.createObjectURL(f); photo.classList.remove("hidden"); video.classList.add("hidden"); applyMirror();
    const ms = await infer(bmp, bmp.width, bmp.height);
    setStatus("st.idle", ` · ${ms} ms`);
  } catch (err) { banner("msg.err", { m: err.message || String(err) }, "bad"); }
  e.target.value = "";
};
function applyMirror() { canvas.style.objectFit = mode === "photo" ? "contain" : "cover"; const m = settings.mirror && mode === "live"; video.classList.toggle("mirror", m); canvas.classList.toggle("mirror", m); }
photo.style.objectFit = "contain";

// ---------- settings / tabs / language ----------
function initSettings() {
  $("conf").value = settings.conf; $("confVal").textContent = settings.conf;
  $("iouThr").value = settings.iou; $("iouVal").textContent = settings.iou;
  $("size").value = settings.size; $("mirror").checked = settings.mirror;
}
$("conf").oninput = (e) => { settings.conf = +e.target.value; $("confVal").textContent = settings.conf; save(); };
$("iouThr").oninput = (e) => { settings.iou = +e.target.value; $("iouVal").textContent = settings.iou; save(); };
$("size").onchange = (e) => { settings.size = +e.target.value; save(); };
$("mirror").onchange = (e) => { settings.mirror = e.target.checked; save(); applyMirror(); };
document.querySelectorAll(".tabbar button").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".tabbar button").forEach((x) => x.classList.remove("active"));
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  b.classList.add("active");
  if (b.dataset.tab !== "live") $("tab-" + b.dataset.tab).classList.add("active");
  window.scrollTo({ top: b.dataset.tab === "live" ? 0 : 300, behavior: "smooth" });
}));
document.querySelectorAll(".lang [data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
window.addEventListener("langchange", () => { renderBanner(); setStatus(statusS); renderClasses(); if (session) $("modelName").textContent = t("set.current", { m: modelLabel + ` (${names.length})` }); redraw(); });

// ---------- init ----------
applyI18n(); initSettings(); setStatus("st.idle"); banner("msg.idle"); $("ver").textContent = "app.js v3";
(async () => {
  try {
    const saved = JSON.parse(localStorage.getItem(NKEY) || "null"), f = saved && await idbGet("model");
    if (saved && f) { session = await loadModel(new Uint8Array(await f.arrayBuffer())); names = saved.names; modelLabel = saved.file; $("modelName").textContent = t("set.current", { m: modelLabel + ` (${names.length})` }); renderClasses(); banner("msg.idle"); }
    else { names = await (await fetch("models/coco-classes.json")).json(); modelLabel = "YOLOv8n COCO"; $("modelName").textContent = t("set.current", { m: modelLabel + ` (${names.length})` }); renderClasses(); }
  } catch (e) { console.warn(e); }
})();
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
