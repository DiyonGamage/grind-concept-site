/* ==========================================================================
   GRIND — The Living Table · scene-parts.js
   Reusable tabletop pieces: the house cup + saucer, coffee beans, steam, and
   the shared glass material. Geometry is created once and reused.
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
import { TAU, lathe, addMesh, steamTexture } from './scene-kit.js';

const steamMap = (() => { let t = null; return () => (t || (t = steamTexture(3))); })();

/* The tall Colombo cup: thick lip, short foot, comfortable handle */
export const cupProfile = [
  [0, 0], [0.34, 0], [0.37, 0.035], [0.46, 0.17], [0.58, 0.40], [0.70, 0.68],
  [0.78, 0.90], [0.805, 1.00], [0.795, 1.035], [0.765, 1.045], [0.742, 1.01],
  [0.705, 0.86], [0.60, 0.55], [0.44, 0.22], [0.25, 0.115], [0, 0.105]
];
export const saucerProfile = [
  [0, 0], [0.52, 0], [0.82, 0.035], [1.00, 0.115], [1.075, 0.165], [1.08, 0.195],
  [1.03, 0.198], [0.86, 0.13], [0.58, 0.085], [0.20, 0.075], [0, 0.075]
];
const cupGeo = lathe(cupProfile, 64);
const saucerGeo = lathe(saucerProfile, 64);
const handleGeo = new THREE.TorusGeometry(0.30, 0.082, 16, 36, Math.PI * 0.95);
const liquidGeo = new THREE.CircleGeometry(0.728, 56);
const beanGeo = new THREE.SphereGeometry(0.11, 16, 12); beanGeo.scale(1, 0.58, 0.74);
const creaseGeo = new THREE.TorusGeometry(0.072, 0.008, 6, 16, Math.PI); creaseGeo.scale(0.74, 0.45, 1);

export function makeSaucer(mat) {
  const m = addMesh(new THREE.Group(), saucerGeo, mat, 0, 0, 0, true, true);
  return m.parent;
}

export function makeCup({
  cupMat, liquidMat = null, liquidColor = 0x3A2314, rimY = 0.928, handle = true,
  handleAngle = 0, saucerMat = null
} = {}) {
  const g = new THREE.Group();
  if (saucerMat) {
    const s = addMesh(g, saucerGeo, saucerMat, 0, 0, 0, true, true);
    s.castShadow = true;
  }
  const cup = new THREE.Group();
  cup.position.y = saucerMat ? 0.074 : 0;
  addMesh(cup, cupGeo, cupMat, 0, 0, 0, true, true);
  if (handle) {
    const h = addMesh(cup, handleGeo, cupMat, 0.775, 0.60, 0, true, true);
    h.rotation.z = -Math.PI * 0.95 / 2;
    h.scale.z = 0.82;
    h.rotation.y = handleAngle;
  }
  const disc = addMesh(cup, liquidGeo, liquidMat || new THREE.MeshStandardMaterial({ color: liquidColor, roughness: 0.3 }), 0, rimY, 0, false, true);
  disc.rotation.x = -Math.PI / 2;
  g.add(cup);
  g.userData.cup = cup;
  g.userData.liquid = disc;
  return g;
}

export function makeBean(mat) {
  const g = new THREE.Group();
  addMesh(g, beanGeo, mat, 0, 0.058, 0, true, true);
  const crease = addMesh(g, creaseGeo, mat, 0, 0.056, 0.005, false, false);
  crease.material = mat.userData.crease || mat;
  crease.rotation.x = -Math.PI / 2;
  crease.position.y = 0.108;
  return g;
}

export function glassMaterial(opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xEAF1EA, transparent: true, opacity: 0.26, roughness: 0.07, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5,
    side: THREE.DoubleSide, depthWrite: false, ...opts
  });
}

/* Rising, curling steam puffs. One material per sprite so each fades on its own. */
export function makeSteam(rnd, { count = 14, height = 2.0, spread = 0.38, size = 0.58, tint = 0xFFF8EE } = {}) {
  const group = new THREE.Group();
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: steamMap(), color: tint, transparent: true, opacity: 0, depthWrite: false, fog: true
    });
    const s = new THREE.Sprite(mat);
    s.center.set(0.5, 0.16);
    s.renderOrder = 6;
    group.add(s);
    puffs.push({
      s, mat, phase: rnd(), speed: 0.085 + rnd() * 0.055,
      dx: (rnd() - 0.5) * spread, dz: (rnd() - 0.5) * spread * 0.6,
      wob: rnd() * TAU, s0: size * (0.6 + rnd() * 0.6)
    });
  }
  let lastStrength = 1;
  function update(t, strength = 1, reduce = false) {
    lastStrength = strength;
    const on = strength > 0.02;
    group.visible = on;
    if (!on) return;
    for (const p of puffs) {
      const raw = reduce ? p.phase : (t * p.speed + p.phase) % 1;
      const e = raw;
      const y = e * height;
      const drift = reduce ? 0 : 1;
      const sway = Math.sin(e * 5.2 + p.wob + t * 0.55 * drift) * 0.17 * e * drift;
      p.s.position.set(p.dx * e * 1.5 + sway, y, p.dz * e + Math.cos(e * 4 + p.wob + t * 0.4 * drift) * 0.1 * e * drift);
      const sc = p.s0 * (0.42 + e * 1.25);
      p.s.scale.set(sc * 1.04, sc * 1.85, 1);
      p.mat.opacity = Math.pow(Math.sin(Math.min(1, Math.max(0.02, e)) * Math.PI), 1.15) * 0.5 * strength;
      p.mat.rotation = p.wob + (reduce ? 0 : Math.sin(t * 0.22 + p.wob) * 0.35);
    }
  }
  update(0, 1, false);
  return { group, update, get strength() { return lastStrength; } };
}

/* Soft contact disc used only when a piece needs a whisper of grounding */
export function blobShadow(radius = 1, opacity = 0.25) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, `rgba(20,12,6,${opacity})`); g.addColorStop(0.55, `rgba(20,12,6,${opacity * 0.5})`); g.addColorStop(1, 'rgba(20,12,6,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1;
  return m;
}
