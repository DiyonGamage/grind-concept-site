/* ==========================================================================
   GRIND — The Living Table · scene-models-a.js
   00 hero cup · 01 ceremonial matcha · 02 the paper menu
   Every piece is modelled from primitives and painted canvas textures.
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
import {
  TAU, clamp, smooth, mulberry, woodTexture, clothTexture, wovenTexture, ceramicTexture,
  roundedGeo, roundedBox, lathe, planarTexture, addMesh
} from './scene-kit.js';
import { noteTexture, drinkTexture, menuTexture, labelTexture } from './scene-drinks-textures.js';
import { ringTexture } from './scene-paper-textures.js';
import { makeCup, makeBean, makeSteam, glassMaterial } from './scene-parts.js';

const BRASS = () => new THREE.MeshStandardMaterial({ color: 0xC89A4E, metalness: 0.88, roughness: 0.24, envMapIntensity: 1.35 });

function noteMesh(texture, w, h) {
  const geo = new THREE.PlaneGeometry(w, h);
  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, transparent: true, alphaTest: 0.02 });
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

/* ==========================================================================
   00 — A flat white on a braided placemat, waiting at the window
   ========================================================================== */
export function buildHero() {
  const rnd = mulberry(101);
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // braided round placemat
  const weave = wovenTexture(21);
  const matMat = new THREE.MeshStandardMaterial({ map: weave, roughness: 0.95 });
  addMesh(root, new THREE.CylinderGeometry(1.70, 1.73, 0.045, 64), matMat, 0, 0.0225, 0, false, true);
  addMesh(root, new THREE.TorusGeometry(1.67, 0.034, 8, 72), new THREE.MeshStandardMaterial({ color: 0x9B8A6B, roughness: 0.95 }), 0, 0.04, 0, false, true).rotation.x = Math.PI / 2;

  // coffee ring left on the bare table
  const ring = noteMesh(ringTexture(), 0.95, 0.95);
  ring.rotation.set(-Math.PI / 2, 0, 0.5);
  ring.position.set(-2.02, 0.006, 1.2);
  ring.material.opacity = 0.8;
  root.add(ring);

  // saucer + cup
  const creamTex = ceramicTexture({ base: '#F1E7D4', speck: ['rgba(120,96,68,.26)', 'rgba(255,252,244,.5)'], count: 460, seed: 8 });
  const greenTex = ceramicTexture({ base: '#1F4A32', speck: ['rgba(233,222,197,.42)', 'rgba(8,20,12,.4)'], count: 560, seed: 9 });
  const saucerMat = new THREE.MeshPhysicalMaterial({ map: creamTex, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.7 });
  const cupMat = new THREE.MeshPhysicalMaterial({ map: greenTex, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.8 });
  const latteMat = new THREE.MeshStandardMaterial({ map: drinkTexture('rosetta'), roughness: 0.24 });
  const cupSet = makeCup({ cupMat, liquidMat: latteMat, saucerMat });
  cupSet.position.y = 0.045;
  spin.add(cupSet);

  // brass spoon
  const brass = BRASS();
  const spoon = new THREE.Group();
  const sh = addMesh(spoon, new THREE.CapsuleGeometry(0.05, 1.0, 6, 12), brass, 0.14, 0, 0, true, true);
  sh.rotation.z = Math.PI / 2; sh.scale.z = 0.42;
  const bowl = addMesh(spoon, new THREE.SphereGeometry(0.19, 22, 14), brass, -0.56, 0.004, 0, true, true);
  bowl.scale.set(1.28, 0.26, 1.0);
  spoon.position.set(-0.86, 0.075, 1.02);
  spoon.rotation.y = 0.58;
  spin.add(spoon);

  // beans dropped on the mat
  const beanMat = new THREE.MeshStandardMaterial({ color: 0x3B2417, roughness: 0.52 });
  beanMat.userData.crease = new THREE.MeshStandardMaterial({ color: 0x1E110A, roughness: 0.7 });
  const beans = [[-1.28, -0.72, 0.8, 1.05], [-1.05, -0.95, 2.2, 0.92], [1.22, -1.02, 1.3, 1.0], [1.43, -0.46, 2.7, 0.88], [0.54, -1.42, 0.4, 0.96]];
  for (const [bx, bz, ry, sc] of beans) {
    const b = makeBean(beanMat); b.position.set(bx, 0.045, bz); b.rotation.y = ry; b.scale.setScalar(sc); spin.add(b);
  }

  // steam from the cup
  const steam = makeSteam(rnd, { count: 15, height: 2.2, spread: 0.44, size: 0.62 });
  steam.group.position.set(0, 0.045 + 0.074 + 1.02, 0);
  spin.add(steam.group);

  // handwritten scrap
  const note = noteMesh(noteTexture(['good morning,', 'Colombo.'], { ink: '#9C421F', seed: 4 }), 1.12, 0.63);
  note.rotation.set(-Math.PI / 2, 0, -0.11);
  note.position.set(1.36, 0.014, 1.72);
  root.add(note);

  return {
    root, spin, W: 3.55, H: 2.98, baseTilt: 0, tiltAllowed: true, tiltReach: 1.25, baseSpin: 0,
    update(t, dt, env) {
      steam.update(t, env.open.grind ? 1 : 0, env.reduce);
    }
  };
}

/* ==========================================================================
   01 — Iced ceremonial matcha, tin, bamboo chasen
   ========================================================================== */
export function buildMatcha() {
  const rnd = mulberry(202);
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // sage linen runner
  const clothTex = planarTexture(clothTexture({ base: '#A8B496', weave: 0.1, seed: 6 }), 3.76, 2.08);
  const clothMat = new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.96 });
  addMesh(root, roundedGeo(3.76, 2.08, 0.34, 0.028, 0.012), clothMat, 0, 0, 0.02, false, true);

  /* ---- glass with layered matcha latte ---- */
  const glass = new THREE.Group();
  glass.position.set(0.66, 0.04, -0.12);
  const gMat = glassMaterial();
  addMesh(glass, new THREE.CylinderGeometry(0.49, 0.40, 1.52, 48, 1, true), gMat, 0, 0.76, 0, false, false);
  addMesh(glass, new THREE.CylinderGeometry(0.40, 0.37, 0.08, 40), glassMaterial({ opacity: 0.45 }), 0, 0.04, 0, false, true);
  const rim = addMesh(glass, new THREE.TorusGeometry(0.488, 0.022, 10, 56), glassMaterial({ opacity: 0.42 }), 0, 1.52, 0, false, false);
  rim.rotation.x = Math.PI / 2;
  // inner wall catches a highlight
  addMesh(glass, new THREE.CylinderGeometry(0.455, 0.395, 1.44, 40, 1, true), glassMaterial({ opacity: 0.1, color: 0xFFFFFF }), 0, 0.76, 0, false, false);
  // gradient matcha + milk in one mesh
  const liqGeo = new THREE.CylinderGeometry(0.438, 0.385, 1.26, 48, 14, false);
  {
    const a = new THREE.Color('#5E7F37'), b = new THREE.Color('#8DA657'), c2 = new THREE.Color('#D8D1B4'), d = new THREE.Color('#EEE8D2');
    const pos = liqGeo.attributes.position, cols = new Float32Array(pos.count * 3), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const tt = clamp((pos.getY(i) + 0.63) / 1.26, 0, 1);
      if (tt < 0.42) tmp.copy(a).lerp(b, smooth(0, 0.42, tt));
      else if (tt < 0.74) tmp.copy(b).lerp(c2, smooth(0.42, 0.74, tt));
      else tmp.copy(c2).lerp(d, smooth(0.74, 1, tt));
      cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
    }
    liqGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  }
  const liquid = addMesh(glass, liqGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }), 0, 0.71, 0, false, true);
  // foam surface
  const surfMat = new THREE.MeshStandardMaterial({ map: drinkTexture('matchaFoam'), roughness: 0.42 });
  const surf = addMesh(glass, new THREE.CircleGeometry(0.433, 48), surfMat, 0, 1.345, 0, false, true);
  surf.rotation.x = -Math.PI / 2;
  // ice, half sunk
  const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xF2F7F0, transparent: true, opacity: 0.46, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2, depthWrite: false });
  const iceGeo = roundedBox(0.25, 0.22, 0.25, 0.055, 0.02);
  for (const [ix, iy, iz, ry, rz] of [[-0.10, 1.385, 0.06, 0.4, 0.12], [0.12, 1.395, -0.09, 0.9, -0.1], [0.06, 1.42, 0.12, 0.2, 0.2]]) {
    const ice = addMesh(glass, iceGeo, iceMat, ix, iy, iz, false, false);
    ice.rotation.set(0.16, ry, rz); ice.renderOrder = 2;
  }
  spin.add(glass);

  /* ---- matcha tin with brass lid ---- */
  const tin = new THREE.Group();
  tin.position.set(-0.82, 0.045, -0.46);
  tin.rotation.y = -0.28;
  const tinMat = new THREE.MeshStandardMaterial({ color: 0x2C5839, roughness: 0.44, metalness: 0.22, envMapIntensity: 0.8 });
  addMesh(tin, new THREE.CylinderGeometry(0.405, 0.405, 0.80, 48), tinMat, 0, 0.40, 0, true, true);
  const bandMat = new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.8 });
  const band = addMesh(tin, new THREE.CylinderGeometry(0.412, 0.412, 0.42, 48, 1, true), bandMat, 0, 0.45, 0, false, true);
  band.rotation.y = Math.PI; // centre the label toward the room
  // base seam
  addMesh(tin, new THREE.TorusGeometry(0.404, 0.012, 8, 56), new THREE.MeshStandardMaterial({ color: 0x1A3B25, roughness: 0.4, metalness: 0.4 }), 0, 0.035, 0, false, true).rotation.x = Math.PI / 2;
  // brass lid
  const brass = BRASS();
  addMesh(tin, new THREE.CylinderGeometry(0.428, 0.428, 0.085, 48), brass, 0, 0.84, 0, true, true);
  addMesh(tin, new THREE.TorusGeometry(0.428, 0.022, 10, 56), brass, 0, 0.882, 0, true, true).rotation.x = Math.PI / 2;
  addMesh(tin, new THREE.CylinderGeometry(0.355, 0.355, 0.022, 40), new THREE.MeshStandardMaterial({ color: 0xB98B43, metalness: 0.86, roughness: 0.3 }), 0, 0.89, 0, false, true);
  addMesh(tin, new THREE.CylinderGeometry(0.07, 0.085, 0.05, 20), brass, 0, 0.925, 0, true, true);
  spin.add(tin);

  /* ---- bamboo chasen laid in front ---- */
  const chasen = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: 0xD2B37D, roughness: 0.62 });
  const bambooIn = new THREE.MeshStandardMaterial({ color: 0xB3925E, roughness: 0.68 });
  addMesh(chasen, new THREE.CylinderGeometry(0.06, 0.078, 0.62, 16), bamboo, 0, 0.31, 0, true, true);
  addMesh(chasen, new THREE.SphereGeometry(0.076, 16, 12), bamboo, 0, 0.02, 0, true, true).scale.y = 0.8;
  addMesh(chasen, new THREE.TorusGeometry(0.066, 0.016, 8, 20), bambooIn, 0, 0.56, 0, true, true).rotation.x = Math.PI / 2;
  addMesh(chasen, new THREE.CylinderGeometry(0.088, 0.07, 0.075, 16), bamboo, 0, 0.63, 0, true, true);
  const outerCount = 28, innerCount = 12;
  for (let i = 0; i < outerCount; i++) {
    const a = (i / outerCount) * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const f = 0.96 + 0.08 * Math.sin(i * 2.7);
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(ca * 0.064, 0.63, sa * 0.064),
      new THREE.Vector3(ca * 0.235 * f, 0.80, sa * 0.235 * f),
      new THREE.Vector3(ca * 0.255 * f, 1.02, sa * 0.255 * f),
      new THREE.Vector3(ca * 0.082, 1.23, sa * 0.082)
    );
    addMesh(chasen, new THREE.TubeGeometry(curve, 12, 0.0105, 5, false), bamboo, 0, 0, 0, true, false);
  }
  for (let i = 0; i < innerCount; i++) {
    const a = ((i + 0.5) / innerCount) * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(ca * 0.04, 0.65, sa * 0.04),
      new THREE.Vector3(ca * 0.12, 0.83, sa * 0.12),
      new THREE.Vector3(ca * 0.135, 1.0, sa * 0.135),
      new THREE.Vector3(ca * 0.045, 1.17, sa * 0.045)
    );
    addMesh(chasen, new THREE.TubeGeometry(curve, 10, 0.009, 5, false), bambooIn, 0, 0, 0, true, false);
  }
  chasen.position.set(-0.96, 0.145, 0.44);
  chasen.rotation.set(0, -0.34, -Math.PI / 2 + 0.11);
  spin.add(chasen);

  // stray ice cube on the linen
  const stray = addMesh(spin, roundedBox(0.30, 0.25, 0.29, 0.06, 0.022), new THREE.MeshPhysicalMaterial({ color: 0xF2F7F0, transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1 }), 1.56, 0.165, 0.30, false, false);
  stray.rotation.set(0.02, 0.6, 0.08); stray.renderOrder = 2;

  // note tucked on the front of the linen
  const note = noteMesh(noteTexture(['whisked after', 'you order.'], { ink: '#2F5A3A', bg: '#F4EEDF', seed: 8 }), 1.0, 0.5625);
  note.rotation.set(-Math.PI / 2, 0, -0.07);
  note.position.set(0.86, 0.058, 0.74);
  root.add(note);

  return {
    root, spin, W: 3.78, H: 2.62, baseTilt: 0, tiltAllowed: true, tiltReach: 1.2, baseSpin: 0,
    update(t, dt, env) {
      if (!env.reduce) surf.rotation.z = t * 0.04;
    }
  };
}

/* ==========================================================================
   02 — Today's board: a curled paper menu on walnut, clip, pencil, beans
   ========================================================================== */
export function buildMenu() {
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // walnut board
  const boardTex = planarTexture(woodTexture({ base: '#7A5438', dark: '32,18,9', light: '226,180,126', planks: 5, seed: 14 }), 2.98, 3.74);
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.56 });
  const board = addMesh(spin, roundedGeo(2.98, 3.74, 0.17, 0.10, 0.022), boardMat, 0, 0, 0, true, true);

  // curled paper page
  const PW = 2.30, PD = 3.06;
  const pageGeo = new THREE.PlaneGeometry(PW, PD, 30, 38);
  pageGeo.rotateX(-Math.PI / 2);
  {
    const p = pageGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i);
      const du = smooth(0.30, PW / 2, px), dv = smooth(0.58, PD / 2, pz);
      p.setY(i, du * dv); // normalised curl weight; lifted at runtime
    }
    pageGeo.userData.base = pageGeo.attributes.position.array.slice();
  }
  const pageMat = new THREE.MeshStandardMaterial({ map: menuTexture(), roughness: 0.86, side: THREE.DoubleSide });
  const page = new THREE.Mesh(pageGeo, pageMat);
  page.position.set(0, 0.148, 0.0);
  page.castShadow = true; page.receiveShadow = true;
  spin.add(page);
  const curl = {};
  {
    const p = pageGeo.attributes.position, base = pageGeo.userData.base;
    const w = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) w[i] = base[i * 3 + 1];
    curl.base = Float32Array.from(base); curl.w = w;
    // bake resting curl so the first frame is already shaped
    applyCurl(0.46);
  }
  function applyCurl(amp) {
    const p = pageGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const f = curl.w[i];
      if (f <= 0) { p.setXYZ(i, curl.base[i * 3], 0, curl.base[i * 3 + 2]); continue; }
      p.setXYZ(i, curl.base[i * 3] - f * amp * 0.26, f * amp, curl.base[i * 3 + 2] - f * amp * 0.16);
    }
    p.needsUpdate = true;
    pageGeo.computeVertexNormals();
  }

  // brass binder clip on the top-left margin
  const brass = BRASS();
  const clip = new THREE.Group();
  addMesh(clip, roundedBox(0.36, 0.095, 0.17, 0.04, 0.02), brass, 0, 0.05, 0, true, true);
  addMesh(clip, roundedBox(0.30, 0.05, 0.13, 0.03, 0.018), new THREE.MeshStandardMaterial({ color: 0xB0823D, metalness: 0.85, roughness: 0.3 }), 0, 0.105, 0, true, true);
  for (const sx of [-1, 1]) {
    const loop = addMesh(clip, new THREE.TorusGeometry(0.135, 0.014, 8, 22, Math.PI), brass, sx * 0.145, 0.075, 0, true, true);
    loop.rotation.y = Math.PI / 2; loop.scale.set(1, 1.05, 0.82);
  }
  clip.position.set(-0.86, 0.148, -1.38); clip.rotation.y = 0.06;
  spin.add(clip);

  // terracotta pencil resting on the front edge of the board
  const pencil = new THREE.Group();
  const lacquer = new THREE.MeshStandardMaterial({ color: 0xB85B35, roughness: 0.48 });
  addMesh(pencil, new THREE.CylinderGeometry(0.053, 0.053, 0.10, 14), new THREE.MeshStandardMaterial({ color: 0xD99B87, roughness: 0.7 }), 0, 0.05, 0, true, true);
  addMesh(pencil, new THREE.CylinderGeometry(0.057, 0.057, 0.085, 6), brass, 0, 0.15, 0, true, true);
  addMesh(pencil, new THREE.CylinderGeometry(0.052, 0.052, 1.14, 6), lacquer, 0, 0.77, 0, true, true);
  addMesh(pencil, new THREE.ConeGeometry(0.052, 0.17, 14), new THREE.MeshStandardMaterial({ color: 0xD9B98A, roughness: 0.8 }), 0, 1.43, 0, true, true);
  addMesh(pencil, new THREE.ConeGeometry(0.02, 0.055, 10), new THREE.MeshStandardMaterial({ color: 0x2A2522, roughness: 0.45 }), 0, 1.535, 0, true, true);
  pencil.position.set(-1.22, 0.22, 1.63);
  pencil.rotation.set(0, Math.PI / 2 - 0.16, -Math.PI / 2 + 0.02, 'YXZ');
  spin.add(pencil);

  // beans on the corners of the board
  const beanMat = new THREE.MeshStandardMaterial({ color: 0x3B2417, roughness: 0.52 });
  beanMat.userData.crease = new THREE.MeshStandardMaterial({ color: 0x1E110A, roughness: 0.7 });
  for (const [bx, by, bz, ry, sc] of [[1.26, 0.142, -1.58, 0.6, 1.0], [1.12, 0.142, -1.47, 2.3, 0.88], [-1.22, 0.142, -1.6, 1.4, 0.92], [1.27, 0.142, 1.5, 2.8, 0.96]]) {
    const b = makeBean(beanMat); b.position.set(bx, by, bz); b.rotation.y = ry; b.scale.setScalar(sc); spin.add(b);
  }

  // handwritten scrap on the table in front of the board
  const note = noteMesh(noteTexture(['ask what’s', 'pouring today.'], { ink: '#9C421F', bg: '#F5EEDF', seed: 12 }), 1.02, 0.574);
  note.rotation.set(-Math.PI / 2, 0, 0.055);
  note.position.set(0.78, 0.014, 2.16);
  root.add(note);

  let lastAmp = 0.46;
  return {
    root, spin, W: 3.12, H: 2.72, baseTilt: 0, tiltAllowed: true, tiltReach: 2.0, baseSpin: 0,
    update(t, dt, env) {
      const amp = env.reduce ? 0.46 : 0.46 + Math.sin(t * 0.85) * 0.034 + Math.sin(t * 0.37 + 1) * 0.014;
      if (Math.abs(amp - lastAmp) > 0.0015) { lastAmp = amp; applyCurl(amp); }
    }
  };
}
