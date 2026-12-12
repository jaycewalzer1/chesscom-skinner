const $ = (id) => document.getElementById(id);
const inputs = [...document.querySelectorAll("[data-k]")];
let state = { ...SKIN_DEFAULTS };
let saved = {};            // user-saved skins: { name: settings }
let pendingUpload = null;  // { key } or { piece }

const isTab = new URLSearchParams(location.search).has("tab") || window.innerWidth > 500;
if (isTab) { document.body.classList.add("tab"); $("tabHint").hidden = true; }

// ---------- static option lists ----------
function fillSelect(el, pairs) {
  el.textContent = "";
  for (const [value, label] of pairs) {
    const o = document.createElement("option");
    o.value = value; o.textContent = label; el.appendChild(o);
  }
}
fillSelect($("pieceSet"), [["", "Keep my chess.com set"], ...SKIN_PIECE_SETS.map((s) => [s, s.replace(/_/g, " ")])]);
fillSelect($("pieceEffect"), Object.keys(SKIN_EFFECTS).map((k) => [k, k]));
fillSelect($("boardTexture"), SKIN_TEXTURES.map((k) => [k, k]));
const OPT_LISTS = { SKIN_MOVE_FX, SKIN_TRAILS, SKIN_IDLES, SKIN_SCREENS };
for (const el of document.querySelectorAll("[data-opts]")) fillSelect(el, OPT_LISTS[el.dataset.opts].map((k) => [k, k]));

function fillPresets() {
  const el = $("preset");
  el.textContent = "";
  const group = (label, pairs) => {
    if (!pairs.length) return;
    const g = document.createElement("optgroup"); g.label = label;
    for (const [value, text] of pairs) { const o = document.createElement("option"); o.value = value; o.textContent = text; g.appendChild(o); }
    el.appendChild(g);
  };
  group("Built in", Object.entries(SKIN_PRESETS).map(([k, p]) => [k, p.name]));
  group("My skins", Object.keys(saved).sort().map((n) => ["my:" + n, n]));
  group("", [["custom", "Custom (unsaved)"]]);
}

// ---------- piece slots ----------
const PIECE_LABEL = { k: "K", q: "Q", r: "R", b: "B", n: "N", p: "P" };
for (const code of SKIN_PIECE_CODES) {
  const d = document.createElement("div");
  d.className = "slot"; d.dataset.piece = code;
  d.title = (code[0] === "w" ? "White " : "Black ") + PIECE_LABEL[code[1]];
  d.textContent = code[0] + PIECE_LABEL[code[1]];
  const x = document.createElement("b"); x.textContent = "x"; x.title = "Remove";
  d.appendChild(x);
  d.addEventListener("click", (e) => {
    if (e.target === x) { const cp = { ...state.customPieces }; delete cp[code]; state.customPieces = cp; save(); return; }
    pendingUpload = { piece: code, max: 300, png: true, keepGif: true }; $("file").click();
  });
  $("pieces").appendChild(d);
}

// ---------- render / save ----------
function render() {
  for (const el of inputs) {
    const k = el.dataset.k;
    if (el.type === "checkbox") el.checked = !!state[k];
    else if (document.activeElement !== el) el.value = state[k] ?? "";
    const out = el.parentElement.querySelector("output");
    if (out) out.textContent = state[k];
  }
  fillPresets();
  $("preset").value = [...$("preset").options].some((o) => o.value === state.preset) ? state.preset : "custom";
  const tex = skinTexture(state.boardTexture, state.textureStrength);
  const base = `conic-gradient(${state.dark} 0 90deg, ${state.light} 90deg 180deg, ${state.dark} 180deg 270deg, ${state.light} 270deg)`;
  const p = $("preview").style;
  p.backgroundImage = tex ? `${tex.img}, ${base}` : base;
  p.backgroundSize = tex ? `${tex.size.includes("%") ? "8px 8px" : tex.size}, 32px 32px` : "32px 32px";
  p.boxShadow = `0 0 0 ${Math.min(4, state.boardBorderWidth)}px ${state.boardBorderColor}`;
  renderStickers();
  for (const slot of document.querySelectorAll(".slot")) {
    const src = (state.customPieces || {})[slot.dataset.piece];
    slot.classList.toggle("has", !!src);
    slot.style.backgroundImage = src ? `url("${src}")` : "";
  }
}
function save() { chrome.storage.local.set({ ...state }); render(); }

// ---------- field edits ----------
const SKIN_ONLY = new Set(Object.keys(SKIN_BASE).filter((k) => !SKIN_USER_ASSETS.includes(k) && k !== "preset"));
for (const el of inputs) {
  el.addEventListener("input", () => {
    const k = el.dataset.k;
    state[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? Number(el.value) : el.value;
    if (SKIN_ONLY.has(k)) state.preset = "custom";
    save();
  });
}
$("preset").addEventListener("change", (e) => {
  const v = e.target.value;
  if (SKIN_PRESETS[v]) state = applySkinPreset(state, SKIN_PRESETS[v].v, v);
  else if (v.startsWith("my:") && saved[v.slice(3)]) state = { ...SKIN_BASE, ...saved[v.slice(3)], preset: v, enabled: state.enabled };
  else state.preset = "custom";
  save();
});

// ---------- skins: shuffle / save / delete / export / import ----------
$("shuffle").addEventListener("click", () => {
  const h = Math.floor(Math.random() * 360), h2 = (h + 120 + Math.random() * 120) % 360;
  const hsl = (hh, s, l) => {
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    const f = (n) => { const k = (n + hh / 30) % 12; const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, "0"); };
    return `#${f(0)}${f(8)}${f(4)}`;
  };
  Object.assign(state, {
    light: hsl(h, 45, 78), dark: hsl(h, 40, 38), highlight: hsl(h2, 90, 55), arrowColor: hsl(h2, 90, 55),
    pageBg: hsl(h, 25, 10), panel: hsl(h, 22, 15), sidebar: hsl(h, 25, 7),
    accent: hsl(h2, 75, 50), link: hsl(h2, 70, 68), preset: "custom"
  });
  save();
});
$("saveSkin").addEventListener("click", () => {
  const current = state.preset.startsWith("my:") ? state.preset.slice(3) : "";
  const name = (prompt("Name this skin:", current || "My skin") || "").trim();
  if (!name) return;
  const { enabled, ...skin } = state;
  saved[name] = { ...skin, preset: "my:" + name };
  state.preset = "my:" + name;
  chrome.storage.local.set({ savedSkins: saved });
  save();
});
$("deleteSkin").addEventListener("click", () => {
  if (!state.preset.startsWith("my:")) { alert("Pick one of your saved skins first. Built-in skins can't be deleted."); return; }
  const name = state.preset.slice(3);
  if (!confirm(`Delete the saved skin "${name}"?`)) return;
  delete saved[name];
  state.preset = "custom";
  chrome.storage.local.set({ savedSkins: saved });
  save();
});
$("exportSkin").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ chesscomSkinner: 2, skin: state }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (state.preset.replace(/^my:/, "") || "skin").replace(/[^\w-]+/g, "_") + ".skin.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("importSkin").addEventListener("click", () => $("jsonFile").click());
$("jsonFile").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const skin = data.skin || data;
    if (typeof skin !== "object" || !("light" in skin)) throw new Error("not a skin file");
    const clean = {};
    for (const k of Object.keys(SKIN_BASE)) if (k in skin && typeof skin[k] === typeof SKIN_BASE[k]) clean[k] = skin[k];
    state = { ...SKIN_BASE, ...clean, preset: "custom" };
    save();
  } catch (err) { alert("Couldn't read that skin file: " + err.message); }
});

// ---------- image uploads ----------
function readImage(file, max, png, keepGif = true) {
  return new Promise((resolve, reject) => {
    // Keep GIFs as they are so they stay animated.
    if (keepGif && file.type === "image/gif") {
      if (file.size > 4 * 1024 * 1024) return reject(new Error("GIF is over 4 MB"));
      const r = new FileReader();
      r.onload = () => resolve(r.result); r.onerror = () => reject(new Error("couldn't read file"));
      return r.readAsDataURL(file);
    }
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("not an image"));
    img.src = URL.createObjectURL(file);
  });
}
for (const b of document.querySelectorAll("[data-upload]")) {
  b.addEventListener("click", () => { pendingUpload = { key: b.dataset.upload, max: Number(b.dataset.max), png: !!b.dataset.png, keepGif: !b.dataset.png }; $("file").click(); });
}
for (const b of document.querySelectorAll("[data-tile]")) {
  b.addEventListener("click", () => { pendingUpload = { tile: b.dataset.tile, max: 150, png: true, keepGif: false }; $("file").click(); });
}
for (const b of document.querySelectorAll("[data-cleartile]")) {
  b.addEventListener("click", async () => { state[b.dataset.cleartile] = ""; await bakeTiles(); save(); });
}
$("addSticker").addEventListener("click", () => { pendingUpload = { sticker: true, max: 700, png: true, keepGif: true }; $("file").click(); });

// Stamp the light/dark square art onto an 8x8 board picture and use it as the board image.
function loadImg(src) { return new Promise((res) => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
async function bakeTiles() {
  if (!state.lightTile && !state.darkTile) { state.boardImage = ""; return; }
  const [lt, dt] = await Promise.all([loadImg(state.lightTile), loadImg(state.darkTile)]);
  const S = 1200, q = S / 8, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d");
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const dark = (r + f) % 2 === 1, img = dark ? dt : lt;
    g.fillStyle = dark ? state.dark : state.light; g.fillRect(f * q, r * q, q, q);
    if (img) g.drawImage(img, f * q, r * q, q, q);
  }
  state.boardImage = c.toDataURL("image/jpeg", 0.88);
}

// ---------- stickers ----------
let stickerSig = "";
function renderStickers() {
  const list = state.stickers || [];
  const sig = list.map((s) => s.id).join(",");
  const box = $("stickers");
  if (sig !== stickerSig) {
    stickerSig = sig; box.textContent = "";
    for (const st of list) {
      const row = document.createElement("div"); row.className = "stk"; row.dataset.id = st.id;
      const img = document.createElement("img"); img.src = st.src; row.appendChild(img);
      const c = document.createElement("div"); row.appendChild(c);
      const field = (label, el) => { const l = document.createElement("label"); l.append(label, el); c.appendChild(l); return el; };
      const sel = (key, opts) => { const e = document.createElement("select"); e.dataset.s = key; for (const o of opts) { const op = document.createElement("option"); op.value = op.textContent = o; e.appendChild(op); } return e; };
      const rng = (key, min, max) => { const e = document.createElement("input"); e.type = "range"; e.min = min; e.max = max; e.dataset.s = key; return e; };
      field("Stick to", sel("anchor", ["board", "page"]));
      field("Size", rng("w", 3, 150));
      field("Rotate", rng("rot", -180, 180));
      field("Opacity", rng("opacity", 5, 100));
      field("Blend", sel("blend", SKIN_BLENDS));
      const del = document.createElement("button"); del.textContent = "Remove"; del.dataset.del = "1"; c.appendChild(del);
      box.appendChild(row);
    }
  }
  for (const row of box.children) {
    const st = list.find((s) => s.id === row.dataset.id); if (!st) continue;
    for (const el of row.querySelectorAll("[data-s]")) if (document.activeElement !== el) el.value = st[el.dataset.s];
  }
}
function editSticker(e) {
  const row = e.target.closest(".stk"); if (!row) return;
  const key = e.target.dataset.s; if (!key) return;
  state.stickers = state.stickers.map((s) => s.id === row.dataset.id ? { ...s, [key]: e.target.type === "range" ? Number(e.target.value) : e.target.value } : s);
  save();
}
$("stickers").addEventListener("input", editSticker);
$("stickers").addEventListener("change", editSticker);
$("stickers").addEventListener("click", (e) => {
  if (!e.target.dataset.del) return;
  const id = e.target.closest(".stk").dataset.id;
  state.stickers = state.stickers.filter((s) => s.id !== id); save();
});
for (const b of document.querySelectorAll("[data-clear]")) {
  b.addEventListener("click", () => {
    state[b.dataset.clear] = "";
    if (b.dataset.clear === "boardImage") { state.lightTile = ""; state.darkTile = ""; }
    save();
  });
}
$("file").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f || !pendingUpload) return;
  try {
    const url = await readImage(f, pendingUpload.max, pendingUpload.png, pendingUpload.keepGif !== false);
    if (pendingUpload.sticker) {
      state.stickers = [...(state.stickers || []), { id: "s" + Date.now().toString(36), src: url, anchor: "board", x: 50, y: 50, w: 30, rot: -8, opacity: 100, blend: "normal" }];
    } else if (pendingUpload.tile) { state[pendingUpload.tile] = url; await bakeTiles(); }
    else if (pendingUpload.piece) state.customPieces = { ...state.customPieces, [pendingUpload.piece]: url };
    else state[pendingUpload.key] = url;
    save();
  } catch (err) { alert("Couldn't load that image: " + err.message); }
  pendingUpload = null;
});
$("clearPieces").addEventListener("click", () => { state.customPieces = {}; save(); });

// ---------- misc ----------
$("openTab").addEventListener("click", (e) => { e.preventDefault(); chrome.tabs.create({ url: chrome.runtime.getURL("popup.html?tab=1") }); });
$("reset").addEventListener("click", () => {
  if (!confirm("Reset to the default skin? Your saved skins stay.")) return;
  state = { ...SKIN_DEFAULTS }; save();
});
chrome.storage.local.get({ ...SKIN_DEFAULTS, savedSkins: {} }, (s) => {
  saved = s.savedSkins || {}; delete s.savedSkins;
  state = { ...SKIN_BASE, ...s };
  render();
});
