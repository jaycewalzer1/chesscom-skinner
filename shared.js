// Shared between the content script and the popup.
const SKIN_DEFAULTS = {
  enabled: true,
  preset: "midnight",
  light: "#9fb3d1",
  dark: "#2b3a55",
  highlight: "#ffd166",
  recolorHighlights: true,
  pageBg: "#0f1420",
  pageBgImage: "",
  pieceSet: "",        // "" = keep whatever chess.com is set to
  pieceEffect: "none",
  boardRadius: 6,
  customCss: ""
};

const SKIN_PRESETS = {
  midnight:  { name: "Midnight",      light: "#9fb3d1", dark: "#2b3a55", highlight: "#ffd166", pageBg: "#0f1420", pieceEffect: "shadow" },
  terminal:  { name: "Terminal",      light: "#0f2a12", dark: "#000000", highlight: "#39ff14", pageBg: "#000000", pieceEffect: "greenglow" },
  vapor:     { name: "Vaporwave",     light: "#ffb3f5", dark: "#6a3fd6", highlight: "#00f0ff", pageBg: "#1a0b2e", pieceEffect: "neon" },
  brown:     { name: "Classic Brown", light: "#f0d9b5", dark: "#b58863", highlight: "#cdd26a", pageBg: "#262421", pieceEffect: "none" },
  mono:      { name: "Mono",          light: "#e8e8e8", dark: "#6e6e6e", highlight: "#ffffff", pageBg: "#111111", pieceEffect: "grayscale" },
  bubblegum: { name: "Bubblegum",     light: "#ffe3ef", dark: "#ff8fb8", highlight: "#7afcff", pageBg: "#3a1830", pieceEffect: "shadow" },
  sand:      { name: "Desert",        light: "#f3e2c0", dark: "#c98b4b", highlight: "#e4572e", pageBg: "#2a1c12", pieceEffect: "none" }
};

// Piece sets hosted by chess.com itself.
const SKIN_PIECE_SETS = [
  "neo", "classic", "wood", "glass", "gothic", "metal", "neo_wood", "icy_sea",
  "club", "ocean", "newspaper", "space", "8_bit", "marble", "book", "alpha",
  "bubblegum", "graffiti", "light", "lolz", "maya", "modern", "nature", "neon",
  "sky", "tigers", "tournament", "vintage"
];

const SKIN_EFFECTS = {
  none: "",
  shadow: "drop-shadow(0 3px 3px rgba(0,0,0,.45))",
  neon: "drop-shadow(0 0 4px #ff4df0) drop-shadow(0 0 9px #00f0ff)",
  greenglow: "sepia(1) saturate(6) hue-rotate(70deg) drop-shadow(0 0 5px #39ff14)",
  grayscale: "grayscale(1) contrast(1.15)",
  invert: "invert(1) hue-rotate(180deg)",
  ghost: "opacity(.8) drop-shadow(0 0 6px rgba(255,255,255,.7))"
};

function buildSkinCss(s) {
  if (!s.enabled) return "";
  const B = "wc-chess-board, chess-board";
  let css = `
${B} {
  background-image: conic-gradient(${s.dark} 0 90deg, ${s.light} 90deg 180deg, ${s.dark} 180deg 270deg, ${s.light} 270deg) !important;
  background-size: 25% 25% !important;
  background-repeat: repeat !important;
  background-position: 0 0 !important;
  border-radius: ${Number(s.boardRadius) || 0}px !important;
}
:is(${B}) .coordinate-light, .coordinates .coordinate-light { fill: ${s.light} !important; }
:is(${B}) .coordinate-dark,  .coordinates .coordinate-dark  { fill: ${s.dark} !important; }
html, body { background-color: ${s.pageBg} !important; }
`;
  if (s.pageBgImage) {
    css += `body { background-image: url("${String(s.pageBgImage).replace(/["\\\n]/g, "")}") !important; background-size: cover !important; background-attachment: fixed !important; background-position: center !important; }\n`;
  }
  if (s.recolorHighlights) {
    css += `:is(${B}) .highlight { background-color: ${s.highlight} !important; opacity: .55 !important; }\n`;
  }
  if (s.pieceSet && SKIN_PIECE_SETS.includes(s.pieceSet)) {
    for (const c of ["w", "b"]) for (const p of ["p", "n", "b", "r", "q", "k"]) {
      const url = `https://images.chesscomfiles.com/chess-themes/pieces/${s.pieceSet}/150/${c}${p}.png`;
      css += `.piece.${c}${p}, .promotion-piece.${c}${p} { background-image: url("${url}") !important; }\n`;
    }
  }
  const fx = SKIN_EFFECTS[s.pieceEffect];
  if (fx) css += `:is(${B}) .piece { filter: ${fx} !important; }\n`;
  if (s.customCss) css += `\n/* custom */\n${s.customCss}\n`;
  return css;
}
