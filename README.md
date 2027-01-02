# TOUCH English: motion version (pilot)

The "Makes You Visible" advisor deck with real 3D depth, on its own link. The original deck is not changed by it.

- `index.html` reads the published live deck each time it opens and adds `skin.js` on top. Words, prices, pop-ups, menus and settings are the deck's own and always current; nothing of the deck is copied into this public repo. It needs the internet.
- `node build.mjs` bundles `src/` into `index.html` and `skin.js`.
- `src/skin.js` (pages), `src/scene.js` (road and steps), `src/emblem.js` (the picture at the top of each system pop-up), `src/skin.css` (depth for cards and pop-ups).
- Rule: only the outer look. Never rewrite, move or redraw the content of a page or pop-up.
- If 3D is not available, or the deck's layout changes so that something is not found, the deck simply shows its normal look. Zoom mode and "reduce motion" stop the movement.
- Earlier versions with their own pages: tags `v1-three-pages` and `v2-own-pages`.
