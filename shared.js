// Shared between the content script and the editor (popup / full tab).

// Neutral starting point. Every preset is layered on top of this.
const SKIN_BASE = {
  enabled: true,
  preset: "custom",
  // board
  light: "#eeeed2", dark: "#769656",
  boardImage: "",              // data URL or https URL; replaces the checker colors
  boardTexture: "none",        // none | grain | concrete | griptape | halftone | scanlines
  textureStrength: 40,         // 0-100
  boardRadius: 4,
  boardBorderWidth: 0, boardBorderColor: "#000000",
  // highlights + arrows
  recolorHighlights: true, highlight: "#f7ec59", highlightOpacity: 55,
  recolorArrows: false, arrowColor: "#ff9f1c",
  // pieces
  pieceSet: "",                // "" = keep whatever chess.com is set to
  pieceEffect: "none",
  pieceHue: 0, pieceSat: 100, pieceBright: 100, pieceScale: 100,
  stickerOutline: false, stickerColor: "#ffffff", stickerWidth: 2,
  customPieces: {},            // { wp: dataURL, bk: dataURL, ... }
  // site
  recolorSite: true,
  pageBg: "#302e2b", pageBgImage: "",
  panel: "#262421", sidebar: "#211f1c",
  accent: "#81b64c", text: "#ffffff", link: "#009fd9",
  font: "", headingFont: "",
  pageGrain: 0,                // 0-100 film grain over the whole page
  // game-style effects
  moveEffect: "none", captureEffect: "none", effectColor: "#ffd400",  // none | pulse | shockwave | sparks | confetti
  cursorTrail: "none", trailColor: "#ffffff",                         // none | dots | stars
  pieceIdle: "none",                                                  // none | bob | pulse | rainbow
  auraWhite: false, auraWhiteColor: "#00c2ff", auraBlack: false, auraBlackColor: "#ff2d55",
  rgbBorder: false,
  recolorHints: false, hintColor: "#000000", hoverColor: "#ffffff",
  screenFilter: "none",                                               // none | vignette | crt | vhs
  randomSkin: false,           // loadout shuffle: a random skin on every page load
  // the user's own images
  lightTile: "", darkTile: "", // per-square tile art; the editor bakes these into boardImage
  cursorImage: "",             // custom mouse cursor
  stickers: [],                // [{ id, src, anchor: "board"|"page", x, y, w, rot, opacity, blend }]
  stickerEdit: false,          // drag mode: move stickers around right on chess.com
  customCss: ""
};

// Things the user brought themselves. Switching presets never wipes these.
const SKIN_USER_ASSETS = ["enabled", "customPieces", "boardImage", "pageBgImage", "customCss", "lightTile", "darkTile", "cursorImage", "stickers", "stickerEdit", "randomSkin"];
const SKIN_MOVE_FX = ["none", "pulse", "shockwave", "sparks", "confetti"];
const SKIN_TRAILS = ["none", "dots", "stars"];
const SKIN_IDLES = ["none", "bob", "pulse", "rainbow"];
const SKIN_SCREENS = ["none", "vignette", "crt", "vhs"];
const SKIN_BLENDS = ["normal", "multiply", "screen", "overlay", "difference", "hard-light", "color-dodge", "luminosity"];

const SKIN_PRESETS = {
  downtown: { name: "Downtown '99", v: {
    light: "#d9c98f", dark: "#6b7a4f", boardTexture: "grain", textureStrength: 45, boardRadius: 2,
    boardBorderWidth: 5, boardBorderColor: "#17141a",
    highlight: "#e0762f", highlightOpacity: 60, recolorArrows: true, arrowColor: "#c8553d",
    pieceSat: 80, stickerOutline: true, stickerColor: "#17141a", stickerWidth: 2,
    pageBg: "#2e2a33", panel: "#3b3542", sidebar: "#25212b",
    accent: "#c8553d", text: "#f1e7cf", link: "#7fb5b0",
    font: "'Courier New', monospace", headingFont: "'Arial Black', Impact, sans-serif", pageGrain: 30,
    moveEffect: "pulse", captureEffect: "sparks", effectColor: "#e0762f", screenFilter: "vignette" } },
  griptape: { name: "Griptape", v: {
    light: "#3d3d3d", dark: "#161616", boardTexture: "griptape", textureStrength: 75, boardRadius: 14,
    boardBorderWidth: 3, boardBorderColor: "#c9a36b",
    highlight: "#ff3b1f", highlightOpacity: 60, recolorArrows: true, arrowColor: "#ff3b1f",
    stickerOutline: true, stickerColor: "#ffffff", stickerWidth: 2,
    pageBg: "#0d0d0d", panel: "#1a1a1a", sidebar: "#000000",
    accent: "#ff3b1f", text: "#f5f5f5", link: "#ffd400",
    headingFont: "Impact, 'Arial Black', sans-serif", pageGrain: 15,
    captureEffect: "shockwave", effectColor: "#ff3b1f", pieceIdle: "bob" } },
  blownout: { name: "Blown Out", v: {
    light: "#ff5fd2", dark: "#2b1bff", boardTexture: "scanlines", textureStrength: 55, boardRadius: 0,
    highlight: "#eaff00", highlightOpacity: 65, recolorArrows: true, arrowColor: "#00f7ff",
    pieceEffect: "neon", pieceSat: 220, pieceBright: 115,
    pageBg: "#05030f", panel: "#0e0a24", sidebar: "#000000",
    accent: "#eaff00", text: "#ffffff", link: "#00f7ff",
    font: "'Arial Black', sans-serif", headingFont: "Impact, sans-serif", pageGrain: 60,
    moveEffect: "sparks", captureEffect: "confetti", effectColor: "#eaff00", cursorTrail: "stars", trailColor: "#00f7ff",
    rgbBorder: true, screenFilter: "vhs" } },
  curbwax: { name: "Curb Wax", v: {
    light: "#f4efe1", dark: "#e3b23c", boardTexture: "concrete", textureStrength: 50, boardRadius: 8,
    highlight: "#2a6f97", stickerOutline: true, stickerColor: "#1d2a35", stickerWidth: 1,
    pageBg: "#1d2a35", panel: "#25384a", sidebar: "#16202a",
    accent: "#e3b23c", text: "#f4efe1", link: "#8ecae6" } },
  bodega: { name: "Bodega", v: {
    light: "#f6e27a", dark: "#c0392b", boardTexture: "halftone", textureStrength: 35, boardRadius: 2,
    boardBorderWidth: 4, boardBorderColor: "#1e8a4c",
    highlight: "#1e8a4c", pageBg: "#1b1410", panel: "#2a1f18", sidebar: "#120d0a",
    accent: "#1e8a4c", text: "#fff6d6", link: "#f6e27a", headingFont: "Impact, sans-serif" } },
  subway: { name: "Subway Tile", v: {
    light: "#eef0ea", dark: "#4d6b63", boardTexture: "grain", textureStrength: 25, boardRadius: 0,
    boardBorderWidth: 4, boardBorderColor: "#111111",
    highlight: "#f2a900", pageBg: "#161a19", panel: "#202725", sidebar: "#0e1110",
    accent: "#f2a900", text: "#eef0ea", link: "#f2a900",
    font: "Helvetica, Arial, sans-serif", headingFont: "Helvetica, Arial, sans-serif" } },
  midnight: { name: "Midnight", v: {
    light: "#9fb3d1", dark: "#2b3a55", highlight: "#ffd166", pieceEffect: "shadow",
    pageBg: "#0f1420", panel: "#161d2e", sidebar: "#0a0e17", accent: "#5b8def", link: "#ffd166" } },
  terminal: { name: "Terminal", v: {
    light: "#0f2a12", dark: "#000000", boardTexture: "scanlines", textureStrength: 40, boardRadius: 0,
    highlight: "#39ff14", pieceEffect: "greenglow",
    pageBg: "#000000", panel: "#041006", sidebar: "#000000",
    screenFilter: "crt", moveEffect: "pulse", effectColor: "#39ff14",
    accent: "#39ff14", text: "#b6ffb0", link: "#39ff14", font: "'Courier New', monospace", headingFont: "'Courier New', monospace" } },
  vapor: { name: "Vaporwave", v: {
    light: "#ffb3f5", dark: "#6a3fd6", highlight: "#00f0ff", pieceEffect: "neon",
    pageBg: "#1a0b2e", panel: "#261046", sidebar: "#12071f", accent: "#ff4df0", link: "#00f0ff" } },
  brown: { name: "Classic Brown", v: {
    light: "#f0d9b5", dark: "#b58863", highlight: "#cdd26a", pageBg: "#262421", recolorSite: false } },
  mono: { name: "Mono", v: {
    light: "#e8e8e8", dark: "#6e6e6e", highlight: "#ffffff", pieceEffect: "grayscale",
    pageBg: "#111111", panel: "#1c1c1c", sidebar: "#080808", accent: "#e8e8e8", link: "#ffffff" } }
};

const SKIN_DEFAULTS = { ...SKIN_BASE, ...SKIN_PRESETS.downtown.v, preset: "downtown" };

// Returns a new settings object with a preset applied, keeping the user's own assets.
function applySkinPreset(state, values, presetKey) {
  const next = { ...SKIN_BASE, ...values, preset: presetKey };
  for (const k of SKIN_USER_ASSETS) if (k in state) next[k] = state[k];
  return next;
}

// Piece sets hosted by chess.com itself.
const SKIN_PIECE_SETS = [
  "neo", "classic", "wood", "glass", "gothic", "metal", "neo_wood", "icy_sea",
  "club", "ocean", "newspaper", "space", "8_bit", "marble", "book", "alpha",
  "bubblegum", "graffiti", "light", "lolz", "maya", "modern", "nature", "neon",
  "sky", "tigers", "tournament", "vintage"
];
const SKIN_PIECE_CODES = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"];
const SKIN_TEXTURES = ["none", "grain", "concrete", "griptape", "halftone", "scanlines"];

const SKIN_EFFECTS = {
  none: "",
  shadow: "drop-shadow(0 3px 3px rgba(0,0,0,.45))",
  hardshadow: "drop-shadow(3px 3px 0 rgba(0,0,0,.85))",
  neon: "drop-shadow(0 0 4px #ff4df0) drop-shadow(0 0 9px #00f0ff)",
  greenglow: "sepia(1) saturate(6) hue-rotate(70deg) drop-shadow(0 0 5px #39ff14)",
  grayscale: "grayscale(1) contrast(1.15)",
  invert: "invert(1) hue-rotate(180deg)",
  ghost: "opacity(.8) drop-shadow(0 0 6px rgba(255,255,255,.7))",
  blur: "blur(.6px) contrast(1.4) saturate(1.6)"
};

function skinNoise(freq, octaves, mul, off, opacity, white, size) {
  const c = white ? 1 : 0;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>` +
    `<filter id='n' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'/>` +
    `<feColorMatrix values='0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 0 ${c} ${mul} 0 0 0 ${off}'/></filter>` +
    `<rect width='100%' height='100%' filter='url(#n)' opacity='${opacity}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function skinTexture(kind, strength) {
  const a = Math.max(0, Math.min(100, Number(strength) || 0)) / 100;
  if (!a) return null;
  switch (kind) {
    case "grain":     return { img: skinNoise(0.85, 2, 1.6, -0.45, a, false, 220), size: "220px 220px" };
    case "concrete":  return { img: skinNoise(0.035, 5, 1.8, -0.55, a, false, 400), size: "400px 400px" };
    case "griptape":  return { img: skinNoise(1.4, 1, 7, -3.4, a, true, 200), size: "200px 200px" };
    case "halftone":  return { img: `radial-gradient(circle, rgba(0,0,0,${(a * 0.6).toFixed(2)}) 24%, transparent 27%)`, size: "3.125% 3.125%" };
    case "scanlines": return { img: `repeating-linear-gradient(0deg, rgba(0,0,0,${(a * 0.6).toFixed(2)}) 0 1px, transparent 1px 3px)`, size: "100% 100%" };
    default: return null;
  }
}

// Black or white, whichever reads better on the given #rrggbb color.
function skinContrast(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#111111" : "#ffffff";
}
const skinUrl = (u) => `url("${String(u).replace(/["\\\n\r]/g, "")}")`;
const skinFont = (f) => String(f || "").replace(/[;{}<>]/g, "").trim();
const skinNum = (n, d) => (Number.isFinite(Number(n)) ? Number(n) : d);

function buildSkinCss(input) {
  const s = { ...SKIN_BASE, ...input };
  if (!s.enabled) return "";
  const B = "wc-chess-board, chess-board";
  const IB = `:is(${B})`;
  let css = "";

  // ---- board ----
  const layers = [], sizes = [];
  const tex = skinTexture(s.boardTexture, s.textureStrength);
  if (tex) { layers.push(tex.img); sizes.push(tex.size); }
  if (s.boardImage) { layers.push(skinUrl(s.boardImage)); sizes.push("100% 100%"); }
  else {
    layers.push(`conic-gradient(${s.dark} 0 90deg, ${s.light} 90deg 180deg, ${s.dark} 180deg 270deg, ${s.light} 270deg)`);
    sizes.push("25% 25%");
  }
  const bw = skinNum(s.boardBorderWidth, 0);
  css += `${B} {
  background-image: ${layers.join(", ")} !important;
  background-size: ${sizes.join(", ")} !important;
  background-repeat: repeat !important;
  background-position: 0 0 !important;
  border-radius: ${skinNum(s.boardRadius, 0)}px !important;
  ${s.rgbBorder ? "animation: skin-rgb 6s linear infinite !important;" : bw > 0 ? `box-shadow: 0 0 0 ${bw}px ${s.boardBorderColor} !important;` : ""}
}
${IB} .coordinate-light { fill: ${s.light} !important; }
${IB} .coordinate-dark { fill: ${s.dark} !important; }
`;

  if (s.rgbBorder) {
    const w = Math.max(3, bw);
    css += "@keyframes skin-rgb {" + [0, 60, 120, 180, 240, 300, 360].map((h, i) =>
      ` ${Math.round(i * 100 / 6)}% { box-shadow: 0 0 0 ${w}px hsl(${h} 100% 55%), 0 0 26px 4px hsl(${h} 100% 55% / .7); }`).join("") + " }\n";
  }
  if (s.recolorHints) {
    css += `${IB} .hint { background-color: ${s.hintColor} !important; opacity: .45 !important; }\n` +
           `${IB} .capture-hint { border-color: ${s.hintColor} !important; opacity: .45 !important; }\n` +
           `${IB} .hover-square { border-color: ${s.hoverColor} !important; }\n`;
  }

  // ---- highlights + arrows ----
  if (s.recolorHighlights) {
    css += `${IB} .highlight { background-color: ${s.highlight} !important; opacity: ${skinNum(s.highlightOpacity, 55) / 100} !important; }\n`;
  }
  if (s.recolorArrows) {
    css += `${IB} svg.arrows polygon, ${IB} svg.arrows path { fill: ${s.arrowColor} !important; }\n` +
           `${IB} svg.arrows line { stroke: ${s.arrowColor} !important; }\n`;
  }

  // ---- pieces ----
  const custom = s.customPieces || {};
  const setOk = s.pieceSet && SKIN_PIECE_SETS.includes(s.pieceSet);
  for (const code of SKIN_PIECE_CODES) {
    const src = custom[code] ? skinUrl(custom[code])
      : setOk ? `url("https://images.chesscomfiles.com/chess-themes/pieces/${s.pieceSet}/150/${code}.png")` : "";
    if (src) css += `.piece.${code}, .promotion-piece.${code} { background-image: ${src} !important; }\n`;
  }
  const scale = skinNum(s.pieceScale, 100);
  const idle = SKIN_IDLES.includes(s.pieceIdle) ? s.pieceIdle : "none";
  if (scale !== 100 || Object.keys(custom).length || idle === "bob") {
    css += `${IB} .piece { background-size: ${scale}% ${scale}% !important; background-repeat: no-repeat !important; ${idle === "bob" ? "" : "background-position: center !important;"} }\n`;
  }
  if (idle === "bob") {
    css += `@keyframes skin-bob { 0%, 100% { background-position: center 0px; } 50% { background-position: center -5px; } }\n` +
           `${IB} .piece { animation: skin-bob 1.8s ease-in-out infinite; }\n${IB} .piece:nth-of-type(odd) { animation-delay: -.9s; }\n`;
  }
  const base = [];
  if (skinNum(s.pieceHue, 0)) base.push(`hue-rotate(${skinNum(s.pieceHue, 0)}deg)`);
  if (skinNum(s.pieceSat, 100) !== 100) base.push(`saturate(${skinNum(s.pieceSat, 100)}%)`);
  if (skinNum(s.pieceBright, 100) !== 100) base.push(`brightness(${skinNum(s.pieceBright, 100)}%)`);
  if (s.stickerOutline) {
    const w = skinNum(s.stickerWidth, 2), c = s.stickerColor;
    base.push(`drop-shadow(${w}px 0 0 ${c}) drop-shadow(-${w}px 0 0 ${c}) drop-shadow(0 ${w}px 0 ${c}) drop-shadow(0 -${w}px 0 ${c})`);
  }
  if (SKIN_EFFECTS[s.pieceEffect]) base.push(SKIN_EFFECTS[s.pieceEffect]);
  // Each side gets its own filter chain so team auras can differ.
  for (const side of ["w", "b"]) {
    const fx = [...base];
    const on = side === "w" ? s.auraWhite : s.auraBlack, col = side === "w" ? s.auraWhiteColor : s.auraBlackColor;
    if (on) fx.push(`drop-shadow(0 0 5px ${col}) drop-shadow(0 0 2px ${col})`);
    const sel = `${IB} .piece:is(${["p", "n", "b", "r", "q", "k"].map((p) => "." + side + p).join(", ")})`;
    const chain = fx.join(" ");
    if (idle === "rainbow" || idle === "pulse") {
      // Animated filters can't sit under an !important rule, so the whole chain lives in the keyframes.
      const a = idle === "rainbow" ? ["hue-rotate(0deg)", "hue-rotate(360deg)"] : ["brightness(100%)", "brightness(135%)"];
      css += `@keyframes skin-idle-${side} { from { filter: ${chain} ${a[0]}; } to { filter: ${chain} ${a[1]}; } }\n` +
             `${sel} { animation: skin-idle-${side} ${idle === "rainbow" ? "5s linear infinite" : "1.4s ease-in-out infinite alternate"}; }\n`;
    } else if (chain) {
      css += `${sel} { filter: ${chain} !important; }\n`;
    }
  }

  // ---- site ----
  if (s.recolorSite) {
    const mix = (c, pct, other) => `color-mix(in srgb, ${c} ${pct}%, ${other})`;
    css += `:root, body, .dark-mode, .light-mode {
  --color-bg-primary: ${s.pageBg} !important;
  --color-bg-surface: ${s.pageBg} !important;
  --color-bg-opaque-lighter: ${s.pageBg} !important;
  --color-bg-opaque: ${s.panel} !important;
  --color-bg-panel: ${s.panel} !important;
  --color-bg-toaster: ${s.panel} !important;
  --color-text-boldest: ${s.text} !important;
  --color-text-bolder: ${mix(s.text, 85, "transparent")} !important;
  --color-text-default: ${mix(s.text, 72, "transparent")} !important;
  --color-text-default-hovered: ${mix(s.text, 85, "transparent")} !important;
  --color-text-subtle: ${mix(s.text, 50, "transparent")} !important;
  --color-text-link: ${s.link} !important;
  --color-text-link-hovered: ${mix(s.link, 75, "white")} !important;
  --color-green-200: ${mix(s.accent, 75, "white")} !important;
  --color-green-300: ${s.accent} !important;
  --color-green-400: ${mix(s.accent, 80, "black")} !important;
  --color-green-500: ${mix(s.accent, 62, "black")} !important;
  --color-green-600: ${mix(s.accent, 45, "black")} !important;
  --color-bg-success: ${s.accent} !important;
}
html, body, body.theme-background { background-color: ${s.pageBg} !important; }
#sidebar-main-menu, .sidebar-container { background-color: ${s.sidebar} !important; }
.cc-button-primary, .cc-button-primary * { color: ${skinContrast(s.accent)} !important; }
`;
    const font = skinFont(s.font), hfont = skinFont(s.headingFont);
    if (font) css += `:root, body { --font-family-system: ${font} !important; }\nbody { font-family: ${font} !important; }\n`;
    if (hfont) css += `:root, body { --font-family-heading: ${hfont} !important; }\nh1, h2, h3, [class*="heading"] { font-family: ${hfont} !important; }\n`;
  }
  if (s.pageBgImage) {
    css += `body, body.theme-background { background-image: ${skinUrl(s.pageBgImage)} !important; background-size: cover !important; background-attachment: fixed !important; background-position: center !important; }\n`;
  }
  const grain = skinNum(s.pageGrain, 0);
  if (grain > 0) {
    css += `html::after { content: ""; position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; background-image: ${skinNoise(0.9, 2, 1.8, -0.5, 1, true, 240)}; background-size: 240px 240px; opacity: ${(grain / 100 * 0.35).toFixed(3)}; mix-blend-mode: overlay; }\n`;
  }

  const scan = "repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0 1px, transparent 1px 3px)";
  const vig = "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.65) 100%)";
  const screens = {
    vignette: `background-image: ${vig};`,
    crt: `background-image: ${scan}, ${vig};`,
    vhs: `background-image: linear-gradient(180deg, transparent 0 46%, rgba(255,255,255,.07) 50%, transparent 54% 100%), ${scan}, linear-gradient(90deg, rgba(255,0,80,.05), rgba(0,200,255,.05)); background-size: 100% 300%, auto, auto; animation: skin-vhs 5s linear infinite;`
  };
  if (screens[s.screenFilter]) {
    css += `@keyframes skin-vhs { from { background-position: 0 150%, 0 0, 0 0; } to { background-position: 0 -150%, 0 0, 0 0; } }\n` +
           `html::before { content: ""; position: fixed; inset: 0; z-index: 2147483001; pointer-events: none; ${screens[s.screenFilter]} }\n`;
  }
  if (s.cursorImage) css += `html, body, body * { cursor: ${skinUrl(s.cursorImage)} 4 4, auto !important; }\n`;
  if (s.customCss) css += `\n/* custom */\n${s.customCss}\n`;
  return css;
}
