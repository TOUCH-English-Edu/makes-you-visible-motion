# TOUCH English: motion version (pilot)

An animated, separate version of the "Makes You Visible" advisor deck. It does not touch or depend on the original deck.

- `node build.mjs` bundles `src/` and `art/` into one offline `index.html`.
- Keys: arrows, Space, PageUp/PageDown (clicker), F for full screen. Drag turns the steps; tap a step to jump to that level.
- On a level: Enter, the button, or a tap on the current step opens the pop-up; next/back walk its tabs, then close it; Esc closes.
- `node pull-content.mjs` copies the pop-up wording from the original deck into `src/detail.js`.
- Three pages: Opening, Levels (the five steps with the 5C rings on top), and System (the learning system: one road, eight stops; three mirrors, three stages, the online system, the final review).
- System wording is in `src/road-data.js`, taken from the original deck. This repo is public: no colleague names or photos and no student account links in it. The first three-page version is the git tag `v1-three-pages`; `src/rings.js` and `art/hill.webp` belong to it and are not in the build.
- `#page-step` in the address opens a given point, e.g. `#2-3`.
- Comparing looks: `?try=a`, `b` or `c` (`src/try.js`) shows three looks for the System page. When Marco picks one, make it the page and delete the others.
