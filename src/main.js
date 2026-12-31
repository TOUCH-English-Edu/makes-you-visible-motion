import * as THREE from 'three';
import stageSrc from '../art/stage.webp';
import hillSrc from '../art/hill.webp';
import { COLORS, INK, FIVEC, LEVELS, REACH } from './data.js';
import { makePictures } from './pictures.js';
import { makeRings } from './rings.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], B = document.body, R = document.documentElement;
const PAGES = [{ n: 'Opening', z: '开场', steps: 3, tone: 'dark' }, { n: '5C', z: '五大能力', steps: 6, tone: 'light' }, { n: 'Journey', z: '学习旅程', steps: 7, tone: 'dark' }];
const zh = t => `<span class="zh">${t}</span>`;
let page = 0, step = 0, busy = false;

/* ---------- words ---------- */
$('#cCopy').innerHTML = FIVEC.map((c, i) => `<div class="copy" data-from="${i + 1}" data-to="${i + 1}" style="--c:${INK[i]}">
  <p class="c-word"><span class="ln"><i>${c.c}</i></span></p><p class="zh fade">${c.zh}</p>
  <div class="fade"><p class="c-core">${c.core} ${zh(c.coreZh)}</p><p class="c-d">${c.d}</p><p class="c-d zh">${c.dz}</p>
  <div class="facts"><span>Level<b>${c.lv}</b></span><span>Stage<b>${c.name}</b></span><span>Method<b>${c.formula}</b></span></div></div></div>`).join('');
$('#cNav').innerHTML = FIVEC.map((c, i) => `<button type="button" data-s="${i + 1}" style="--dot:${COLORS[i]}">${c.c}</button>`).join('');
$('#lCopy').innerHTML = LEVELS.map((l, i) => `<div class="copy" data-from="${i + 1}" data-to="${i + 1}">
  <div class="l-top"><h3><span class="ln"><i>${l.lv}</i></span></h3><p class="fade">${l.name} ${zh(l.nz)}</p></div>
  <div class="l-ab fade"><div class="a"><small>Before${zh(' · 之前')}</small>${l.a}${zh(l.az)}</div><div class="b"><small>After${zh(' · 之后')}</small>${l.b}${zh(l.bz)}</div></div>
  <div class="facts fade" style="color:rgba(255,255,255,.85)"><span>CEFR<b>${l.cefr}</b></span><span>Length<b>48 classes</b></span></div></div>`).join('');
$('#marks').innerHTML = LEVELS.map((l, i) => `<button type="button" data-s="${i + 1}" aria-label="${l.lv}" style="--dot:${COLORS[i]}"><span>${l.id}</span></button>`).join('');
$('#pages').innerHTML = PAGES.map((p, i) => `<button type="button" data-p="${i}">${p.n}</button>`).join('');
const marks = $$('#marks button');

/* ---------- navigation ---------- */
function paint() {
  B.dataset.page = page; B.dataset.step = step; B.dataset.tone = PAGES[page].tone;
  $$('.page').forEach((el, i) => { el.classList.toggle('on', i === page);
    el.querySelectorAll('[data-from]').forEach(c => { const f = +c.dataset.from, t = c.dataset.to ? +c.dataset.to : 99; c.classList.toggle('in', i === page && step >= f && step <= t); }); });
  $$('#pages button').forEach((b, i) => { b.classList.toggle('on', i === page); b.style.setProperty('--f', i < page ? 1 : i > page ? 0 : (step + 1) / PAGES[i].steps); });
  $$('#cNav button').forEach((b, i) => { b.classList.toggle('done', page === 1 && step > i); b.classList.toggle('on', step === i + 1); });
  marks.forEach((b, i) => { b.classList.toggle('done', step > i + 1); b.classList.toggle('on', step === i + 1); });
  $('#prev').disabled = !page && !step; $('#next').disabled = page === 2 && step === PAGES[2].steps - 1;
  try { history.replaceState(null, '', `#${page + 1}-${step}`); } catch (e) { /* file:// in some browsers */ }
}
const veil = { a: 0, dir: 0, then: null, col: new THREE.Color() };
function go(p, s) {
  p = Math.max(0, Math.min(2, p)); s = Math.max(0, Math.min(PAGES[p].steps - 1, s));
  if (busy || (p === page && s === step)) return;
  if (p === page) { step = s; paint(); return; }
  busy = true; $$('.page').forEach(e => e.querySelectorAll('.in').forEach(c => c.classList.remove('in')));
  veil.col.set(PAGES[p].tone === 'light' ? '#F4F6FB' : '#0A1A40').convertLinearToSRGB(); veil.dir = 1;
  veil.then = () => { page = p; step = s; snap = true; size(); paint(); busy = false; };
}
const next = () => step < PAGES[page].steps - 1 ? go(page, step + 1) : page < PAGES.length - 1 && go(page + 1, 0);
const prev = () => step ? go(page, step - 1) : page && go(page - 1, PAGES[page - 1].steps - 1);
$('#next').onclick = next; $('#prev').onclick = prev;
$$('#cNav button,#marks button').forEach(b => b.onclick = () => go(page, +b.dataset.s));
$$('#pages button').forEach(b => b.onclick = () => go(+b.dataset.p, 0));
$('#lang').onclick = () => { const e = R.classList.toggle('en'); try { localStorage.setItem('touch_motion_lang', e ? 'en' : 'zh'); } catch (x) { /* private mode */ } };
try { if (localStorage.getItem('touch_motion_lang') === 'en') R.classList.add('en'); } catch (x) { /* private mode */ }
$('#full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (R.requestFullscreen) R.requestFullscreen().catch(() => {}); };
if (!R.requestFullscreen) $('#full').hidden = true;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onBtn = document.activeElement && document.activeElement.tagName === 'BUTTON';
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !onBtn)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') go(0, 0); else if (e.key === 'f' || e.key === 'F') $('#full').click();
});

/* ---------- pointer: move the light, turn the rings, tap for next ---------- */
const ptr = { x: .5, y: .4, last: -99, down: null };
addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.last = now;
  if (ptr.down) { const dx = e.clientX - ptr.down.lx, dy = e.clientY - ptr.down.ly; ptr.down.lx = e.clientX; ptr.down.ly = e.clientY; ptr.down.dist += Math.abs(dx) + Math.abs(dy); if (page === 1 && rings) rings.drag(dx, dy); } });
addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.last = now; ptr.down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, dist: 0 }; if (rings) rings.st.grab = page === 1; });
addEventListener('pointerup', e => { const d = ptr.down; ptr.down = null; if (rings) rings.st.grab = false; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (d.dist < 10) { if (page === 1 && rings) { const i = rings.pick(ptr.x * 2 - 1, 1 - ptr.y * 2); if (i >= 0 && i + 1 !== step) return go(1, i + 1); } next(); }
  else if (page !== 1 && e.pointerType !== 'mouse' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? next : prev)(); });
addEventListener('pointercancel', () => { ptr.down = null; if (rings) rings.st.grab = false; });

/* ---------- drawing ---------- */
let gl, pics, rings, now = 0, snap = true, W = 1, H = 1, quality = 1;
const still = matchMedia('(prefers-reduced-motion:reduce)');
const damp = (a, b, k, dt) => snap ? b : a + (b - a) * (1 - Math.exp(-k * dt));
const cam = { x: .5, y: .5, z: 1 }, spot = { x: .3, y: .4 }, par = { x: 0, y: 0 };
const veilMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { c: { value: veil.col }, a: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c,a);}' });
const veilScene = new THREE.Scene(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat); m.frustumCulled = false; veilScene.add(m); }
function size() { W = innerWidth; H = innerHeight; if (!gl) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, page === 1 ? 2 : 1.5) * quality); gl.setSize(W, H, false); }
addEventListener('resize', size);


function frame(ms) {
  requestAnimationFrame(frame); draw(ms / 1000);
}
let prevT = 0, slow = 0;
function draw(t) {
  const raw = t - prevT, dt = Math.min(.05, Math.max(.001, raw)); prevT = t; now = t;
  if (raw > .034 && raw < .3) { if (++slow > 90 && quality > .6) { quality *= .8; slow = 0; size(); } } else if (slow > 0) slow -= .5;
  if (veil.dir) { veil.a += veil.dir * dt / (veil.dir > 0 ? .5 : .95); if (veil.a >= 1) { veil.a = 1; veil.dir = -1; veil.then(); } else if (veil.a <= 0) { veil.a = 0; veil.dir = 0; } }
  const port = W <= 760 || W / H < .8, asp = W / H, I = pics.aspect, T = still.matches ? 0 : t;
  if (page === 1) { rings.update(T, dt, step, W, H, snap); gl.render(rings.scene, rings.cam); }
  else {
    const pic = page ? pics.hu : pics.su, sx = asp > I ? 1 : asp / I, sy = asp > I ? I / asp : 1;
    let tx = .5, ty = .5, z = 1, dy = 0;
    if (page === 0) { z = step === 2 ? 1.2 : step === 1 ? 1.05 : 1; tx = port ? .71 : step === 2 ? .56 : .5; ty = step === 2 ? .47 : .5; dy = port ? (step === 2 ? -.17 : -.115) : 0; }
    else if (step > 0 && step < 6) { const l = LEVELS[step - 1]; z = port ? 1 : 1.34; tx = l.x - (port ? .04 : .2) * sx / z; ty = l.y - (port ? .2 : .2) * sy / z; dy = port ? 0 : 0; }
    else { tx = step ? .7 : .5; z = step && !port ? 1.1 : 1; ty = .45; }
    if (port && page === 2) { ty = .5; dy = step > 0 && step < 6 ? Math.min(0, LEVELS[step - 1].y - .16 - .5) : -.2; if (!step) tx = .3; if (step === 6) tx = .84; }
    const hx = sx / z / 2, hy = sy / z / 2; tx = Math.min(1 - hx, Math.max(hx, tx)); ty = Math.min(1 - hy, Math.max(hy, ty)) + dy;
    const k = page ? 1.25 : .9; cam.x = damp(cam.x, tx, k, dt); cam.y = damp(cam.y, ty, k, dt); cam.z = damp(cam.z, z, k, dt);
    const idle = t - ptr.last > 3.5, live = still.matches ? 0 : 1;
    par.x = damp(par.x, idle ? Math.sin(T * .25) * .3 : ptr.x - .5, 2.2, dt); par.y = damp(par.y, idle ? 0 : ptr.y - .5, 2.2, dt);
    const spx = sx / cam.z, spy = sy / cam.z, drift = page ? .006 * live * (1 - Math.min(1, Math.abs(spx - 1) < .001 ? 1 : 0)) : 0;
    pic.uC.value.set(Math.min(1 - spx / 2, Math.max(spx / 2, cam.x + par.x * drift)), cam.y); pic.uSpan.value.set(spx, spy);
    gl.getDrawingBufferSize(pic.uRes.value); pic.uTime.value = T % 1000; pic.uAsp.value = asp;
    if (page === 0) {
      const man = (.71 - pic.uC.value.x) / spx + .5, wander = .5 + .5 * Math.sin(T * .42 - 1.2), title = port ? .5 : .24;
      spot.x = damp(spot.x, idle ? title + (man - title) * wander : ptr.x, idle ? 1.4 : 7, dt); spot.y = damp(spot.y, idle ? (port ? .27 : .44) + (port ? .22 : .03) * wander : ptr.y, idle ? 1.4 : 7, dt);
      pic.uPtr.value.set(spot.x, spot.y); pic.uLit.value = damp(pic.uLit.value, step ? 1 : 0, 1.5, dt); pic.uPar.value.set(par.x * .012 * live, par.y * .008 * live);
      gl.render(pics.stage, pics.cam);
    } else {
      pic.uDawn.value = damp(pic.uDawn.value, [.16, .1, .24, .4, .58, .8, 1][step], .9, dt); pic.uEnd.value = damp(pic.uEnd.value, step === 6 ? 1 : 0, .9, dt);
      pic.uGo.value = damp(pic.uGo.value, step === 0 ? 0 : step === 6 ? 1.05 : REACH[step - 1], 1.15, dt);
      marks.forEach((m, i) => { const x = ((LEVELS[i].x - pic.uC.value.x) / spx + .5) * W, y = ((LEVELS[i].y - pic.uC.value.y) / spy + .5) * H, out = y > H - 84 || x < 6 || x > W - 6;
        m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (m.out !== out) { m.out = out; m.style.opacity = out ? 0 : 1; m.style.pointerEvents = out ? 'none' : ''; } });
      gl.render(pics.hill, pics.cam);
    }
  }
  if (veil.a > 0) { const e = veil.a * veil.a * (3 - 2 * veil.a); veilMat.uniforms.a.value = e; gl.autoClear = false; gl.render(veilScene, pics.cam); gl.autoClear = true; }
  snap = false;
}

(async () => {
  const m = /^#([1-3])-(\d)$/.exec(location.hash); if (m) { page = +m[1] - 1; step = Math.min(+m[2], PAGES[page].steps - 1); }
  gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  pics = await makePictures(stageSrc, hillSrc); rings = makeRings(gl); size(); gl.compile(rings.scene, rings.cam);
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  requestAnimationFrame(t => { prevT = t / 1000; paint(); frame(t); });
})();
// used by the checks only: show any state at once and draw it
window.motion = { show(p, s, t = 6) { page = p; step = s; veil.a = veil.dir = 0; busy = false; snap = true; size(); paint(); prevT = t; draw(t); draw(t + .02); }, info: () => ({ page, step, quality }) };
