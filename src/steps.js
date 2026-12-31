// The five levels as the familiar ascending steps, with the 5C on top of them as one voice:
// the red ball is the learner. It hops up one level at a time, that step rises from the floor,
// and on landing the voice spreads out with one more ring (one more C) than the level before.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLORS, FIVEC, LEVELS } from './data.js';

const BW = 1.5, BD = 1.5, PITCH = 1.64, TOPS = [.95, 1.5, 2.05, 2.6, 3.15], LOW = .07, BALL = .19;
const X = i => (i - 2) * PITCH;
const RADII = [.6, 1.08, 1.56, 2.04, 2.52], LINES = 9, GAP = .041;
const AMP = [.045, .07, .1, .125, .145];             // how lively the newest ring is
const DUCK = [.04, .2, .42, .62, .82];               // the words on a step move down, clear of the rings above it
const PALE = new THREE.Color('#D5DDEE');
const GLOW = ['#F6C757', '#5FC07D', '#5DB9F4', '#F78B73', '#5E7FCB'];   // the level colours as light
const START = new THREE.Vector3(X(0) - 1.35, BALL, .25);

const WAVE = `uniform float uT,uAmp; attribute float line;
float wv(float a){ return uAmp*(.62*sin(a*5.+uT*1.25+line*1.5)+.28*sin(a*9.-uT*1.1+line*.9)+.1*sin(a*16.+uT*1.7+line*2.)); }
float dw(float a){ return uAmp*(3.1*cos(a*5.+uT*1.25+line*1.5)+2.52*cos(a*9.-uT*1.1+line*.9)+1.6*cos(a*16.+uT*1.7+line*2.)); }
`;

// five soft lights in the level colours behind the scene (the original deck's look)
export function makeVeil(colors) {
  const gu = { uAsp: { value: 1 }, uP: { value: colors.map(() => new THREE.Vector4(.5, .5, .2, 0)) }, uC: { value: colors.map(c => new THREE.Color(c).convertLinearToSRGB()) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: gu, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 v; uniform float uAsp; uniform vec4 uP[5]; uniform vec3 uC[5];
      void main(){ vec3 sum=vec3(0.); float w=0., keep=1.;
        for(int i=0;i<5;i++){ vec2 d=(v-uP[i].xy)*vec2(uAsp,1.); float a=uP[i].w*exp(-dot(d,d)/(uP[i].z*uP[i].z)); sum+=uC[i]*a; w+=a; keep*=1.-min(a,1.); }
        vec3 c=mix(vec3(.957,.965,.984),sum/max(w,.0001),(1.-keep)*smoothstep(.02,.3,v.y));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; gl_FragColor=vec4(c,1.); }` }));
  mesh.frustumCulled = false; mesh.renderOrder = -10; return { gu, mesh };
}
// one ring of the voice: nine fine lines that move as a wave
export function band(r, i) {
  const u = { uT: { value: 0 }, uAmp: { value: .02 } }, geo = mergeGeometries(Array.from({ length: LINES }, (_, j) => { const o = (j - (LINES - 1) / 2), g = new THREE.TorusGeometry(r + o * GAP, .0125, 8, 200 + i * 45);
    g.setAttribute('line', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(o / 4), 1)); return g; }));
  const patch = m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = WAVE + sh.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { float a=atan(position.y,position.x); vec3 tg=vec3(-sin(a),cos(a),0.); objectNormal=normalize(objectNormal-tg*(dw(a)/${r.toFixed(2)})*objectNormal.z); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed.z+=wv(atan(position.y,position.x));`); }; m.customProgramCacheKey = () => 'ring' + i + m.type; return m; };
  const mesh = new THREE.Mesh(geo, patch(new THREE.MeshPhysicalMaterial({ color: COLORS[i], roughness: .42 })));
  mesh.rotation.x = -Math.PI / 2; mesh.castShadow = true; mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
  return { mesh, u };
}

export function makeSteps(renderer) {
  renderer.localClippingEnabled = true;
  const clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 140);
  const env = new RoomEnvironment(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; scene.environmentIntensity = .62; env.dispose(); pm.dispose();
  const { gu, mesh: veil } = makeVeil(GLOW); scene.add(veil);
  const sun = new THREE.DirectionalLight('#ffffff', 2.3); sun.position.set(-4.5, 10, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -6, near: 1, far: 26 }); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ color: '#0E2456', opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* ---------- the five steps ---------- */
  const face = (i, cv) => {   // what is written on the front of a step
    const g = cv.getContext('2d'), K = 400, w = cv.width, h = cv.height, en = document.documentElement.classList.contains('en');
    const F = '"Sora","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
    g.clearRect(0, 0, w, h); g.fillStyle = i ? '#fff' : '#3A2900'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = `600 ${.2 * K}px ${F}`; g.fillText(LEVELS[i].lv, .15 * K, .33 * K);
    g.font = `600 ${.128 * K}px ${F}`; g.fillText(FIVEC[i].c, .15 * K, .53 * K); const a = g.measureText(FIVEC[i].c).width;
    if (!en) { g.font = `500 ${.115 * K}px ${F}`; g.fillText(FIVEC[i].zh, .15 * K + a + .07 * K, .53 * K); }
    g.font = `500 ${.115 * K}px ${F}`; g.fillText(LEVELS[i].cefr, .15 * K, h - .13 * K);
  };
  const blocks = TOPS.map((top, i) => {
    const col = new THREE.Color(COLORS[i]), bh = top + 1, grp = new THREE.Group(); grp.position.x = X(i); scene.add(grp);
    const geo = new RoundedBoxGeometry(BW, bh, BD, 6, .13);
    { // lighter towards the top edge, as in the original deck
      const p = geo.attributes.position, c = new Float32Array(p.count * 3);
      for (let n = 0; n < p.count; n++) { const d = (bh / 2 - p.getY(n)) / top, v = 1 - .16 * Math.min(1, Math.max(0, d)); c[n * 3] = c[n * 3 + 1] = c[n * 3 + 2] = v; }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    }
    const mat = new THREE.MeshPhysicalMaterial({ color: col.clone(), vertexColors: true, roughness: .38, clearcoat: .55, clearcoatRoughness: .22, clippingPlanes: clip, clipShadows: true });
    const haze = { value: i === 4 ? .035 : .06 };   // the frosted top of each step
    mat.onBeforeCompile = sh => { sh.uniforms.uHaze = haze; sh.vertexShader = 'varying float vTop;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vTop=smoothstep(${(bh / 2 - Math.min(top, 1.5) * .8).toFixed(3)},${(bh / 2).toFixed(3)},position.y);`);
      sh.fragmentShader = 'varying float vTop; uniform float uHaze;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),uHaze*vTop);'); };
    mat.customProgramCacheKey = () => 'step' + i;
    const mesh = new THREE.Mesh(geo, mat); mesh.position.y = -bh / 2; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.i = i; grp.add(mesh);
    const cv = document.createElement('canvas'); cv.width = BW * 400; cv.height = Math.round(top * 400); face(i, cv);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(BW, top), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, clippingPlanes: clip, depthWrite: false }));
    lab.position.set(0, -top / 2, BD / 2 + .004); grp.add(lab);
    return { grp, mesh, mat, lab, col, cv, tex, y: top, on: 1, duck: 0 };
  });

  /* ---------- the voice: five bands of fine lines ---------- */
  const voice = new THREE.Group(); scene.add(voice);
  const rings = RADII.map((r, i) => {
    const { mesh, u } = band(r, i);
    voice.add(mesh); return { mesh, u, show: 0, act: 0 };
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BALL, 64, 64), new THREE.MeshPhysicalMaterial({ color: '#E0303B', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })); ball.castShadow = true; scene.add(ball);

  const st = { yaw: 0, pitch: 0, grab: false }, hop = { k: 1, from: START.clone(), step: -1 }, view = { x: 0, y: 1, d: 12, ox: 0, oy: 0, yaw: -.3, pitch: .3 }, ray = new THREE.Raycaster();
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), ease = k => k * k * (3 - 2 * k), to = new THREE.Vector3(), gp = new THREE.Vector3();
  return {
    scene, cam, st,
    relabel() { blocks.forEach((b, i) => { face(i, b.cv); b.tex.needsUpdate = true; }); },
    drag(dx, dy) { st.yaw = Math.min(.9, Math.max(-.9, st.yaw - dx * .005)); st.pitch = Math.min(.8, Math.max(-.22, st.pitch + dy * .004)); },
    pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), cam); const h = ray.intersectObjects(blocks.map(b => b.mesh)).find(q => q.point.y >= 0); return h ? h.object.userData.i : -1; },
    update(t, dt, step, w, h, snap) {
      const port = w / h < .8 || w <= 760, all = step === 0 || step === 6, lv = Math.min(4, step - 1), k = snap ? 1e4 : 1;
      if (hop.step !== step) { hop.from.copy(ball.position); hop.step = step; hop.k = snap ? 1 : 0; }
      hop.k = Math.min(1, snap ? 1 : hop.k + dt / 1.05);

      blocks.forEach((b, i) => {
        const up = all || i <= lv; b.y = damp(b.y, up ? TOPS[i] : LOW, (up ? 3.4 : 4.2) * k, dt); b.on = damp(b.on, up ? 1 : 0, 3.2 * k, dt);
        b.grp.position.y = b.y; b.mat.color.copy(PALE).lerp(b.col, .12 + .88 * b.on); b.lab.material.opacity = b.on * b.on;
        b.duck = damp(b.duck, step > 0 && i === lv ? (all ? DUCK[i] * .6 : DUCK[i]) : 0, 3 * k, dt); b.lab.position.y = -TOPS[i] / 2 - b.duck;
      });

      if (step === 0) to.copy(START); else to.set(X(lv), blocks[lv].y + BALL, 0);
      const e = ease(hop.k), moved = Math.abs(hop.from.x - to.x) > .05; ball.position.lerpVectors(hop.from, to, e);
      if (hop.k < 1 && moved) ball.position.y += Math.sin(Math.PI * hop.k) * .95;
      const landed = hop.k > .86 || !moved; if (landed) ball.position.y += (.2 + Math.sin(t * 1.5) * .025) * (step ? 1 : .15);
      voice.position.set(ball.position.x, ball.position.y, ball.position.z);

      rings.forEach((r, i) => {
        const want = step > 0 && landed && i <= lv ? 1 : 0; r.show = damp(r.show, want, (want ? 3.1 - i * .3 : 9) * k, dt); r.act = damp(r.act, want && (i === lv) ? 1 : 0, 2.6 * k, dt);
        const s = r.show; r.mesh.visible = s > .03; r.mesh.scale.set(s, s, 1); r.u.uT.value = t + i * 3;
        const pulse = step === 6 ? Math.pow(Math.max(0, Math.sin(t * 1.1 - i * .62)), 6) : 0; r.u.uAmp.value = .02 + r.act * (step === 6 ? .07 : AMP[i]) + pulse * .06;
      });

      if (!st.grab) { st.yaw = damp(st.yaw, 0, 1.1, dt); st.pitch = damp(st.pitch, 0, 1.1, dt); }
      // where the camera looks and where that point sits on the screen
      const asp = w / h, half = Math.tan(Math.PI / 12), v = all
        ? (port ? { x: step ? .9 : 0, y: 1.3, d: (step ? 5.3 : 4.3) / (half * asp), ox: 0, oy: .16, yaw: -.62, pitch: .3 } : step
          ? { x: 1, y: 1.35, d: Math.max(14, 6 / (half * asp)), ox: .01, oy: .13, yaw: -.24, pitch: .4 } : { x: .15, y: 1.2, d: Math.max(11.8, 5.2 / (half * asp)), ox: .025, oy: .115, yaw: -.2, pitch: .25 })
        : (port ? { x: X(lv), y: TOPS[lv] + .2, d: Math.max(11, (RADII[lv] + .3) / (half * asp)), ox: 0, oy: .17, yaw: -.3, pitch: .42 }
          : { x: X(lv), y: TOPS[lv] + .2, d: [7.8, 8.6, 9.4, 10.2, 11][lv] * Math.max(1, 1.5 / asp), ox: .2, oy: .03, yaw: -.3, pitch: .42 });
      for (const q in v) view[q] = damp(view[q], v[q], 1.7 * k, dt);
      const yaw = view.yaw + st.yaw + Math.sin(t * .22) * .025, pitch = Math.max(.05, view.pitch + st.pitch);
      cam.aspect = asp; cam.position.set(view.x + Math.sin(yaw) * Math.cos(pitch) * view.d, view.y + Math.sin(pitch) * view.d, Math.cos(yaw) * Math.cos(pitch) * view.d); cam.lookAt(view.x, view.y, 0);
      cam.setViewOffset(w, h, -w * view.ox, -h * view.oy, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      gu.uAsp.value = asp;
      blocks.forEach((b, i) => { const now = i === lv && !all, p = gu.uP.value[i]; gp.set(X(i) + Math.sin(t * .23 + i * 2) * .18, TOPS[i] * (all ? .95 : 1) + Math.sin(t * .19 + i) * .15, -1.2).project(cam);
        p.x = gp.x * .5 + .5; p.y = gp.y * .5 + .5; p.z = (all ? 1.55 : now ? 2.2 + lv * .22 : 1.6) / (view.d * Math.tan(Math.PI / 12) * 2); p.w = damp(p.w, b.on * (all ? .5 : now ? .5 : .36), 2.4 * k, dt); });
    },
  };
}
