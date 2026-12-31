// The learning system as one road with eight stops. The same red ball (the learner) rolls from stop to stop
// and the road behind it lights up. Three mirrors show the learner to themselves: as they are, as they will be
// (with a full voice), and how far they have come. On the three stages the voice around the ball grows.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STOPS } from './road-data.js';
import { band, makeVeil } from './steps.js';

const WHITE = new THREE.Color('#fff'), N = STOPS.length, PITCH = 1.86, BALL = .19, MR = .66, FACE = -.15, ROAD = .055;
const P = STOPS.map((_, i) => new THREE.Vector3((i - (N - 1) / 2) * PITCH, 0, 2.5 - i * .71 + .4 * Math.sin(i * 1.25)));   // up and to the right, with a gentle bend
const UP = -Math.PI / 2 - Math.atan2(P[N - 1].z - P[0].z, P[N - 1].x - P[0].x);   // on a phone the road runs straight up the screen
const RADII = [.6, 1.08, 1.56, 2.04, 2.52], PALE = new THREE.Color('#DCE3F0');
const LIGHT = [[0, '#5DB9F4'], [2, '#F6C757'], [4, '#5FC07D'], [5, '#5DB9F4'], [7, '#8FA6E6']];   // which stop each soft light follows

export function makeRoad(renderer, environment, cards) {   // cards: glass cards instead of mirrors and stages (?try=c)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 160); scene.environment = environment; scene.environmentIntensity = .62;
  const { gu, mesh: veil } = makeVeil(cards ? cards.glow : LIGHT.map(l => l[1])); scene.add(veil);
  const sun = new THREE.DirectionalLight('#ffffff', 2.3); sun.position.set(-4.5, 10, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ color: '#0E2456', opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* ---------- the road ---------- */
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(P[0].x - 1.35, 0, P[0].z + .3), ...P], false, 'centripetal'); curve.arcLengthDivisions = 900;
  const at = new THREE.Vector3(), U = P.map(p => { let best = 0, bd = 9; for (let k = 0; k <= 2000; k++) { const d = curve.getPointAt(k / 2000, at).distanceTo(p); if (d < bd) { bd = d; best = k / 2000; } } return best; });
  const prog = { value: 0 };
  {
    const geo = new THREE.TubeGeometry(curve, 420, .16, 14), n = geo.attributes.position.count, c = new Float32Array(n * 3), al = new Float32Array(n), a = new THREE.Color(), b = new THREE.Color();
    for (let k = 0; k < n; k++) { const u = geo.attributes.uv.getX(k); let i = 0; while (i < N - 2 && u > U[i + 1]) i++; const f = THREE.MathUtils.smoothstep(u, U[i] + .035, U[i + 1] - .035);
      a.set(STOPS[i].c[0]); b.set(STOPS[i + 1].c[0]); a.lerp(b, f); c.set([a.r, a.g, a.b], k * 3); al[k] = u; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('along', new THREE.BufferAttribute(al, 1));
    const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .45, clearcoat: .4 });
    mat.onBeforeCompile = sh => { sh.uniforms.uProg = prog; sh.vertexShader = 'attribute float along; varying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA=along;');
      sh.fragmentShader = 'varying float vA; uniform float uProg;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.93),smoothstep(uProg-.004,uProg+.004,vA));'); };
    mat.customProgramCacheKey = () => 'road';
    const m = new THREE.Mesh(geo, mat); m.scale.y = .26; m.position.y = ROAD - .16 * .26; m.receiveShadow = m.castShadow = true; scene.add(m);
  }

  /* ---------- the stops ---------- */
  const round = (R, h, e = .045) => { const p = [new THREE.Vector2(0, 0), new THREE.Vector2(R, 0), new THREE.Vector2(R, .0015), new THREE.Vector2(R, .003)]; for (let k = 0; k <= 8; k++) { const q = k / 8 * Math.PI / 2; p.push(new THREE.Vector2(R - e + Math.cos(q) * e, h - e + Math.sin(q) * e)); } p.push(new THREE.Vector2(0, h)); return new THREE.LatheGeometry(p, 96); };
  const TIERS = { card: [[.3, .085]], mirror: [[.78, .15]], stage: [[.8, .13], [.58, .27]], system: [[.8, .15]], final: [[.84, .15], [.64, .32], [.44, .49]] };
  const normal = new THREE.Vector3(Math.sin(FACE), 0, Math.cos(FACE));
  const stops = STOPS.map((s, i) => {
    const grp = new THREE.Group(); grp.position.copy(P[i]); scene.add(grp); const paint = [], own = (geo, tint = 0) => { const col = new THREE.Color(s.c[0]).lerp(new THREE.Color(s.kind === 'final' ? '#5E7FCB' : '#fff'), tint);
      const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: col.clone(), roughness: .36, clearcoat: .55, clearcoatRoughness: .2 })); m.castShadow = m.receiveShadow = true; m.userData.i = i; paint.push([m.material, col]); grp.add(m); return m; };
    const kind = cards ? 'card' : s.kind, tiers = TIERS[kind]; tiers.forEach(([R, h], k) => own(round(R, h), k * .16));
    const o = { s, grp, paint, on: 1, up: 1, top: tiers[tiers.length - 1][1], flat: tiers[tiers.length - 1][0], u: U[i], pickable: [...grp.children] };

    if (cards) {
      const CW = 1.62, CH = 1.85, g = new THREE.Group(); g.position.set(0, .1, -.5); grp.add(g); o.rise = g; const cv = document.createElement('canvas'); cv.width = 852; cv.height = 972; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); m.position.y = CH / 2; m.renderOrder = 1; m.userData.i = i; g.add(m); o.pickable.push(m); o.card = { cv, tex, m };
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(CW * .9, .02), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; sh.position.y = .1; g.add(sh);
      o.draw = () => { const c = cv.getContext('2d'), en = document.documentElement.classList.contains('en'), F = '"Sora","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif', rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); }; c.clearRect(0, 0, 852, 972);
        let q = c.createLinearGradient(0, 0, 500, 972); q.addColorStop(0, 'rgba(255,255,255,.78)'); q.addColorStop(1, 'rgba(255,255,255,.46)'); rr(6, 6, 840, 960, 96); c.fillStyle = q; c.fill(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke();
        c.translate(0, -62); rr(256, 130, 340, 340, 92); q = c.createLinearGradient(256, 130, 520, 470); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, cards.hue[i][0] + '38'); c.fillStyle = q; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
        c.save(); c.translate(330, 204); c.scale(8, 8); c.lineWidth = 1.9; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = cards.hue[i][0]; c.stroke(new Path2D(cards.icons[i])); c.restore();
        c.textAlign = 'center'; c.fillStyle = '#0E2456'; c.font = `600 98px ${F}`; let line = '', y = 600; s.n.split(' ').forEach(t => { const n = line ? line + ' ' + t : t; if (c.measureText(n).width > 740) { c.fillText(line, 426, y); y += 108; line = t; } else line = n; }); c.fillText(line, 426, y); if (!en) { c.fillStyle = '#46557A'; c.font = `500 74px ${F}`; c.fillText(s.nz, 426, y + 106); } c.translate(0, 62); tex.needsUpdate = true; }; o.draw();
      return o;
    }
    if (s.kind === 'mirror') {   // the mirror only paints inside its own frame (stencil), so the reflection is cut by the frame
      const c = new THREE.Vector3(-Math.sin(FACE) * .44, o.top + MR + .02, -Math.cos(FACE) * .44), g = new THREE.Group(), g0 = new THREE.Group(); g0.position.set(c.x, o.top, c.z); g0.rotation.y = FACE; g.position.y = c.y - o.top; g0.add(g); grp.add(g0); o.rise = g0;
      const frame = own(new THREE.TorusGeometry(MR, .042, 20, 120)); g.add(frame);
      const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, stencilWrite: true, stencilRef: i + 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, uniforms: { on: { value: 1 } },
        vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec2 v; uniform float on; void main(){ vec3 c=mix(vec3(.70,.84,.97),vec3(.95,.98,1.),smoothstep(.05,.95,v.y)); float d=v.x+v.y*.55; c=mix(c,vec3(1.),.5*(smoothstep(.98,1.0,d)-smoothstep(1.12,1.14,d))+.35*(smoothstep(1.17,1.19,d)-smoothstep(1.22,1.24,d)));
          gl_FragColor=vec4(mix(vec3(.90,.92,.96),c,on),1.); }` });
      const glass = new THREE.Mesh(new THREE.CircleGeometry(MR, 96), gm); glass.renderOrder = 1; glass.userData.i = i; g.add(glass); o.pickable.push(glass, frame); o.glass = gm;
      const cut = m => Object.assign(m, { transparent: true, stencilWrite: true, stencilRef: i + 1, stencilFunc: THREE.EqualStencilFunc });
      const ghost = new THREE.Group(), gb = new THREE.Mesh(new THREE.SphereGeometry(BALL, 48, 48), cut(new THREE.MeshPhysicalMaterial({ color: '#E4525B', roughness: .3, clearcoat: 1 }))); gb.renderOrder = 2; ghost.add(gb); scene.add(ghost);
      o.rings = (i === 1 ? [1, 2, 3, 4] : i === 5 ? [1, 2] : []).map(n => { const b = band(RADII[n], n); cut(b.mesh.material); b.mesh.castShadow = false; b.mesh.renderOrder = 2; ghost.add(b.mesh); b.show = 0; return b; });
      o.ghost = ghost; o.c = c.add(P[i]);
    }
    if (s.kind === 'system') {   // six panels: the six parts of the learners' system
      const g = new THREE.Group(); g.position.set(.02, 0, -.5); o.rise = g; g.rotation.y = FACE; grp.add(g);
      o.cards = s.tabs[0].rows.map((r, k) => { const x = (k % 3 - 1) * .66, y = k < 3 ? 1.17 : .69, box = new THREE.Mesh(new RoundedBoxGeometry(.6, .42, .05, 5, .024), new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .4, clearcoat: .4 })); box.position.set(x, y, 0); box.castShadow = true; box.userData.i = i; g.add(box); o.pickable.push(box);
        const cv = document.createElement('canvas'); cv.width = 480; cv.height = 336; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const face = new THREE.Mesh(new THREE.PlaneGeometry(.6, .42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); face.position.set(x, y, .027); g.add(face); return { cv, tex, r, box, face, y }; });
      o.cardGroup = g;
    }
    return o;
  });
  const write = () => { if (cards) return stops.forEach(o => o.draw()); const en = document.documentElement.classList.contains('en'); stops.forEach(o => (o.cards || []).forEach(c => { const g = c.cv.getContext('2d'), F = '"Sora","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif'; g.clearRect(0, 0, 480, 336);
    g.fillStyle = '#2E9E50'; g.fillRect(40, 58, 56, 12); g.fillStyle = '#0E2456'; const w = c.r[0].split(' '), two = w.length > 1; g.font = `600 62px ${F}`; g.fillText(w[0], 38, 146); if (two) g.fillText(w[1], 38, 212); if (!en) { g.fillStyle = '#46557A'; g.font = `500 48px ${F}`; g.fillText(c.r[1], 38, two ? 288 : 216); } c.tex.needsUpdate = true; })); };
  write();

  const voice = new THREE.Group(); voice.scale.setScalar(.6); scene.add(voice);
  const rings = RADII.map((r, i) => { const b = band(r, i); voice.add(b.mesh); return { ...b, show: 0 }; });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL, 64, 64), new THREE.MeshPhysicalMaterial({ color: '#E0303B', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })); ball.castShadow = true; scene.add(ball);

  const st = { yaw: 0, pitch: 0, grab: false }, run = { u: .004, from: .004, to: .004, k: 1, dur: 1, step: -1 }, view = { x: 0, y: .3, z: 0, d: 20, ox: 0, oy: 0, yaw: 0, pitch: .5 }, ray = new THREE.Raycaster(), gp = new THREE.Vector3();
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const lift = p => { let y = ROAD; for (const o of stops) { const d = Math.hypot(p.x - o.grp.position.x, p.z - o.grp.position.z); y = Math.max(y, ROAD + (o.top - ROAD) * (1 - THREE.MathUtils.smoothstep(d, o.flat - .02, o.flat + .34))); } return y; };
  return {
    scene, cam, st, relabel: write,
    drag(dx, dy) { st.yaw = Math.min(.8, Math.max(-.8, st.yaw - dx * .005)); st.pitch = Math.min(.7, Math.max(-.2, st.pitch + dy * .004)); },
    pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), cam); const h = ray.intersectObjects(stops.flatMap(o => o.up > .5 ? o.pickable : o.pickable.slice(0, 1)))[0]; return h ? h.object.userData.i : -1; },
    update(t, dt, step, w, h, snap, tags) {
      const port = w / h < .8 || w <= 760, all = step === 0 || step > N, i = Math.min(N - 1, step - 1), k = snap ? 1e4 : 1, asp = w / h, half = Math.tan(Math.PI / 12);
      if (run.step !== step) { run.from = run.u; run.to = step ? U[i] : .004; run.step = step; run.k = snap ? 1 : 0; run.dur = Math.min(2.6, 1.15 + Math.abs(run.to - run.from) * 3.2); }
      run.k = Math.min(1, snap ? 1 : run.k + dt / run.dur); run.u = run.from + (run.to - run.from) * ease(run.k);
      const landed = run.k > .9; curve.getPointAt(Math.min(1, run.u), at); const y = lift(at);
      ball.position.set(at.x, y + BALL + (landed && step ? .06 + Math.sin(t * 1.5) * .02 : 0), at.z); prog.value = step === 0 ? damp(prog.value, 1.02, 2 * k, dt) : damp(prog.value, run.u + (step > N ? .02 : 0), (run.k < 1 && prog.value < 1 ? 30 : 5) * k, dt);

      stops.forEach((o, n) => {
        const lit = all || n < i || (n === i && run.k > .55) ? 1 : 0; o.on = damp(o.on, lit, 3.4 * k, dt); o.paint.forEach(([m, c]) => m.color.copy(PALE).lerp(c, .1 + .9 * o.on));
        if (cards) { const e = all || n >= i ? 1 : 0; o.up = damp(o.up, e, (e ? 3.6 : 6) * k, dt); o.card.m.material.opacity = o.up * (all || n === i ? 1 : .7); o.rise.visible = o.up > .02; o.rise.scale.setScalar(.6 + .4 * o.up); o.rise.rotation.y = view.yaw * .8; }
        else if (o.rise) { const a = port && all ? UP : FACE, back = o.cards ? .5 : .44; o.rise.rotation.y = a; o.rise.position.x = -Math.sin(a) * back; o.rise.position.z = -Math.cos(a) * back; o.up = damp(o.up, all || (n === i && run.k > .5) ? 1 : 0, (n === i ? 4.2 : 7) * k, dt); o.rise.visible = o.up > .02; o.rise.scale.setScalar(Math.max(.02, o.up)); }
        if (o.ghost) { o.glass.uniforms.on.value = o.on; const near = ball.position.distanceTo(o.grp.position) < 1.1; o.ghost.visible = near && o.up > .5;
          if (near) { gp.copy(ball.position).sub(o.c); o.ghost.position.copy(ball.position).addScaledVector(normal, -2 * gp.dot(normal)); }
          o.rings.forEach((b, q) => { b.show = damp(b.show, near && landed && n === i ? 1 : 0, (2.6 - q * .35) * k, dt); b.mesh.visible = near && b.show > .03; const s = .3 * b.show; b.mesh.scale.set(s, s, .3); b.u.uT.value = t + q * 3; b.u.uAmp.value = .11; }); }
        if (o.cards) o.cards.forEach((c, q) => { const e = damp(c.e ?? 1, lit, (3.4 - (q % 3) * .5) * k, dt); c.e = e; const yy = c.y + Math.sin(t * .9 + q * 1.1) * .012 - (1 - e) * .12; c.box.position.y = c.face.position.y = yy; c.face.material.opacity = e; c.box.material.color.copy(PALE).lerp(WHITE, e); });
      });

      voice.position.copy(ball.position); const cur = STOPS[i], many = step > 0 && landed ? (cur && !cards && cur.voice) || 0 : 0;
      rings.forEach((r, n) => { r.show = damp(r.show, n < many ? 1 : 0, (n < many ? 3 - n * .3 : 9) * k, dt); r.mesh.visible = r.show > .03; r.mesh.scale.set(r.show, r.show, 1); r.u.uT.value = t + n * 3; r.u.uAmp.value = n === many - 1 ? .11 : .035; });

      if (!st.grab) { st.yaw = damp(st.yaw, 0, 1.1, dt); st.pitch = damp(st.pitch, 0, 1.1, dt); }
      const p = P[Math.max(0, i)], big = [0, 0, 0, .3, 0, 0, .9, 1.5][Math.max(0, i)], v = all
        ? (port ? { x: 0, y: 0, z: 0, d: 50, ox: -.21, oy: .095, yaw: UP, pitch: .98 } : { x: 0, y: .4, z: 0, d: Math.max(17, 8.75 / (half * asp)), ox: .034, oy: .125, yaw: -.04, pitch: .46 })
        : (port ? { x: p.x, y: p.y + .6, z: p.z, d: Math.max(7.6, (1.25 + big * .35) / (half * asp)), ox: 0, oy: .19, yaw: -.3, pitch: .34 }
          : { x: p.x, y: .62, z: p.z, d: (6.1 + big) * Math.max(1, 1.5 / asp), ox: .2, oy: .03, yaw: -.3, pitch: .33 });
      if (cards && all && !port) Object.assign(v, { y: .9, pitch: .3, oy: .13, d: Math.max(17, 8.6 / (half * asp)) }); if (cards && !all) { v.y = .8; v.pitch = .2; v.d *= .97; if (port) { v.d *= 1.16; v.oy += .05; } else v.yaw = -.36; }
      for (const q in v) view[q] = damp(view[q], v[q], 1.75 * k, dt);
      const yaw = view.yaw + st.yaw + (port && all ? 0 : Math.sin(t * .22) * .025), pitch = Math.max(.05, view.pitch + st.pitch);
      cam.aspect = asp; cam.position.set(view.x + Math.sin(yaw) * Math.cos(pitch) * view.d, view.y + Math.sin(pitch) * view.d, view.z + Math.cos(yaw) * Math.cos(pitch) * view.d); cam.lookAt(view.x, view.y, view.z);
      cam.setViewOffset(w, h, -w * view.ox, -h * view.oy, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      gu.uAsp.value = asp;
      if (cards) gu.uP.value.forEach((g, q) => { const n = q * 7 / 4, a = P[Math.floor(n)], b = P[Math.ceil(n)]; gp.copy(a).lerp(b, n % 1); gp.y = 1.1; gp.z -= 1; gp.project(cam); g.x = gp.x * .5 + .5; g.y = gp.y * .5 + .5 + Math.sin(t * .2 + q) * .015; g.z = 2.7 / (view.d * half * 2); g.w = all ? .7 : .32; });
      else LIGHT.forEach(([n], q) => { const g = gu.uP.value[q], hot = !all && n === i; gp.set(P[n].x + Math.sin(t * .23 + q * 2) * .18, all ? .9 : 1, P[n].z - 1).project(cam); g.x = gp.x * .5 + .5; g.y = gp.y * .5 + .5; g.z = (all ? 2.1 : hot ? 2 : 1.7) / (view.d * half * 2); g.w = damp(g.w, stops[n].on * (all ? .46 : hot ? .5 : .36), 2.4 * k, dt); });
      if (all && tags) tags.forEach((el, n) => { if (port) gp.set(P[n].x + Math.cos(UP) * .98, .1, P[n].z - Math.sin(UP) * .98); else gp.set(P[n].x, 0, P[n].z + 1.02); gp.project(cam); el.style.transform = `translate(${((gp.x * .5 + .5) * w).toFixed(1)}px,${((.5 - gp.y * .5) * h).toFixed(1)}px)`; });
    },
  };
}
