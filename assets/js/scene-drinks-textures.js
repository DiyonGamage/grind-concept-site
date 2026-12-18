/* ==========================================================================
   GRIND — The Living Table · scene-drinks-textures.js
   Painted surfaces for the table: handwritten scraps, latte tops, the paper
   menu, the matcha tin band, paper tags and press clippings.
   ========================================================================== */
import { TAU, mulberry, makeCanvas, canvasTexture, paperGrain } from './scene-kit.js';

const INK = '#1C1612';
const INK_SOFT = '#5B534B';
const TERRA = '#A1441F';
const GREEN = '#1F4A32';

function fitFont(x, text, weight, size, family, maxW, style = '') {
  let s = size;
  do {
    x.font = `${style} ${weight} ${s}px ${family}`;
    if (x.measureText(text).width <= maxW || s <= 12) break;
    s -= 1;
  } while (true);
  return s;
}

function wrap(x, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (x.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(x, X, Y, W, H, R) {
  x.beginPath();
  x.moveTo(X + R, Y);
  x.arcTo(X + W, Y, X + W, Y + H, R);
  x.arcTo(X + W, Y + H, X, Y + H, R);
  x.arcTo(X, Y + H, X, Y, R);
  x.arcTo(X, Y, X + W, Y, R);
  x.closePath();
}

/* ---------- Handwritten note scraps ---------- */
export function noteTexture(lines, {
  w = 640, h = 360, bg = '#F5EEDF', ink = TERRA, size = 106, seed = 4,
  tape = true, tilt = -1.2, align = 'left'
} = {}) {
  const [c, x] = makeCanvas(w, h);
  const rnd = mulberry(seed);
  x.save();
  x.translate(w / 2, h / 2); x.rotate(tilt * Math.PI / 180); x.translate(-w / 2, -h / 2);
  const m = 24, pw = w - m * 2, ph = h - m * 2 - 6;
  x.shadowColor = 'rgba(30,18,8,.28)'; x.shadowBlur = 18; x.shadowOffsetY = 7;
  x.fillStyle = bg;
  roundRect(x, m, m, pw, ph, 14); x.fill();
  x.shadowColor = 'transparent';
  const g = x.createLinearGradient(m, m, w - m, h - m);
  g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(120,92,60,.10)');
  x.fillStyle = g; roundRect(x, m, m, pw, ph, 14); x.fill();
  paperGrain(x, w, h, rnd, 0.07);
  // faint margin line
  x.strokeStyle = 'rgba(161,68,31,.16)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(m + 36, m + 24); x.lineTo(m + 36, m + ph - 24); x.stroke();

  x.fillStyle = ink; x.textBaseline = 'middle';
  const lh = size * 0.82;
  lines.forEach((line, i) => {
    x.save();
    const jx = (rnd() - 0.5) * 8;
    const y = h / 2 + 6 + (i - (lines.length - 1) / 2) * lh + jx;
    const ang = (rnd() - 0.5) * 0.035;
    if (align === 'center') {
      x.translate(w / 2, y); x.rotate(ang);
      fitFont(x, line, 700, size, '"Caveat", "Segoe Script", cursive', pw - 86);
      x.textAlign = 'center'; x.fillText(line, 0, 0);
    } else {
      x.translate(m + 56, y); x.rotate(ang);
      fitFont(x, line, 700, size, '"Caveat", "Segoe Script", cursive', pw - 96);
      x.textAlign = 'left'; x.fillText(line, 0, 0);
    }
    x.restore();
  });
  // terracotta underline squiggle
  x.strokeStyle = ink; x.globalAlpha = 0.55; x.lineWidth = 4; x.lineCap = 'round';
  x.beginPath();
  const uy = m + ph - 42, ux0 = m + 62, ux1 = ux0 + 150;
  x.moveTo(ux0, uy);
  x.bezierCurveTo(ux0 + 40, uy - 8, ux0 + 78, uy + 8, ux1, uy - 3);
  x.stroke(); x.globalAlpha = 1;
  // little bean doodle in the corner
  x.save(); x.translate(w - m - 62, m + ph - 50); x.rotate(-0.6);
  x.fillStyle = ink; x.globalAlpha = 0.75;
  x.beginPath(); x.ellipse(0, 0, 11, 17, 0, 0, TAU); x.fill();
  x.globalAlpha = 1; x.strokeStyle = bg; x.lineWidth = 3;
  x.beginPath(); x.moveTo(-2, -13); x.bezierCurveTo(8, -4, -8, 4, 2, 13); x.stroke();
  x.restore();

  if (tape) {
    x.save(); x.translate(w / 2 + (rnd() - .5) * 40, m + 4); x.rotate(-0.055 + (rnd() - .5) * .04);
    x.fillStyle = 'rgba(214,192,151,.9)';
    x.beginPath();
    x.moveTo(-72, -18); x.lineTo(70, -22); x.lineTo(74, 18); x.lineTo(-68, 22);
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3;
    for (let i = -54; i < 68; i += 14) { x.beginPath(); x.moveTo(i, -17); x.lineTo(i + 3, 18); x.stroke(); }
    x.restore();
  }
  x.restore();
  return canvasTexture(c, { aniso: 8 });
}

/* ---------- Drinks seen from above ---------- */
export function drinkTexture(kind = 'rosetta') {
  const S = 512;
  const [c, x] = makeCanvas(S, S);
  const cx = 256, cy = 256;
  const foam = '#F8EEDD', foamShade = 'rgba(132,88,48,.35)';
  if (kind === 'matcha' || kind === 'matchaFoam') {
    const g = x.createRadialGradient(cx, cy, 20, cx, cy, 260);
    g.addColorStop(0, '#EBE5C8'); g.addColorStop(0.62, '#DCD8B2'); g.addColorStop(0.9, '#A9B77B'); g.addColorStop(1, '#7C9650');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    // poured matcha swirls
    const rnd = mulberry(kind === 'matchaFoam' ? 17 : 12);
    for (let arm = 0; arm < 5; arm++) {
      x.beginPath();
      for (let r = 12; r < 205; r += 4) {
        const a = arm * TAU / 5 + r * 0.036 + Math.sin(r * 0.03 + arm) * 0.12;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        r === 12 ? x.moveTo(px, py) : x.lineTo(px, py);
      }
      x.strokeStyle = `rgba(${arm % 2 ? '118,150,70' : '96,132,58'},${0.5 - arm * 0.03})`;
      x.lineWidth = 17 - arm * 1.5; x.lineCap = 'round'; x.stroke();
    }
    for (let arm = 0; arm < 4; arm++) {
      x.beginPath();
      for (let r = 26; r < 160; r += 4) {
        const a = arm * TAU / 4 + 0.5 + r * 0.04 - Math.sin(r * 0.04) * 0.1;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        r === 26 ? x.moveTo(px, py) : x.lineTo(px, py);
      }
      x.strokeStyle = 'rgba(250,246,228,.5)'; x.lineWidth = 9 - arm; x.stroke();
    }
    // foam centre + bubbles
    x.fillStyle = 'rgba(246,242,224,.82)'; x.beginPath(); x.arc(cx, cy, 28, 0, TAU); x.fill();
    for (let i = 0; i < 26; i++) {
      const a = rnd() * TAU, r = 50 + rnd() * 180;
      x.fillStyle = `rgba(250,248,235,${0.2 + rnd() * 0.3})`;
      x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 + rnd() * 5, 0, TAU); x.fill();
    }
    x.strokeStyle = 'rgba(64,86,40,.3)'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, 246, 0, TAU); x.stroke();
    return canvasTexture(c);
  }
  if (kind === 'dark' || kind === 'flatWhite') {
    // flat white: warm crema with a poured heart
    const g = x.createRadialGradient(cx, cy, 16, cx, cy, 256);
    if (kind === 'dark') { g.addColorStop(0, '#2B1B11'); g.addColorStop(0.78, '#40291A'); g.addColorStop(0.92, '#8F6338'); g.addColorStop(1, '#5D3C22'); }
    else { g.addColorStop(0, '#BE8E62'); g.addColorStop(0.7, '#AE7A4E'); g.addColorStop(1, '#94643C'); }
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    if (kind === 'flatWhite') {
      x.fillStyle = foam;
      x.beginPath();
      x.moveTo(256, 392);
      x.bezierCurveTo(140, 320, 118, 236, 172, 194);
      x.bezierCurveTo(214, 162, 248, 190, 256, 226);
      x.bezierCurveTo(264, 190, 298, 162, 340, 194);
      x.bezierCurveTo(394, 236, 372, 320, 256, 392);
      x.closePath(); x.fill();
      x.strokeStyle = foamShade; x.lineWidth = 8; x.stroke();
      x.fillStyle = 'rgba(248,238,221,.55)';
      x.beginPath(); x.ellipse(256, 300, 28, 54, 0, 0, TAU); x.fill();
    } else {
      x.strokeStyle = 'rgba(203,154,98,.45)'; x.lineWidth = 22;
      x.beginPath(); x.arc(cx, cy, 190, 0.4, 4.9); x.stroke();
      x.strokeStyle = 'rgba(30,18,10,.35)'; x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, 244, 0, TAU); x.stroke();
    }
    return canvasTexture(c);
  }
  // espresso drinks: crema + rosetta / tulip
  const g = x.createRadialGradient(cx, cy, 18, cx, cy, 256);
  g.addColorStop(0, '#BB8657'); g.addColorStop(0.66, '#AC774A'); g.addColorStop(0.9, '#98653B'); g.addColorStop(1, '#7F522E');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const paintLeaf = (side, y, ext, lift) => {
    x.beginPath();
    x.moveTo(cx + side * 6, y + 8);
    x.bezierCurveTo(cx + side * ext * 0.52, y + 6, cx + side * ext, y - 10, cx + side * ext, y - 34 - lift);
    x.bezierCurveTo(cx + side * ext * 0.72, y - 30 - lift, cx + side * 15, y - 20, cx + side * 5, y - 19);
    x.closePath();
    x.fillStyle = foam; x.fill();
    x.strokeStyle = 'rgba(105,65,34,.3)'; x.lineWidth = 3; x.stroke();
  };
  if (kind === 'tulip') {
    for (let i = 0; i < 4; i++) {
      const y = 372 - i * 64, rx = 112 - i * 21, ry = 46 - i * 7;
      x.fillStyle = foam; x.beginPath(); x.ellipse(cx, y, rx, ry, 0, 0, TAU); x.fill();
      x.fillStyle = '#B17C50'; x.beginPath(); x.ellipse(cx, y + 20, rx - 18, ry * 0.72, 0, 0, TAU); x.fill();
    }
    x.fillStyle = foam; x.beginPath();
    x.moveTo(256, 186); x.bezierCurveTo(190, 150, 196, 104, 256, 110); x.bezierCurveTo(316, 104, 322, 150, 256, 186); x.fill();
    x.fillStyle = foam; x.beginPath(); x.ellipse(256, 174, 8, 30, 0, 0, TAU); x.fill();
  } else {
    // rosetta: leaf pairs climbing a central stem
    for (let i = 0; i < 7; i++) {
      const y = 394 - i * 31, ext = 104 - i * 10.5;
      paintLeaf(-1, y, ext, i * 1.4); paintLeaf(1, y, ext, i * 1.4);
    }
    // tip heart
    x.fillStyle = foam; x.beginPath();
    x.moveTo(256, 176); x.bezierCurveTo(224, 148, 230, 112, 256, 118);
    x.bezierCurveTo(282, 112, 288, 148, 256, 176); x.fill();
    x.strokeStyle = foam; x.lineWidth = 13; x.lineCap = 'round';
    x.beginPath(); x.moveTo(256, 404); x.lineTo(256, 160); x.stroke();
    x.strokeStyle = 'rgba(110,68,36,.28)'; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(245, 402); x.lineTo(245, 186); x.stroke();
  }
  // tiny bubbles at the rim
  const rnd = mulberry(33);
  for (let i = 0; i < 24; i++) {
    const a = rnd() * TAU, r = 208 + rnd() * 34;
    x.fillStyle = `rgba(240,220,192,${0.15 + rnd() * 0.35})`;
    x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 + rnd() * 4, 0, TAU); x.fill();
  }
  x.strokeStyle = 'rgba(77,46,22,.42)'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, 248, 0, TAU); x.stroke();
  return canvasTexture(c);
}

/* ---------- The paper menu lying on the walnut board ---------- */
export function menuTexture() {
  const W = 768, H = 1080;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(41);
  x.fillStyle = '#FBF5E8'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,112,70,.12)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  paperGrain(x, W, H, rnd, 0.06);
  x.strokeStyle = 'rgba(31,74,50,.5)'; x.lineWidth = 2; x.strokeRect(28, 28, W - 56, H - 56);

  // masthead line
  x.fillStyle = TERRA; x.textBaseline = 'alphabetic';
  x.font = '700 21px "Archivo", Arial, sans-serif';
  x.fillText('G R I N D   ·   C O L O M B O  0 2', 58, 88);
  x.textAlign = 'right'; x.fillStyle = INK_SOFT;
  x.fillText('NO. 02', W - 58, 88); x.textAlign = 'left';

  // title
  x.fillStyle = INK; x.font = '800 86px "Bricolage Grotesque", "Archivo", sans-serif';
  x.fillText('Today’s board', 54, 180);
  const tw = x.measureText('Today’s board').width;
  x.fillStyle = '#C25B36'; x.beginPath(); x.arc(62 + tw + 14, 176, 11, 0, TAU); x.fill();
  x.fillStyle = INK_SOFT; x.font = 'italic 500 25px "Fraunces", Georgia, serif';
  x.fillText('Eleven from the full list of twenty-four.', 58, 224);
  x.fillStyle = INK; x.fillRect(58, 250, W - 116, 3);

  // handwritten stamp: the list is longer than the page
  x.save(); x.translate(586, 178); x.rotate(-0.085);
  x.strokeStyle = 'rgba(161,68,31,.72)'; x.lineWidth = 3; roundRect(x, -102, -38, 204, 76, 12); x.stroke();
  roundRect(x, -94, -30, 188, 60, 8); x.lineWidth = 1.5; x.stroke();
  x.fillStyle = 'rgba(161,68,31,.9)'; x.font = '700 36px "Caveat", "Segoe Script", cursive';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('24 things, all day', 0, 2);
  x.restore();
  x.textBaseline = 'alphabetic';

  const rows = [
    ['Espresso', '850'], ['Flat white', '950'], ['Cold brew', '950 – 1,650'],
    ['V60 pour-over', '1,100 – 1,450'], ['Matcha latte', '1,450'], ['Dirty matcha', '1,600'],
    ['Raspberry matcha', '1,750'], ['Black sesame foam matcha', '1,850'],
    ['Bagel, avo & eggs', '1,750'], ['Barramundi bowl', '3,100'], ['Carrot cake', '1,200']
  ];
  const x0 = 58, x1 = W - 58, top = 312, step = 62.5;
  rows.forEach(([name, price], i) => {
    const y = top + i * step;
    x.fillStyle = INK;
    fitFont(x, name, 700, 31, '"Bricolage Grotesque", "Archivo", sans-serif', 430);
    x.fillText(name, x0, y);
    const nw = x.measureText(name).width;
    x.font = '800 31px "Bricolage Grotesque", "Archivo", sans-serif';
    const pw = x.measureText(price).width;
    x.textAlign = 'right'; x.fillText(price, x1, y); x.textAlign = 'left';
    // dotted leader
    x.fillStyle = 'rgba(28,22,18,.34)';
    for (let dx = x0 + nw + 16; dx < x1 - pw - 16; dx += 10) {
      x.beginPath(); x.arc(dx, y - 9, 1.7, 0, TAU); x.fill();
    }
    if (i < rows.length - 1) {
      x.fillStyle = 'rgba(28,22,18,.10)'; x.fillRect(x0, y + 17, x1 - x0, 1);
    }
  });
  const end = top + (rows.length - 1) * step;
  // little green sprig doodle beside the carrot cake
  x.save(); x.translate(108 + 0, end + 26); x.strokeStyle = GREEN; x.globalAlpha = 0.55;
  x.restore();

  x.fillStyle = INK; x.fillRect(58, 996, W - 116, 1.5);
  x.fillStyle = INK_SOFT; x.font = '600 21px "Archivo", Arial, sans-serif';
  x.fillText('Prices in LKR  ·  Open daily 7:00 — 22:00', 58, 1032);
  x.fillStyle = GREEN; x.font = '700 34px "Caveat", "Segoe Script", cursive';
  x.textAlign = 'right'; x.fillText('ground fresh, made slow', W - 58, 1034); x.textAlign = 'left';
  return canvasTexture(c);
}

/* ---------- Matcha tin band ---------- */
export function labelTexture() {
  const W = 1024, H = 256;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(15);
  x.fillStyle = '#EFE4CD'; x.fillRect(0, 0, W, H);
  paperGrain(x, W, H, rnd, 0.08);
  x.fillStyle = GREEN; x.fillRect(0, 14, W, 7); x.fillRect(0, H - 21, W, 7);
  x.fillStyle = 'rgba(31,74,50,.45)'; x.fillRect(0, 28, W, 1.5); x.fillRect(0, H - 35, W, 1.5);
  x.strokeStyle = 'rgba(31,74,50,.5)'; x.lineWidth = 2;
  for (const lx of [240, 784]) { x.beginPath(); x.moveTo(lx, 44); x.lineTo(lx, H - 50); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = GREEN; x.font = '800 86px "Bricolage Grotesque", "Archivo", sans-serif';
  x.fillText('MATCHA', 512, 104);
  x.fillStyle = INK; x.font = '700 20px "Archivo", Arial, sans-serif';
  x.fillText('C E R E M O N I A L   G R A D E   ·   W H I S K E D   T O   O R D E R', 512, 172);
  x.fillStyle = TERRA; x.font = '700 30px "Caveat", "Segoe Script", cursive';
  x.fillText('small-batch, from Japan', 512, 208);
  // beans at the wrap seam
  for (const bx of [40, 100, 940, 986]) {
    x.save(); x.translate(bx, 128); x.rotate(0.6);
    x.fillStyle = 'rgba(31,74,50,.72)'; x.beginPath(); x.ellipse(0, 0, 9, 14, 0, 0, TAU); x.fill();
    x.strokeStyle = '#EFE4CD'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(-1, -10); x.bezierCurveTo(5, -3, -5, 3, 1, 10); x.stroke();
    x.restore();
  }
  return canvasTexture(c);
}

/* ---------- Paper tags under the three houses ---------- */
export function tagTexture({ name, hours, accent = TERRA, bg = '#F5EEDF', seed = 9 }) {
  const W = 560, H = 300;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(seed);
  x.clearRect(0, 0, W, H);
  x.save();
  x.shadowColor = 'rgba(30,20,10,.28)'; x.shadowBlur = 14; x.shadowOffsetY = 5;
  x.fillStyle = bg; roundRect(x, 14, 12, W - 28, H - 24, 26); x.fill();
  x.restore();
  paperGrain(x, W, H, rnd, 0.08);
  x.strokeStyle = 'rgba(28,22,18,.3)'; x.lineWidth = 2; roundRect(x, 14, 12, W - 28, H - 24, 26); x.stroke();
  // reinforced hole + string loop
  x.fillStyle = '#E4D8BF'; x.beginPath(); x.arc(64, H / 2, 24, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(28,22,18,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(64, H / 2, 24, 0, TAU); x.stroke();
  x.fillStyle = 'rgba(40,30,20,.5)'; x.beginPath(); x.arc(64, H / 2, 10, 0, TAU); x.fill();
  x.strokeStyle = accent; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(64, H / 2 - 10); x.bezierCurveTo(330, 12, 520, 6, 590, 90); x.stroke();
  x.fillStyle = INK; x.textBaseline = 'alphabetic';
  fitFont(x, name, 800, 100, '"Bricolage Grotesque", "Archivo", sans-serif', 386);
  x.fillText(name, 116, 138);
  x.fillStyle = accent; x.font = '700 46px "Archivo", Arial, sans-serif';
  fitFont(x, hours, 700, 46, '"Archivo", Arial, sans-serif', 372, '');
  x.fillStyle = accent; x.fillText(hours, 118, 212);
  x.fillStyle = 'rgba(28,22,18,.4)'; x.fillRect(118, 166, 356, 1.5);
  // small cup mark at right
  x.save(); x.translate(486, 226); x.strokeStyle = 'rgba(28,22,18,.55)'; x.lineWidth = 4; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-24, -14); x.lineTo(20, -14); x.quadraticCurveTo(18, 18, -2, 18); x.quadraticCurveTo(-22, 18, -24, -14); x.stroke();
  x.beginPath(); x.arc(21, 0, 11, -1.2, 1.2); x.stroke();
  x.restore();
  return canvasTexture(c);
}

/* ---------- Press clippings (three pinned slips) ---------- */
export function clippingTexture({
  index = '01', kicker = '', quote = '', name = '', outlet = '',
  bg = '#F8F1E3', accent = TERRA, seed = 5
} = {}) {
  const W = 768, H = 1040;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(seed);
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(135,101,64,.13)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  paperGrain(x, W, H, rnd, 0.07);
  x.strokeStyle = 'rgba(28,22,18,.16)'; x.lineWidth = 2; x.strokeRect(26, 26, W - 52, H - 52);

  // top strip
  x.fillStyle = accent; x.fillRect(56, 66, 52, 10);
  x.fillStyle = accent; x.font = '700 26px "Archivo", Arial, sans-serif'; x.textBaseline = 'alphabetic';
  x.fillText('T H E   C L I P P I N G S', 124, 80);
  x.textAlign = 'right'; x.fillStyle = INK_SOFT; x.font = '700 25px "Archivo", Arial, sans-serif';
  x.fillText('N O .  ' + index, W - 58, 80); x.textAlign = 'left';
  x.fillStyle = INK; x.fillRect(56, 104, W - 112, 2);

  // kicker
  x.fillStyle = accent; fitFont(x, kicker.toUpperCase(), 700, 26, '"Archivo", Arial, sans-serif', W - 120);
  x.fillText(kicker.toUpperCase(), 58, 152);

  // decorative quote mark, kept clear of the text block
  x.save(); x.globalAlpha = 0.2; x.fillStyle = accent;
  x.font = '800 128px "Fraunces", Georgia, serif'; x.fillText('“', 44, 318); x.restore();

  // the quote — wrap first, only step the size down if it would run past six lines
  const qX = 58, qW = W - 116, startY = 338;
  let qs = 60, lines = [];
  for (;;) {
    x.font = `italic 500 ${qs}px "Fraunces", Georgia, serif`;
    lines = wrap(x, quote, qW);
    if (lines.length <= 6 || qs <= 40) break;
    qs -= 2;
  }
  const lh = Math.round(qs * 1.17);
  x.fillStyle = INK; x.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => x.fillText(ln, qX, startY + i * lh));

  // rule + attribution, pinned to the lower third of the slip
  x.fillStyle = 'rgba(28,22,18,.5)'; x.fillRect(qX, H - 306, 96, 4);
  x.fillStyle = INK; fitFont(x, name, 700, 33, '"Archivo", Arial, sans-serif', W - 128);
  x.fillText(name, qX, H - 254);
  x.fillStyle = INK_SOFT; fitFont(x, outlet, 600, 26, '"Archivo", Arial, sans-serif', W - 128);
  x.fillText(outlet, qX, H - 214);

  // footer
  x.fillStyle = 'rgba(28,22,18,.22)'; x.fillRect(56, H - 100, W - 112, 1.5);
  x.fillStyle = GREEN; x.font = '700 40px "Caveat", "Segoe Script", cursive';
  x.fillText('cut out & kept', 60, H - 48);
  x.textAlign = 'right'; x.fillStyle = INK_SOFT; x.font = '700 19px "Archivo", Arial, sans-serif';
  x.fillText('G R I N D   ·   C O L O M B O  0 2', W - 60, H - 50); x.textAlign = 'left';
  return canvasTexture(c);
}
