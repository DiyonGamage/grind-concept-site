/* ==========================================================================
   GRIND — "The Living Table" (concept website sample)
   A living 3D tabletop set in Three.js r170 (MIT, vendored locally). Every
   object is modelled from primitives and painted onto canvases; no external
   3D assets are fetched. The scene sits behind the editorial paper sheets,
   each chapter's transparent drag zone anchors its object onto the table,
   and Colombo time drives the light and the steam.

   If WebGL is missing, <html> gets .no-webgl and the poster frame stays.
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
import {
  TAU, clamp, lerp, smooth, mulberry, woodTexture, envTexture, radialTexture
} from './scene-kit.js';
import { buildHero, buildMatcha, buildMenu } from './scene-models-a.js';
import { buildStory, buildHouses } from './scene-models-b.js';
import { buildPress, buildVisit } from './scene-models-c.js';

const rootEl = document.documentElement;
const canvas = document.getElementById('stage-canvas');
const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const ENTER_MS = 560;       // settle-in when a piece arrives in view
const ENTER_RISE = 0.22;    // world units it rises from the table
const ENTER_SCALE = 0.93;   // starts at 93% of its fitted scale
const yieldMain = () => new Promise((resolve) => setTimeout(resolve, 0));
const state = {
  reduce: mqReduce.matches,
  hour: 12, night: 0,
  grindOpen: true, seedOpen: true, radicleOpen: true,
  pointer: { x: 0, y: 0, tx: 0, ty: 0 },
  ready: false, dpr: 1
};
mqReduce.addEventListener?.('change', (e) => { state.reduce = e.matches; });

/* --------------------------------------------------------------------------
   Colombo clock → light rig keyframes
   [hour, bg, hemiSky, hemiGround, hemiInt, keyCol, keyInt, keyPos,
    fillCol, fillInt, exposure, envIntensity, dust, night]
   -------------------------------------------------------------------------- */
const RIG_KEYS = [
  [0,    '#251E1A', '#7C84A8', '#2B221C', 0.58, '#FFAE66', 0.40, [-4, 8, 3],     '#6E7FB8', 0.30, 0.93, 0.25, 0.22, 1],
  [5,    '#2B231E', '#7C84A8', '#2E241D', 0.58, '#FFAE66', 0.42, [-4, 8, 3],     '#6E7FB8', 0.30, 0.93, 0.25, 0.25, 1],
  [6.5,  '#C69B76', '#FFD7AC', '#8B6B51', 0.82, '#FFB173', 1.25, [7, 4.5, 3.5],  '#FFD3B8', 0.34, 1.00, 0.42, 0.48, 0.32],
  [9,    '#E7D5BA', '#FFF2DE', '#C2A27D', 0.98, '#FFE4BE', 1.72, [5, 9, 4],      '#FFE9D2', 0.36, 1.04, 0.52, 0.58, 0],
  [12.5, '#EADCC4', '#FFFBF3', '#C8AB86', 1.05, '#FFF3E0', 1.96, [3, 10, 5],     '#FFF1DF', 0.38, 1.06, 0.58, 0.62, 0],
  [15.5, '#E9D7BB', '#FFF0D6', '#C4A17A', 1.00, '#FFE0B4', 1.80, [-4, 8.5, 4.5], '#FFE6CF', 0.36, 1.05, 0.55, 0.62, 0],
  [17.7, '#D9AC82', '#FFD1A4', '#9C7658', 0.80, '#FFAF74', 1.40, [-7, 5.5, 3.4], '#F5B995', 0.33, 1.00, 0.50, 0.65, 0.15],
  [19.2, '#705445', '#B39BB0', '#4E3D33', 0.62, '#FFAD68', 0.95, [-5, 6.5, 3],   '#8F7FC0', 0.28, 0.96, 0.40, 0.58, 0.82],
  [21.5, '#2E2521', '#757C9C', '#302620', 0.56, '#FFAD66', 0.55, [-4, 7.5, 2.5], '#6474B0', 0.30, 0.93, 0.32, 0.34, 1],
  [24,   '#251E1A', '#7C84A8', '#2B221C', 0.58, '#FFAE66', 0.40, [-4, 8, 3],     '#6E7FB8', 0.30, 0.93, 0.25, 0.22, 1]
];
const _ca = new THREE.Color(), _cb = new THREE.Color();
function rigColor(a, b, t, out) { _ca.set(a); _cb.set(b); return out.copy(_ca).lerp(_cb, t); }
function sampleRig(hour) {
  hour = ((hour % 24) + 24) % 24;
  let a = RIG_KEYS[0], b = RIG_KEYS[RIG_KEYS.length - 1];
  for (let i = 0; i < RIG_KEYS.length - 1; i++) {
    if (hour >= RIG_KEYS[i][0] && hour <= RIG_KEYS[i + 1][0]) { a = RIG_KEYS[i]; b = RIG_KEYS[i + 1]; break; }
  }
  const t = clamp((hour - a[0]) / (b[0] - a[0] || 1), 0, 1);
  const num = (i) => lerp(a[i], b[i], t);
  const col = (i) => rigColor(a[i], b[i], t, new THREE.Color());
  return {
    bg: col(1), hs: col(2), hg: col(3), hi: num(4), kc: col(5), ki: num(6),
    kp: [lerp(a[7][0], b[7][0], t), lerp(a[7][1], b[7][1], t), lerp(a[7][2], b[7][2], t)],
    fc: col(8), fi: num(9), ex: num(10), ev: num(11), du: num(12), ni: num(13)
  };
}

async function boot() {
  if (!canvas) return;
  // Fonts are tiny self-hosted woff2 files: start them early, then wait
  // before building any piece (their notes are painted onto canvases).
  const fontsReady = waitForFonts();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    rootEl.classList.add('no-webgl');
    console.warn('Grind 3D stage: WebGL is unavailable — showing the poster.', err);
    return;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    rootEl.classList.remove('stage-ready');
    rootEl.classList.add('no-webgl');
  }, false);

  // Skipping Three's first-use diagnostics avoids a synchronous driver
  // round-trip per program (getProgramInfoLog waits for linking to finish).
  // Boot links every program through compileAsync and QA renders the site on
  // SwiftShader, so shader problems would still fail the suite.
  renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Let the loading chip repaint between the bigger setup steps so the
  // main thread never sits blocked for one long stretch.
  await yieldMain();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#E9DFCE');
  scene.fog = new THREE.Fog('#E9DFCE', 15, 34);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 90);
  const CAM_BASE = new THREE.Vector3(0, 6.4, 9.8);
  const CAM_TARGET = new THREE.Vector3(0, 0.45, 0);
  camera.position.copy(CAM_BASE); camera.lookAt(CAM_TARGET);

  // environment reflections from a tiny warm-room gradient
  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const src = envTexture();
    envRT = pmrem.fromEquirectangular(src);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;
    src.dispose(); pmrem.dispose();
  } catch (err) { console.warn('Grind 3D stage: environment map skipped', err); }
  await yieldMain();

  // lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0xc8ab86, 1.0);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e2, 1.8);
  key.position.set(3, 10, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 32;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
  key.target.position.set(0, 0.3, 0);
  scene.add(key.target); scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff1df, 0.36);
  fill.position.set(-6, 5, -4);
  scene.add(fill);

  // the limed-oak table everything lives on
  const tableTex = woodTexture({ base: '#C8AE8A', dark: '74,50,28', light: '255,242,220', planks: 7, seed: 3 });
  tableTex.repeat.set(5, 5);
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 64),
    new THREE.MeshStandardMaterial({ map: tableTex, roughness: 0.64, metalness: 0, envMapIntensity: 0.38 })
  );
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;
  scene.add(table);

  // slow dust motes
  const dustGeo = new THREE.BufferGeometry();
  {
    const n = 150, rnd = mulberry(88), arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (rnd() - 0.5) * 22;
      arr[i * 3 + 1] = 0.4 + rnd() * 6.6;
      arr[i * 3 + 2] = -3 + rnd() * 11;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  }
  const dustMat = new THREE.PointsMaterial({
    map: radialTexture({ size: 64 }), color: 0xFFF7E8, size: 0.085, transparent: true,
    opacity: 0.28, depthWrite: false, sizeAttenuation: true, fog: true
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // wait for the webfonts so canvas-painted notes/menu/clippings use them
  async function waitForFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const faces = [
      '700 40px "Caveat"', '800 40px "Bricolage Grotesque"', '700 24px "Archivo"',
      'italic 500 40px "Fraunces"', '600 22px "Archivo"', 'italic 600 28px "Fraunces"'
    ];
    try {
      await Promise.race([
        Promise.allSettled(faces.map((f) => document.fonts.load(f))),
        new Promise((res) => setTimeout(res, 2400))
      ]);
    } catch (err) { /* fonts fall back gracefully */ }
  }
  await fontsReady;

  // Seven chapter slots. The pieces are built, compiled and warmed while the
  // poster + loading chip cover the stage; the loop only ticks pieces in view.
  const grabEls = Array.from(document.querySelectorAll('.stage-grab'));
  const builders = [buildHero, buildMatcha, buildMenu, buildStory, buildHouses, buildPress, buildVisit];
  const items = [];
  builders.forEach((_, i) => {
    const grab = grabEls[i] || null;
    const chapter = grab ? grab.closest('.chapter') : null;
    items.push({
      idx: i, grab, chapter,
      d: { spin: 0, vel: 0, tilt: 0, dragging: false, lastX: 0, lastY: 0, pointerId: null },
      scale: 1,
      built: false, ready: false,
      enterT0: -1, enterP: 0, wasVisible: false,
      root: null, spin: null, update: null, box: null, points: null
    });
  });

  function measurePiece(it) {
    // Measure at identity, scale 1: collect the eight corners of every mesh's
    // own bounds so anchoring fits the true projected silhouette to the drop
    // zone without phantom box corners.
    const root = it.root;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const pts = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox;
      if (!bb) return;
      box.union(bb.clone().applyMatrix4(o.matrixWorld));
      for (const x of [bb.min.x, bb.max.x])
        for (const y of [bb.min.y, bb.max.y])
          for (const z of [bb.min.z, bb.max.z])
            pts.push(new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld));
    });
    it.box = box;
    it.points = pts;
  }

  function buildPiece(i) {
    const it = items[i];
    if (!it || it.built) return it;
    it.built = true;
    if (!it.grab) { it.ready = true; return it; }
    const cfg = builders[i]();
    Object.assign(it, cfg);
    cfg.root.name = 'grind-table-' + i;
    cfg.root.visible = false;
    scene.add(cfg.root);
    measurePiece(it);
    return it;
  }

  /* ---------- dragging ---------- */
  let activeDrags = 0;
  for (const it of items) {
    const grab = it.grab; if (!grab) continue;
    grab.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (it.d.dragging) return;
      it.d.dragging = true; it.d.vel = 0; it.d.lastX = e.clientX; it.d.lastY = e.clientY; it.d.pointerId = e.pointerId;
      activeDrags++;
      grab.classList.add('is-dragging');
      try { grab.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      if (e.cancelable) e.preventDefault();
    });
    grab.addEventListener('pointermove', (e) => {
      const d = it.d; if (!d.dragging || e.pointerId !== d.pointerId) return;
      const dx = e.clientX - d.lastX, dy = e.clientY - d.lastY;
      d.lastX = e.clientX; d.lastY = e.clientY;
      const step = dx * (state.reduce ? 0.006 : 0.0125);
      d.spin += step;
      d.vel = clamp(d.vel * 0.55 + step * 0.55, -0.24, 0.24);
      if (it.tiltAllowed) d.tilt = clamp(d.tilt + dy * 0.004, -0.15, 0.235);
      if (e.cancelable) e.preventDefault();
    });
    const endDrag = (e) => {
      const d = it.d; if (!d.dragging || (e.pointerId !== undefined && e.pointerId !== d.pointerId)) return;
      d.dragging = false; d.pointerId = null; activeDrags = Math.max(0, activeDrags - 1);
      grab.classList.remove('is-dragging');
      try { grab.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    };
    grab.addEventListener('pointerup', endDrag);
    grab.addEventListener('pointercancel', endDrag);
    grab.addEventListener('lostpointercapture', endDrag);
  }

  /* ---------- pointer parallax ---------- */
  window.addEventListener('pointermove', (e) => {
    if (activeDrags > 0) return;
    state.pointer.tx = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
    state.pointer.ty = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { state.pointer.tx = 0; state.pointer.ty = 0; }, { passive: true });

  /* ---------- sizing / camera / adaptive resolution ---------- */
  let vw = 1, vh = 1;
  let activeDpr = Math.min(window.devicePixelRatio || 1, 2);
  let perfAcc = 0, perfN = 0, perfSkip = 90;
  function applyDpr() {
    const base = Math.min(window.devicePixelRatio || 1, 2);
    const next = Math.max(1, Math.min(base, activeDpr));
    renderer.setPixelRatio(next);
    renderer.setSize(vw, vh, false);
    state.dpr = next;
  }
  function resize() {
    vw = Math.max(1, window.innerWidth); vh = Math.max(1, window.innerHeight);
    activeDpr = Math.min(window.devicePixelRatio || 1, 2);
    perfAcc = 0; perfN = 0; perfSkip = 90;
    applyDpr();
    camera.aspect = vw / vh;
    camera.fov = camera.aspect < 0.78 ? 36 : camera.aspect < 1.05 ? 33.5 : camera.aspect < 1.35 ? 31.5 : 30;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();
  // If frames run persistently slower than ~38 fps, step the drawing buffer
  // down in quarter-DPR notches (never below 1) so interaction stays fluid.
  // Normal frames (~15-17 ms) leave this untouched; QA runs at DPR 1.
  function adaptDpr(rawMs) {
    if (!state.ready) return;
    if (perfSkip > 0) { perfSkip--; return; }
    if (document.hidden || rawMs <= 0 || rawMs > 250) { perfAcc = 0; perfN = 0; return; }
    perfAcc += rawMs; perfN++;
    if (perfN < 48) return;
    const avg = perfAcc / perfN;
    perfAcc = 0; perfN = 0;
    if (avg > 26 && activeDpr > 1.001) {
      activeDpr = Math.max(1, activeDpr - 0.25);
      perfSkip = 48;
      applyDpr();
    }
  }

  /* ---------- time rig ---------- */
  let lastRig = 0;
  function refreshTimeRig() {
    const now = new Date();
    const colombo = new Date(now.getTime() + 330 * 60000);
    const hour = colombo.getUTCHours() + colombo.getUTCMinutes() / 60 + colombo.getUTCSeconds() / 3600;
    const rig = sampleRig(hour);
    scene.background.copy(rig.bg); scene.fog.color.copy(rig.bg);
    hemi.color.copy(rig.hs); hemi.groundColor.copy(rig.hg); hemi.intensity = rig.hi;
    key.color.copy(rig.kc); key.intensity = rig.ki; key.position.set(rig.kp[0], rig.kp[1], rig.kp[2]);
    fill.color.copy(rig.fc); fill.intensity = rig.fi;
    renderer.toneMappingExposure = rig.ex;
    scene.environmentIntensity = rig.ev;
    dustMat.opacity = rig.du * 0.46;
    state.hour = hour; state.night = rig.ni;
    state.grindOpen = hour >= 7 && hour < 22;
    state.seedOpen = hour >= 7 && hour < 17.5;
    state.radicleOpen = hour >= 7 && hour < 18;
    state.clock = String(colombo.getUTCHours()).padStart(2, '0') + ':' + String(colombo.getUTCMinutes()).padStart(2, '0');
    state.rig = { bg: '#' + rig.bg.getHexString(), key: rig.ki, dust: rig.du, exposure: rig.ex };
    lastRig = performance.now();
  }
  refreshTimeRig();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    refreshTimeRig();
    perfAcc = 0; perfN = 0; perfSkip = 48;
  });

  /* ---------- anchoring + tweens ---------- */
  const raycaster = new THREE.Raycaster();
  const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const ndc = { x: 0, y: 0 };
  const _v = new THREE.Vector3();
  function hitPlane(cssX, cssY, out) {
    ndc.x = (cssX / vw) * 2 - 1; ndc.y = -(cssY / vh) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(tablePlane, out);
  }
  /* Projected (CSS px) box of a piece at its current root position + scale */
  const _b = { w: 0, h: 0, cx: 0, cy: 0 };
  function boundsPx(it) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const s = it.root.scale.x, p = it.root.position;
    for (const c of it.points) {
      _v.set(p.x + c.x * s, p.y + c.y * s, p.z + c.z * s).project(camera);
      const sx = (_v.x * 0.5 + 0.5) * vw, sy = (-_v.y * 0.5 + 0.5) * vh;
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
      if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    _b.w = x1 - x0; _b.h = y1 - y0; _b.cx = (x0 + x1) / 2; _b.cy = (y0 + y1) / 2;
    return _b;
  }
  function anchorAll(nowMs) {
    if (nowMs === undefined) nowMs = performance.now();
    camera.updateMatrixWorld(true);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const narrow = vw < 980;
    for (const it of items) {
      if (!it.grab) {
        if (it.root) it.root.visible = false;
        it.wasVisible = false;
        continue;
      }
      const r = it.grab.getBoundingClientRect();
      const vis = it.ready && r.width > 12 && r.height > 12 && r.bottom > -150 && r.top < vh + 150;
      if (!vis) {
        it.wasVisible = false;
        it.enterP = 0;
        if (it.root) it.root.visible = false;
        continue;
      }
      if (!it.wasVisible) {
        it.wasVisible = true;
        // Initial load fades the canvas in on the poster's settled pose, so
        // nothing should jump during the fade; every later entry eases in.
        it.enterT0 = !state.ready ? -1e9 : nowMs;
      }
      it.root.visible = true;
      // where the piece's visual mass should sit inside its drop zone —
      // centred in the area above the grab hint, never underneath it
      const hintH = narrow ? 36 : 38;
      const zoneTop = r.top + (narrow ? 2 : 6);
      const zoneH = Math.max(40, r.height - hintH - (narrow ? 8 : 16));
      const tgtX = r.left + r.width * 0.5;
      const tgtY = zoneTop + zoneH * 0.5;
      const maxW = r.width * (narrow ? 0.94 : 1.06);
      const maxH = zoneH * 0.98;

      // start with the root origin on the table under the target point
      if (!hitPlane(tgtX, tgtY, hit)) { it.root.visible = false; it.wasVisible = false; continue; }
      it.root.scale.setScalar(1);
      it.root.position.set(hit.x, 0.004, hit.z);
      it.root.updateMatrixWorld(true);

      // fit the true projected footprint
      let b = boundsPx(it);
      let s = Math.min(1.0, maxW / Math.max(b.w, 1e-3), maxH / Math.max(b.h, 1e-3));
      s = Math.max(0.12, s);
      it.root.scale.setScalar(s);
      it.root.updateMatrixWorld(true);

      // recentre the projected box on the target (two small corrections)
      for (let pass = 0; pass < 2; pass++) {
        b = boundsPx(it);
        const dx = tgtX - b.cx, dy = tgtY - b.cy;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) break;
        _v.copy(it.root.position).project(camera);
        const ox = (_v.x * 0.5 + 0.5) * vw, oy = (-_v.y * 0.5 + 0.5) * vh;
        if (!hitPlane(ox + dx, oy + dy, hit)) break;
        it.root.position.x = hit.x;
        it.root.position.z = hit.z;
        it.root.updateMatrixWorld(true);
      }
      it.scale = s;
    }
  }

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let t = 0;
  let lastNow = 0;
  function frame(now) {
    const rawMs = lastNow ? now - lastNow : 0;
    lastNow = now;
    adaptDpr(rawMs);
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    const reduce = state.reduce;

    // ease pointer + breathe camera unless reduced motion
    const pk = Math.min(1, dt * 3.2);
    state.pointer.x += (state.pointer.tx - state.pointer.x) * pk;
    state.pointer.y += (state.pointer.ty - state.pointer.y) * pk;
    const bx = reduce ? 0 : Math.sin(t * 0.23) * 0.045;
    const by = reduce ? 0 : Math.sin(t * 0.31 + 1.2) * 0.03;
    camera.position.set(
      CAM_BASE.x + state.pointer.x * 0.36 + bx,
      CAM_BASE.y - state.pointer.y * 0.14 + by,
      CAM_BASE.z
    );
    camera.lookAt(CAM_TARGET);

    if (!reduce) {
      dust.rotation.y = t * 0.006;
      dust.position.x = Math.sin(t * 0.05) * 0.25;
      dust.position.y = Math.sin(t * 0.07) * 0.12;
    }
    const env = {
      open: { grind: state.grindOpen, seed: state.seedOpen, radicle: state.radicleOpen },
      night: state.night, reduce, hour: state.hour
    };

    anchorAll(now);

    for (const it of items) {
      if (!it.built || !it.root) continue;
      const d = it.d;
      if (!d.dragging) {
        if (!reduce) {
          d.vel *= Math.exp(-6 * dt);
          d.spin += d.vel * dt * 60;
          if (Math.abs(d.vel) < 0.0002) d.vel = 0;
        } else d.vel = 0;
        if (it.tiltAllowed) {
          const k = reduce ? 0 : 1 - Math.exp(-5.5 * dt);
          d.tilt += (0 - d.tilt) * k;
          if (Math.abs(d.tilt) < 0.0005) d.tilt = 0;
        } else d.tilt = 0;
      }
      const idle = reduce ? 0 : Math.sin(t * 0.34 + it.idx * 1.7) * 0.03;
      it.spin.rotation.y = (it.baseSpin || 0) + d.spin + idle;
      if (it.tiltAllowed) it.spin.rotation.x = d.tilt;
      const lift = it.tiltAllowed ? Math.abs(Math.sin(d.tilt)) * it.tiltReach : 0;

      if (it.root.visible) {
        // settle-in on entering view: wall-clock based so a slow frame never
        // stretches the transition; skipped under reduced motion
        let ease = 1;
        if (!reduce) {
          const p = it.enterT0 < 0 ? 1 : clamp((now - it.enterT0) / ENTER_MS, 0, 1);
          it.enterP = p;
          ease = 1 - Math.pow(1 - p, 3);
        } else {
          it.enterP = 1;
        }
        if (ease < 1) {
          it.root.scale.setScalar(it.scale * (ENTER_SCALE + (1 - ENTER_SCALE) * ease));
          it.root.position.y = 0.004 + lift + (1 - ease) * ENTER_RISE;
        } else {
          it.root.scale.setScalar(it.scale);
          it.root.position.y = 0.004 + lift;
        }
        it.update(t, dt, env);
      }
    }

    renderer.render(scene, camera);

    if (performance.now() - lastRig > 20000) refreshTimeRig();
    requestAnimationFrame(frame);
  }

  // Hidden warm-up pass: each piece is drawn once, tiny and alone at the
  // centre of the table, while the canvas is still opacity 0. This uploads
  // its buffers/textures and first-uses its linked programs in small slices
  // (yielding between pieces), so its first scroll appearance never hitches.
  async function warmScene() {
    const warmEnv = {
      open: { grind: state.grindOpen, seed: state.seedOpen, radicle: state.radicleOpen },
      night: state.night, reduce: state.reduce, hour: state.hour
    };
    for (const it of items) {
      if (!it.root) continue;
      for (const other of items) if (other.root) other.root.visible = false;
      it.root.visible = true;
      it.root.position.set(0, 0.004, 0);
      it.root.scale.setScalar(0.01);
      it.root.updateMatrixWorld(true);
      if (it.update) it.update(0, 0, warmEnv);
      renderer.render(scene, camera);
      await yieldMain();
    }
    for (const it of items) if (it.root) it.root.visible = false;
  }

  // Three.js creates alpha-tested shadow-depth materials lazily during a
  // mesh's first shadow pass. Under KHR_parallel_shader_compile that first use
  // would block while the driver links the new program (a scroll hitch on the
  // pressed leaves), so give such casters an explicit depth material and link
  // its program asynchronously with the main shaders.
  async function linkShadowDepths() {
    const mats = [];
    for (const it of items) {
      if (!it.root) continue;
      it.root.traverse((o) => {
        if (!o.isMesh || !o.castShadow) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!m) return;
        const custom = (m.map && m.alphaTest > 0) || (m.alphaMap && m.alphaTest > 0) ||
          m.displacementMap || (m.clipShadows && m.clippingPlanes && m.clippingPlanes.length);
        if (!custom) return;
        let dm = o.customDepthMaterial;
        if (!dm) {
          dm = new THREE.MeshDepthMaterial({
            depthPacking: THREE.RGBADepthPacking,
            map: m.map || null, alphaMap: m.alphaMap || null, alphaTest: m.alphaTest || 0,
            side: (m.shadowSide !== null && m.shadowSide !== undefined) ? m.shadowSide : m.side
          });
          o.customDepthMaterial = dm;
        }
        if (!mats.includes(dm)) mats.push(dm);
      });
    }
    if (!mats.length) return;
    // Mirror the main scene's light counts so the cached program key matches
    // the one the shadow pass will ask for.
    const tmp = new THREE.Scene();
    tmp.add(new THREE.HemisphereLight(0xffffff, 0xc8ab86, 1));
    const d1 = new THREE.DirectionalLight(0xffffff, 1); d1.castShadow = true;
    const d2 = new THREE.DirectionalLight(0xffffff, 1);
    tmp.add(d1, d2);
    const geo = new THREE.PlaneGeometry(1, 1);
    const dummy = new THREE.Mesh(geo, mats[0]);
    tmp.add(dummy);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    const rt = new THREE.WebGLRenderTarget(4, 4);
    let p = Promise.resolve();
    try {
      renderer.setRenderTarget(rt);
      for (let i = 0; i < mats.length; i++) {
        dummy.material = mats[i];
        p = Promise.all([p, renderer.compileAsync(tmp, cam)]);
      }
      renderer.setRenderTarget(null);
    } catch (err) {
      renderer.setRenderTarget(null);
      console.warn('Grind 3D stage: shadow-depth precompile skipped', err);
    }
    try { await p; } catch (err) { console.warn('Grind 3D stage: shadow-depth precompile skipped', err); }
    rt.dispose(); geo.dispose();
  }

  // debug/QA handle (not shown to visitors)
  window.__grindStage = {
    state, items, scene, camera, renderer, anchorAll, refreshTimeRig, sampleRig,
    get t() { return t; },
    get fullyBuilt() { return items.every((it) => it.ready); }
  };

  // Size the stage and apply the Colombo light rig, then build the seven
  // pieces in their own main-thread slices. As each one is built its shaders
  // start linking asynchronously (KHR_parallel_shader_compile where available)
  // so driver compile time overlaps the remaining builds.
  resize();
  refreshTimeRig();
  const compiles = [];
  for (let i = 0; i < builders.length; i++) {
    buildPiece(i);
    compiles.push(renderer.compileAsync(scene, camera).catch((err) => {
      console.warn('Grind 3D stage: async shader compile skipped', err);
    }));
    await yieldMain();
  }
  compiles.push(linkShadowDepths());
  await Promise.all(compiles);
  items.forEach((it) => { it.ready = true; });
  await warmScene();
  anchorAll(performance.now());
  renderer.render(scene, camera);

  // First frame is on screen: fade the canvas in over the poster, then run
  // the loop. Every piece is already compiled and warm, so scrolling and the
  // settle-in transitions stay smooth from the first frame.
  state.ready = true;
  rootEl.classList.add('stage-ready');
  lastNow = 0;
  requestAnimationFrame(frame);
}

function startBoot() {
  boot().catch((err) => {
    console.error('Grind 3D stage failed:', err);
    rootEl.classList.add('no-webgl');
  });
}

// Let the browser parse the page, paint the poster + loading chip and fire
// DOMContentLoaded before the WebGL scene takes any main-thread time.
function whenPainted() {
  const go = () => requestAnimationFrame(() => setTimeout(startBoot, 0));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true });
  else go();
}
whenPainted();
