// The full-screen stage picture, lit in a shader so the light can move.
import * as THREE from 'three';

const vert = `void main(){ gl_Position = vec4(position.xy,0.,1.); }`;
const head = `precision highp float;
uniform sampler2D uTex,uNoise; uniform vec2 uRes,uC,uSpan,uPtr; uniform float uTime,uAsp;
vec2 scr(){ return vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y); }
vec3 pic(vec2 u){ return texture2D(uTex,vec2(clamp(u.x,.001,.999),1.-clamp(u.y,.002,.998))).rgb; }
float ns(vec2 p){ return texture2D(uNoise,p).r; }
float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uTime)*43758.5453)-.5; }`;

const stageFrag = head + `
uniform float uLit,uSpot; uniform vec2 uPar;
void main(){
  vec2 s=scr(); vec2 u=uC+(s-.5)*uSpan;
  // simple depth: seats and heads are near, the speaker is in the middle, the curtain is far
  float near=smoothstep(.78,.96,u.y); float man=(1.-smoothstep(.05,.1,abs(u.x-.71)))*smoothstep(.2,.3,u.y);
  vec2 uv=u+uPar*(near*1.5+man*.45*(1.-near)-.35);
  vec3 c=pic(uv); float l=dot(c,vec3(.3,.59,.11));
  vec3 dark=mix(vec3(l),c,.55)*vec3(.12,.17,.3)+vec3(.006,.014,.04);
  vec2 d=(s-uPtr)*vec2(uAsp,1.); float r=length(d*vec2(1.,.82));
  float spot=exp(-pow(r/.23,2.)*1.35)*uSpot;
  float h=clamp((u.y+.16)/.94,0.,1.1); float w=mix(.012,.115,h); float dx=(u.x-.713)/w;
  float haze=.62+.55*ns(vec2(u.x*1.4+uTime*.006,u.y*.8-uTime*.012));
  float beam=exp(-dx*dx*1.4)*(1.-smoothstep(.72,.82,u.y))*mix(1.,.3,h)*haze;
  float lit=clamp(uLit+spot*(1.-uLit*.85),0.,1.);
  vec3 col=mix(dark,c*1.16+l*.02,lit);
  col+=vec3(.55,.68,1.)*beam*uLit*.17;
  col+=vec3(.5,.62,.95)*spot*(1.-uLit)*.055*haze;
  float side=1.-smoothstep(.0,.62,s.x); col*=1.-side*.22*uLit*step(1.,uAsp);
  col+=grain(gl_FragCoord.xy)*.014;
  gl_FragColor=vec4(col,1.);
}`;

function noiseTexture() {
  // seamless soft noise, built once
  const n = 256, data = new Uint8Array(n * n * 4), rnd = [];
  for (let i = 0; i < 4096; i++) rnd[i] = Math.random();
  const val = (x, y, f) => { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
    const g = (i, j) => rnd[(((j % f + f) % f) * f + ((i % f + f) % f) + f * 7) % 4096];
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, a = .5; for (const f of [4, 8, 16, 32]) { s += a * val(x / n * f, y / n * f, f); a *= .5; }
    const k = (y * n + x) * 4; data[k] = data[k + 1] = data[k + 2] = Math.min(255, s / .9375 * 255); data[k + 3] = 255; }
  const t = new THREE.DataTexture(data, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

const load = src => new Promise((ok, no) => new THREE.TextureLoader().load(src, t => { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; ok(t); }, undefined, no));

export async function makePictures(stageSrc) {
  const stageTex = await load(stageSrc);
  const noise = noiseTexture(), geo = new THREE.PlaneGeometry(2, 2), cam = new THREE.Camera();
  const base = tex => ({ uTex: { value: tex }, uNoise: { value: noise }, uRes: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector2(.5, .5) }, uSpan: { value: new THREE.Vector2(1, 1) }, uPtr: { value: new THREE.Vector2(.5, .4) }, uTime: { value: 0 }, uAsp: { value: 1 } });
  const make = (frag, u) => { const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u, depthTest: false, depthWrite: false }); const s = new THREE.Scene(), q = new THREE.Mesh(geo, m); q.frustumCulled = false; s.add(q); return s; };
  const su = { ...base(stageTex), uLit: { value: 0 }, uSpot: { value: 1 }, uPar: { value: new THREE.Vector2() } };
  const stage = make(stageFrag, su);

  // dust that only shows where there is light
  const N = 150, pos = new Float32Array(N * 3), seed = new Float32Array(N); for (let i = 0; i < N; i++) { pos[i * 3] = Math.random(); pos[i * 3 + 1] = Math.random(); pos[i * 3 + 2] = Math.random(); seed[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const du = { uTime: su.uTime, uPtr: su.uPtr, uC: su.uC, uSpan: su.uSpan, uLit: su.uLit, uSpot: su.uSpot, uAsp: su.uAsp, uRes: su.uRes };
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: du, transparent: true, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float seed; uniform float uTime,uLit,uSpot,uAsp; uniform vec2 uPtr,uC,uSpan,uRes; varying float vA;
      void main(){ vec2 s=fract(position.xy+vec2(sin(uTime*.05+seed*40.)*.03+uTime*.0025*(seed-.5),-uTime*.004*(.4+seed)));
        vec2 u=uC+(s-.5)*uSpan; vec2 d=(s-uPtr)*vec2(uAsp,1.); float spot=exp(-dot(d,d)*22.)*uSpot*(1.-uLit);
        float h=clamp((u.y+.16)/.94,0.,1.); float dx=(u.x-.713)/mix(.02,.13,h); float beam=exp(-dx*dx)*uLit*(1.-smoothstep(.7,.78,u.y));
        vA=(spot+beam)*(.35+.65*position.z)*(.6+.4*sin(uTime*(.4+seed)+seed*60.))*.7;
        gl_PointSize=(1.+position.z*position.z*2.6)*uRes.y/900.; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); }`,
    fragmentShader: `precision mediump float; varying float vA; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.85,.91,1.)*smoothstep(.5,.1,r)*vA,1.); }` }));
  dust.frustumCulled = false; dust.renderOrder = 2; stage.add(dust);
  return { stage, su, cam, aspect: 1672 / 941 };
}
