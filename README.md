# Chess.com Skinner

Chrome extension that reskins chess.com on the web. CSS only, purely cosmetic.

## Features

- Board: any light/dark square colors, corner radius
- Pieces: swap to any chess.com piece set, plus effects (neon, glow, grayscale, invert, ghost)
- Move highlight color
- Page background color or image
- Custom CSS box, applied last
- 7 presets: Midnight, Terminal, Vaporwave, Classic Brown, Mono, Bubblegum, Desert
- Changes apply live, no reload

## Install

1. Download or clone this repo
2. Open `chrome://extensions` and turn on Developer mode
3. Click "Load unpacked" and pick this folder
4. Open chess.com, click the extension icon, pick a skin

## Files

- `manifest.json` Manifest V3 config
- `shared.js` defaults, presets, and the CSS builder
- `content.js` injects the skin into chess.com pages
- `popup.html` / `popup.js` the settings popup
