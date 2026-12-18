/* ==========================================================================
   GRIND — The Living Table · scene-models-b.js
   03 the long read (V60 on a glass server) · 04 three houses, three cups
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
import {
  TAU, clamp, smooth, mulberry, clothTexture, ceramicTexture, roundedGeo, lathe,
  planarTexture, addMesh
} from './scene-kit.js';
import { noteTexture, drinkTexture, tagTexture } from './scene-drinks-textures.js';
import { groundsTexture } from './scene-paper-textures.js';
import { makeCup, makeBean, makeSteam, glassMaterial } from './scene-parts.js';

function noteMesh(texture, w, h) {
  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, transparent: true, alphaTest: 0.02 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
}

/* ==========================================================================
   03 — Pour-over: glass server, cream V60, spent grounds, coffee sprig
   ========================================================================== */
export function buildStory() {
  const rnd = mulberry(303);
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // runner with sage + terracotta pinstripes
  const clothTex = planarTexture(clothTexture({
    base: '#E9DFC9', stripe: '#9DAE90', stripeEvery: 124, stripeWidth: 44,
    stripe2: '#C57B5B', weave: 0.09, seed: 23
  }), 3.62, 4.10);
  addMesh(root, roundedGeo(3.62, 4.10, 0.32, 0.028, 0.012), new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.96 }), 0, 0, 0.08, false, true);

  const stand = new THREE.Group();
  stand.position.set(-0.22, 0.044, -0.32);

  /* ---- glass server half full of dark coffee ---- */
  const gMat = glassMaterial({ opacity: 0.3 });
  const serverProfile = [
    [0, 0], [0.30, 0], [0.42, 0.05], [0.52, 0.22], [0.555, 0.44], [0.50, 0.68],
    [0.405, 0.86], [0.375, 0.935], [0.40, 0.975], [0.385, 1.0], [0.36, 0.985],
    [0.345, 0.90], [0.36, 0.86], [0.46, 0.66], [0.502, 0.44], [0.472, 0.24],
    [0.38, 0.09], [0.28, 0.05], [0, 0.042]
  ];
  const server = addMesh(stand, lathe(serverProfile, 56), gMat, 0, 0, 0, false, false);
  // coffee body
  const coffeeProfile = [[0, 0.035], [0.28, 0.035], [0.38, 0.10], [0.46, 0.25], [0.487, 0.44], [0.45, 0.635], [0, 0.635]];
  const coffeeMat = new THREE.MeshPhysicalMaterial({ color: 0x2A180D, roughness: 0.16, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1.1 });
  addMesh(stand, lathe(coffeeProfile, 48), coffeeMat, 0, 0, 0, false, true);
  const crema = addMesh(stand, new THREE.CircleGeometry(0.447, 48), new THREE.MeshStandardMaterial({ map: drinkTexture('dark'), roughness: 0.22 }), 0, 0.637, 0, false, true);
  crema.rotation.x = -Math.PI / 2;
  // glass handle
  const handle = addMesh(stand, new THREE.TorusGeometry(0.29, 0.064, 14, 32, Math.PI * 0.98), glassMaterial({ opacity: 0.36 }), 0.62, 0.56, 0, false, false);
  handle.rotation.z = -Math.PI * 0.98 / 2;
  // walnut collar
  const walnut = new THREE.MeshStandardMaterial({ color: 0x70492F, roughness: 0.55 });
  addMesh(stand, new THREE.CylinderGeometry(0.42, 0.392, 0.08, 44), walnut, 0, 0.99, 0, true, true);
  addMesh(stand, new THREE.TorusGeometry(0.425, 0.024, 8, 48), walnut, 0, 1.03, 0, true, true).rotation.x = Math.PI / 2;

  /* ---- cream ceramic V60 cone ---- */
  const creamTex = ceramicTexture({ base: '#F3EAD8', speck: ['rgba(130,104,74,.24)', 'rgba(255,253,246,.5)'], count: 420, seed: 44 });
  const coneMat = new THREE.MeshPhysicalMaterial({ map: creamTex, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.24, envMapIntensity: 0.75 });
  const coneProfile = [
    [0, 1.02], [0.25, 1.02], [0.29, 1.05], [0.37, 1.23], [0.47, 1.43], [0.565, 1.60],
    [0.62, 1.68], [0.632, 1.712], [0.618, 1.732], [0.592, 1.718],
    [0.566, 1.66], [0.482, 1.47], [0.366, 1.27], [0.25, 1.105], [0.11, 1.075], [0, 1.07]
  ];
  addMesh(stand, lathe(coneProfile, 64), coneMat, 0, 0, 0, true, true);
  addMesh(stand, new THREE.TorusGeometry(0.617, 0.022, 10, 64), coneMat, 0, 1.723, 0, true, true).rotation.x = Math.PI / 2;

  // 14 spiral ribs up the outside of the cone
  const ribMat = new THREE.MeshStandardMaterial({ color: 0xF8F2E4, roughness: 0.38 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.1;
    const ca = Math.cos(a), sa = Math.sin(a);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ca * 0.30, 1.055, sa * 0.30),
      new THREE.Vector3(ca * 0.50, 1.45, sa * 0.50),
      new THREE.Vector3(ca * 0.638, 1.70, sa * 0.638)
    );
    addMesh(stand, new THREE.TubeGeometry(curve, 12, 0.017, 6, false), ribMat, 0, 0, 0, true, false);
  }

  // paper filter + wet coffee bed
  const paperProfile = [[0.588, 1.70], [0.55, 1.645], [0.46, 1.46], [0.34, 1.265], [0.18, 1.13], [0.06, 1.10]];
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xF7F1E3, roughness: 0.92, side: THREE.DoubleSide });
  addMesh(stand, lathe(paperProfile, 56), paperMat, 0, 0, 0, false, true);
  // fluted filter rim (12 soft folds)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const fold = addMesh(stand, new THREE.TorusGeometry(0.585, 0.02, 6, 8, Math.PI * 0.5), paperMat, Math.cos(a) * 0.02, 1.705, Math.sin(a) * 0.02, false, false);
    fold.rotation.set(Math.PI / 2, 0, a);
  }
  const bed = addMesh(stand, new THREE.CircleGeometry(0.36, 44), new THREE.MeshStandardMaterial({ map: groundsTexture(), roughness: 0.95 }), 0, 1.30, 0, false, true);
  bed.rotation.x = -Math.PI / 2;
  // a few spilled grounds on the filter wall / rim
  const groundBits = new THREE.MeshStandardMaterial({ color: 0x4A2E1C, roughness: 0.95 });
  for (let i = 0; i < 7; i++) {
    const a = rnd() * TAU, r = 0.37 + rnd() * 0.13;
    const bit = addMesh(stand, new THREE.SphereGeometry(0.022 + rnd() * 0.016, 7, 5), groundBits, Math.cos(a) * r, 1.37 + rnd() * 0.11, Math.sin(a) * r, false, false);
    bit.scale.y = 0.55;
  }
  spin.add(stand);

  /* ---- steam over the dripper ---- */
  const steam = makeSteam(rnd, { count: 16, height: 2.0, spread: 0.36, size: 0.58 });
  steam.group.position.set(0, 1.74, 0);
  stand.add(steam.group);

  /* ---- coffee sprig with three red cherries, front right ---- */
  const sprig = new THREE.Group();
  sprig.position.set(0.72, 0.062, 1.10);
  sprig.rotation.y = -0.26;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x496B43, roughness: 0.7, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5B6B3E, roughness: 0.8 });
  const stemCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0.34, 0.07, 0.14), new THREE.Vector3(0.82, 0.03, 0.04));
  addMesh(sprig, new THREE.TubeGeometry(stemCurve, 20, 0.022, 6, false), stemMat, 0, 0, 0, true, false);
  // leaf shape painted as a CanvasTexture so the vein reads from above
  const leafCanvas = document.createElement('canvas'); leafCanvas.width = 256; leafCanvas.height = 128;
  {
    const x = leafCanvas.getContext('2d');
    x.clearRect(0, 0, 256, 128);
    x.fillStyle = '#4E7247';
    x.beginPath(); x.moveTo(6, 64); x.quadraticCurveTo(96, 6, 250, 64); x.quadraticCurveTo(96, 122, 6, 64); x.fill();
    x.strokeStyle = 'rgba(214,228,184,.72)'; x.lineWidth = 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(14, 64); x.quadraticCurveTo(120, 58, 238, 64); x.stroke();
    x.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const t = 0.2 + i * 0.12, px = 14 + t * 215;
      x.beginPath(); x.moveTo(px, 63); x.lineTo(px + 26, 44); x.stroke();
      x.beginPath(); x.moveTo(px + 10, 63); x.lineTo(px + 34, 84); x.stroke();
    }
  }
  const leafTex = new THREE.CanvasTexture(leafCanvas); leafTex.colorSpace = THREE.SRGBColorSpace;
  const leafMatTex = new THREE.MeshStandardMaterial({ map: leafTex, transparent: true, alphaTest: 0.3, roughness: 0.72, side: THREE.DoubleSide });
  const leafGeo = new THREE.PlaneGeometry(0.62, 0.31); leafGeo.rotateX(-Math.PI / 2);
  for (const [lx, ly, lz, ry, sc] of [[0.26, 0.09, 0.10, 2.55, 0.95], [0.44, 0.11, 0.22, 0.75, 1.05], [0.55, 0.09, -0.06, -0.5, 0.86], [0.76, 0.06, 0.08, 0.22, 0.7]]) {
    const leaf = addMesh(sprig, leafGeo, leafMatTex, lx, ly, lz, true, false);
    leaf.rotation.set(0.1, ry, 0.12); leaf.scale.setScalar(sc);
  }
  const cherryMat = new THREE.MeshPhysicalMaterial({ color: 0xA8332A, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.9 });
  for (const [cx, cz, cr] of [[0.20, 0.16, 0.115], [0.36, 0.12, 0.108], [0.30, -0.04, 0.118]]) {
    addMesh(sprig, new THREE.SphereGeometry(cr, 20, 14), cherryMat, cx, cr, cz, true, true);
    addMesh(sprig, new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2A1A12, roughness: 0.8 }), cx, cr * 2 - 0.008, cz, false, false);
    const twig = addMesh(sprig, new THREE.CylinderGeometry(0.012, 0.014, 0.22, 6), stemMat, cx - 0.05, cr + 0.07, cz - 0.02, false, false);
    twig.rotation.z = 0.75;
  }
  spin.add(sprig);

  // note on the front-left corner of the runner
  const note = noteMesh(noteTexture(['Union Place,', 'October 2018.'], { ink: '#9C421F', bg: '#F5EEDF', seed: 16 }), 0.98, 0.551);
  note.rotation.set(-Math.PI / 2, 0, 0.075);
  note.position.set(-0.98, 0.058, 1.42);
  root.add(note);

  return {
    root, spin, W: 3.62, H: 3.34, baseTilt: 0, tiltAllowed: true, tiltReach: 1.95, baseSpin: 0,
    update(t, dt, env) { steam.update(t, env.open.grind ? 1 : 0, env.reduce); }
  };
}

/* ==========================================================================
   04 — Three houses, three cups: Grind, Seed Café, Radicle
   ========================================================================== */
export function buildHouses() {
  const rnd = mulberry(404);
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // striped cream runner
  const clothTex = planarTexture(clothTexture({
    base: '#ECE2CE', stripe: '#9EAF90', stripeWidth: 18, stripeEvery: 150,
    horiz: true, weave: 0.08, seed: 31
  }), 3.86, 2.12);
  addMesh(root, roundedGeo(3.86, 2.12, 0.32, 0.028, 0.012), new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.96 }), 0, 0, 0, false, true);

  const ceramic = (base, speck, seed) => new THREE.MeshPhysicalMaterial({
    map: ceramicTexture({ base, speck, count: 420, seed, size: 0.85 }), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.24, envMapIntensity: 0.75
  });
  const cream = ceramic('#F2E7D3', ['rgba(122,98,70,.26)', 'rgba(255,252,246,.45)'], 51);
  const green = ceramic('#1F4A32', ['rgba(233,222,197,.4)', 'rgba(8,20,12,.36)'], 52);
  const sage = ceramic('#B6C3A5', ['rgba(70,88,62,.26)', 'rgba(250,248,238,.42)'], 53);
  const terra = ceramic('#BC5B38', ['rgba(255,228,204,.35)', 'rgba(92,34,16,.28)'], 54);
  const ink = ceramic('#38322D', ['rgba(224,204,176,.3)', 'rgba(10,8,6,.35)'], 55);

  const houses = [
    { name: 'Grind', key: 'grind', x: -1.24, cup: green, saucer: cream, liquid: 'rosetta', turn: -0.35, tagAccent: '#A1441F', tagBg: '#F6EFE0', hours: '7:00 – 22:00', seed: 41 },
    { name: 'Seed Café', key: 'seed', x: 0, cup: cream, saucer: sage, liquid: 'flatWhite', turn: 2.3, tagAccent: '#2F5A3F', tagBg: '#F4EFE1', hours: '7:00 – 17:30', seed: 42 },
    { name: 'Radicle', key: 'radicle', x: 1.24, cup: terra, saucer: ink, liquid: 'dark', turn: 0.55, tagAccent: '#8A3E20', tagBg: '#F7EDDD', hours: '7:00 – 18:00', seed: 43 }
  ];

  const sets = [];
  for (const h of houses) {
    const liquidMat = new THREE.MeshStandardMaterial({ map: drinkTexture(h.liquid), roughness: 0.25 });
    const set = makeCup({ cupMat: h.cup, saucerMat: h.saucer, liquidMat });
    set.position.set(h.x, 0.052, -0.1);
    set.scale.setScalar(0.58);
    set.userData.cup.rotation.y = h.turn;
    spin.add(set);

    // steam above each cup (sits in local cup units, scales with the set)
    const steam = makeSteam(rnd, { count: 9, height: 1.75, spread: 0.34, size: 0.62 });
    steam.group.position.set(0, 0.074 + 1.03, 0);
    set.add(steam.group);

    // warm lamp-glow at night, only while the house is open
    const glow = new THREE.PointLight(0xFFB168, 0, 3.6, 2);
    glow.position.set(0, 1.9, 0.5);
    set.add(glow);

    // paper tag in front of each cup
    const tag = noteMesh(tagTexture({ name: h.name, hours: h.hours, accent: h.tagAccent, bg: h.tagBg, seed: h.seed }), 0.90, 0.482);
    tag.rotation.set(-Math.PI / 2, 0, h.x * 0.035);
    tag.position.set(h.x, 0.06, 0.76);
    root.add(tag);

    sets.push({ key: h.key, set, steam, glow });
  }

  // a couple of beans resting on the runner
  const beanMat = new THREE.MeshStandardMaterial({ color: 0x3B2417, roughness: 0.52 });
  beanMat.userData.crease = new THREE.MeshStandardMaterial({ color: 0x1E110A, roughness: 0.7 });
  for (const [bx, bz, ry, sc] of [[-1.72, 0.52, 0.7, 0.92], [-1.58, 0.7, 2.1, 0.8], [1.74, -0.62, 1.4, 0.94]]) {
    const b = makeBean(beanMat); b.position.set(bx, 0.052, bz); b.rotation.y = ry; b.scale.setScalar(sc); root.add(b);
  }

  return {
    root, spin, W: 3.86, H: 2.08, baseTilt: 0, tiltAllowed: true, tiltReach: 2.0, baseSpin: 0,
    update(t, dt, env) {
      for (const s of sets) {
        const open = !!env.open[s.key];
        s.steam.update(t, open ? 1 : 0, env.reduce);
        const glow = env.night * (open ? 1.9 : 0);
        s.glow.intensity = glow;
        s.glow.visible = glow > 0.02;
      }
    }
  };
}
