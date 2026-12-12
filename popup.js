const $ = (id) => document.getElementById(id);
const FIELDS = ["enabled", "preset", "light", "dark", "highlight", "recolorHighlights", "boardRadius", "pieceSet", "pieceEffect", "pageBg", "pageBgImage", "customCss"];
let state = { ...SKIN_DEFAULTS };

function fillSelect(el, pairs) {
  for (const [value, label] of pairs) {
    const o = document.createElement("option");
    o.value = value; o.textContent = label; el.appendChild(o);
  }
}
fillSelect($("preset"), [...Object.entries(SKIN_PRESETS).map(([k, v]) => [k, v.name]), ["custom", "Custom"]]);
fillSelect($("pieceSet"), [["", "Keep my chess.com set"], ...SKIN_PIECE_SETS.map((s) => [s, s.replace(/_/g, " ")])]);
fillSelect($("pieceEffect"), Object.keys(SKIN_EFFECTS).map((k) => [k, k]));

function render() {
  for (const f of FIELDS) {
    const el = $(f);
    if (el.type === "checkbox") el.checked = !!state[f]; else el.value = state[f];
  }
  $("preview").style.backgroundImage =
    `conic-gradient(${state.dark} 0 90deg, ${state.light} 90deg 180deg, ${state.dark} 180deg 270deg, ${state.light} 270deg)`;
}
function save() { chrome.storage.local.set(state); render(); }

for (const f of FIELDS) {
  $(f).addEventListener("input", (e) => {
    const el = e.target;
    state[f] = el.type === "checkbox" ? el.checked : el.type === "number" ? Number(el.value) : el.value;
    if (f === "preset" && SKIN_PRESETS[state.preset]) {
      const { name, ...vals } = SKIN_PRESETS[state.preset];
      Object.assign(state, vals);
    } else if (["light", "dark", "highlight", "pageBg"].includes(f)) {
      state.preset = "custom";
    }
    save();
  });
}
$("reset").addEventListener("click", () => { state = { ...SKIN_DEFAULTS }; save(); });
chrome.storage.local.get(SKIN_DEFAULTS, (s) => { state = s; render(); });
