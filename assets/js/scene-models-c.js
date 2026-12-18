/* ==========================================================================
   GRIND — The Living Table · scene-models-c.js
   05 the clippings · 06 visit (folded map, wax seal, bobbing map pin)
   ========================================================================== */
import * as THREE from './vendor/three.module.min.js';
import {
  TAU, clamp, smooth, mulberry, clothTexture, ceramicTexture, roundedGeo, roundedBox,
  planarTexture, addMesh
} from './scene-kit.js';
import { noteTexture, clippingTexture } from './scene-drinks-textures.js';
import { mapTexture, sealTexture } from './scene-paper-textures.js';
import { makeBean } from './scene-parts.js';

function noteMesh(texture, w, h) {
  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9, transparent: true, alphaTest: 0.02 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
}

/* ==========================================================================
   05 — Three press clippings fanned on a dark runner, brass weight
   ========================================================================== */
export function buildPress() {
  const rnd = mulberry(505);
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  // charcoal linen runner
  const clothTex = planarTexture(clothTexture({ base: '#27231F', weave: 0.15, seed: 37 }), 3.68, 2.46);
  addMesh(root, roundedGeo(3.68, 2.46, 0.34, 0.028, 0.012), new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.97 }), 0, 0, 0.06, false, true);

  const clippings = [
    {
      index: '01', kicker: 'Condé Nast Traveller · July 2026',
      quote: 'One of the city’s most-loved speciality coffee and high-grade matcha bars… the black sesame and raspberry versions are exquisite.',
      name: 'Lydia Swinscoe', outlet: 'Condé Nast Traveller Middle East',
      bg: '#F8F1E3', accent: '#A1441F', seed: 61
    },
    {
      index: '02', kicker: 'Barista Magazine · 17 December 2026',
      quote: 'Grind truly proved to be the ideal spot to fuel up for a full day of exploration.',
      name: 'Tanya Nanetti', outlet: 'Barista Magazine',
      bg: '#F3EEE1', accent: '#1F4A32', seed: 62
    },
    {
      index: '03', kicker: 'Barista Magazine · 17 December 2026',
      quote: 'Delicious salads, bowls, and sandwiches, expert baristas, and a short menu of mouthwatering single-origin espressos.',
      name: 'Tanya Nanetti', outlet: 'Barista Magazine',
      bg: '#F0E7D6', accent: '#7A3A1E', seed: 63
    }
  ];

  const SW = 1.06, SH = 1.435;
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xD9C5A1, roughness: 0.82, transparent: true, opacity: 0.93 });
  const tapeGeo = new THREE.PlaneGeometry(0.25, 0.075);
  const sheetGeo = new THREE.PlaneGeometry(SW, SH, 8, 12);
  sheetGeo.rotateX(-Math.PI / 2);
  {
    const p = sheetGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const lift = 0.013 * Math.sin((x / SW) * Math.PI * 2.1 + 0.4) * Math.cos((z / SH) * Math.PI * 1.4) + 0.012 * smooth(0.2, 0.72, z);
      p.setY(i, lift + 0.004);
    }
    sheetGeo.computeVertexNormals();
  }

  const fan = [
    { x: -1.085, z: 0.03, yaw: 0.105 },
    { x: 0.0, z: -0.08, yaw: -0.015 },
    { x: 1.085, z: 0.045, yaw: -0.11 }
  ];
  const sheets = [];
  clippings.forEach((c, i) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ map: clippingTexture(c), roughness: 0.86, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(sheetGeo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.y = 0.0;
    g.add(mesh);
    for (const [tx, rz] of [[-0.33, 0.42], [0.34, -0.36]]) {
      const tape = new THREE.Mesh(tapeGeo, tapeMat);
      tape.rotation.set(-Math.PI / 2, 0, rz);
      tape.position.set(tx, 0.016, -0.63);
      tape.receiveShadow = true;
      g.add(tape);
    }
    // base height clears the runner top (0.052) even at the wave troughs
    // and at the bottom of the idle bob: 0.072 - 0.009 - 0.005 = 0.058
    g.position.set(fan[i].x, 0.072, fan[i].z);
    g.rotation.y = fan[i].yaw;
    spin.add(g);
    sheets.push({ g, base: { ...fan[i], y: 0.072 } });
  });

  // brass paperweight holding down the right-hand slip
  const brass = new THREE.MeshStandardMaterial({ color: 0xC89A4E, metalness: 0.88, roughness: 0.24, envMapIntensity: 1.35 });
  const weight = new THREE.Group();
  addMesh(weight, new THREE.CylinderGeometry(0.205, 0.22, 0.095, 40), brass, 0, 0.048, 0, true, true);
  addMesh(weight, new THREE.TorusGeometry(0.20, 0.02, 10, 44), brass, 0, 0.096, 0, true, true).rotation.x = Math.PI / 2;
  const dome = addMesh(weight, new THREE.SphereGeometry(0.165, 28, 14, 0, TAU, 0, Math.PI / 2), brass, 0, 0.092, 0, true, true);
  dome.scale.y = 0.72;
  addMesh(weight, new THREE.SphereGeometry(0.055, 18, 12), brass, 0, 0.226, 0, true, true);
  weight.position.set(1.42, 0.082, 0.56);
  spin.add(weight);

  // two beans at the front
  const beanMat = new THREE.MeshStandardMaterial({ color: 0x3B2417, roughness: 0.52 });
  beanMat.userData.crease = new THREE.MeshStandardMaterial({ color: 0x1E110A, roughness: 0.7 });
  for (const [bx, bz, ry, sc] of [[-0.54, 0.92, 0.7, 0.95], [-0.35, 1.05, 2.2, 0.82]]) {
    const b = makeBean(beanMat); b.position.set(bx, 0.056, bz); b.rotation.y = ry; b.scale.setScalar(sc); spin.add(b);
  }

  // note on the front-left of the runner
  const note = noteMesh(noteTexture(['word travels', 'from Colombo.'], { ink: '#9C421F', bg: '#F5EEDF', seed: 18 }), 0.94, 0.529);
  note.rotation.set(-Math.PI / 2, 0, 0.05);
  note.position.set(-1.12, 0.062, 1.02);
  root.add(note);

  return {
    root, spin, W: 3.68, H: 1.72, baseTilt: 0, tiltAllowed: true, tiltReach: 1.5, baseSpin: 0,
    update(t, dt, env) {
      sheets.forEach((s, i) => {
        const w = env.reduce ? 0 : 1;
        s.g.position.y = s.base.y + Math.sin(t * 0.85 + i * 1.9) * 0.005 * w;
        s.g.rotation.y = s.base.yaw + Math.sin(t * 0.3 + i * 1.3) * 0.016 * w;
      });
    }
  };
}

/* ==========================================================================
   06 — Visit: folded street map on kraft board, wax seal, bobbing 3D pin
   ========================================================================== */
export function buildVisit() {
  const root = new THREE.Group();
  const sealSpin = new THREE.Group();

  // kraft backing card
  const kraftTex = planarTexture(ceramicTexture({
    base: '#B68F63', speck: ['rgba(80,54,30,.3)', 'rgba(244,226,198,.34)', 'rgba(140,104,66,.35)'],
    count: 1100, seed: 66, size: 0.9
  }), 3.92, 2.46);
  addMesh(root, roundedGeo(3.92, 2.46, 0.2, 0.055, 0.016), new THREE.MeshStandardMaterial({ map: kraftTex, roughness: 0.9 }), 0, 0, 0, true, true);

  // folded map sheet with a barely-there wave
  const mapGeo = new THREE.PlaneGeometry(2.62, 1.965, 14, 10);
  mapGeo.rotateX(-Math.PI / 2);
  {
    const p = mapGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, 0.007 * Math.sin(x * 3.1 + 0.4) * Math.cos(z * 3.6 - 0.2) + 0.004);
    }
    mapGeo.computeVertexNormals();
  }
  const map = new THREE.Mesh(mapGeo, new THREE.MeshStandardMaterial({ map: mapTexture(), roughness: 0.88, side: THREE.DoubleSide }));
  map.position.set(-0.45, 0.101, -0.08);
  map.castShadow = true; map.receiveShadow = true;
  root.add(map);

  // wax seal — the only piece that turns when you drag chapter 06
  const waxMat = new THREE.MeshPhysicalMaterial({ color: 0xB4522E, roughness: 0.36, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.65 });
  const blobProfile = [
    [0, 0], [0.56, 0], [0.675, 0.012], [0.705, 0.042], [0.69, 0.078], [0.632, 0.108],
    [0.588, 0.128], [0.545, 0.136], [0, 0.136]
  ];
  const sealGeo = new THREE.LatheGeometry(blobProfile.map(([x, y]) => new THREE.Vector2(x, y)), 56);
  sealSpin.position.set(1.3, 0.088, 0.56);
  sealSpin.scale.set(0.87, 0.9, 0.87);
  const blob = addMesh(sealSpin, sealGeo, waxMat, 0, 0, 0, true, true);
  blob.rotation.y = 0.35;
  // squeezed lobes around the rim
  const lobeRnd = mulberry(67);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + lobeRnd() * 0.2;
    const r = 0.635 + lobeRnd() * 0.04;
    const lobe = addMesh(sealSpin, new THREE.SphereGeometry(0.085 + lobeRnd() * 0.045, 18, 12), waxMat, Math.cos(a) * r, 0.038, Math.sin(a) * r, false, true);
    lobe.scale.set(1.25, 0.52, 1.0); lobe.rotation.y = -a;
  }
  // embossed face
  const face = addMesh(sealSpin, new THREE.CircleGeometry(0.552, 64), new THREE.MeshPhysicalMaterial({ map: sealTexture(), roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.5 }), 0, 0.140, 0, false, true);
  face.rotation.x = -Math.PI / 2;
  root.add(sealSpin);

  // bobbing location pin over the Grind marker printed on the map
  const pinProfile = [
    [0, 0], [0.03, 0.065], [0.086, 0.165], [0.142, 0.295], [0.168, 0.415],
    [0.156, 0.515], [0.116, 0.585], [0.056, 0.622], [0, 0.626]
  ];
  const pinMat = new THREE.MeshPhysicalMaterial({ color: 0xC25B36, roughness: 0.27, clearcoat: 0.65, clearcoatRoughness: 0.2, envMapIntensity: 0.9 });
  const pin = new THREE.Group();
  addMesh(pin, new THREE.LatheGeometry(pinProfile.map(([x, y]) => new THREE.Vector2(x, y)), 40), pinMat, 0, 0, 0, true, true);
  const sticker = addMesh(pin, new THREE.CircleGeometry(0.074, 28), new THREE.MeshStandardMaterial({ color: 0xF8EEE0, roughness: 0.5 }), 0, 0.43, 0.162, false, false);
  sticker.rotation.x = -0.06;
  addMesh(pin, new THREE.TorusGeometry(0.088, 0.014, 8, 28), pinMat, 0, 0.43, 0.158, false, false);
  pin.position.set(0.231, 0.174, -0.229);
  root.add(pin);

  // scrap on the table in front of the card
  const note = noteMesh(noteTexture(['Dawson Street,', 'ground floor.'], { ink: '#9C421F', bg: '#F5EEDF', seed: 20 }), 0.98, 0.551);
  note.rotation.set(-Math.PI / 2, 0, 0.045);
  note.position.set(-1.02, 0.014, 1.42);
  root.add(note);

  return {
    root, spin: sealSpin, W: 3.92, H: 2.46, baseTilt: 0, tiltAllowed: false, tiltReach: 0, baseSpin: 0,
    update(t, dt, env) {
      const w = env.reduce ? 0 : 1;
      pin.position.y = 0.104 + 0.07 + Math.sin(t * 1.55) * 0.05 * w;
      pin.rotation.y = Math.sin(t * 0.5) * 0.18 * w;
    }
  };
}
