// Runs on top of the published deck (see loader.html). It adds depth to two pages and to the pop-ups, and changes no words:
// the cards, steps, pop-ups, menus and settings are the deck's own. If anything it needs is missing, the deck stays as it is.
import css from './skin.css';
import { makeEmblem } from './emblem.js';
import { damp, ease, makeRenderer, makeRoad, makeStairs } from './scene.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)'), calm = () => still.matches || document.body.classList.contains('te-zoom');

function start() {
  const ov = $('#sysOverview'), map = $('#roadmap'), focus = $('#sysFocus'); if (!ov || !map || !focus || !$('.sys-node', ov) || !$('.lvl-col', map)) return;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  let R; try { R = makeRenderer(); } catch (e) { return; }   // no 3D on this computer: only the finer pop-ups
  const { gl } = R, cv = gl.domElement, glass = map.closest('.glass-stage'), road = makeRoad(R.environment), stairs = makeStairs(R.environment);
  document.body.classList.add('m3'); cv.addEventListener('webglcontextlost', () => document.body.classList.remove('m3'));
  const box = el => { const a = el.getBoundingClientRect(), h = cv.getBoundingClientRect(); return [(a.left - h.left) / 100, (h.bottom - a.bottom) / 100, a.width / 100, a.height / 100]; };
  let page = null, W = 0, H = 0, now = 0, idle = 0;

  function fit() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false; if (r.width !== W || r.height !== H) { W = r.width; H = r.height; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(W, H, false); } return true; }

  /* ---------- learning system ---------- */
  const A = { host: ov, t: 0, u: 0, from: 0, to: 1, k: 1, dur: 1, seen: -1, rise: [],
    nodes: () => $$('.sys-node', ov).filter(n => n.style.display !== 'none').sort((a, b) => +$('.n', a).textContent - $('.n', b).textContent),
    enter() { cv.style.clipPath = B.cut = ''; this.t = calm() ? 9 : 0; this.was = 0; this.u = 0; this.k = 1; this.intro = true; this.seen = -1; this.rise = this.nodes().map(() => 0); this.nodes().forEach(n => n.style.setProperty('--in', calm() ? 1 : 0)); },
    draw(dt, t) {
      const N = this.nodes(); if (!N.length) return; const z = parseFloat(getComputedStyle(N[0].closest('.sys')).getPropertyValue('--sys-scale')) || 1;
      const feet = N.map(n => [n.offsetLeft / 100, (H - n.offsetTop - n.offsetHeight / 2 - 10 - 22 * z) / 100]), size = { w: N[0].offsetWidth / 100, h: N[0].offsetHeight / 100 };
      road.layout(W / 100, H / 100, feet, N.map(n => n.style.getPropertyValue('--c').trim() || '#2A5BD7'), size);
      const last = road.stop(N.length - 1);
      if (this.intro) { const real = performance.now(); this.t += Math.min(.5, (real - (this.was || real)) / 1000); this.was = real; const k = Math.min(1, this.t / 2.1); this.u = last * ease(k); if (k === 1) this.intro = false; this.lit = this.u + .012; }
      else { this.lit = 1.1; const a = N.findIndex(n => n.classList.contains('is-active')); if (a >= 0 && a !== this.seen) { this.seen = a; this.from = this.u; this.to = road.stop(a); this.k = 0; this.dur = calm() ? .01 : .5 + Math.abs(this.to - this.from) * 1.6; }
        if (this.k < 1) { this.k = Math.min(1, this.k + dt / this.dur); this.u = this.from + (this.to - this.from) * ease(this.k); } }
      N.forEach((n, i) => { const on = !this.intro || this.u > road.stop(i) - .045 ? 1 : 0; this.rise[i] = damp(this.rise[i] || 0, on, calm() ? 1e3 : 7, dt); if (this.rise[i] > .996) this.rise[i] = 1; const v = this.rise[i].toFixed(3); if (n.dataset.in !== v) { n.dataset.in = v; n.style.setProperty('--in', v); } });
      const fl = $('.sys-flag', ov); if (fl) fl.style.opacity = this.rise[N.length - 1];
      road.draw(this.u, t, this.lit, this.rise); gl.render(road.scene, road.cam);
      return this.intro || this.k < 1 || this.rise.some(v => v < 1);
    } };

  /* ---------- levels ---------- */
  const B = { host: glass, at: 0, pos: { x: 0, y: 0 }, from: null, k: 1, show: [0, 0, 0, 0, 0], queue: [],
    cols: () => $$('.lvl-col', map),
    enter() { const wide = map.scrollWidth <= map.clientWidth + 4; this.k = 1; this.show.fill(0); this.at = calm() && wide ? 4 : 0; this.queue = calm() || !wide ? [] : [1, 2, 3, 4];   // on a phone the steps scroll sideways, so the ball waits on the first one
      this.wait = .5; this.mark(); },
    mark() { this.cols().forEach((c, i) => c.classList.toggle('m3-on', i === this.at)); },
    go(i) { if (i === this.at) return; this.from = { ...this.pos }; this.at = i; this.k = calm() ? 1 : 0; this.mark(); },
    draw(dt, t) {
      const a0 = map.getBoundingClientRect(), h0 = cv.getBoundingClientRect(), cut = map.scrollWidth > map.clientWidth + 4 ? `inset(0 ${Math.max(0, h0.right - a0.right)}px 0 ${Math.max(0, a0.left - h0.left)}px)` : ''; if (cut !== this.cut) cv.style.clipPath = this.cut = cut;
      const C = this.cols(), b = C.map(c => [...box($('.lvl-col__bar', c)), getComputedStyle($('.lvl-col__bar', c)).backgroundColor]); stairs.layout(W / 100, H / 100, b);
      const a = C.findIndex(c => c.classList.contains('is-active')); if (a >= 0 && a !== this.sel) { this.queue = []; this.go(a); } this.sel = a;
      if (this.queue.length && this.k >= 1 && (this.wait -= dt) <= 0) { this.go(this.queue.shift()); this.wait = .16; }
      const s = stairs.top(this.at), to = { x: s.x, y: s.top + .36 }; this.k = Math.min(1, this.k + dt / .52);
      if (this.k < 1 && this.from) { const e = ease(this.k); this.pos = { x: this.from.x + (to.x - this.from.x) * e, y: this.from.y + (to.y - this.from.y) * e + Math.sin(Math.PI * this.k) * .5 }; } else this.pos = to;
      const P = { x: this.pos.x, y: this.pos.y + (this.k >= 1 && !calm() ? Math.sin(t * 1.6) * .02 : 0) };
      this.show.forEach((v, n) => { const on = this.k > .8 && n <= this.at ? 1 : 0; this.show[n] = damp(v, on, calm() ? 1e3 : on ? 6 - n * .6 : 12, dt); });
      stairs.draw(P, this.at, t, this.show); gl.render(stairs.scene, stairs.cam); return true;
    } };

  const emblem = makeEmblem(focus, calm) || (() => {});
  const pages = [A, B], visible = p => p.host.offsetParent !== null;
  let prev = 0;
  function frame(ms) {
    requestAnimationFrame(frame); emblem(ms); const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - prev)); prev = t; now = t;
    const p = pages.find(visible) || null;
    if (p !== page) { page = p; idle = 0; if (!p) return; p.host.insertBefore(cv, p === A ? $('.sys-node', ov) : map); W = 0; if (fit()) p.enter(); }
    if (!p || !fit()) return;
    const covered = focus.classList.contains('open'); if (covered && p === A && !A.intro && A.k >= 1 && $('.sys-node.is-active', ov) === A.last) return;   // nothing moves behind an open pop-up
    A.last = $('.sys-node.is-active', ov);
    if (calm() && ++idle % 12) return;   // Zoom mode: a few frames a second are enough to follow layout changes
    const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    p.draw(calm() ? 1 : dt, calm() ? 0 : t);
  }
  requestAnimationFrame(frame);
  window.motion = { info: () => ({ page: page === A ? 'system' : page === B ? 'levels' : null, W, H, u: A.u, intro: A.intro, emblem: [emblem.n, emblem.t], at: B.at, tris: gl.info.render.triangles }) };   // used by the checks only
}
if (document.readyState === 'complete') start(); else addEventListener('load', start);
