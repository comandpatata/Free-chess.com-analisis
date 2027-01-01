# Third-party notices

## Stockfish.js 19.0.2

Copyright and licensing are governed by GNU General Public License version 3 (GPL-3.0).
Project: https://github.com/nmrugg/stockfish.js
Exact release: https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2
Corresponding source tree: https://github.com/nmrugg/stockfish.js/tree/v19.0.2
License text: `COPYING.Stockfish.txt`

The embedded JavaScript/WASM engine is retained from the previously supplied working analyzer. The engine implementation and binary were not modified in this release.

## chess.js 0.10.3

Copyright notice and BSD license are included in the embedded source in `index.html`.

## Chess.com Neo piece images (default)

The default piece style intentionally uses the exact image set and URL pattern referenced by the user's supplied working HTML:

`https://assets-themes.chess.com/image/ejgfv/300/{w|b}{p|r|n|b|q|k}.png`

The PNG files are **not bundled or redistributed** in this repository. They are requested by the browser from the Chess.com assets host at runtime. These graphics remain Chess.com's property; this independent project is not affiliated with or endorsed by Chess.com. The app owner should review Chess.com's current terms and seek any necessary permission before wider public distribution. A network connection is required to fetch these default pieces. Local alternative piece styles remain available.

## Chess piece artwork — Cburnett (optional local style)

The Cburnett chess-piece artwork by Colin M. L. Burnett remains included as an optional style. The source file carries a GNU GPL version 2 or later notice. This app converts the vectors to transparent PNG assets and embeds those assets in `index.html`; the original source file is also included in `pieces/cburnett/mpchess-cburnett.mp`.

- Source artwork: https://github.com/lichess-org/lila/tree/master/public/piece/cburnett
- Source MetaPost file: `mpchess-cburnett.mp` (TeX Live / Lichess chess-piece artwork)
- License: GNU GPL-2.0-or-later. Full text: `COPYING.Cburnett.txt`.
- Attribution: Cburnett chess-piece artwork by Colin M. L. Burnett; converted to PNG for this project.

The other selectable finishes (Clásico alternativo, Madera, Contorno and Porcelana) are local SVG designs generated within this project.
