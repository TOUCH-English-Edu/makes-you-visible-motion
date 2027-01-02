// The 3D layer under the deck's own cards and steps. One unit is 100 screen pixels and the lens looks straight ahead
// (only shifted), so everything at z = 0 lands exactly on the page element it belongs to.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
export const RED = '#E0303B';

export function makeRenderer() {
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.04;
  gl.domElement.className = 'm3-canvas'; gl.domElement.setAttribute('aria-hidden', 'true');
  const env = new RoomEnvironment(), pm = new THREE.PMREMGenerator(gl); const environment = pm.fromScene(env, .04).texture; env.dispose(); pm.dispose();
  return { gl, environment };
}

export function makeWorld(environment) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); scene.environment = environment; scene.environmentIntensity = .7;
  const sun = new THREE.DirectionalLight('#fff', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: '#0E2456', opacity: .24 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.155, 48, 48), new THREE.MeshPhysicalMaterial({ color: RED, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 })); ball.castShadow = true; scene.add(ball);
  return { scene, cam, ball, floor,
    lens(W, H, eye, D) { const n = .5, f = 120, s = n / D; cam.position.set(W / 2, eye, D); cam.projectionMatrix.makePerspective(-W / 2 * s, W / 2 * s, (H - eye) * s, -eye * s, n, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); },
    light(W, H, depth) { sun.position.set(W / 2 - 4, H + 9, 7); sun.target.position.set(W / 2, 0, -depth / 2); const r = Math.hypot(W, depth, H) / 2 + 1; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); } };
}

/* ---------- the learning system: a road that runs through the feet of the deck's cards ---------- */
export function makeRoad(environment) {
  const w = makeWorld(environment), group = new THREE.Group(); w.scene.add(group);
  let P = [], U = [], curve = null, key = '', bases = [], g = .2; const prog = { value: 0 }, at = new THREE.Vector3();
  const free = () => { group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); group.clear(); };
  const lathe = (R, h, e = .035) => { const p = [new THREE.Vector2(0, 0), new THREE.Vector2(R, 0)]; for (let k = 0; k <= 8; k++) { const q = k / 8 * Math.PI / 2; p.push(new THREE.Vector2(R - e + Math.cos(q) * e, h - e + Math.sin(q) * e)); } p.push(new THREE.Vector2(0, h)); return new THREE.LatheGeometry(p, 72); };
  return {
    ...w, prog,
    // feet: where each card touches the ground, in units from the bottom left; cards: their width and height; colors: their own colours
    layout(W, H, feet, colors, size) {
      const k = [W, H, size.w, size.h, ...feet.flat(), ...colors].map(v => typeof v === 'number' ? v.toFixed(2) : v).join(); if (k === key) return false; key = k;
      free(); g = Math.min(...feet.map(f => f[1])); const top = Math.max(...feet.map(f => f[1])), eye = top + Math.max(3.2, (top - g) * .55), D = (eye - g) / .5;
      w.lens(W, H, eye, D); w.floor.position.y = g;
      P = feet.map(([x, y]) => { const s = (eye - y) / (eye - g); return new THREE.Vector3(W / 2 + (x - W / 2) / s, g, D - D / s); });
      w.light(W, H, -Math.min(...P.map(p => p.z))); const dir = P.length > 1 && Math.abs(P[1].x - P[0].x) < 4 ? Math.sign(P[1].x - P[0].x) || 1 : 1;
      const start = new THREE.Vector3(P[0].x - dir * 1.5, g, P[0].z + .12);
      curve = new THREE.CatmullRomCurve3([start, ...P], false, 'catmullrom', .42); curve.arcLengthDivisions = 700;
      U = P.map(p => { let b = 0, bd = 1e9; for (let i = 0; i <= 1600; i++) { const d = curve.getPointAt(i / 1600, at).distanceToSquared(p); if (d < bd) { bd = d; b = i / 1600; } } return b; });
      const C = colors.map(c => new THREE.Color(c).lerp(new THREE.Color('#fff'), .12)), geo = new THREE.TubeGeometry(curve, 520, .25, 16), n = geo.attributes.position.count, c = new Float32Array(n * 3), al = new Float32Array(n), m = new THREE.Color();
      for (let i = 0; i < n; i++) { const u = geo.attributes.uv.getX(i); let j = 0; while (j < P.length - 2 && u > U[j + 1]) j++; if (P.length > 1) m.copy(C[j]).lerp(C[j + 1], THREE.MathUtils.smoothstep(u, U[j], U[j + 1])); else m.copy(C[0]); c.set([m.r, m.g, m.b], i * 3); al[i] = u; }
      geo.translate(0, -g, 0); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('along', new THREE.BufferAttribute(al, 1));
      const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, clearcoat: .6, clearcoatRoughness: .25 });
      mat.onBeforeCompile = sh => { sh.uniforms.uProg = prog; sh.vertexShader = 'attribute float along; varying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA=along;');
        sh.fragmentShader = 'varying float vA; uniform float uProg;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),smoothstep(uProg-.006,uProg+.006,vA));'); };
      mat.customProgramCacheKey = () => 'deckroad';
      const road = new THREE.Mesh(geo, mat); road.scale.y = .3; road.position.y = g + .03; road.castShadow = road.receiveShadow = true; group.add(road);
      bases = P.map((p, i) => { const b = new THREE.Group(); b.position.copy(p); [[.47, .1, 0], [.34, .17, .3]].forEach(([R, h, t]) => { const q = new THREE.Mesh(lathe(R, h), new THREE.MeshPhysicalMaterial({ color: C[i].clone().lerp(new THREE.Color('#fff'), t), roughness: .32, clearcoat: .8, clearcoatRoughness: .15 })); q.castShadow = q.receiveShadow = true; b.add(q); });
        group.add(b); return b; });
      return true;
    },
    stop: i => U[i] ?? 0,
    draw(u, t, lit, rise) { if (!curve) return; prog.value = lit; curve.getPointAt(Math.min(1, Math.max(0, u)), at);
      let y = .1; bases.forEach((b, i) => { const s = .25 + .75 * rise[i]; b.scale.set(s, s, s); const d = Math.hypot(at.x - P[i].x, at.z - P[i].z); y = Math.max(y, .1 + .08 * (1 - THREE.MathUtils.smoothstep(d, .28, .56))); });
      w.ball.position.set(at.x, g + y + .155, at.z); w.ball.rotation.z = -u * 60; },
  };
}

/* ---------- the levels: a solid body behind each of the deck's own steps, a ball on top, one more ring per level ---------- */
const DEPTH = 1.05, RING = [.3, .46, .62, .78, .94];
export function makeStairs(environment) {
  const w = makeWorld(environment), steps = []; let key = ''; w.floor.material.opacity = .16;
  const rings = RING.map((r, i) => { const grp = new THREE.Group(); [-.045, 0, .045].forEach(o => { const m = new THREE.Mesh(new THREE.TorusGeometry(r + o, .0085, 8, 120), new THREE.MeshPhysicalMaterial({ roughness: .4 })); m.rotation.x = Math.PI / 2; grp.add(m); }); grp.visible = false; w.scene.add(grp); return grp; });
  return {
    ...w, rings,
    layout(W, H, boxes) {   // boxes: [left, bottom, width, height, colour]
      const k = [W, H, ...boxes.flat()].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(); if (k === key) return false; key = k;
      const top = Math.max(...boxes.map(b => b[1] + b[3])), base = Math.min(...boxes.map(b => b[1])); w.lens(W, H, top + 2.5, 8.5); w.floor.position.y = base; w.light(W, H, DEPTH);
      boxes.forEach(([x, y, bw, bh, col], i) => { let s = steps[i];
        if (!s || s.bw !== bw) { if (s) { w.scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); } const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col).lerp(new THREE.Color('#fff'), .2), roughness: .34, clearcoat: .7, clearcoatRoughness: .2 })); m.castShadow = m.receiveShadow = true; w.scene.add(m); s = steps[i] = { m, bw, bh: 0 }; }
        if (Math.abs(s.bh - bh) > .004) { s.m.geometry.dispose(); s.m.geometry = new RoundedBoxGeometry(bw, bh, DEPTH, 5, .17); s.bh = bh; }
        s.m.position.set(x + bw / 2, y + bh / 2, -DEPTH / 2 - .01); s.x = x + bw / 2; s.top = y + bh; s.col = col; });
      return true;
    },
    top: i => steps[i],
    draw(pos, i, t, show) { w.ball.position.set(pos.x, pos.y, -DEPTH * .5);
      rings.forEach((r, n) => { const s = show[n]; r.visible = s > .02; if (!r.visible) return; r.position.set(pos.x, pos.y - .02 + Math.sin(t * 1.3 - n * .7) * .018, -DEPTH * .5); r.scale.setScalar(s); r.children.forEach(c => c.material.color.set(steps[n] ? steps[n].col : RED)); }); },
  };
}
