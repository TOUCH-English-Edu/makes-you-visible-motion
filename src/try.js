// Three looks for the learning system page, for Marco to compare (?try=a, b or c). Navigation, wording and pop-ups are shared.
//  a  his original glass cards on the colour veil, set in motion    b  the familiar steps    c  the glass cards along a 3D road
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STOPS } from './road-data.js';
import { makeRoad } from './road.js';
import { makeVeil } from './steps.js';

const zh = t => `<span class="zh">${t}</span>`, N = STOPS.length;
export const HUE = [['#2E9E50', '#1F7D3C'], ['#2A5BD7', '#2A5BD7'], ['#7C5CFF', '#6243E0'], ['#E6A81E', '#8A6200'], ['#1F9FE6', '#1276B5'], ['#14A2B8', '#0E7A8B'], ['#3B6FE0', '#2F5BC4'], ['#E0303B', '#C2242E']];   // the original deck's step colours
const STEP = [['#EBB12A', '#8A6200'], ['#8DB13C', '#5A771B'], ['#2E9E50', '#1F7D3C'], ['#22A2A0', '#14787A'], ['#1F9FE6', '#1276B5'], ['#E8472B', '#B83A22'], ['#B53A48', '#A23341'], ['#15335E', '#15335E']];   // look b: the five level colours, with a step between them
export const hues = look => look === 'b' ? STEP : HUE;
export const ICON = ['M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 21a7 7 0 0 1 14 0', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16.4 12a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 0 1 8.8 0M12.7 12a.7.7 0 1 1-1.4 0 .7.7 0 0 1 1.4 0', 'M4 9v6h4l5 4V5L8 9H4ZM17 9.5a4 4 0 0 1 0 5', 'M12 6c-1.9-1.3-4.2-2-7-2v13c2.8 0 5.1.7 7 2 1.9-1.3 4.2-2 7-2V4c-2.8 0-5.1.7-7 2ZM12 6v13',
  [[3.5, 3.5], [13, 3.5], [3.5, 13], [13, 13]].map(([x, y]) => `M${x + 2} ${y}h3.5a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2h-3.5a2 2 0 0 1-2-2v-3.5a2 2 0 0 1 2-2Z`).join(''), 'M7 4h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9 4V3h6v1M9 13l2 2 4-4', 'M3 17l6-6 4 4 7-7M14 8h7v7', 'M7 4h10v4a5 5 0 0 1-10 0V4ZM7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3M9 18h6M10 21h4M12 13v5'];
const svg = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg>`;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const GLOW = ['#F2C04E', '#58B878', '#58B0F0', '#F2876E', '#5B72B8'];

/* ---------- a: the original cards ---------- */
const POS = [[7, 80], [19, 50], [32, 72], [44.5, 37], [57, 64], [69, 29], [81, 57], [93, 20]];
function cards() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 10), { gu, mesh } = makeVeil(GLOW); scene.add(mesh);
  const box = document.querySelector('#tryA'); box.innerHTML = `<svg class="ta-road" aria-hidden="true"><path class="ta-p"/><path class="ta-l"/></svg><i class="ta-ball"></i>` + STOPS.map((s, i) => `<button type="button" class="ta-card" data-go="${i + 1}" style="--h:${HUE[i][0]}"><span class="ta-ic">${svg(i)}</span><b>${s.n}</b>${zh(s.nz)}</button>`).join('');
  const panels = document.querySelector('#tryPanels'); panels.innerHTML = STOPS.map((s, i) => `<div class="ta-panel" style="--h:${HUE[i][0]};--c:${HUE[i][1]}"><span class="ta-ic">${svg(i)}</span>${s.tabs.map((t, n) => `<button type="button" data-open="${n}"><b>${t.t}</b>${zh(t.z)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`).join('')}</div>`).join('');
  const P = [...box.querySelectorAll('.ta-road path')], els = [...box.querySelectorAll('.ta-card')], pan = [...panels.children], ball = box.querySelector('.ta-ball'); let len = 1, at = [], key = '', last = -1, u = 0, from = 0, k = 1, look = .5;
  const lay = (w, h) => { const W = box.clientWidth, H = box.clientHeight, port = w / h < .8 || w <= 760; if (`${W} ${H}` === key) return; key = `${W} ${H}`; const q = POS.map((p, i) => port ? [(i % 2 ? 75 : 25) * W / 100, (9 + i * 11.8) * H / 100] : [p[0] * W / 100, p[1] * H / 100]);
    els.forEach((e, i) => { e.style.left = q[i][0] + 'px'; e.style.top = q[i][1] + 'px'; }); q.forEach((p, i) => { p[1] -= els[i].offsetHeight / 2 + 14; }); let d = `M${q[0]}`; const seg = [0]; q.slice(1).forEach((p, i) => { const a = q[i], m = (a[0] + p[0]) / 2; d += port ? `C${a[0]} ${(a[1] + p[1]) / 2} ${p[0]} ${(a[1] + p[1]) / 2} ${p}` : `C${m} ${a[1]} ${m} ${p[1]} ${p}`; P[0].setAttribute('d', d); seg.push(P[0].getTotalLength()); }); P[1].setAttribute('d', d); len = seg[N - 1]; at = seg.map(s => s / len); P[1].style.strokeDasharray = `${len} ${len}`; };
  return { scene, cam, st: {}, drag() {}, pick: () => -1, relabel() {}, update(t, dt, step, w, h, snap) {
    lay(w, h); const all = !step || step > N, i = Math.min(N, step) - 1, to = step ? at[i] : 0;
    if (last !== step) { from = u; k = snap ? 1 : 0; const old = last; last = step; els.forEach((e, n) => { e.classList.toggle('lit', !step || n <= i); }); box.classList.toggle('zoom', !all); if (!all) { const r = els[i]; box.style.transformOrigin = `${r.style.left} ${r.style.top}`; }
      pan.forEach((p, n) => { const on = !all && n === i; p.classList.toggle('on', on); if (on && !snap) { const b = p.getBoundingClientRect(), x = old > 0 && old <= N ? (step > old ? 70 : -70) : 0; p.animate(x ? [{ transform: `translate(${x}px,-50%)`, opacity: 0 }, { transform: 'translate(0,-50%)', opacity: 1 }] : [{ transform: 'translate(0,-50%) scale(.42)', opacity: 0 }, { transform: 'translate(0,-50%)', opacity: 1 }], { duration: 750, easing: 'cubic-bezier(.19,.8,.22,1)' }); void b; } }); }
    k = Math.min(1, snap ? 1 : k + dt / 1.5); u = from + (to - from) * ease(k); const p = P[0].getPointAtLength(u * len); ball.style.transform = `translate(${p.x}px,${p.y}px)`; P[1].style.strokeDashoffset = len * (1 - u);
    look = damp(look, all ? .5 : i / (N - 1), snap ? 1e4 : 1.6, dt); gu.uAsp.value = w / h;
    gu.uP.value.forEach((g, n) => { const x = .08 + n * .21; g.x = all ? damp(g.x, x, snap ? 1e4 : 1.6, dt) : damp(g.x, .62 + (n / 4 - look) * 1.15, snap ? 1e4 : 1.6, dt); g.y = (n % 2 ? .5 : .4) + Math.sin(t * .2 + n * 1.7) * .05; g.z = .3 * Math.max(1, w / h / 1.5); g.w = .74; });
  } };
}

/* ---------- b: the familiar steps ---------- */
function stairs(renderer, env) {
  const BW = 1.36, BD = 1.36, PITCH = 1.46, TOPS = STOPS.map((_, i) => 1.5 + i * .3), X = i => (i - (N - 1) / 2) * PITCH, LOW = .07, R = .19, clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)], PALE = new THREE.Color('#D5DDEE');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 160); scene.environment = env; scene.environmentIntensity = .62; const { gu, mesh: veil } = makeVeil(GLOW); scene.add(veil);
  const sun = new THREE.DirectionalLight('#fff', 2.3); sun.position.set(-4.5, 10, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6, near: 1, far: 28 }); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#0E2456', opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const COL = STEP.map(c => c[0]);
  const face = (i, cv) => { const g = cv.getContext('2d'), K = 400, F = '"Sora","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif', en = document.documentElement.classList.contains('en'); g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = g.strokeStyle = i ? '#fff' : '#3A2900';
    g.save(); g.translate(.13 * K, .13 * K); g.scale(.0125 * K, .0125 * K); g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICON[i])); g.restore();
    const words = STOPS[i].n.split(' '); let line = '', y = .62 * K; g.font = `600 ${.15 * K}px ${F}`; words.forEach(q => { const n = line ? line + ' ' + q : q; if (g.measureText(n).width > cv.width - .24 * K) { g.fillText(line, .13 * K, y); y += .18 * K; line = q; } else line = n; }); g.fillText(line, .13 * K, y); if (!en) { g.font = `500 ${.12 * K}px ${F}`; g.fillText(STOPS[i].nz, .13 * K, y + .19 * K); } };
  const B = TOPS.map((top, i) => { const bh = top + 1, g = new THREE.Group(), col = new THREE.Color(COL[i]); g.position.x = X(i); scene.add(g); const m = new THREE.Mesh(new RoundedBoxGeometry(BW, bh, BD, 6, .12), new THREE.MeshPhysicalMaterial({ color: col.clone(), roughness: .38, clearcoat: .55, clearcoatRoughness: .22, clippingPlanes: clip, clipShadows: true })); m.position.y = -bh / 2; m.castShadow = m.receiveShadow = true; m.userData.i = i; g.add(m);
    const cv = document.createElement('canvas'); cv.width = BW * 400; cv.height = Math.round(top * 400); face(i, cv); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const l = new THREE.Mesh(new THREE.PlaneGeometry(BW, top), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, clippingPlanes: clip, depthWrite: false })); l.position.set(0, -top / 2, BD / 2 + .004); g.add(l); return { g, m, l, col, cv, tex, y: top, on: 1 }; });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), new THREE.MeshPhysicalMaterial({ color: '#E0303B', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })); ball.castShadow = true; scene.add(ball);
  const st = { yaw: 0, pitch: 0, grab: false }, hop = { k: 1, step: -1, from: new THREE.Vector3(X(0) - 1.2, R, .2) }, to = new THREE.Vector3(), gp = new THREE.Vector3(), view = { x: 0, y: 1, d: 14, ox: 0, oy: 0, yaw: -.2, pitch: .25 }, ray = new THREE.Raycaster();
  return { scene, cam, st, relabel() { B.forEach((b, i) => { face(i, b.cv); b.tex.needsUpdate = true; }); }, drag(dx, dy) { st.yaw = Math.min(.8, Math.max(-.8, st.yaw - dx * .005)); st.pitch = Math.min(.7, Math.max(-.2, st.pitch + dy * .004)); },
    pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), cam); const h = ray.intersectObjects(B.map(b => b.m)).find(q => q.point.y >= 0); return h ? h.object.userData.i : -1; },
    update(t, dt, step, w, h, snap) { const port = w / h < .8 || w <= 760, all = !step || step > N, i = Math.min(N, step) - 1, k = snap ? 1e4 : 1, asp = w / h, half = Math.tan(Math.PI / 12);
      if (hop.step !== step) { hop.from.copy(ball.position); hop.step = step; hop.k = snap ? 1 : 0; } hop.k = Math.min(1, snap ? 1 : hop.k + dt / 1.05);
      B.forEach((b, n) => { const up = all || n <= i; b.y = damp(b.y, up ? TOPS[n] : LOW, 3.6 * k, dt); b.on = damp(b.on, up ? 1 : 0, 3.2 * k, dt); b.g.position.y = b.y; b.m.material.color.copy(PALE).lerp(b.col, .12 + .88 * b.on); b.l.material.opacity = b.on * b.on; });
      if (step) to.set(X(i), B[i].y + R, 0); else to.set(X(0) - 1.2, R, .2); const e = hop.k * hop.k * (3 - 2 * hop.k), mv = hop.from.distanceTo(to) > .05; ball.position.lerpVectors(hop.from, to, e); if (hop.k < 1 && mv) ball.position.y += Math.sin(Math.PI * hop.k) * .9;
      if (!st.grab) { st.yaw = damp(st.yaw, 0, 1.1, dt); st.pitch = damp(st.pitch, 0, 1.1, dt); }
      const v = all ? (port ? { x: .2, y: 1.6, d: 7 / (half * asp), ox: 0, oy: .16, yaw: -.6, pitch: .28 } : { x: .1, y: 1.55, d: Math.max(16, 6.7 / (half * asp)), ox: .012, oy: .15, yaw: -.16, pitch: .2 }) : (port ? { x: X(i), y: TOPS[i] - .1, d: Math.max(9.5, 1.5 / (half * asp)), ox: 0, oy: .2, yaw: -.3, pitch: .34 } : { x: X(i), y: TOPS[i] - .15, d: 8.3 * Math.max(1, 1.5 / asp), ox: .235, oy: .075, yaw: -.3, pitch: .3 });
      for (const q in v) view[q] = damp(view[q], v[q], 1.7 * k, dt); const yaw = view.yaw + st.yaw + Math.sin(t * .22) * .02, pitch = Math.max(.05, view.pitch + st.pitch); cam.aspect = asp; cam.position.set(view.x + Math.sin(yaw) * Math.cos(pitch) * view.d, view.y + Math.sin(pitch) * view.d, Math.cos(yaw) * Math.cos(pitch) * view.d); cam.lookAt(view.x, view.y, 0); cam.setViewOffset(w, h, -w * view.ox, -h * view.oy, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      gu.uAsp.value = asp; gu.uP.value.forEach((g, n) => { const q = n * 7 / 4, c = Math.round(q); gp.set((q - 3.5) * PITCH, TOPS[c] + Math.sin(t * .2 + n) * .15, -1.2).project(cam); g.x = gp.x * .5 + .5; g.y = gp.y * .5 + .5; g.z = 1.9 / (view.d * half * 2); g.w = damp(g.w, B[c].on * .52, 2.4 * k, dt); }); } };
}
export const LOOKS = { a: cards, b: stairs, c: (r, e) => makeRoad(r, e, { icons: ICON, hue: HUE, glow: GLOW }) };
