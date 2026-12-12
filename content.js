(() => {
  const STYLE_ID = "chesscom-skinner-style";
  const LAYER_ID = "chesscom-skinner-stickers";
  const BOARD = "wc-chess-board, chess-board";
  let settings = null;
  let drag = null;       // sticker currently being dragged
  let saveTimer = 0;

  // ---------- stylesheet ----------
  function applyCss() {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = buildSkinCss(settings);
  }

  // ---------- stickers ----------
  function anchorBox(st) {
    if (st.anchor === "board") {
      const b = document.querySelector(BOARD);
      const r = b && b.getBoundingClientRect();
      return r && r.width ? r : null;
    }
    return { left: 0, top: 0, width: innerWidth, height: innerHeight };
  }
  function placeStickers() {
    const layer = document.getElementById(LAYER_ID);
    if (!layer || !settings) return;
    const edit = !!settings.stickerEdit;
    for (const img of layer.children) {
      const st = (settings.stickers || []).find((s) => s.id === img.dataset.id);
      const box = st && anchorBox(st);
      if (!box) { img.style.display = "none"; continue; }
      Object.assign(img.style, {
        display: "block", position: "absolute",
        left: box.left + (st.x / 100) * box.width + "px",
        top: box.top + (st.y / 100) * box.height + "px",
        width: (st.w / 100) * box.width + "px", height: "auto",
        transform: `translate(-50%, -50%) rotate(${st.rot || 0}deg)`,
        opacity: (st.opacity ?? 100) / 100,
        mixBlendMode: st.blend || "normal",
        pointerEvents: edit ? "auto" : "none",
        cursor: edit ? "grab" : "",
        outline: edit ? "2px dashed #ff3b1f" : "none",
        userSelect: "none", touchAction: "none"
      });
    }
  }
  function renderStickers() {
    let layer = document.getElementById(LAYER_ID);
    const list = settings.enabled ? settings.stickers || [] : [];
    if (!list.length) { if (layer) layer.remove(); return; }
    if (!layer) {
      layer = document.createElement("div");
      layer.id = LAYER_ID;
      layer.style.cssText = "position:fixed;inset:0;z-index:2147482000;pointer-events:none;overflow:hidden;";
      document.documentElement.appendChild(layer);
      layer.addEventListener("pointerdown", onDown);
      layer.addEventListener("wheel", onWheel, { passive: false });
    }
    const sig = list.map((s) => s.id).join(",");
    if (layer.dataset.sig !== sig) {
      layer.dataset.sig = sig;
      layer.textContent = "";
      for (const st of list) {
        const img = document.createElement("img");
        img.src = st.src; img.dataset.id = st.id; img.draggable = false; img.alt = "";
        layer.appendChild(img);
      }
    }
    placeStickers();
  }
  function saveStickers() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => chrome.storage.local.set({ stickers: settings.stickers }), 250);
  }
  function onDown(e) {
    if (!settings.stickerEdit || !e.target.dataset.id) return;
    e.preventDefault(); e.stopPropagation();
    drag = e.target.dataset.id;
    e.target.setPointerCapture(e.pointerId);
    e.target.addEventListener("pointermove", onMove);
    e.target.addEventListener("pointerup", onUp, { once: true });
  }
  function onMove(e) {
    const st = settings.stickers.find((s) => s.id === drag);
    const box = st && anchorBox(st);
    if (!box) return;
    st.x = Math.round(((e.clientX - box.left) / box.width) * 1000) / 10;
    st.y = Math.round(((e.clientY - box.top) / box.height) * 1000) / 10;
    placeStickers();
  }
  function onUp(e) {
    e.target.removeEventListener("pointermove", onMove);
    drag = null;
    saveStickers();
  }
  function onWheel(e) {
    if (!settings.stickerEdit || !e.target.dataset.id) return;
    e.preventDefault();
    const st = settings.stickers.find((s) => s.id === e.target.dataset.id);
    const step = e.deltaY < 0 ? 1 : -1;
    if (e.shiftKey) st.rot = Math.max(-180, Math.min(180, (st.rot || 0) + step * 4));
    else st.w = Math.max(3, Math.min(150, st.w + step * 2));
    placeStickers();
    saveStickers();
  }

  // ---------- move / capture effects ----------
  const FX_ID = "chesscom-skinner-fx";
  function fxLayer() {
    let l = document.getElementById(FX_ID);
    if (!l) {
      l = document.createElement("div"); l.id = FX_ID;
      l.style.cssText = "position:fixed;inset:0;z-index:2147482500;pointer-events:none;overflow:hidden;";
      document.documentElement.appendChild(l);
    }
    return l;
  }
  function bit(css, frames, opts) {
    const d = document.createElement("div");
    d.style.cssText = "position:absolute;" + css;
    fxLayer().appendChild(d);
    d.animate(frames, opts).onfinish = () => d.remove();
  }
  function playEffect(kind, x, y, size, color) {
    const at = `left:${x}px;top:${y}px;`;
    if (kind === "pulse" || kind === "shockwave") {
      const rings = kind === "pulse" ? 1 : 3, grow = kind === "pulse" ? 1.7 : 3.2;
      for (let i = 0; i < rings; i++) {
        bit(`${at}width:${size}px;height:${size}px;margin:${-size / 2}px;border-radius:50%;border:${Math.max(3, size / 12)}px solid ${color};box-sizing:border-box;`,
          [{ transform: "scale(.3)", opacity: 0.95 }, { transform: `scale(${grow})`, opacity: 0 }],
          { duration: 520 + i * 160, delay: i * 110, easing: "ease-out", fill: "both" });
      }
    } else if (kind === "sparks") {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4, r = size * (0.7 + Math.random() * 0.7), s = 4 + Math.random() * 5;
        bit(`${at}width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;background:${color};box-shadow:0 0 8px ${color};`,
          [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.2)`, opacity: 0 }],
          { duration: 450 + Math.random() * 250, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" });
      }
    } else if (kind === "confetti") {
      const cols = [color, "#ff3b6b", "#00d4ff", "#ffe14d", "#7dff6b", "#ffffff"];
      for (let i = 0; i < 22; i++) {
        const dx = (Math.random() - 0.5) * size * 3, up = -size * (0.6 + Math.random()), w = 5 + Math.random() * 5;
        bit(`${at}width:${w}px;height:${w * 1.6}px;background:${cols[i % cols.length]};`,
          [{ transform: "translate(0,0) rotate(0deg)", opacity: 1 },
           { transform: `translate(${dx * 0.6}px,${up}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.35 },
           { transform: `translate(${dx}px,${size * 1.8}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }],
          { duration: 900 + Math.random() * 500, easing: "ease-out", fill: "both" });
      }
    }
  }
  let lastSig = null, lastCount = 0, fxTimer = 0;
  function checkMove() {
    const board = document.querySelector(BOARD);
    if (!board || !settings || !settings.enabled) return;
    const hl = [...board.querySelectorAll(".highlight")];
    const sq = (el) => (el.className.match(/square-\d\d/) || [""])[0];
    const sig = hl.map(sq).sort().join("|");
    const count = board.querySelectorAll(".piece").length;
    const first = lastSig === null, changed = sig !== lastSig, captured = count < lastCount;
    lastSig = sig; const prevCount = lastCount; lastCount = count;
    if (first || !changed || hl.length !== 2 || count > prevCount) return;
    const dest = hl.find((h) => sq(h) && board.querySelector(".piece." + sq(h)));
    if (!dest) return;
    const kind = captured ? (settings.captureEffect !== "none" ? settings.captureEffect : settings.moveEffect) : settings.moveEffect;
    if (!kind || kind === "none") return;
    const r = dest.getBoundingClientRect();
    playEffect(kind, r.left + r.width / 2, r.top + r.height / 2, r.width, settings.effectColor);
  }
  new MutationObserver((muts) => {
    if (!settings || (settings.moveEffect === "none" && settings.captureEffect === "none")) return;
    if (!muts.some((m) => m.target.closest && m.target.closest(BOARD))) return;
    clearTimeout(fxTimer); fxTimer = setTimeout(checkMove, 80);
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });

  // ---------- cursor trail ----------
  let lastTrail = 0;
  addEventListener("pointermove", (e) => {
    if (!settings || !settings.enabled || settings.cursorTrail === "none" || !settings.cursorTrail) return;
    const now = performance.now(); if (now - lastTrail < 28) return; lastTrail = now;
    const c = settings.trailColor, at = `left:${e.clientX}px;top:${e.clientY}px;`;
    if (settings.cursorTrail === "stars") {
      const d = document.createElement("div");
      d.textContent = "\u2726";
      d.style.cssText = `position:absolute;${at}color:${c};font:${10 + Math.random() * 10}px sans-serif;margin:-8px;text-shadow:0 0 6px ${c};`;
      fxLayer().appendChild(d);
      d.animate([{ transform: "translateY(0) rotate(0deg)", opacity: 1 }, { transform: `translateY(${14 + Math.random() * 14}px) rotate(120deg)`, opacity: 0 }], { duration: 650, fill: "both" }).onfinish = () => d.remove();
    } else {
      bit(`${at}width:9px;height:9px;margin:-4.5px;border-radius:50%;background:${c};box-shadow:0 0 6px ${c};`,
        [{ transform: "scale(1)", opacity: 0.8 }, { transform: "scale(.1)", opacity: 0 }], { duration: 480, fill: "both" });
    }
  }, { passive: true });

  // ---------- wiring ----------
  let randomPick = null; // chosen once per page load
  function load() {
    chrome.storage.local.get({ ...SKIN_DEFAULTS, savedSkins: {} }, (s) => {
      if (drag) return; // don't yank a sticker out from under the mouse
      const savedSkins = s.savedSkins || {}; delete s.savedSkins;
      if (s.randomSkin) {
        const pool = [...Object.values(SKIN_PRESETS).map((p) => p.v), ...Object.values(savedSkins)];
        if (!randomPick) randomPick = pool[Math.floor(Math.random() * pool.length)];
        if (randomPick) s = applySkinPreset(s, randomPick, "random");
      }
      settings = s;
      applyCss();
      renderStickers();
    });
  }
  load();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const keys = Object.keys(changes);
    if (keys.length === 1 && keys[0] === "savedSkins") return;
    load();
  });
  addEventListener("resize", placeStickers);
  addEventListener("scroll", placeStickers, true);
  // The board moves and resizes on its own (new game, layout changes), so re-pin stickers a few times a second.
  setInterval(() => { if (settings && (settings.stickers || []).length && !drag) placeStickers(); }, 400);
  // Keep our style last in <head> so it wins over styles chess.com adds later.
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById(STYLE_ID);
    if (el && document.head) document.head.appendChild(el);
    if (settings) renderStickers();
  });
})();
