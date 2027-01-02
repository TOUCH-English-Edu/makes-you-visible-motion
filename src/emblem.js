// The little picture at the top of each pop-up, built as a real object. It follows the deck's own drawing exactly:
// mirrors 1, 2, 3 have one, two, three glass arcs; stages 1, 2, 3 have one, two, three steps; the system is a line of
// connected points; the last one is the medal. What to build is read from the drawing itself, so a change there is followed.
import * as THREE from 'three';
import { damp, makeRenderer } from './scene.js';

const S = .1, V = (x, y, z = 0) => new THREE.Vector3((x - 120) * S, (79 - y) * S, z);   // the drawing is 240 x 158
let sheenTex; const sheen = () => { if (sheenTex) return sheenTex; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 90, 512, 420);
  [[0, .95], [.16, .55], [.3, .1], [.4, .05], [.47, .75], [.55, .8], [.58, .08], [.63, .42], [.67, .05], [1, .2]].forEach(([k, a]) => g.addColorStop(k, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 512, 512); sheenTex = new THREE.CanvasTexture(c); sheenTex.colorSpace = THREE.SRGBColorSpace; return sheenTex; };
const shiny = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .2, clearcoat: 1, clearcoatRoughness: .1, ...o });
const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = shadow; return o; };

function disc(R, h, e) { const p = [new THREE.Vector2(0, 0), new THREE.Vector2(R - e * .5, 0)]; for (let k = 0; k <= 10; k++) { const q = k / 10 * Math.PI / 2; p.push(new THREE.Vector2(R - e + Math.cos(q) * e, h - e + Math.sin(q) * e)); } p.push(new THREE.Vector2(0, h)); return new THREE.LatheGeometry(p, 96); }
function person(r) {   // the same figure: a pearl disc with a head and shoulders, now with volume
  const g = new THREE.Group(), coin = mesh(disc(r, r * .3, r * .15), shiny('#F4F8FD', { roughness: .28 })); coin.rotation.x = Math.PI / 2; g.add(coin);
  const navy = () => new THREE.MeshPhysicalMaterial({ color: '#4B5D7E', roughness: .62, sheen: .5, sheenRoughness: .5, sheenColor: '#A9C0E8', envMapIntensity: .8 }), head = mesh(new THREE.SphereGeometry(r * .305, 40, 40), navy()); head.position.set(0, r * .25, r * .5); g.add(head);
  const sh = mesh(new THREE.SphereGeometry(r * .5, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), navy()); sh.scale.set(1, .98, .5); sh.position.set(0, -r * .64, r * .36); g.add(sh);
  const cap = mesh(new THREE.CircleGeometry(r * .5, 48), navy()); cap.rotation.x = Math.PI / 2; cap.scale.y = .5; cap.position.copy(sh.position); g.add(cap); return g;
}
function build(svg, accent) {
  const root = new THREE.Group(), parts = [], add = (o, delay, kind = 'pop') => { root.add(o); parts.push({ o, delay, kind, v: 0, p: o.position.clone() }); return o; }, blue = new THREE.Color(accent);
  const radii = [...svg.querySelectorAll('.m1arc')].map(a => +(/A\s*([\d.]+)/.exec(a.getAttribute('d')) || [0, 58])[1]).sort((a, b) => a - b);
  const core = svg.querySelector('.m1core circle, .lsnet-core circle, .fbcore circle'), num = (e, k) => +e.getAttribute(k), at = core ? [num(core, 'cx'), num(core, 'cy'), num(core, 'r')] : [120, 79, 30];
  let pitch = .1;
  if (svg.classList.contains('m1net')) {   // the system: the same route, as a glass tube with the light running along it
    const pts = []; svg.querySelectorAll('.lsnet-link').forEach(p => { const L = p.getTotalLength(); for (let i = pts.length ? 1 : 0; i <= 24; i++) { const q = p.getPointAtLength(L * i / 24); pts.push(V(q.x, q.y)); } });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .1); add(mesh(new THREE.TubeGeometry(curve, 240, .2, 14), shiny('#8CC4F2', { roughness: .12 })), 0, 'fade');
    const run = mesh(new THREE.SphereGeometry(.34, 24, 24), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), false); add(run, .5); run.userData.curve = curve;
    svg.querySelectorAll('.lsnet-dot').forEach((c, i) => add(mesh(new THREE.SphereGeometry(.62, 36, 36), shiny('#fff')), .15 + i * .2).position.copy(V(num(c, 'cx'), num(c, 'cy'), .05)));
    parts.forEach(p => p.p.copy(p.o.position));
  } else if (svg.querySelector('.fbring')) {   // the last step: three rings around the medal
    const gold = o => shiny('#E3B34C', { metalness: .35, roughness: .2, ...o });
    svg.querySelectorAll('.fbring').forEach((c, i) => { const r = num(c, 'r') * S, g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(r, .15, 16, 120), shiny(i === 1 ? '#F2D692' : '#fff'))); g.position.z = -.5 - (2 - i) * .7; add(g, .15 + (2 - i) * .15, 'ring'); g.userData.n = i; });
    const m = new THREE.Group(); [-1, 1].forEach(s => { const sp = new THREE.Shape(); sp.moveTo(-.42, 0); sp.lineTo(.42, 0); sp.lineTo(.42, -2); sp.lineTo(0, -1.55); sp.lineTo(-.42, -2); const q = mesh(new THREE.ExtrudeGeometry(sp, { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }), shiny('#E0303B')); q.position.set(s * .62, -1.1, -.3); q.rotation.z = s * .24; m.add(q); });
    const d = mesh(disc(1.95, .55, .2), gold()); d.rotation.x = Math.PI / 2; m.add(d); const rim = mesh(new THREE.TorusGeometry(1.5, .1, 12, 80), gold({ color: '#F6D27A' })); rim.position.z = .55; m.add(rim);
    const t = new THREE.CatmullRomCurve3([[-.68, .02], [-.22, -.45], [.72, .55]].map(([x, y]) => new THREE.Vector3(x, y, .66)), false, 'catmullrom', 0); m.add(mesh(new THREE.TubeGeometry(t, 40, .15, 12), shiny('#fff'))); m.position.copy(V(at[0], at[1] - 2, .2)); add(m, .1);
  } else if (svg.parentNode.classList.contains('m1vis--down')) {   // the stage: one step more each time
    pitch = .42; root.position.y = 1.5; const H = .95; radii.forEach((r, i) => { const R = r * S * .98, g = new THREE.Group(); g.add(mesh(disc(R, H, .18), shiny(new THREE.Color('#fff').lerp(blue, .07 + i * .1), { roughness: .3 }))); const e = mesh(new THREE.TorusGeometry(R - .32, .055, 10, 140), shiny(blue.clone().lerp(new THREE.Color('#fff'), .25)), false); e.rotation.x = Math.PI / 2; e.position.y = H + .01; g.add(e); g.position.set(0, -2.1 - i * H, -.2); add(g, .1 + (radii.length - 1 - i) * .16, 'rise'); });
  } else {   // the mirror: glass arcs standing behind each other
    radii.forEach((r, i) => { const R = r * S, sh = new THREE.Shape(); sh.absarc(0, 0, R, 0, Math.PI, false); sh.lineTo(R, 0); const g = new THREE.Group();
      const pane = mesh(new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 4, curveSegments: 90 }), new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#DCE9F8').lerp(blue, .06 + i * .08), metalness: .12, roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5, transparent: true, opacity: .58 - i * .1, depthWrite: false }), false); pane.renderOrder = -i * 2; g.add(pane);
      const lit = new THREE.Mesh(new THREE.CircleGeometry(R, 90, 0, Math.PI), new THREE.MeshBasicMaterial({ map: sheen().clone(), transparent: true, opacity: .85 - i * .15, depthWrite: false, toneMapped: false })); lit.position.z = .36; lit.renderOrder = -i * 2 + 1; g.add(lit); g.userData.lit = lit.material.map;
      const rim = mesh(new THREE.TorusGeometry(R + .06, .13, 14, 140, Math.PI), shiny('#fff', { metalness: .2, roughness: .1 })); rim.position.z = .12; g.add(rim); const bar = mesh(new THREE.CapsuleGeometry(.11, R * 2 + .1, 6, 12), shiny('#fff', { metalness: .2, roughness: .1 })); bar.rotation.z = Math.PI / 2; bar.position.z = .12; g.add(bar);
      g.position.copy(V(120, 108, -1.1 - i * 1.25)); add(g, .12 + i * .2, 'rise'); });
  }
  if (!svg.querySelector('.fbring')) { const g = person(at[2] * S); g.position.copy(V(at[0], at[1], .5)); if (pitch > .3) g.position.set(0, 1.35, .2); add(g, 0); g.userData.face = pitch; }
  return { root, parts, pitch };
}

export function makeEmblem(focus, calm) {
  const body = focus.querySelector('#sysFocusBody'), card = focus.querySelector('.focus-card'); if (!body || !card) return;
  let R; try { R = makeRenderer(); } catch (e) { return; } const { gl } = R, cv = gl.domElement; cv.className = 'm3-emblem';
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 1, 120), turn = new THREE.Group(); scene.environment = R.environment; scene.environmentIntensity = .75; scene.add(turn); cam.position.z = 53;
  const sun = new THREE.DirectionalLight('#fff', 2.1); sun.position.set(-7, 14, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.normalBias = .03; sun.shadow.bias = -.0006; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 50 }); scene.add(sun);
  let now = null, vis = null, t0 = 0, prev = 0, px = 0, py = 0, rx = 0, ry = 0, w = 0, still = 0;
  const free = () => { if (now) { now.root.traverse(o => { if (o.geometry) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); turn.remove(now.root); now = null; } };
  const attach = () => { const v = body.querySelector('.mhero .m1vis'); if (v === vis) return; free(); vis = v; const svg = v && v.querySelector('svg'); if (!svg) return;
    now = build(svg, getComputedStyle(v).getPropertyValue('--c').trim() || '#2A5BD7'); turn.add(now.root); v.appendChild(cv); v.classList.add('has-3d'); v.classList.toggle('m3-net', svg.classList.contains('m1net')); t0 = 0; w = 0; still = 0; };
  new MutationObserver(attach).observe(body, { childList: true, subtree: true }); attach();
  focus.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); px = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); py = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); });
  const back = k => { const c = 1.5; return k >= 1 ? 1 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const f = function frame(ms) {   // called by the page's own loop
    const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - prev)); prev = t;
    if (!now || !vis.isConnected || !focus.classList.contains('open') || card.scrollTop > 330) return; if (calm() && still > 2) return; still++;
    const b = cv.getBoundingClientRect(), cw = cv.clientWidth, ch = cv.clientHeight; if (!b.width || !cw) return;
    if (cw !== w) { w = cw; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix(); }
    t0 += dt; const quiet = calm(), T = quiet ? 9 : t0;
    ry = damp(ry, px * .34 + Math.sin(t0 * .6) * .1, 4, dt); rx = damp(rx, py * .1 + Math.sin(t0 * .47) * .025, 4, dt); turn.rotation.set(now.pitch + (quiet ? 0 : rx), quiet ? 0 : ry, 0);
    now.parts.forEach(p => { const k = back(Math.min(1, Math.max(0, (T - p.delay) / .7))), o = p.o; o.visible = k > .01; o.scale.setScalar(Math.max(.001, p.kind === 'rise' || p.kind === 'pop' ? k : p.kind === 'fade' ? 1 : .6 + .4 * k));
      if (p.kind === 'rise') o.position.y = p.p.y - (1 - k) * 1.2; if (o.userData.face) o.rotation.x = -turn.rotation.x * .8; if (p.kind === 'ring' && !quiet) o.rotation.set(Math.sin(t0 * .5 + o.userData.n) * .22, Math.cos(t0 * .42 + o.userData.n * 1.3) * .26, 0);
      if (o.userData.lit) o.userData.lit.offset.x = -turn.rotation.y * .55;
      if (o.userData.curve) o.position.copy(o.userData.curve.getPointAt((t0 * .22) % 1)); });
    gl.render(scene, cam); f.n = (f.n || 0) + 1; f.t = t0;
  };
  return f;
}
