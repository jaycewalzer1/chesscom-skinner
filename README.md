# Chess.com Skinner

Chrome extension that reskins chess.com on the web. CSS only, purely cosmetic.

## Skins

Built in: Downtown '99, Griptape, Blown Out, Curb Wax, Bodega, Subway Tile, Midnight, Terminal, Vaporwave, Classic Brown, Mono.

Make your own, save it under a name, export it as a `.skin.json` file, and import skins other people send you.

## What you can change

- **Board**: square colors, texture (grain, concrete, griptape, halftone, scanlines) and strength, corner radius, border, or your own board image
- **Pieces**: any chess.com piece set, your own art per piece (12 upload slots), sticker outline, effects, hue, saturation, brightness, size
- **Highlights and arrows**: color and opacity
- **Site**: page background, panels, sidebar, accent (buttons), text, links, body and heading fonts, film grain, background image
- **Effects**: move and capture effects (pulse, shockwave, sparks, confetti), cursor trail, idle piece animations (bob, pulse, rainbow), team auras per side, RGB board border, screen filters (vignette, CRT, VHS), random skin every visit
- **Your images**: stickers and GIFs you can drag anywhere on the board or page, art stamped on every light or dark square, custom mouse cursor
- **Custom CSS**: applied last
- Shuffle button for random palettes. Changes apply live, no reload.

## Install

1. Download or clone this repo
2. Open `chrome://extensions` and turn on Developer mode
3. Click "Load unpacked" and pick this folder
4. Open chess.com, click the extension icon, pick a skin

To upload images, click "Open the full editor" in the popup first. Chrome closes popups when a file picker opens.

## Files

- `manifest.json` Manifest V3 config
- `shared.js` defaults, presets, textures, and the CSS builder
- `content.js` injects the skin, stickers, and effects into chess.com pages
- `popup.html` / `popup.js` the editor (popup and full tab)
