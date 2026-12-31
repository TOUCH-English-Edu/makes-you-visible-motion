import * as THREE from 'three';
import stageSrc from '../art/stage.webp';
import { COLORS, INK, FIVEC, LEVELS } from './data.js';
import { DETAIL } from './detail.js';
import { makePictures } from './pictures.js';
import { makeRoad } from './road.js';
import { KINDS, STOPS } from './road-data.js';
import { makeSteps } from './steps.js';
import { hues, LOOKS } from './try.js';

const TRY = (q => q.has('try') ? (LOOKS[q.get('try')] ? q.get('try') : 'a') : '')(new URLSearchParams(location.search));   // comparing looks for the System page
if (TRY) STOPS.forEach((s, i) => { s.c = hues(TRY)[i]; s.kind = ''; });
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], B = document.body, R = document.documentElement;
const PAGES = [{ n: 'Opening', z: '开场', steps: 3, tone: 'dark' }, { n: 'Levels', z: '学习阶段', steps: 7, tone: 'light' }, { n: 'System', z: '学习系统', steps: STOPS.length + 2, tone: 'light' }];
const zh = t => `<span class="zh">${t}</span>`;
let page = 0, step = 0, busy = false;
if (TRY) { B.classList.add('try', 'try-' + TRY); const n = document.createElement('nav'); n.id = 'looks'; n.setAttribute('aria-label', 'Compare looks'); n.innerHTML = ['a', 'b', 'c'].map(v => `<a href="?try=${v}#3-0"${v === TRY ? ' aria-current="page"' : ''}>${v.toUpperCase()}</a>`).join(''); $('.top').insertBefore(n, $('.top__r')); }

/* ---------- words ---------- */
$('#lCopy').innerHTML = LEVELS.map((l, i) => { const c = FIVEC[i]; return `<div class="copy" data-from="${i + 1}" data-to="${i + 1}" style="--c:${INK[i]}">
  <p class="l-kick fade"><b>${l.lv}</b> ${l.name} ${zh(l.nz)}</p>
  <p class="c-word"><span class="ln"><i>${c.c}</i></span><span class="zh fade">${c.zh}</span></p>
  <dl class="l-ab fade"><dt>Before</dt><dd>${l.a}${zh(l.az)}</dd><dt>After</dt><dd class="b">${l.b}${zh(l.bz)}</dd></dl>
  <div class="facts fade"><span>CEFR<b>${l.cefr}</b></span><span>Length<b>48 classes</b></span>${DETAIL[i].method ? `<button type="button" data-open="2">Method<b>${c.formula}</b></button>` : `<span>Method<b>${c.formula}</b></span>`}${l.online ? '<span>Class<b>Online only</b></span>' : ''}</div>
  <button type="button" class="more fade" data-open="0">What’s inside ${zh('课堂内容')}</button></div>`; }).join('');
$('#rCopy').innerHTML = STOPS.map((s, i) => `<div class="copy" data-from="${i + 1}" data-to="${i + 1}" style="--c:${s.c[1]}">
  <p class="l-kick fade"><b>${s.n}</b> ${zh(s.nz)}</p>
  <p class="c-word c-word--long"><span class="ln"><i>${s.w}</i></span><span class="zh fade">${s.wz}</span></p>
  <p class="r-line fade">${s.line}${zh(s.lz)}</p>
  <div class="facts fade"><span>When<b>${s.ph}${zh(s.phz)}</b></span></div>
  <button type="button" class="more fade" data-open="0">What’s inside ${zh('看细节')}</button></div>`).join('');
$('#kinds').innerHTML = KINDS.map(k => `<li style="--dot:${k[2]}"><b>${k[0]}</b>${zh(k[1])}</li>`).join('');
$('#stops').innerHTML = STOPS.map((s, i) => `<button type="button" data-s="${i + 1}"><span><b>${s.n}</b>${zh(s.nz)}</span></button>`).join('');
$('#pages').innerHTML = PAGES.map((p, i) => `<button type="button" data-p="${i}">${p.n}</button>`).join('');
$('#rdNav').innerHTML = STOPS.map((s, i) => `<button type="button" data-s="${i + 1}" style="--dot:${s.c[0]}" aria-label="${s.n}">${i + 1}</button>`).join('');
$('#lvNav').innerHTML = LEVELS.map((l, i) => `<button type="button" data-s="${i + 1}" style="--dot:${COLORS[i]}" aria-label="${l.lv}">${l.id}</button>`).join('');

/* ---------- the pop-up: one question at a time ---------- */
const sheet = $('#sheet'); let open = false, tab = 0, from = null, openAt = 0;
const li = r => `<li>${r[0]}${zh(r[1])}</li>`, say = r => r ? `<p class="s-how">${r[0]}${zh(r[1])}</p>` : '';
const DRAW = {   // how each kind of content looks
  list: d => `${say(d.say)}<ul class="s-list">${d.rows.map(li).join('')}</ul>`,
  steps: d => `<p class="s-how">${d.how}</p><ol class="s-steps">${d.rows.map(x => `<li><b>${x[0]}</b><span>${x[1]}<small>${x[2]}</small></span></li>`).join('')}</ol>`,
  notes: d => `${say(d.say)}<ul class="s-notes">${d.rows.map(r => `<li><b>${r[0]}${zh(r[1])}</b><span>${r[2]}${zh(r[3])}</span></li>`).join('')}</ul>`,
  compare: d => `<div class="s-heads"><span>${d.heads[0][0]}${zh(d.heads[0][1])}</span><span>${d.heads[1][0]}${zh(d.heads[1][1])}</span></div><ul class="s-cmp">${d.rows.map(r => `<li><span>${r[0]}${zh(r[1])}</span><b>${r[2]}${zh(r[3])}</b></li>`).join('')}</ul>`,
  bars: d => `${say(d.say)}<ul class="s-bars">${d.rows.map(r => `<li><span>${r[0]}${zh(r[1])}</span><i style="--v:${r[2] / 100}"></i><b>${r[2]}</b></li>`).join('')}</ul>`,
  ipa: d => d.rows.map(r => `<p class="s-how">${r[0]}${zh(r[1])}</p><ul class="s-ipa">${r[2].split(',').map(x => { const [a, b] = x.split(' '); return `<li><b>${a}</b>${b}</li>`; }).join('')}</ul>`).join(''),
  skills: d => `<ul class="s-skills">${d.rows.map((r, i) => `<li style="--c:${INK[i]}"><b>${LEVELS[i].id}</b><span>${r}</span></li>`).join('')}</ul>`,
};
function content() {   // what the pop-up says at this point of the deck, or nothing
  if (page === 1 && step > 0 && step < 6) { const i = step - 1, l = LEVELS[i], c = FIVEC[i], d = DETAIL[i], m = d.method;
    return { c: INK[i], g: i === 4 ? '#5E7FCB' : COLORS[i], kick: `<b>${l.lv}</b> ${l.name} ${zh(l.nz)}`, w: c.c, wz: c.zh, body: d.body, bz: d.bodyZh,
      tabs: [{ t: 'In class', z: '课堂学什么', kind: 'list', rows: d.learn }, { t: 'After this level', z: '学完能做到', kind: 'list', rows: d.gain }, ...(m ? [{ t: 'The method', z: '表达公式', kind: 'steps', how: m.how, rows: m.steps }] : [])] }; }
  if (page === 2 && step > 0 && step <= STOPS.length) { const s = STOPS[step - 1]; return { c: s.c[1], g: s.kind === 'final' ? '#5E7FCB' : s.c[0], kick: `<b>${s.n}</b> ${zh(s.nz)}`, w: s.w, wz: s.wz, body: s.body, bz: s.bz, tabs: s.tabs, long: 1 }; }
  return null;
}
function fill() {
  const d = content(); if (!d) return hide(); tab = Math.min(tab, d.tabs.length - 1); const T = d.tabs[tab];
  sheet.style.setProperty('--c', d.c); sheet.style.setProperty('--g', d.g); sheet.dataset.kind = T.kind;
  sheet.innerHTML = `<div class="s-side"><p class="l-kick">${d.kick}</p><p class="s-c${d.long ? ' s-c--long' : ''}">${d.w}${zh(d.wz)}</p><p class="s-body">${d.body}</p><p class="s-body zh">${d.bz}</p></div>
  <div class="s-main"><div class="s-tabs" role="tablist">${d.tabs.map((t, n) => `<button type="button" role="tab" data-tab="${n}" aria-selected="${n === tab}">${t.t}${zh(t.z)}</button>`).join('')}</div>
  <div class="s-pane" role="tabpanel">${DRAW[T.kind](T)}</div></div>
  <button type="button" class="s-x" data-close aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
}
function show(n) { if (busy || !content()) return; tab = n; if (!open) { from = document.activeElement; openAt = now; } open = true; fill(); B.classList.add('sheet-on'); sheet.setAttribute('aria-hidden', 'false'); sheet.focus({ preventScroll: true }); }
function hide() { if (!open) return; open = false; B.classList.remove('sheet-on'); sheet.setAttribute('aria-hidden', 'true'); if (from && from.blur) from.blur(); sheet.blur(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-open],[data-tab],[data-close]'); if (!b) return; if (b.dataset.open) show(+b.dataset.open); else if (b.dataset.tab) { tab = +b.dataset.tab; fill(); sheet.focus({ preventScroll: true }); } else hide(); });

/* ---------- navigation ---------- */
function paint() {
  B.dataset.page = page; B.dataset.step = step; B.dataset.tone = PAGES[page].tone;
  $$('.page').forEach((el, i) => { el.classList.toggle('on', i === page);
    el.querySelectorAll('[data-from]').forEach(c => { const f = +c.dataset.from, t = c.dataset.to ? +c.dataset.to : 99; c.classList.toggle('in', i === page && step >= f && step <= t); }); });
  $$('#pages button').forEach((b, i) => { b.classList.toggle('on', i === page); b.style.setProperty('--f', i < page ? 1 : i > page ? 0 : (step + 1) / PAGES[i].steps); });
  $$('#lvNav button,#rdNav button').forEach(b => { b.classList.toggle('done', step >= +b.dataset.s); b.classList.toggle('on', step === +b.dataset.s); });
  $('#prev').disabled = !page && !step; $('#next').disabled = page === PAGES.length - 1 && step === PAGES[page].steps - 1;
  if (open) fill();
  try { history.replaceState(null, '', `#${page + 1}-${step}`); } catch (e) { /* file:// in some browsers */ }
}
const veil = { a: 0, dir: 0, then: null, col: new THREE.Color() };
function go(p, s) {
  p = Math.max(0, Math.min(PAGES.length - 1, p)); s = Math.max(0, Math.min(PAGES[p].steps - 1, s));
  if (busy || (p === page && s === step)) return;
  if (p === page) { step = s; paint(); return; }
  hide(); busy = true; B.classList.add('leaving'); $$('.page').forEach(e => e.querySelectorAll('.in').forEach(c => c.classList.remove('in')));
  veil.col.set(PAGES[p].tone === 'light' ? '#F4F6FB' : '#0A1A40').convertLinearToSRGB(); veil.dir = 1;
  veil.then = () => { page = p; step = s; snap = true; size(); paint(); busy = false; B.classList.remove('leaving'); };
}
// with the pop-up open, next and back walk through its tabs and then close it, so a clicker is enough
const walk = d => { if (tab + d < 0 || tab + d >= content().tabs.length) hide(); else { tab += d; fill(); } };
const next = () => open ? walk(1) : step < PAGES[page].steps - 1 ? go(page, step + 1) : page < PAGES.length - 1 && go(page + 1, 0);
const prev = () => open ? walk(-1) : step ? go(page, step - 1) : page && go(page - 1, PAGES[page - 1].steps - 1);
$('#next').onclick = next; $('#prev').onclick = prev;
$$('#lvNav button').forEach(b => b.onclick = () => go(1, +b.dataset.s)); $$('#rdNav button,#stops button').forEach(b => b.onclick = () => go(2, +b.dataset.s));
$('#tryA').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(2, +b.dataset.go); };
const world = () => page === 1 ? rings : page === 2 ? road : null;   // the 3D scene of this page, if it has one
$$('#pages button').forEach(b => b.onclick = () => go(+b.dataset.p, 0));
$('#lang').onclick = () => { const e = R.classList.toggle('en'); try { localStorage.setItem('touch_motion_lang', e ? 'en' : 'zh'); } catch (x) { /* private mode */ } if (rings) { rings.relabel(); road.relabel(); } };
try { if (localStorage.getItem('touch_motion_lang') === 'en') R.classList.add('en'); } catch (x) { /* private mode */ }
$('#full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (R.requestFullscreen) R.requestFullscreen().catch(() => {}); };
if (!R.requestFullscreen) $('#full').hidden = true;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onBtn = document.activeElement && document.activeElement.tagName === 'BUTTON';
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !onBtn)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Escape') hide(); else if (e.key === 'Enter' && !onBtn) (open ? hide() : show(0));
  else if (e.key === 'Home') go(0, 0); else if (e.key === 'f' || e.key === 'F') $('#full').click();
});

/* ---------- pointer: move the light, turn the steps, tap a step or tap for next ---------- */
const letGo = () => { if (rings) rings.st.grab = road.st.grab = false; };
const ptr = { x: .5, y: .4, last: -99, down: null };
addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.last = now;
  if (ptr.down) { const dx = e.clientX - ptr.down.lx, dy = e.clientY - ptr.down.ly; ptr.down.lx = e.clientX; ptr.down.ly = e.clientY; ptr.down.dist += Math.abs(dx) + Math.abs(dy); if (world() && !open) world().drag(dx, dy); } });
addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a,#sheet')) return; ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.last = now; ptr.down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, dist: 0 }; if (world()) world().st.grab = true; });
addEventListener('pointerup', e => { const d = ptr.down; ptr.down = null; letGo(); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (open) { if (d.dist < 10) hide(); return; }
  if (d.dist < 10) { const wd = world(); if (wd) { const i = wd.pick(ptr.x * 2 - 1, 1 - ptr.y * 2); if (i >= 0) return i + 1 === step ? show(0) : go(page, i + 1); } next(); }
  else if (!page && e.pointerType !== 'mouse' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) (dx < 0 ? next : prev)(); });
addEventListener('pointercancel', () => { ptr.down = null; letGo(); });

/* ---------- drawing ---------- */
let gl, pics, rings, road, now = 0, snap = true, W = 1, H = 1, quality = 1;
const tags = $$('#stops button');
const still = matchMedia('(prefers-reduced-motion:reduce)');
const damp = (a, b, k, dt) => snap ? b : a + (b - a) * (1 - Math.exp(-k * dt));
const cam = { x: .5, y: .5, z: 1 }, spot = { x: .3, y: .4 }, par = { x: 0, y: 0 };
const veilMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { c: { value: veil.col }, a: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 c;uniform float a;void main(){gl_FragColor=vec4(c,a);}' });
const veilScene = new THREE.Scene(); { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veilMat); m.frustumCulled = false; veilScene.add(m); }
function size() { W = innerWidth; H = innerHeight; if (!gl) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, page ? 2 : 1.5) * quality); gl.setSize(W, H, false); }
addEventListener('resize', size);


function frame(ms) {
  requestAnimationFrame(frame); if (open && now - openAt > 1.6 && !veil.dir && ++skip % 3) return;   // calm behind the pop-up: a third of the frames
  draw(ms / 1000);
}
let prevT = 0, slow = 0, skip = 0;
function draw(t) {
  const raw = t - prevT, dt = Math.min(.05, Math.max(.001, raw)); prevT = t; now = t;
  if (open) slow = 0; else if (raw > .034 && raw < .3) { if (++slow > 90 && quality > .6) { quality *= .8; slow = 0; size(); } } else if (slow > 0) slow -= .5;
  if (veil.dir) { veil.a += veil.dir * dt / (veil.dir > 0 ? .5 : .95); if (veil.a >= 1) { veil.a = 1; veil.dir = -1; veil.then(); } else if (veil.a <= 0) { veil.a = 0; veil.dir = 0; } }
  const port = W <= 760 || W / H < .8, asp = W / H, I = pics.aspect, T = still.matches ? 0 : t;
  if (page === 1) { rings.update(T, dt, step, W, H, snap); gl.render(rings.scene, rings.cam); }
  else if (page === 2) { road.update(T, dt, step, W, H, snap, tags); gl.render(road.scene, road.cam); }
  else {
    const pic = pics.su, sx = asp > I ? 1 : asp / I, sy = asp > I ? I / asp : 1, z = step === 2 ? 1.2 : step === 1 ? 1.05 : 1;
    let tx = port ? .71 : step === 2 ? .56 : .5, ty = step === 2 ? .47 : .5; const dy = port ? (step === 2 ? -.17 : -.115) : 0;
    const hx = sx / z / 2, hy = sy / z / 2; tx = Math.min(1 - hx, Math.max(hx, tx)); ty = Math.min(1 - hy, Math.max(hy, ty)) + dy;
    const k = .9; cam.x = damp(cam.x, tx, k, dt); cam.y = damp(cam.y, ty, k, dt); cam.z = damp(cam.z, z, k, dt);
    const idle = t - ptr.last > 3.5, live = still.matches ? 0 : 1;
    par.x = damp(par.x, idle ? Math.sin(T * .25) * .3 : ptr.x - .5, 2.2, dt); par.y = damp(par.y, idle ? 0 : ptr.y - .5, 2.2, dt);
    const spx = sx / cam.z, spy = sy / cam.z;
    pic.uC.value.set(Math.min(1 - spx / 2, Math.max(spx / 2, cam.x)), cam.y); pic.uSpan.value.set(spx, spy);
    gl.getDrawingBufferSize(pic.uRes.value); pic.uTime.value = T % 1000; pic.uAsp.value = asp;
    const man = (.71 - pic.uC.value.x) / spx + .5, wander = .5 + .5 * Math.sin(T * .42 - 1.2), title = port ? .5 : .24;
    spot.x = damp(spot.x, idle ? title + (man - title) * wander : ptr.x, idle ? 1.4 : 7, dt); spot.y = damp(spot.y, idle ? (port ? .27 : .44) + (port ? .22 : .03) * wander : ptr.y, idle ? 1.4 : 7, dt);
    pic.uPtr.value.set(spot.x, spot.y); pic.uLit.value = damp(pic.uLit.value, step ? 1 : 0, 1.5, dt); pic.uPar.value.set(par.x * .012 * live, par.y * .008 * live);
    gl.render(pics.stage, pics.cam);
  }
  if (veil.a > 0) { const e = veil.a * veil.a * (3 - 2 * veil.a); veilMat.uniforms.a.value = e; gl.autoClear = false; gl.render(veilScene, pics.cam); gl.autoClear = true; }
  snap = false;
}

(async () => {
  const m = /^#([123])-(\d+)$/.exec(location.hash); if (m) { page = +m[1] - 1; step = Math.min(+m[2], PAGES[page].steps - 1); }
  gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, stencil: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  pics = await makePictures(stageSrc); await document.fonts.load('600 80px Sora', 'Level').catch(() => {}); rings = makeSteps(gl); road = (LOOKS[TRY] || makeRoad)(gl, rings.scene.environment); size(); gl.compile(rings.scene, rings.cam); gl.compile(road.scene, road.cam);
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  requestAnimationFrame(t => { prevT = t / 1000; paint(); frame(t); });
})();
// used by the checks only: show any state at once and draw it
window.motion = { show(p, s, t = 6) { page = p; step = s; veil.a = veil.dir = 0; busy = false; snap = true; size(); paint(); prevT = t; draw(t); draw(t + .02); }, info: () => ({ page, step, quality }) };
