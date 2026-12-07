/* =====================================================================
   VOXEL PORTFOLIO — authentic V1 3D instanced voxel portrait
   + natural subtle blinking/motion + silky-smooth cross-fade transitions
   ===================================================================== */
import * as THREE from 'three';

/* ---------------------------------------------------------------
   ✏️  EDIT YOUR CONTENT HERE
---------------------------------------------------------------- */
const CONFIG = {
  name: 'C8',
  birth: '// 2002.3.3',
  role: 'AI CONTENT DIRECTOR',
  year: '02026',
  /* 🖼  IMAGE SLOTS — replace the files in /assets, keep the same names (see IMAGES.md)
     IMG-01  portrait → voxel model source (transparent PNG, subject on alpha)
     IMG-02…13  project images (cover / left / right per project, 16:9)
     IMG-14  case-study room background · IMG-15 contact corridor background */
  portrait: 'assets/IMG-01.png',
  roomBg: 'assets/IMG-14.png',
  contactBg: 'assets/IMG-15.png',
  bio: ['CRAFTING CINEMATIC VISUALS', 'DIRECTING AI-DRIVEN STORIES', 'FOR AMBITIOUS CREATORS AND', 'NEXT-GEN DIGITAL BRANDS'],
  contactTitle: 'LET’S TALK ABOUT\nYOUR NEXT PROJECT',
  contactSub: 'SEND A QUICK BRIEF AND I\nGET BACK TO YOU IN 24HRS',
  socials: [
    { label: 'GITHUB', href: 'https://github.com/riyh33911' },
    { label: 'LINKEDIN', href: 'https://www.linkedin.com/' },
    { label: 'X', href: 'https://x.com/' },
    { label: 'MAIL', href: 'mailto:hello@example.com' },
    { label: 'INSTAGRAM', href: 'https://instagram.com/' },
  ],
  projects: [
    {
      title: 'VELA SKIN', img: 'assets/IMG-02.png', shots: ['assets/IMG-03.png', 'assets/IMG-02.png', 'assets/IMG-04.png'],
      info: 'CALM SKINCARE LABEL FOR SENSITIVE SKIN, BUILT AROUND SLOW RITUALS, SOFT BOTANICAL TEXTURES AND HONEST INGREDIENT STORIES.',
      role: ['DESIGN', 'DEVELOPMENT', 'MOTION'],
    },
    {
      title: 'LOOPHAUS SYNTHS', img: 'assets/IMG-05.png', shots: ['assets/IMG-06.png', 'assets/IMG-05.png', 'assets/IMG-07.png'],
      info: 'BOUTIQUE MODULAR SYNTH MAKER. A TACTILE STOREFRONT WITH PLAYABLE PRODUCT DEMOS, PATCH LIBRARIES AND A LOUD ORANGE SOUL.',
      role: ['ART DIRECTION', 'DEVELOPMENT', 'SOUND UI'],
    },
    {
      title: 'GALLERY NINE', img: 'assets/IMG-08.png', shots: ['assets/IMG-09.png', 'assets/IMG-08.png', 'assets/IMG-10.png'],
      info: 'CONTEMPORARY ART SPACE IN A FORMER PRINT WORKS. QUIET TYPE, GENEROUS WHITE SPACE AND AN ARCHIVE OF EVERY SHOW.',
      role: ['DESIGN', 'DEVELOPMENT'],
    },
    {
      title: 'ARC MOTORS', img: 'assets/IMG-11.png', shots: ['assets/IMG-12.png', 'assets/IMG-11.png', 'assets/IMG-13.png'],
      info: 'ELECTRIC GRAND TOURER LAUNCH. REAL-TIME CONFIGURATOR, CINEMATIC SCROLL STORY AND A RESERVATION FLOW BUILT FOR SPEED.',
      role: ['DESIGN', 'DEVELOPMENT', '3D', 'MOTION'],
    },
  ],
};

/* ---------------------------------------------------------------
   helpers
---------------------------------------------------------------- */
THREE.ColorManagement.enabled = false;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const smoother = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const bell = (c, w, v) => { const d = clamp(1 - Math.abs(v - c) / w); return d * d * (3 - 2 * d); };
const hash3 = (x, y, t) => { const v = Math.sin(x * 12.9898 + y * 78.233 + t * 37.719) * 43758.5453; return v - Math.floor(v); };
const pad2 = (n) => String(n).padStart(2, '0');

/* scroll choreography (in viewport heights) */
const S = { explodeA: 0.24, explodeB: 1.36, cut1: 1.48, workA: 1.80, workStep: 1.0, cut2: 5.75, contact: 6.25 };

/* ---------------------------------------------------------------
   fill DOM from CONFIG
---------------------------------------------------------------- */
$$('[data-k]').forEach((el) => { const v = CONFIG[el.dataset.k]; if (typeof v === 'string') el.textContent = v; });
$('#bio').innerHTML = CONFIG.bio.map((l, i) => `<span data-scramble class="${i === CONFIG.bio.length - 1 ? 'last' : ''}">${l}</span>`).join('');
$('#socials').innerHTML = CONFIG.socials.map((s) => `<a href="${s.href}" target="_blank" rel="noopener"><em>&gt;</em>${s.label}</a>`).join('');
$('#work-list').innerHTML = CONFIG.projects.map((p, i) => `<li data-i="${i}"><span>[${pad2(i + 1)}] ${p.title}</span></li>`).join('');
$('#work-total').textContent = pad2(CONFIG.projects.length);
document.title = `${CONFIG.name} — ${CONFIG.role}`;

// pixel smiley
(() => {
  const map = ['...XXXXX...', '..X.....X..', '.X.......X.', 'X..X...X..X', 'X..X...X..X', 'X.........X', 'X.X.....X.X', 'X..X...X..X', '.X..XXX..X.', '..X.....X..', '...XXXXX...'];
  let r = '';
  map.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  $('#smiley').innerHTML = `<svg viewBox="0 0 11 11" shape-rendering="crispEdges" fill="#fff">${r}</svg>`;
})();

/* ---------------------------------------------------------------
   text scramble
---------------------------------------------------------------- */
const GLYPHS = '!<>-_\\/[]{}=+*^?#%&@01ABCDEFGHJKLMNPRSTUVWXYZ';
const scrambleIds = new WeakMap();
function scramble(el, dur = 800, delay = 0) {
  if (!el) return;
  const final = el.dataset.text ?? (el.dataset.text = el.textContent);
  const thr = [...final].map((_, i) => (i / final.length) * 0.65 + Math.random() * 0.35);
  const start = performance.now() + delay;
  const id = {}; scrambleIds.set(el, id);
  const tick = (now) => {
    if (scrambleIds.get(el) !== id) return;
    const p = (now - start) / dur;
    let out = '';
    for (let i = 0; i < final.length; i++) {
      const ch = final[i];
      if (ch === ' ' || ch === '\n') { out += ch; continue; }
      if (p >= thr[i]) out += ch;
      else if (p >= thr[i] - 0.28) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      else out += '\u00a0';
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}
$$('[data-scramble]').forEach((el) => { el.dataset.text = el.textContent; el.textContent = '\u00a0'; });
$$('#hdr a, #hdr button').forEach((b) => b.addEventListener('mouseenter', () => scramble($('[data-scramble]', b), 380)));

/* ---------------------------------------------------------------
   renderer / scenes
---------------------------------------------------------------- */
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(DPR);
renderer.setClearColor(0x050408, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0, 10);
const visH = (z) => 2 * (camera.position.z - z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
const visW = (z) => visH(z) * camera.aspect;

const rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4 });

const FS_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

/* ---------- V1 CRT post-processing + crisp smooth bezel ---------- */
const postMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tDiffuse: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uDpr: { value: DPR },
    uTime: { value: 0 }, uGlitch: { value: 0 }, uBezel: { value: 0 }, uLight: { value: 0 }, uFlash: { value: 0 },
  },
  vertexShader: FS_VERT,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uDpr, uTime, uGlitch, uBezel, uLight, uFlash;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main(){
      float bz = uBezel;
      vec2 suv = (vUv - .5) / (1. - bz * .34) + .5;
      vec2 c = suv * 2. - 1.;
      float k = .055 + bz * .20;                                // authentic V1 CRT barrel curve
      c *= (1. + k * dot(c, c)) / (1. + k);
      vec2 duv = c * .5 + .5;
      float sd = sdRound(c * .5, vec2(.5), .035);               // smooth bezel border

      float t = floor(uTime * 24.);
      float g = clamp(uGlitch, 0., 1.);
      float row = floor(duv.y * 24.);
      float rn = hash(vec2(row, t));
      duv.x += step(1. - g * .45, rn) * (hash(vec2(row * 1.7 + 3., t)) - .5) * .06 * g;
      float fine = floor(duv.y * uRes.y / (2. * uDpr));
      duv.x += (hash(vec2(fine, t)) - .5) * (.0007 + g * .0035);

      float ca = .0017 + g * .006 + dot(c, c) * .0018;          // authentic V1 chromatic aberration
      vec3 col;
      col.r = texture2D(tDiffuse, duv + vec2(ca, 0.)).r;
      col.g = texture2D(tDiffuse, duv).g;
      col.b = texture2D(tDiffuse, duv - vec2(ca, 0.)).b;

      vec2 px = 3. / uRes;                                      // V1 phosphor bloom
      vec3 bl = texture2D(tDiffuse, duv + vec2(px.x, 0.)).rgb + texture2D(tDiffuse, duv - vec2(px.x, 0.)).rgb
              + texture2D(tDiffuse, duv + vec2(0., px.y)).rgb + texture2D(tDiffuse, duv - vec2(0., px.y)).rgb;
      col += bl * .07 * (1. - uLight * .85);

      float sl = .5 + .5 * sin(gl_FragCoord.y / uDpr * 2.0944); // V1 scanlines (3px)
      col *= mix(1., .7 + .3 * sl, mix(.85, .4, uLight));
      float m = mod(floor(gl_FragCoord.x / uDpr), 3.);          // aperture grille
      vec3 mk = m < 1. ? vec3(1., .9, .9) : (m < 2. ? vec3(.9, 1., .9) : vec3(.9, .9, 1.));
      col *= mix(vec3(1.), mk, .55);
      col *= 1. + .05 * exp(-pow((fract(duv.y * .6 - uTime * .08) - .5) * 14., 2.));

      vec2 sc = vec2(floor(duv.x * 60.), floor(duv.y * uRes.y / (2. * uDpr)));
      float sh = hash(sc + vec2(t * .37, t * 1.13));
      col = mix(col, vec3(.93, .91, .97), step(.99945 - g * .004, sh) * .75);

      col += (hash(gl_FragCoord.xy + fract(uTime) * 100.) - .5) * .055;
      col *= .985 + .015 * sin(uTime * 60.);
      float vig = smoothstep(1.6, .45, length(c * vec2(.95, 1.05)));
      col *= mix(.42, 1., vig);

      float inside = 1. - smoothstep(-.002, .002, sd);
      col *= inside;
      col += uFlash;

      if (bz > .001) {
        vec3 bez = mix(vec3(.88, .88, .9), vec3(.62, .62, .66), smoothstep(.0, .75, length(vUv - .5)));
        bez *= .72 + .28 * smoothstep(0., .03, sd);
        col = mix(col, bez, (1. - inside) * smoothstep(0., .12, bz));
      }
      gl_FragColor = vec4(col, 1.);
    }`,
});
const postScene = new THREE.Scene();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/* ---------- background plane (quadtree grid <-> light studio smooth scan-wipe) ---------- */
const gridCanvas = document.createElement('canvas');
const gctx = gridCanvas.getContext('2d');
const gridTex = new THREE.CanvasTexture(gridCanvas);
gridTex.minFilter = THREE.LinearFilter; gridTex.generateMipmaps = false;
const bgMat = new THREE.ShaderMaterial({
  depthWrite: false,
  uniforms: { uGrid: { value: gridTex }, uLight: { value: 0 }, uGridOn: { value: 0 } },
  vertexShader: VERT,
  fragmentShader: /* glsl */`
    uniform sampler2D uGrid; uniform float uLight, uGridOn; varying vec2 vUv;
    void main(){
      vec3 dark = vec3(.02, .016, .03) + texture2D(uGrid, vUv).rgb * uGridOn;
      float r = length((vUv - .5) * vec2(1.25, 1.));
      vec3 light = mix(vec3(.915, .915, .93), vec3(.73, .73, .76), smoothstep(.12, .85, r));
      // Silky scan-curtain wipe blended with cross-fade
      float wipePos = uLight * 1.32 - .16;
      float wipe = 1. - smoothstep(wipePos - .24, wipePos + .16, vUv.y);
      float m = mix(uLight, wipe, .55);
      float edgeGlow = exp(-pow((vUv.y - wipePos) * 14., 2.)) * sin(uLight * 3.14159) * .22;
      vec3 col = mix(dark, light, clamp(m, 0., 1.)) + vec3(.65, .52, 1.) * edgeGlow;
      gl_FragColor = vec4(col, 1.);
    }`,
});
const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
bgPlane.position.z = -4; bgPlane.renderOrder = -1;
scene.add(bgPlane);

/* ---------- V1 authentic 3D instanced voxel portrait + natural subtle blink & gaze ---------- */
const heroGroup = new THREE.Group();
scene.add(heroGroup);
let voxelMesh = null, voxelMat = null;
let portraitImg = null, portraitTex = null, portraitW = 1, portraitH = 1, portraitY = 0;
let mask = null;
const portraitRect = { x: 0, y: 0, w: 1, h: 1 };

// Exact Vision facial feature coordinates for IMG-01.png (top-down normalized u, v)
const EYES = [
  { cx: 0.4070, cy: 0.5034, rx: 0.066, ry: 0.0155, tilt:  0.051 },
  { cx: 0.7001, cy: 0.5030, rx: 0.065, ry: 0.0155, tilt: -0.053 },
];
const ZONES = {
  eyeL:  { cx: 0.407, cy: 0.503, rx: 0.105, ry: 0.062 },
  eyeR:  { cx: 0.700, cy: 0.503, rx: 0.105, ry: 0.062 },
  mouth: { cx: 0.557, cy: 0.706, rx: 0.145, ry: 0.072 },
  earL:  { cx: 0.195, cy: 0.555, rx: 0.125, ry: 0.100, studX: 0.2083, studY: 0.5938 },
  earR:  { cx: 0.880, cy: 0.555, rx: 0.125, ry: 0.100, studX: 0.8802, studY: 0.5898 },
};

const VOXEL_VERT = /* glsl */`
  attribute vec3 aOffset; attribute vec3 aColor; attribute vec3 aLidColor;
  attribute vec4 aRand; attribute vec2 aUv; attribute vec4 aEye; attribute vec4 aZone; attribute float aEdge;
  uniform float uTime, uExplode, uReveal, uCell, uHalfH, uFade;
  uniform float uBlinkL, uBlinkR, uBreath;
  uniform float uEyeHoverL, uEyeHoverR, uMouthHover, uEarHoverL, uEarHoverR;
  varying vec3 vColor; varying vec3 vLidColor; varying vec3 vN;
  varying float vE; varying vec3 vRand; varying vec2 vUv; varying vec4 vEye; varying float vSparkle; varying float vEdge; varying float vStud;
  mat3 rotAxis(vec3 a, float ang){
    a = normalize(a); float s = sin(ang), c = cos(ang), oc = 1. - c;
    return mat3(oc*a.x*a.x + c, oc*a.x*a.y + a.z*s, oc*a.z*a.x - a.y*s,
                oc*a.x*a.y - a.z*s, oc*a.y*a.y + c, oc*a.y*a.z + a.x*s,
                oc*a.z*a.x + a.y*s, oc*a.y*a.z - a.x*s, oc*a.z*a.z + c);
  }
  void main(){
    float ny = aOffset.y / uHalfH;
    float thr = (1. - ny) * .5 * .7 + aRand.w * .3;
    float rv = clamp((uReveal - thr) / .15, 0., 1.);
    float e = clamp(uExplode * 1.6 - aRand.w * .6, 0., 1.); e = e * e * (3. - 2. * e);
    vec3 dir = normalize(vec3(aRand.x * 2. - 1., aRand.y * 2. - 1., aRand.z * 1.6 + .25));
    mat3 R = rotAxis(aRand.xyz - .5 + 1e-3, e * (3. + aRand.x * 6.));
    float fadeSc = mix(1., smoothstep(0., .5, uFade), smoothstep(0., .15, e));
    float sc = uCell * (mix(.95, .88, smoothstep(0., .15, e)) * mix(.55, 1., aEdge) + e * aRand.y * 1.55) * rv * fadeSc;
    vec3 p = R * (position * sc);
    vec3 off = aOffset + dir * e * (2.5 + aRand.z * 6.8);
    off.z += (1. - rv) * 3.;

    float alive = 1. - e;
    // Gentle natural breathing in shoulders + subtle micro-wave
    float chest = smoothstep(.76, .95, 1. - aUv.y);
    off.y += uBreath * .028 * chest * alive;
    off.z += sin(uTime * 1.4 + aOffset.y * 3. + aOffset.x * 2.) * .014 * alive;

    // Keep voxel grid tightly sealed (all eye/mouth expression curves happen via seamless UV warp!)
    float eyeH = aUv.x < .55 ? uEyeHoverL : uEyeHoverR;
    if (aEye.w > .001) off.z += eyeH * .028 * aEye.w * alive;
    if (aZone.x > .001) off.z += uMouthHover * aZone.x * .032 * alive;

    // Ear hover: clean Z-depth pulse & subtle twinkle (no X/Y tearing)
    float earAct = aZone.y * uEarHoverL + aZone.z * uEarHoverR;
    if (earAct > .001) {
      float wig = sin(uTime * 22. + aOffset.y * 10.) * .035;
      off.z += (earAct * .065 + earAct * wig) * alive;
    }
    // Project silver stud earrings slightly forward on the earlobes so they catch light clearly
    if (aZone.w > .05) off.z += aZone.w * .09 * alive;

    // Crisp twinkle on earring studs + subtle zone highlight
    float earSideH = aUv.x < .5 ? uEarHoverL : uEarHoverR;
    float studIdle = aZone.w * (.48 + .20 * sin(uTime * 2.6 + (aUv.x < .5 ? 0. : 1.7)));
    float studHover = aZone.w * earSideH * (.70 + .30 * sin(uTime * 18.));
    float earGlow = earAct * .26;
    float lipGlow = aZone.x * uMouthHover * .20;
    float eyeGlow = aEye.w * eyeH * .18;
    vStud = clamp(studIdle + studHover, 0., 1.35) * alive;
    vSparkle = clamp(earGlow + lipGlow + eyeGlow, 0., 1.0) * alive;

    vN = normalMatrix * (R * normal);
    vColor = aColor; vLidColor = aLidColor; vE = e; vRand = aRand.xyz; vUv = aUv; vEye = aEye; vEdge = aEdge;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(off + p, 1.);
  }`;

const VOXEL_FRAG = /* glsl */`
  uniform sampler2D uPortraitTex;
  uniform float uBlinkL, uBlinkR, uEyeHoverL, uEyeHoverR, uMouthHover, uFade, uAspect;
  uniform vec2 uGaze;
  uniform vec3 uSpot;
  varying vec3 vColor; varying vec3 vLidColor; varying vec3 vN;
  varying float vE; varying vec3 vRand; varying vec2 vUv; varying vec4 vEye; varying float vSparkle; varying float vEdge; varying float vStud;
  vec3 hsv(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  vec3 v1Grade(vec3 rgb){
    float lum = dot(rgb, vec3(.299, .587, .114));
    float l = clamp(pow(max(lum, 0.), .85) * 1.08, 0., 1.);
    vec3 tint = mix(vec3(.13, .08, .26), vec3(.84, .77, 1.0), l);
    return mix(tint, rgb, .18);
  }
  void main(){
    vec3 n = normalize(vN);
    float diff = max(dot(n, normalize(vec3(.35, .5, 1.))), 0.);
    vec3 base = vColor;

    // Seamless UV-warp mouth smile (lip corners curve smoothly UP with ZERO voxel cracks!)
    if (uMouthHover > .005) {
      float iu = vUv.x, iv = 1. - vUv.y;
      float dx = (iu - ${ZONES.mouth.cx}) / .125;
      float dy = (iv - ${ZONES.mouth.cy}) / .052;
      float env = exp(-(dx * dx * .75 + dy * dy));
      if (env > .01) {
        float corner = clamp(dx * dx, 0., 1.25);
        vec2 muv = vUv - vec2(dx * .009, corner * .014) * env * uMouthHover;
        base = v1Grade(texture2D(uPortraitTex, muv).rgb);
      }
    }

    if (vEye.x > .5) {
      float blink = vEye.x < 1.5 ? uBlinkL : uBlinkR;
      float squint = vEye.x < 1.5 ? uEyeHoverL : uEyeHoverR;
      float t = vEye.y;
      float hx = vEye.z;
      float pin = clamp(1. - hx * hx, 0., 1.);
      // Subtle organic gaze shift inside open eye voxels
      vec2 suv = vUv - vec2(uGaze.x * .014, uGaze.y * .006) * pin * sin(t * 3.14159);
      base = v1Grade(texture2D(uPortraitTex, suv).rgb);

      // Fast, soft natural eyelid closure + playful lower-lid squint on eye hover
      float upper = clamp(blink * .88 + squint * .16, 0., .92);
      float lower = clamp(1. - blink * .12 - squint * .32, .52, 1.);
      float covTop = 1. - smoothstep(upper - .18, upper + .06, t);
      float covBot = smoothstep(lower - .06, lower + .18, t);
      float act = max(blink, squint * .85);
      float cov = clamp(max(covTop, covBot), 0., 1.) * smoothstep(.03, .22, act);
      base = mix(base, vLidColor, cov);
      float lash = exp(-pow((t - upper) / .18, 2.)) * smoothstep(.12, .45, blink) * (.4 + .6 * pin);
      base *= 1. - lash * .48;
    }

    vec3 c = base * (.42 + .7 * diff);
    c += vec3(.72, .60, 1.0) * vSparkle * .65;
    c = mix(c, vec3(.96, .97, 1.0), clamp(vStud * .68, 0., .85));
    c += vec3(.94, .95, 1.0) * vStud * .38;

    // Cinematic circular flashlight spotlight with smooth radial gradient & filmic highlight roll-off
    if (uSpot.z > .002) {
      vec2 ds = (vUv - uSpot.xy) * vec2(uAspect, 1.0);
      float d2 = dot(ds, ds);
      float spill = exp(-d2 * 120.0);
      float core  = exp(-d2 * 420.0);
      vec3 spotDir = normalize(vec3(-ds.x * 4.5, -ds.y * 4.5, 0.78));
      float spotN = .72 + .35 * max(dot(n, spotDir), 0.);
      c *= 1. + uSpot.z * (spill * .15 + core * .16) * spotN;
      c += vec3(.92, .88, 1.0) * uSpot.z * (core * .055 + spill * .02) * spotN;
      // Soft filmic knee so facial features inside the beam stay crisp and never clip to flat white
      vec3 hi = max(c - .82, 0.);
      c = min(c, .82) + hi / (1. + hi * 2.2);
    }

    vec3 glow = hsv(fract(vRand.x * .9 + .55));
    c = mix(c, glow * (.55 + .7 * diff), vE * .8);
    c += vE * .12 * glow;
    gl_FragColor = vec4(c, uFade * mix(vEdge, 1., smoothstep(0., .15, vE)));
  }`;

function v1GradeJS(r, g, b) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const l = clamp(Math.pow(lum, 0.85) * 1.08);
  const dark = [0.13, 0.08, 0.26], lav = [0.84, 0.77, 1.0];
  return [
    lerp(lerp(dark[0], lav[0], l), r, 0.18),
    lerp(lerp(dark[1], lav[1], l), g, 0.18),
    lerp(lerp(dark[2], lav[2], l), b, 0.18),
  ];
}

function buildVoxels(img) {
  const cols = innerWidth < 700 ? 74 : 108;
  const rows = Math.round(cols * img.height / img.width);
  const cv = document.createElement('canvas'); cv.width = cols; cv.height = rows;
  const c2 = cv.getContext('2d', { willReadFrequently: true });
  c2.drawImage(img, 0, 0, cols, rows);
  const d = c2.getImageData(0, 0, cols, rows).data;

  const sampleSkin = (col, row) => {
    let sr = 0, sg = 0, sb = 0, cnt = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = clamp(col + dx, 0, cols - 1), yy = clamp(row + dy, 0, rows - 1);
      const k = (yy * cols + xx) * 4;
      if (d[k + 3] > 200) { sr += d[k] / 255; sg += d[k + 1] / 255; sb += d[k + 2] / 255; cnt++; }
    }
    return cnt ? [sr / cnt, sg / cnt, sb / cnt] : [0.76, 0.62, 0.56];
  };

  // Precompute smoothed alpha & luminance for silky-smooth jawline/neck/shoulder contours
  const alphaArr = new Float32Array(cols * rows);
  const lumArr = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    alphaArr[i] = d[i * 4 + 3] / 255;
    lumArr[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  }
  const smoothField = (arr, x, y, rad = 1) => {
    let s = 0, w = 0;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const xx = clamp(x + dx, 0, cols - 1), yy = clamp(y + dy, 0, rows - 1);
      const wt = (dx === 0 && dy === 0) ? 2 : (dx === 0 || dy === 0 ? 1.2 : 0.7);
      s += arr[yy * cols + xx] * wt; w += wt;
    }
    return s / w;
  };
  const interiorRGB = (x, y) => {
    // Pick nearest solid interior pixel to eliminate any bright white cutout fringe on neck/shoulder
    let bestA = 0, br = d[(y * cols + x) * 4], bg = d[(y * cols + x) * 4 + 1], bb = d[(y * cols + x) * 4 + 2];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = clamp(x + dx, 0, cols - 1), yy = clamp(y + dy, 0, rows - 1);
      const k = (yy * cols + xx) * 4;
      if (d[k + 3] > bestA) { bestA = d[k + 3]; br = d[k]; bg = d[k + 1]; bb = d[k + 2]; }
    }
    return [br / 255, bg / 255, bb / 255];
  };

  const cell = portraitW / cols;
  const offsets = [], colors = [], lidColors = [], rands = [], uvs = [], eyes = [], zones = [], edges = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x, i = idx * 4;
      const iu = (x + 0.5) / cols, iv = (y + 0.5) / rows;
      const aRaw = alphaArr[idx];
      const lowerMask = smooth(0.50, 0.62, iv); // smooth contour feathering on jaw, neck & shoulders
      const aEff = lowerMask > 0 ? lerp(aRaw, smoothField(alphaArr, x, y, 1), lowerMask * 0.85) : aRaw;
      if (aEff < (lowerMask > 0.2 ? 0.20 : 0.50)) continue;

      let r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      if (lowerMask > 0.2 && aRaw < 0.92) {
        const clean = interiorRGB(x, y);
        r = clean[0]; g = clean[1]; b = clean[2];
      }
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const lumZ = lerp(lum, smoothField(lumArr, x, y, 1), lowerMask * 0.9);
      const nx = iu * 2 - 1, ny = 1 - iv * 2;

      // Authentic V1 clean rounded dome + smooth luminance relief (no jagged neck/collar Z-step)
      const dome = Math.sqrt(Math.max(0, 1 - nx * nx * 0.88));
      offsets.push(nx * portraitW / 2, ny * portraitH / 2, dome * 0.85 + lumZ * 0.22 - 0.5);

      const graded = v1GradeJS(r, g, b);
      colors.push(graded[0], graded[1], graded[2]);
      uvs.push(iu, 1 - iv);
      rands.push(Math.random(), Math.random(), Math.random(), Math.random());
      edges.push(lowerMask > 0.2 ? smooth(0.20, 0.86, aEff) : 1.0);

      // Eye aperture & soft brow proximity
      let eyeId = 0, eyeT = 0, eyeHx = 0, browW = 0;
      let lid = graded;
      for (let ei = 0; ei < 2; ei++) {
        const e = EYES[ei];
        const dx = (iu - e.cx) / e.rx;
        const cySlope = e.cy + dx * e.rx * e.tilt;
        const dy = iv - cySlope;
        if (Math.abs(dx) < 1) {
          const halfH = e.ry * Math.pow(Math.max(0, 1 - dx * dx), 0.72);
          if (Math.abs(dy) <= halfH * 1.08) {
            eyeId = ei + 1;
            eyeT = clamp((dy + halfH) / (2 * halfH), 0, 1);
            eyeHx = clamp(dx, -1, 1);
            const sk = sampleSkin(x, Math.round((cySlope + 0.026) * rows));
            lid = v1GradeJS(sk[0] * 0.88, sk[1] * 0.86, sk[2] * 0.88);
          }
        }
        const bdx = (iu - e.cx) / (e.rx * 1.4);
        const bdy = (iv - (e.cy - 0.036)) / 0.028;
        browW = Math.max(browW, Math.exp(-(bdx * bdx + bdy * bdy)));
      }
      lidColors.push(lid[0], lid[1], lid[2]);
      eyes.push(eyeId, eyeT, eyeHx, browW);

      // Mouth corner smile lift, Left Ear, Right Ear, Earring stud sparkle weights
      const mdx = (iu - ZONES.mouth.cx) / 0.135, mdy = (iv - ZONES.mouth.cy) / 0.048;
      const mouthCorner = Math.exp(-(mdx * mdx + mdy * mdy)) * clamp(Math.abs(iu - ZONES.mouth.cx) / 0.075, 0.2, 1.0);
      const elx = (iu - ZONES.earL.cx) / 0.085, ely = (iv - ZONES.earL.cy) / 0.075;
      const earL = Math.exp(-(elx * elx + ely * ely));
      const erx = (iu - ZONES.earR.cx) / 0.085, ery = (iv - ZONES.earR.cy) / 0.075;
      const earR = Math.exp(-(erx * erx + ery * ery));
      const sl = Math.exp(-(Math.pow((iu - ZONES.earL.studX) / 0.017, 2) + Math.pow((iv - ZONES.earL.studY) / 0.011, 2)));
      const sr = Math.exp(-(Math.pow((iu - ZONES.earR.studX) / 0.017, 2) + Math.pow((iv - ZONES.earR.studY) / 0.011, 2)));
      zones.push(mouthCorner, earL, earR, Math.max(sl, sr));
    }
  }
  const box = new THREE.BoxGeometry(1, 1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = box.index;
  geo.setAttribute('position', box.getAttribute('position'));
  geo.setAttribute('normal', box.getAttribute('normal'));
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(new Float32Array(offsets), 3));
  geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(colors), 3));
  geo.setAttribute('aLidColor', new THREE.InstancedBufferAttribute(new Float32Array(lidColors), 3));
  geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(new Float32Array(rands), 4));
  geo.setAttribute('aUv', new THREE.InstancedBufferAttribute(new Float32Array(uvs), 2));
  geo.setAttribute('aEye', new THREE.InstancedBufferAttribute(new Float32Array(eyes), 4));
  geo.setAttribute('aZone', new THREE.InstancedBufferAttribute(new Float32Array(zones), 4));
  geo.setAttribute('aEdge', new THREE.InstancedBufferAttribute(new Float32Array(edges), 1));
  geo.instanceCount = offsets.length / 3;
  voxelMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: true,
    uniforms: {
      uTime: { value: 0 }, uExplode: { value: 0 }, uReveal: { value: 0 },
      uCell: { value: cell }, uHalfH: { value: portraitH / 2 }, uFade: { value: 1 },
      uPortraitTex: { value: portraitTex },
      uBlinkL: { value: 0 }, uBlinkR: { value: 0 },
      uEyeHoverL: { value: 0 }, uEyeHoverR: { value: 0 },
      uMouthHover: { value: 0 }, uEarHoverL: { value: 0 }, uEarHoverR: { value: 0 },
      uGaze: { value: new THREE.Vector2(0, 0) },
      uSpot: { value: new THREE.Vector3(0.5, 0.5, 0) },
      uAspect: { value: img.width / img.height },
      uBreath: { value: 0 },
    },
    vertexShader: VOXEL_VERT, fragmentShader: VOXEL_FRAG,
  });
  if (voxelMesh) { heroGroup.remove(voxelMesh); voxelMesh.geometry.dispose(); voxelMesh.material.dispose(); }
  voxelMesh = new THREE.Mesh(geo, voxelMat);
  voxelMesh.frustumCulled = false;
  heroGroup.add(voxelMesh);
}

function buildMask(img) {
  const mw = 150, mh = Math.round(mw * img.height / img.width);
  const cv = document.createElement('canvas'); cv.width = mw; cv.height = mh;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, mw, mh);
  const d = c.getImageData(0, 0, mw, mh).data;
  const m = new Uint8Array(mw * mh);
  for (let i = 0; i < mw * mh; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  const R = 5, tmp = new Uint8Array(mw * mh), md = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    let v = 0; for (let k = -R; k <= R && !v; k++) { const xx = x + k; if (xx >= 0 && xx < mw && m[y * mw + xx]) v = 1; }
    tmp[y * mw + x] = v;
  }
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    let v = 0; for (let k = -R; k <= R && !v; k++) { const yy = y + k; if (yy >= 0 && yy < mh && tmp[yy * mw + x]) v = 1; }
    md[y * mw + x] = v;
  }
  const W1 = mw + 1, sat = new Float32Array(W1 * (mh + 1));
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++)
    sat[(y + 1) * W1 + x + 1] = md[y * mw + x] + sat[y * W1 + x + 1] + sat[(y + 1) * W1 + x] - sat[y * W1 + x];
  mask = { mw, mh, sat };
}

function maskMixed(x, y, s) {
  const pr = portraitRect, { mw, mh, sat } = mask, W1 = mw + 1;
  const fx0 = (x - pr.x) / pr.w * mw, fx1 = (x + s - pr.x) / pr.w * mw;
  const fy0 = (y - pr.y) / pr.h * mh, fy1 = (y + s - pr.y) / pr.h * mh;
  if (fx1 <= 0 || fy1 <= 0 || fx0 >= mw || fy0 >= mh) return false;
  const x0 = clamp(Math.floor(fx0), 0, mw - 1), y0 = clamp(Math.floor(fy0), 0, mh - 1);
  const x1 = clamp(Math.max(Math.ceil(fx1), x0 + 1), 1, mw), y1 = clamp(Math.max(Math.ceil(fy1), y0 + 1), 1, mh);
  const sum = sat[y1 * W1 + x1] - sat[y0 * W1 + x1] - sat[y1 * W1 + x0] + sat[y0 * W1 + x0];
  if (sum <= 0) return false;
  const inside = fx0 >= 0 && fy0 >= 0 && fx1 <= mw && fy1 <= mh;
  return !inside || sum < (x1 - x0) * (y1 - y0);
}

/* Interactive fading cursor wake for ultra-fine recursive Quadtree grid subdivision */
const gridTrail = [];
let lastTrailX = -999, lastTrailY = -999;

function drawGrid(time, dt) {
  const W = innerWidth, H = innerHeight, gs = gridCanvas.width / W;
  gctx.setTransform(gs, 0, 0, gs, 0, 0);
  gctx.fillStyle = '#000'; gctx.fillRect(0, 0, W, H);

  // Update smooth fading cursor wake points (only when cursor is over background)
  const overFace = mouse.inside && mouse.px > portraitRect.x + portraitRect.w * 0.14
    && mouse.px < portraitRect.x + portraitRect.w * 0.86
    && mouse.py > portraitRect.y + portraitRect.h * 0.10;
  if (mouse.inside && !overFace) {
    if (Math.hypot(mouse.px - lastTrailX, mouse.py - lastTrailY) > 10 || gridTrail.length === 0) {
      gridTrail.push({ x: mouse.px, y: mouse.py, life: 1 });
      if (gridTrail.length > 18) gridTrail.shift();
      lastTrailX = mouse.px; lastTrailY = mouse.py;
    } else if (gridTrail.length) {
      // Keep the head alive while hovering steadily in background
      gridTrail[gridTrail.length - 1].x = mouse.px;
      gridTrail[gridTrail.length - 1].y = mouse.py;
      gridTrail[gridTrail.length - 1].life = 1;
    }
  }
  for (let i = gridTrail.length - 1; i >= 0; i--) {
    gridTrail[i].life -= dt * 2.1;
    if (gridTrail[i].life <= 0) gridTrail.splice(i, 1);
  }

  // Recursive Quadtree grid: subdivides up to 5 levels deep (base / 32) around cursor wake
  const base = Math.max(44, Math.round(H / 8));
  const silMinS = base / 16;   // silhouette detail (4 levels)
  const fineMinS = base / 32;  // interactive ultra-fine detail around cursor (5 levels)
  const P = [0, 1, 2, 3, 4, 5].map(() => new Path2D());
  const O = [0, 1, 2, 3, 4, 5].map(() => new Path2D());
  const HP = new Path2D(), HO = new Path2D(); // illuminated ultra-fine active cells
  const tt = Math.floor(time * 2.5);
  const nx = Math.ceil(W / base / 2) + 1, ny = Math.ceil(H / base / 2) + 1;
  const tn = gridTrail.length;

  const wakeStrength = (cx, cy, s) => {
    let best = 0;
    for (let k = 0; k < tn; k++) {
      const p = gridTrail[k];
      const rad = (s * 1.45 + 56) * (0.45 + 0.55 * p.life);
      const dx = p.x - cx, dy = p.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < rad * rad) {
        const w = (1 - Math.sqrt(d2) / rad) * p.life;
        if (w > best) best = w;
      }
    }
    return best;
  };

  const sub = (x, y, s, l) => {
    const cx = x + s * 0.5, cy = y + s * 0.5;
    const wk = tn ? wakeStrength(cx, cy, s) : 0;
    let split = false;
    if (s > silMinS * 1.01 && mask && maskMixed(x, y, s)) {
      split = true;
    } else if (wk > 0 && s > fineMinS * 1.01) {
      // Progressive nested refinement: outer ring splits coarse, core splits all the way to ultra-fine
      const need = l >= 4 ? 0.48 : l === 3 ? 0.28 : l === 2 ? 0.14 : 0.05;
      if (wk > need) split = true;
    }
    if (!split && l < 2 && hash3(x, y, tt) < 0.025) split = true;

    if (split) {
      const h = s * 0.5;
      sub(x, y, h, l + 1); sub(x + h, y, h, l + 1);
      sub(x, y + h, h, l + 1); sub(x + h, y + h, h, l + 1);
      return;
    }
    if (wk > 0.25 && l >= 3) {
      HP.moveTo(x, y + 0.5); HP.lineTo(x + s, y + 0.5);
      HO.moveTo(x + 0.5, y); HO.lineTo(x + 0.5, y + s);
    } else {
      const L = Math.min(l, 5);
      P[L].moveTo(x, y + 0.5); P[L].lineTo(x + s, y + 0.5);
      O[L].moveTo(x + 0.5, y); O[L].lineTo(x + 0.5, y + s);
    }
  };
  for (let j = -ny; j < ny; j++) for (let i = -nx; i < nx; i++) sub(W / 2 + i * base, H / 2 + j * base, base, 0);

  const A = [0.88, 0.74, 0.62, 0.52, 0.44, 0.36];
  gctx.lineWidth = 1;
  for (let L = 0; L < 6; L++) {
    gctx.strokeStyle = `rgba(150, 96, 238, ${A[L]})`; gctx.stroke(P[L]);
    gctx.strokeStyle = `rgba(212, 118, 62, ${A[L] * 0.85})`; gctx.stroke(O[L]);
  }
  // Crisp illuminated fine cells around cursor wake
  if (tn) {
    gctx.strokeStyle = 'rgba(186, 142, 255, 0.78)'; gctx.stroke(HP);
    gctx.strokeStyle = 'rgba(244, 146, 82, 0.68)'; gctx.stroke(HO);
  }

  // Subtle radial glow right behind the active fine-grid core
  if (mouse.inside && !overFace) {
    const grd = gctx.createRadialGradient(mouse.px, mouse.py, 0, mouse.px, mouse.py, 165);
    grd.addColorStop(0, 'rgba(175, 130, 255, 0.14)');
    grd.addColorStop(0.55, 'rgba(225, 130, 72, 0.05)');
    grd.addColorStop(1, 'rgba(0, 0, 0, 0)');
    gctx.fillStyle = grd;
    gctx.fillRect(mouse.px - 165, mouse.py - 165, 330, 330);
  }
  gridTex.needsUpdate = true;
}

/* ---------- work carousel (curved CRT screens with smooth alpha enter/exit) ---------- */
const CARD_A = 16 / 9;
const cards = [];
let cardW = 1, cardH = 1;
const CARD_VERT = /* glsl */`
  uniform float uBend; varying vec2 vUv;
  void main(){
    vUv = uv; vec3 p = position; vec2 n = uv * 2. - 1.;
    p.z += uBend * (1. - n.x * n.x) * (1. - n.y * n.y * .6);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;
const CARD_FRAG = /* glsl */`
  uniform sampler2D uTex; uniform float uDim, uAlpha; uniform vec2 uScale; varying vec2 vUv;
  void main(){
    vec2 uv = (vUv - .5) * uScale + .5;
    vec3 c = texture2D(uTex, uv).rgb;
    float l = dot(c, vec3(.299, .587, .114));
    c = mix(c, l * vec3(.9, .85, 1.02) * 1.05, .28);
    c = mix(c, vec3(.13, .09, .2) + c * .25, uDim);
    vec2 n = vUv * 2. - 1.;
    c *= mix(.82, 1., smoothstep(1., .9, abs(n.x)) * smoothstep(1., .88, abs(n.y)));
    gl_FragColor = vec4(c, uAlpha);
  }`;

/* ---------- contact: textured corridor with cursor ripple & smooth alpha crossfade ---------- */
const contactMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: {
    uTex: { value: null }, uTexScale: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uAmp: { value: 0 }, uAspect: { value: 1 }, uZoom: { value: 1 },
    uPar: { value: new THREE.Vector2() }, uAlpha: { value: 0 },
  },
  vertexShader: VERT,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D uTex; uniform vec2 uTexScale, uMouse, uPar; uniform float uTime, uAmp, uAspect, uZoom, uAlpha; varying vec2 vUv;
    void main(){
      vec2 asp = vec2(uAspect, 1.);
      vec2 uv = vUv;
      vec2 dm = (uv - uMouse) * asp; float r = length(dm);
      float w = sin(r * 60. - uTime * 7.) * exp(-r * 4.5) * uAmp;
      uv += normalize(dm + 1e-5) / asp * w * .022;
      uv.x += sin(uv.y * 80. + uTime * 3.) * .0025 * uAmp;
      vec2 tuv = (uv - .5) * uTexScale / uZoom + .5 + uPar * .03;
      vec3 col = texture2D(uTex, tuv).rgb;
      col = mix(col, col * vec3(.95, .7, 1.1), .35);
      col *= .55 + .45 * smoothstep(.0, .9, length((vUv - .5) * asp));
      gl_FragColor = vec4(col, uAlpha);
    }`,
});
const contactMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), contactMat);
contactMesh.visible = false;
contactMesh.renderOrder = 6;
contactMesh.position.z = 1.5;
scene.add(contactMesh);

/* ---------------------------------------------------------------
   loading
---------------------------------------------------------------- */
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
const pillDot = $('#loader .pill i');
manager.onProgress = (_u, loaded, total) => { pillDot.style.width = `${5 + (loaded / total) * 129}px`; };

portraitTex = loader.load(CONFIG.portrait, (t) => {
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  portraitImg = t.image;
});
contactMat.uniforms.uTex.value = loader.load(CONFIG.contactBg, (t) => { contactMat.userData.texA = t.image.width / t.image.height; layout(); });
document.querySelector('.m-bg').style.backgroundImage = `url('${CONFIG.roomBg}')`;
CONFIG.projects.forEach((p, i) => {
  const tex = loader.load(p.img, (t) => {
    const a = t.image.width / t.image.height;
    m.material.uniforms.uScale.value.set(a > CARD_A ? CARD_A / a : 1, a > CARD_A ? 1 : a / CARD_A);
  });
  tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1 / CARD_A, 40, 24),
    new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uTex: { value: tex }, uDim: { value: 0 }, uBend: { value: 0 }, uAlpha: { value: 1 }, uScale: { value: new THREE.Vector2(1, 1) } },
      vertexShader: CARD_VERT, fragmentShader: CARD_FRAG,
    }),
  );
  m.visible = false; m.userData.i = i; m.renderOrder = 4;
  scene.add(m); cards.push(m);
});
const loadStart = performance.now();
manager.onLoad = () => setTimeout(start, Math.max(0, 1100 - (performance.now() - loadStart)));
manager.onError = (u) => console.warn('failed to load', u);

/* ---------------------------------------------------------------
   layout
---------------------------------------------------------------- */
function layout() {
  const W = innerWidth, H = innerHeight;
  renderer.setSize(W, H, false);
  const db = renderer.getDrawingBufferSize(new THREE.Vector2());
  rt.setSize(db.x, db.y);
  postMat.uniforms.uRes.value.copy(db);
  camera.aspect = W / H; camera.updateProjectionMatrix();

  const gs = Math.min(DPR, 1.5);
  gridCanvas.width = Math.round(W * gs); gridCanvas.height = Math.round(H * gs);
  bgPlane.scale.set(visW(-4) * 1.02, visH(-4) * 1.02, 1);

  // V1 exact framing: portrait fills viewport height, shoulders meet bottom edge
  const h0 = visH(0), w0 = visW(0);
  if (portraitImg) {
    const a = portraitImg.width / portraitImg.height;
    portraitH = h0 * 1.06; portraitW = portraitH * a;
    if (portraitW > w0 * 0.95) { portraitW = w0 * 0.95; portraitH = portraitW / a; }
    portraitY = -h0 / 2 + portraitH / 2 - portraitH * 0.04;
    heroGroup.position.set(0, portraitY, 0.35);
    const ppu = H / h0;
    portraitRect.w = portraitW * ppu; portraitRect.h = portraitH * ppu;
    portraitRect.x = W / 2 - portraitRect.w / 2;
    portraitRect.y = H / 2 - portraitY * ppu - portraitRect.h / 2;
    buildVoxels(portraitImg);
  }

  cardH = Math.min(h0 * 0.55, (w0 * (W < 760 ? 0.86 : 0.52)) / CARD_A);
  cardW = cardH * CARD_A;
  cards.forEach((m) => { m.scale.set(cardW, cardW, 1); m.material.uniforms.uBend.value = 0.08; });

  contactMesh.scale.set(visW(1.5) * 1.04, visH(1.5) * 1.04, 1);
  contactMat.uniforms.uAspect.value = W / H;
  const ta = contactMat.userData.texA || 16 / 9, sa = W / H;
  contactMat.uniforms.uTexScale.value.set(Math.min(1, sa / ta), Math.min(1, ta / sa));
}
addEventListener('resize', layout);

/* ---------------------------------------------------------------
   input
---------------------------------------------------------------- */
const mouse = { x: 0, y: 0, px: -999, py: -999, pvx: 0, pvy: 0, u: 0.5, v: 0.5, inside: false, speed: 0, lastMove: 0 };
const raycaster = new THREE.Raycaster();
function onPointer(e) {
  const nx = e.clientX / innerWidth, ny = e.clientY / innerHeight;
  if (mouse.inside) { mouse.pvx = e.clientX - mouse.px; mouse.pvy = e.clientY - mouse.py; }
  mouse.speed += Math.hypot(nx - mouse.u, 1 - ny - mouse.v);
  mouse.px = e.clientX; mouse.py = e.clientY; mouse.u = nx; mouse.v = 1 - ny;
  mouse.x = nx * 2 - 1; mouse.y = -(ny * 2 - 1); mouse.inside = true;
  mouse.lastMove = performance.now();
}
addEventListener('pointermove', onPointer);
addEventListener('pointerdown', onPointer);
document.addEventListener('pointerleave', () => { mouse.inside = false; });

const vh = () => innerHeight;
function goTo(target) {
  closeMenu();
  const s = target === 'work' ? S.workA : target === 'contact' ? S.contact + 0.15 : Number(target) || 0;
  scrollTo({ top: s * vh(), behavior: 'smooth' });
}
$$('[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (modalOpen) closeProject(); goTo(a.dataset.go); }));
$$('#work-list li').forEach((li) => li.addEventListener('click', () => scrollTo({ top: (S.workA + li.dataset.i * S.workStep) * vh(), behavior: 'smooth' })));

/* menu */
const menuBtn = $('#menu-btn');
function closeMenu() { document.body.classList.remove('menu-open'); }
menuBtn.addEventListener('click', () => {
  document.body.classList.toggle('menu-open');
  if (document.body.classList.contains('menu-open')) $$('#menu nav a').forEach((a, i) => {
    burst = Math.max(burst, 0.25);
    a.animate([{ opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * 55, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
  });
});
setInterval(() => { const d = new Date(); $('#clock').textContent = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }, 1000);

/* ---------------------------------------------------------------
   case-study room
---------------------------------------------------------------- */
const modal = $('#modal'), stage = $('#stage'), thumbs = $('#m-thumbs');
let modalOpen = false, shotIndex = 1, shotList = [];
function shotsFor(p) {
  return (p.shots || [p.img, p.img, p.img]).map((x) => (typeof x === 'string' ? { src: x } : x));
}
function imgTag(s) { return `<img src="${s.src}" alt="" style="${s.zoom ? `transform:scale(${s.zoom});transform-origin:${s.origin}` : ''}">`; }
function layoutScreens() {
  $$('.screen', stage).forEach((el, k) => {
    const d = k - shotIndex, ad = Math.abs(d);
    el.style.transform = `translate(-50%,-50%) translateX(${d * 108}%) translateZ(${-ad * 160}px) rotateY(${-d * 24}deg)`;
    el.style.filter = d === 0 ? 'brightness(1.06)' : 'brightness(.72)';
    el.style.zIndex = 10 - ad;
  });
  $$('.thumb', thumbs).forEach((t, k) => t.classList.toggle('active', k === shotIndex));
}
function openProject(i) {
  const p = CONFIG.projects[i];
  shotList = shotsFor(p); shotIndex = Math.floor(shotList.length / 2);
  stage.innerHTML = shotList.map((s, k) => `<div class="screen" data-k="${k}">${imgTag(s)}</div>`).join('');
  thumbs.innerHTML = shotList.map((s, k) => `<button class="thumb" data-k="${k}">${imgTag(s)}</button>`).join('');
  $$('.screen, .thumb', modal).forEach((el) => el.addEventListener('click', () => { shotIndex = +el.dataset.k; burst = Math.max(burst, 0.16); layoutScreens(); }));
  $('#m-title').textContent = p.title;
  $('#m-info').textContent = p.info;
  $('#m-role').textContent = p.role.join('\n');
  layoutScreens();
  modalOpen = true;
  modal.classList.remove('crt-off'); modal.classList.add('open', 'crt-on');
  document.body.classList.add('modal-open');
  document.documentElement.style.overflow = 'hidden';
  cursorLabel.classList.remove('show');
  burst = 0.35;
  ['#m-title', '#m-info', '#m-role'].forEach((s, k) => { const el = $(s); delete el.dataset.text; scramble(el, 650, 200 + k * 100); });
}
function closeProject() {
  if (!modalOpen) return;
  modalOpen = false; burst = 0.3;
  modal.classList.remove('crt-on'); modal.classList.add('crt-off');
  document.body.classList.remove('modal-open');
  setTimeout(() => { if (!modalOpen) { modal.classList.remove('open', 'crt-off'); document.documentElement.style.overflow = ''; } }, 420);
}
$('#close-btn').addEventListener('click', closeProject);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeProject(); closeMenu(); }
  if (modalOpen && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    shotIndex = clamp(shotIndex + (e.key === 'ArrowLeft' ? -1 : 1), 0, shotList.length - 1); layoutScreens();
  }
});

/* ---------------------------------------------------------------
   start + silky 60/120fps loop
---------------------------------------------------------------- */
const cursorLabel = $('#cursor-label');
const heroUI = $('#hero-ui'), workUI = $('#work-ui'), contactUI = $('#contact-ui');
let started = false, revealStart = -1, burst = 0;
let sCur = 0, workPos = 0, active = -1, rotX = 0, rotY = 0, rotZ = 0, gazeX = 0, gazeY = 0;
let amp = 0, hoverCard = false, lastGrid = 0, contactShown = false;
const clock = new THREE.Clock();
let elapsed = 0;

/* Crisp, effortless natural idle blink (165ms total — speed unchanged) + fast hover reactions */
const blinkState = { next: 2.8, start: -10, dur: 0.165, doublePending: false, asym: 0.012 };
const react = {
  eyeHoverL: 0, eyeHoverR: 0, mouthHover: 0, earHoverL: 0, earHoverR: 0,
  spotU: 0.5, spotV: 0.5, spotStr: 0,
  wasEyeL: false, wasEyeR: false, lastEyeReactL: -10, lastEyeReactR: -10,
  flutterL: -10, flutterR: -10,
};
function triggerBlink(now, forceDouble = false) {
  blinkState.start = now;
  blinkState.dur = 0.165;
  blinkState.asym = (Math.random() - 0.5) * 0.016;
  blinkState.doublePending = forceDouble || Math.random() < 0.2;
  blinkState.next = now + (blinkState.doublePending ? 0.27 : 2.6 + Math.random() * 3.0);
}
function evalEyeBlink(now, offset) {
  const dt = now - (blinkState.start + offset);
  if (dt < 0 || dt > blinkState.dur) return 0;
  const p = dt / blinkState.dur;
  if (p < 0.36) return Math.sin((p / 0.36) * Math.PI * 0.5);
  return Math.cos(((p - 0.36) / 0.64) * Math.PI * 0.5);
}
function evalFlutter(now, startT) {
  const dt = now - startT;
  if (dt < 0 || dt > 0.14) return 0;
  return Math.sin((dt / 0.14) * Math.PI);
}
function inEllipse(u, v, z) {
  const dx = (u - z.cx) / z.rx, dy = (v - z.cy) / z.ry;
  return dx * dx + dy * dy <= 1;
}

function start() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  layout();
  if (portraitImg) buildMask(portraitImg);
  $('#loader').classList.add('done');
  started = true;
  revealStart = elapsed;
  blinkState.next = revealStart + 2.6;
  burst = 0.5;
  $$('#hdr [data-scramble], #hero-ui [data-scramble]').forEach((el, i) => scramble(el, 850, 450 + i * 80));
}

addEventListener('click', (e) => {
  if (!started || modalOpen || e.target.closest('a, button, li, #menu')) return;
  if (hoverCard) { openProject(active); return; }
  if (sCur < S.cut1) {
    const inPortrait = e.clientX >= portraitRect.x && e.clientX <= portraitRect.x + portraitRect.w
      && e.clientY >= portraitRect.y && e.clientY <= portraitRect.y + portraitRect.h;
    if (inPortrait) triggerBlink(elapsed, true); // click triggers a quick natural double-blink
  }
});

function setLayer(el, o) {
  el.style.opacity = o.toFixed(3);
  el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
}

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05) || 0.016;
  elapsed += dt;
  const time = elapsed;

  const sT = scrollY / vh();
  const prev = sCur;
  sCur = damp(sCur, sT, 6.8, dt);
  if (Math.abs(sT - sCur) < 0.0003) sCur = sT;
  const s = sCur, vel = Math.abs(s - prev) / Math.max(dt * 60, 0.2);

  // Silky overlapping cross-fade weights (NO abrupt 1-frame snaps)
  const explode = smoother(S.explodeA, S.explodeB, s);
  const heroFade = 1 - smoother(S.cut1 - 0.42, S.cut1 + 0.05, s);
  const lightMix = smoother(S.cut1 - 0.34, S.cut1 + 0.28, s);
  const workEnter = smoother(S.cut1 - 0.08, S.cut1 + 0.38, s);
  const workExit = 1 - smoother(S.cut2 - 0.56, S.cut2 - 0.08, s);
  const workVis = workEnter * workExit;
  const contactMix = smoother(S.cut2 - 0.24, S.cut2 + 0.22, s);

  const reveal = revealStart >= 0 ? clamp((time - revealStart - 0.30) / 2.0) : 0;
  const gridOn = revealStart >= 0 ? clamp((time - revealStart) / 0.6) : 0;

  /* ---- HERO (authentic V1 3D instanced voxels + snappy facial hover reactions) ---- */
  heroGroup.visible = heroFade > 0.005;
  if (started && heroFade > 0.25 && time >= blinkState.next) {
    if (blinkState.doublePending) {
      blinkState.doublePending = false;
      blinkState.start = time; blinkState.dur = 0.155;
      blinkState.next = time + 2.8 + Math.random() * 3.2;
    } else {
      triggerBlink(time, false);
    }
  }

  // Facial zone hover detection (left eye, right eye, mouth, left ear, right ear)
  const fu = (mouse.px - portraitRect.x) / Math.max(portraitRect.w, 1);
  const fv = (mouse.py - portraitRect.y) / Math.max(portraitRect.h, 1);
  const canReact = started && heroFade > 0.4 && mouse.inside && !modalOpen && fu > -0.05 && fu < 1.05 && fv > 0 && fv < 1;
  const overEyeL = canReact && inEllipse(fu, fv, ZONES.eyeL);
  const overEyeR = canReact && inEllipse(fu, fv, ZONES.eyeR);
  const overMouth = canReact && inEllipse(fu, fv, ZONES.mouth);
  const overEarL = canReact && inEllipse(fu, fv, ZONES.earL);
  const overEarR = canReact && inEllipse(fu, fv, ZONES.earR);

  // Entering an eye triggers a snappy playful flutter blink (natural idle blink speed unchanged!)
  if (overEyeL && !react.wasEyeL && time - react.lastEyeReactL > 0.5) { react.flutterL = time; react.lastEyeReactL = time; }
  if (overEyeR && !react.wasEyeR && time - react.lastEyeReactR > 0.5) { react.flutterR = time; react.lastEyeReactR = time; }
  react.wasEyeL = overEyeL; react.wasEyeR = overEyeR;

  react.eyeHoverL = damp(react.eyeHoverL, overEyeL ? 1 : 0, 16, dt);
  react.eyeHoverR = damp(react.eyeHoverR, overEyeR ? 1 : 0, 16, dt);
  react.mouthHover = damp(react.mouthHover, overMouth ? 1 : 0, 15, dt);
  react.earHoverL = damp(react.earHoverL, overEarL ? 1 : 0, 15, dt);
  react.earHoverR = damp(react.earHoverR, overEarR ? 1 : 0, 15, dt);

  // Flashlight spotlight tracking when pointer hovers over the portrait
  const onPortrait = canReact && fu >= 0.02 && fu <= 0.98 && fv >= 0.02 && fv <= 0.99;
  if (onPortrait) {
    react.spotU = damp(react.spotU, fu, 24, dt);
    react.spotV = damp(react.spotV, 1 - fv, 24, dt);
  }
  react.spotStr = damp(react.spotStr, onPortrait ? 1 : 0, onPortrait ? 13 : 8, dt);

  const flL = evalFlutter(time, react.flutterL), flR = evalFlutter(time, react.flutterR);
  const blinkL = clamp(Math.max(evalEyeBlink(time, 0), flL, flR * 0.28));
  const blinkR = clamp(Math.max(evalEyeBlink(time, blinkState.asym), flR, flL * 0.28));

  // Snappier head tracking + facial-zone reactions (ear shy tilt, mouth friendly nod)
  const idleT = mouse.inside ? clamp((performance.now() - mouse.lastMove - 2200) / 1400) : 1;
  const idleYaw = Math.sin(time * 0.48) * 0.07 + Math.sin(time * 0.21) * 0.03;
  const idlePitch = Math.sin(time * 0.36 + 1.0) * 0.03;
  const breath = Math.sin(time * 1.4) * 0.5 + 0.5;
  const targetY = lerp(mouse.x * 0.28, idleYaw, idleT)
    + (react.earHoverL - react.earHoverR) * 0.24
    - explode * 0.55;
  const targetX = lerp(-mouse.y * 0.12, idlePitch, idleT)
    + Math.sin(time * 1.4 - 0.4) * 0.009
    + react.mouthHover * 0.045;
  const targetZ = -targetY * 0.09 + (react.earHoverR - react.earHoverL) * 0.13;

  rotY = damp(rotY, targetY, 9.5, dt);
  rotX = damp(rotX, targetX, 9.5, dt);
  rotZ = damp(rotZ, targetZ, 8.5, dt);
  heroGroup.rotation.set(rotX, rotY, rotZ);

  const tGazeX = clamp(lerp(mouse.x * 0.9, Math.sin(time * 0.55) * 0.25, idleT), -1, 1);
  const tGazeY = clamp(lerp(mouse.y * 0.8, Math.cos(time * 0.42) * 0.15, idleT), -1, 1);
  gazeX = damp(gazeX, tGazeX, 20, dt);
  gazeY = damp(gazeY, tGazeY, 20, dt);

  if (voxelMat) {
    voxelMat.uniforms.uTime.value = time;
    voxelMat.uniforms.uExplode.value = explode;
    voxelMat.uniforms.uReveal.value = reveal * 1.15;
    voxelMat.uniforms.uFade.value = heroFade;
    voxelMat.uniforms.uBlinkL.value = blinkL;
    voxelMat.uniforms.uBlinkR.value = blinkR;
    voxelMat.uniforms.uEyeHoverL.value = react.eyeHoverL;
    voxelMat.uniforms.uEyeHoverR.value = react.eyeHoverR;
    voxelMat.uniforms.uMouthHover.value = react.mouthHover;
    voxelMat.uniforms.uEarHoverL.value = react.earHoverL;
    voxelMat.uniforms.uEarHoverR.value = react.earHoverR;
    voxelMat.uniforms.uGaze.value.set(gazeX, gazeY);
    voxelMat.uniforms.uSpot.value.set(react.spotU, react.spotV, react.spotStr);
    voxelMat.uniforms.uBreath.value = breath;
  }
  camera.position.z = 10 - explode * 0.85 * heroFade;

  bgPlane.visible = contactMix < 0.99;
  bgMat.uniforms.uLight.value = lightMix;
  bgMat.uniforms.uGridOn.value = gridOn * (1 - lightMix * 0.95) * (1 - explode * 0.45);
  if (lightMix < 0.92 && started) { drawGrid(time, dt); }
  mouse.pvx *= Math.exp(-16 * dt); mouse.pvy *= Math.exp(-16 * dt);

  /* ---- SELECTED WORK ---- */
  const n = cards.length;
  const wT = clamp((s - S.workA) / S.workStep, 0, n - 1);
  workPos = damp(workPos, wT, 8.2, dt);
  const a = Math.round(workPos);
  if (a !== active) {
    active = a;
    $$('#work-list li').forEach((li, i) => li.classList.toggle('active', i === a));
    $('#work-idx').textContent = pad2(a + 1);
    if (workVis > 0.5) burst = Math.max(burst, 0.16);
  }
  hoverCard = false;
  if (workVis > 0.6 && !modalOpen && Math.abs(workPos - active) < 0.18 && mouse.inside) {
    raycaster.setFromCamera(new THREE.Vector2(mouse.x, mouse.y), camera);
    hoverCard = raycaster.intersectObject(cards[active]).length > 0;
  }
  const xShift = innerWidth < 760 ? 0 : visW(0) * 0.05;
  const enterOffsetY = (1 - workEnter) * -cardH * 0.85;
  const exitOffsetZ = (1 - workExit) * -1.8;
  cards.forEach((m, i) => {
    const d = i - workPos, ad = Math.abs(d);
    const show = workVis > 0.005 && ad < 2.3;
    m.visible = show;
    if (!show) return;
    const hv = i === active && hoverCard ? 1 : 0;
    m.userData.hv = damp(m.userData.hv || 0, hv, 9, dt);
    const near = clamp(1 - ad);
    m.position.set(d * cardW * 0.62 + xShift, -d * cardH * 1.25 + enterOffsetY, -ad * 1.7 + m.userData.hv * 0.25 + exitOffsetZ);
    m.rotation.set(d * 0.34 - mouse.y * 0.06 * near, -d * 0.22 + mouse.x * 0.09 * near, -d * 0.04);
    m.material.uniforms.uDim.value = clamp(ad * 1.3) * 0.82;
    m.material.uniforms.uAlpha.value = workVis;
  });
  cursorLabel.classList.toggle('show', hoverCard);
  if (hoverCard) cursorLabel.style.transform = `translate(${mouse.px + 16}px, ${mouse.py + 18}px)`;

  /* ---- CONTACT ---- */
  contactMesh.visible = contactMix > 0.005;
  amp = damp(amp, clamp(mouse.speed * 22, 0, 1.25), 4.5, dt);
  mouse.speed *= Math.exp(-8 * dt);
  contactMat.uniforms.uTime.value = time;
  contactMat.uniforms.uAmp.value = amp;
  contactMat.uniforms.uMouse.value.set(
    damp(contactMat.uniforms.uMouse.value.x, mouse.u, 10, dt),
    damp(contactMat.uniforms.uMouse.value.y, mouse.v, 10, dt),
  );
  contactMat.uniforms.uZoom.value = 0.90 + smoother(S.cut2 - 0.35, S.contact + 0.35, s) * 0.22 + Math.sin(time * 0.3) * 0.014;
  contactMat.uniforms.uPar.value.set(mouse.x * 0.055, mouse.y * 0.035);
  contactMat.uniforms.uAlpha.value = contactMix;
  if (contactMix > 0.65 && !contactShown) { contactShown = true; scramble($('#contact-ui h2'), 850, 150); scramble($('#contact-ui p'), 650, 320); }
  if (contactMix < 0.15) contactShown = false;

  /* ---- POST ---- */
  const g = Math.max(bell(S.cut1, 0.24, s) * 0.24, bell(S.cut2, 0.28, s) * 0.20, burst, clamp(vel * 1.8, 0, 0.18));
  burst *= Math.exp(-6.5 * dt);
  const pu = postMat.uniforms;
  pu.uTime.value = time;
  pu.uGlitch.value = g;
  pu.uBezel.value = Math.pow(bell(S.cut2, 0.55, s), 0.9) * 0.78;
  pu.uLight.value = lightMix * (1 - contactMix);
  pu.uFlash.value = bell(S.cut1, 0.12, s) * 0.08;

  /* ---- DOM LAYERS ---- */
  setLayer(heroUI, (1 - smoother(0.16, 0.58, s)) * (started ? 1 : 0));
  setLayer(workUI, smoother(S.cut1 - 0.05, S.cut1 + 0.32, s) * (1 - smoother(S.cut2 - 0.45, S.cut2 - 0.05, s)));
  setLayer(contactUI, smoother(S.cut2 - 0.05, S.cut2 + 0.40, s));
  document.body.classList.toggle('light', lightMix > 0.78 && contactMix < 0.45 && !modalOpen);

  renderer.setRenderTarget(rt);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}
layout();
frame();
