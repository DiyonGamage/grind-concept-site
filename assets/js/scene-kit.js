/* ==========================================================================
   GRIND — The Living Table · scene-kit.js
   Small procedural toolkit shared by the 3D scene: deterministic randomness,
   geometry helpers, and canvas-painted texture makers. No external assets.
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
export { THREE };

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/* Seeded generator so the hand-made scatter is identical on every load */
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function canvasTexture(canvas, { srgb = true, wrap = false, aniso = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (wrap) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

/* ExtrudeGeometry maps UVs in raw shape coordinates, so normalise them to
   the footprint of the piece (x,z ∈ -w/2..w/2, -d/2..d/2). */
export function planarTexture(tex, w, d) {
  const t = tex.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / w, 1 / d);
  t.offset.set(0.5, 0.5);
  t.needsUpdate = true;
  return t;
}

/* ---------- Geometry helpers ---------- */
export function lathe(profile, seg = 56) {
  return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

/* Rounded slab lying flat in XZ, bottom at y=0, depth extruded upward. */
export function roundedGeo(w, d, r, depth, bevel = 0.014) {
  const x = -w / 2, y = -d / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 2, curveSegments: 10
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/* Rounded box centred on the origin (ice cubes, clip bodies, etc.) */
export function roundedBox(w, h, d, r, bevel = 0.015) {
  const x = -w / 2, y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.001, d - bevel * 2), bevelEnabled: true, bevelSize: bevel,
    bevelThickness: bevel, bevelSegments: 2, curveSegments: 8
  });
  g.translate(0, 0, -d / 2);
  return g;
}

export function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

/* ---------- Texture painters ---------- */
export function woodTexture({
  w = 1024, h = 1024, planks = 7, base = '#C9AF8A',
  dark = '72,48,26', light = '255,242,220', seed = 11
} = {}) {
  const [c, x] = makeCanvas(w, h);
  const rnd = mulberry(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const weights = []; let acc = 0;
  for (let i = 0; i < planks; i++) { const t = 0.72 + rnd() * 0.6; weights.push(t); acc += t; }
  let pos = 0;
  for (let p = 0; p < planks; p++) {
    const ph = h * weights[p] / acc;
    x.fillStyle = `rgba(${rnd() > 0.5 ? '255,238,212' : '66,44,24'},${0.03 + rnd() * 0.07})`;
    x.fillRect(0, pos, w, ph);
    for (let i = 0; i < 15; i++) {
      const yb = pos + rnd() * ph, amp = 1.5 + rnd() * 7, freq = 0.6 + rnd() * 2.2, phase = rnd() * TAU;
      x.strokeStyle = `rgba(${dark},${0.035 + rnd() * 0.1})`;
      x.lineWidth = 0.6 + rnd() * 1.8;
      x.beginPath();
      for (let px = -20; px <= w + 20; px += 22) {
        const yy = yb + Math.sin((px / w) * TAU * freq + phase) * amp + Math.sin((px / w) * TAU * freq * 2.7 + phase * 2) * amp * 0.28;
        px === -20 ? x.moveTo(px, yy) : x.lineTo(px, yy);
      }
      x.stroke();
      if (rnd() < 0.32) {
        x.strokeStyle = `rgba(${light},${0.05 + rnd() * 0.08})`; x.lineWidth = 0.8;
        x.beginPath();
        const y2 = pos + rnd() * ph;
        for (let px = -20; px <= w + 20; px += 26) {
          const yy = y2 + Math.sin((px / w) * TAU * freq + phase + 1.3) * amp * 0.7;
          px === -20 ? x.moveTo(px, yy) : x.lineTo(px, yy);
        }
        x.stroke();
      }
    }
    if (rnd() < 0.6) {
      const kx = 70 + rnd() * (w - 140), ky = pos + ph * (0.3 + rnd() * 0.4);
      for (let k = 0; k < 5; k++) {
        x.strokeStyle = `rgba(${dark},${0.14 - k * 0.02})`;
        x.lineWidth = 1.5;
        x.beginPath(); x.ellipse(kx, ky, 9 + k * 7, 4 + k * 3, 0, 0, TAU); x.stroke();
      }
      x.fillStyle = `rgba(${dark},0.2)`;
      x.beginPath(); x.ellipse(kx, ky, 6, 3, 0, 0, TAU); x.fill();
    }
    x.fillStyle = 'rgba(62,42,24,0.34)'; x.fillRect(0, pos, w, 2.4);
    x.fillStyle = `rgba(${light},0.18)`; x.fillRect(0, pos + 2.4, w, 1.4);
    pos += ph;
  }
  return canvasTexture(c, { wrap: true });
}

export function clothTexture({
  w = 512, h = 512, base = '#E6DBC5', stripe = null, stripeEvery = 104,
  stripeWidth = 42, stripe2 = null, seed = 5, weave = 0.09, horiz = false
} = {}) {
  const [c, x] = makeCanvas(w, h);
  const rnd = mulberry(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  if (stripe) {
    x.fillStyle = stripe;
    for (let i = 0; i < w + stripeEvery; i += stripeEvery) {
      if (horiz) x.fillRect(0, i + 18, w, stripeWidth);
      else x.fillRect(i + 18, 0, stripeWidth, h);
    }
    if (stripe2) {
      x.fillStyle = stripe2;
      for (let i = 0; i < w + stripeEvery; i += stripeEvery) {
        if (horiz) x.fillRect(0, i + 18 + stripeWidth + 10, w, 5);
        else x.fillRect(i + 18 + stripeWidth + 10, 0, 5, h);
      }
    }
  }
  for (let y = 0; y < h; y += 3) {
    x.fillStyle = `rgba(30,22,14,${weave * (0.5 + rnd())})`;
    x.fillRect(0, y, w, 1);
    x.fillStyle = `rgba(255,250,240,${weave * 0.8 * rnd()})`;
    x.fillRect(0, y + 1.5, w, 1);
  }
  for (let gx = 0; gx < w; gx += 3) {
    x.fillStyle = `rgba(30,22,14,${weave * 0.45 * rnd()})`;
    x.fillRect(gx, 0, 1, h);
  }
  for (let i = 0; i < 130; i++) {
    x.strokeStyle = `rgba(${rnd() > 0.5 ? '255,248,234' : '48,36,22'},${0.05 + rnd() * 0.08})`;
    x.lineWidth = 0.8 + rnd();
    const sx = rnd() * w, sy = rnd() * h, len = 10 + rnd() * 46;
    x.beginPath();
    if (rnd() > 0.5) { x.moveTo(sx, sy); x.lineTo(sx + len, sy + (rnd() - 0.5) * 2); }
    else { x.moveTo(sx, sy); x.lineTo(sx + (rnd() - 0.5) * 2, sy + len); }
    x.stroke();
  }
  return canvasTexture(c, { wrap: true });
}

/* Braided round placemat (painted as concentric woven rings) */
export function wovenTexture(seed = 21) {
  const S = 1024;
  const [c, x] = makeCanvas(S, S);
  const rnd = mulberry(seed);
  x.fillStyle = '#B5A582'; x.fillRect(0, 0, S, S);
  for (let r = 500; r > 30; r -= 21) {
    const t = r / 500;
    x.strokeStyle = `rgba(${rnd() > 0.45 ? '247,236,211' : '74,58,36'},${0.14 + rnd() * 0.16})`;
    x.lineWidth = 10 + rnd() * 7;
    x.setLineDash([26 + rnd() * 14, 12 + rnd() * 8]);
    x.lineDashOffset = rnd() * 40;
    x.beginPath(); x.arc(S / 2, S / 2, r, 0, TAU); x.stroke();
    x.strokeStyle = `rgba(35,26,16,${0.1 + 0.1 * t})`;
    x.lineWidth = 2.5; x.setLineDash([]);
    x.beginPath(); x.arc(S / 2, S / 2, r - 11, 0, TAU); x.stroke();
  }
  x.setLineDash([]);
  for (let i = 0; i < 420; i++) {
    const a = rnd() * TAU, r = 40 + rnd() * 450;
    x.strokeStyle = `rgba(${rnd() > 0.5 ? '255,246,228' : '52,38,22'},${0.10 + rnd() * 0.14})`;
    x.lineWidth = 1.4 + rnd() * 2.2;
    x.beginPath();
    x.moveTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r);
    x.lineTo(S / 2 + Math.cos(a + 0.12) * (r + 12 + rnd() * 16), S / 2 + Math.sin(a + 0.12) * (r + 12 + rnd() * 16));
    x.stroke();
  }
  return canvasTexture(c, { wrap: true });
}

export function ceramicTexture({
  base = '#1F4A32', speck = ['rgba(233,222,197,.55)', 'rgba(9,22,14,.38)'],
  count = 560, seed = 7, size = 1
} = {}) {
  const S = 512;
  const [c, x] = makeCanvas(S, S);
  const rnd = mulberry(seed);
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < count; i++) {
    x.fillStyle = speck[Math.floor(rnd() * speck.length)];
    x.beginPath();
    x.arc(rnd() * S, rnd() * S, (0.5 + rnd() * 2.1) * size, 0, TAU);
    x.fill();
  }
  return canvasTexture(c, { wrap: true });
}

export function radialTexture({ inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 64 } = {}) {
  const [c, x] = makeCanvas(size, size);
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(0.45, inner.replace(/[\d.]+\)$/, '0.55)')); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return canvasTexture(c);
}

/* Soft wispy column for steam sprites */
export function steamTexture(seed = 3) {
  const W = 160, H = 256;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(seed);
  x.clearRect(0, 0, W, H);
  for (let i = 0; i < 22; i++) {
    const bx = W * (0.3 + rnd() * 0.4), by = H * (0.12 + rnd() * 0.78);
    const r = 26 + rnd() * 34;
    const g = x.createRadialGradient(bx, by, 0, bx, by, r);
    g.addColorStop(0, `rgba(255,252,246,${0.2 + rnd() * 0.18})`);
    g.addColorStop(0.55, 'rgba(255,250,240,0.08)');
    g.addColorStop(1, 'rgba(255,250,240,0)');
    x.fillStyle = g;
    x.beginPath(); x.ellipse(bx, by, r * (0.55 + rnd() * 0.25), r, (rnd() - 0.5) * 0.8, 0, TAU); x.fill();
  }
  return canvasTexture(c);
}

/* Soft equirect environment so brass, glaze and glass have something to love */
export function envTexture() {
  const [c, x] = makeCanvas(512, 256);
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#fff8ec'); g.addColorStop(0.42, '#ffeacd');
  g.addColorStop(0.56, '#d8bfa2'); g.addColorStop(0.72, '#8b765f'); g.addColorStop(1, '#3d3128');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  const wins = [[92, 116, 68, 46], [360, 104, 76, 52], [486, 122, 40, 40]];
  for (const [wx, wy, ww, wh] of wins) {
    const wg = x.createRadialGradient(wx, wy, 2, wx, wy, ww);
    wg.addColorStop(0, 'rgba(255,255,250,.98)'); wg.addColorStop(0.5, 'rgba(255,244,222,.6)'); wg.addColorStop(1, 'rgba(255,240,214,0)');
    x.fillStyle = wg;
    x.fillRect(wx - ww, wy - wh, ww * 2, wh * 2);
  }
  x.fillStyle = 'rgba(52,36,24,.35)'; x.fillRect(0, 186, 512, 70);
  const t = canvasTexture(c, { aniso: 1 });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}

/* Rough torn paper grain that can be overlaid in any canvas painter */
export function paperGrain(x, w, h, rnd, alpha = 0.05) {
  for (let i = 0; i < 1500; i++) {
    x.fillStyle = `rgba(${rnd() > 0.5 ? '90,70,46' : '255,250,238'},${rnd() * alpha})`;
    x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
}
