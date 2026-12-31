// The 5C as one voice: a red source in the middle and five rings, each skill reaching further out.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLORS } from './data.js';
const RADII = [.62, 1.12, 1.62, 2.12, 2.62], LINES = 9, GAP = .041;

const WAVE = `uniform float uT,uAmp; attribute float line;
float wv(float a){ return uAmp*(.62*sin(a*5.+uT*1.25+line*1.5)+.28*sin(a*9.-uT*1.1+line*.9)+.1*sin(a*16.+uT*1.7+line*2.)); }
float dw(float a){ return uAmp*(3.1*cos(a*5.+uT*1.25+line*1.5)+2.52*cos(a*9.-uT*1.1+line*.9)+1.6*cos(a*16.+uT*1.7+line*2.)); }
`;

export function makeRings(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 90), group = new THREE.Group(); scene.add(group);
  const env = new RoomEnvironment(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; scene.environmentIntensity = .62; env.dispose(); pm.dispose();
  scene.background = new THREE.Color('#F4F6FB');
  const sun = new THREE.DirectionalLight('#ffffff', 2.3); sun.position.set(-3.2, 7.5, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 }); sun.shadow.radius = 7; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#0E2456', opacity: .13 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.42; floor.receiveShadow = true; scene.add(floor);

  const pale = new THREE.Color('#BCC8E0'), rings = RADII.map((r, i) => {
    const u = { uT: { value: 0 }, uAmp: { value: .02 } }, geo = mergeGeometries(Array.from({ length: LINES }, (_, j) => { const o = (j - (LINES - 1) / 2), g = new THREE.TorusGeometry(r + o * GAP, .0125, 8, 200 + i * 45);
      g.setAttribute('line', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(o / 4), 1)); return g; }));
    const patch = m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.vertexShader = WAVE + sh.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { float a=atan(position.y,position.x); vec3 tg=vec3(-sin(a),cos(a),0.); objectNormal=normalize(objectNormal-tg*(dw(a)/${r.toFixed(2)})*objectNormal.z); }`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed.z+=wv(atan(position.y,position.x));`); }; m.customProgramCacheKey = () => 'ring' + i + m.type; return m; };
    const mat = patch(new THREE.MeshPhysicalMaterial({ color: pale.clone(), roughness: .42 }));
    const mesh = new THREE.Mesh(geo, mat); mesh.rotation.x = -Math.PI / 2; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.i = i;
    mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
    group.add(mesh);
    const hit = new THREE.Mesh(new THREE.TorusGeometry(r, .24, 6, 48), new THREE.MeshBasicMaterial()); hit.visible = false; hit.rotation.x = -Math.PI / 2; hit.userData.i = i; group.add(hit); mesh.userData.hit = hit;
    return { mesh, mat, u, on: 0, act: 0, col: new THREE.Color(COLORS[i]) };
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(.17, 64, 64), new THREE.MeshPhysicalMaterial({ color: '#E0303B', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })); core.castShadow = true; group.add(core);

  const st = { yaw: -.5, pitch: .62, vy: 0, vp: 0, zoom: 1, grab: false }, ray = new THREE.Raycaster();
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  return {
    scene, cam, st,
    drag(dx, dy) { st.yaw += dx * .006; st.pitch = Math.min(1.35, Math.max(.16, st.pitch + dy * .005)); st.vy = dx * .006 * 60; },
    pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), cam); const h = ray.intersectObjects(rings.map(r => r.mesh.userData.hit))[0]; return h ? h.object.userData.i : -1; },
    update(t, dt, step, w, h, snap) {
      const port = w / h < .8 || w <= 760, k = snap ? 1e3 : 1;
      if (!st.grab) { st.vy = damp(st.vy, .07, 2.2, dt); st.yaw += st.vy * dt; st.pitch = damp(st.pitch, .62, .5, dt); }
      rings.forEach((r, i) => {
        const active = step === i + 1, pulse = step === 0 ? Math.pow(Math.max(0, Math.sin(t * 1.15 - i * .62)), 6) : 0;
        r.on = damp(r.on, step === 0 ? pulse * .92 : step > i ? 1 : 0, (step === 0 ? 9 : 3.2) * k, dt); r.act = damp(r.act, active ? 1 : 0, 3 * k, dt);
        r.mat.color.copy(pale).lerp(r.col, r.on); r.u.uT.value = t + i * 3;
        r.u.uAmp.value = .022 + r.act * (.12 + i * .03) + pulse * .05; r.mesh.position.y = r.act * .24 + pulse * .04;
      });
      core.position.y = .02 + Math.sin(t * 1.2) * .03; core.scale.setScalar(1 + (step === 0 ? .06 * Math.pow(Math.max(0, Math.sin(t * 1.15 + .5)), 6) : 0));
      st.zoom = damp(st.zoom, step === 0 ? 1 : [.8, .84, .88, .94, 1][step - 1], 2 * k, dt);
      const asp = w / h, dist = Math.max(9.4, 2.85 / (Math.tan(Math.PI / 12) * asp * (port ? (step ? .8 : .93) : .5))) * st.zoom;
      cam.aspect = asp; cam.position.set(Math.sin(st.yaw) * Math.cos(st.pitch) * dist, Math.sin(st.pitch) * dist, Math.cos(st.yaw) * Math.cos(st.pitch) * dist); cam.lookAt(0, 0, 0);
      cam.setViewOffset(w, h, port ? 0 : -w * .215, port ? h * (step ? .265 : .2) : h * .035, w, h); cam.updateProjectionMatrix();
    },
  };
}
