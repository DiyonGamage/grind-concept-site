/* ==========================================================================
   GRIND — The Living Table · scene-paper-textures.js
   Kraft-and-ink paper goods: the little street map, the wax-seal face, a
   coffee-ring stain and the spent grounds in the dripper.
   ========================================================================== */
import { TAU, mulberry, makeCanvas, canvasTexture, paperGrain } from './scene-kit.js';

const INK = '#1C1612', INK_SOFT = '#5B534B', TERRA = '#A1441F', GREEN = '#1F4A32';

function rr(x, X, Y, W, H, R) {
  x.beginPath();
  x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R);
  x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R);
  x.arcTo(X, Y, X + W, Y, R); x.closePath();
}

function curvePath(x, pts) {
  x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    x.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1]; x.lineTo(last[0], last[1]);
}

function road(x, pts, width) {
  x.lineCap = 'round'; x.lineJoin = 'round';
  curvePath(x, pts); x.strokeStyle = 'rgba(56,45,32,.82)'; x.lineWidth = width + 7; x.stroke();
  curvePath(x, pts); x.strokeStyle = '#FAF3E4'; x.lineWidth = width; x.stroke();
  curvePath(x, pts); x.setLineDash([15, 14]); x.strokeStyle = 'rgba(72,58,40,.42)';
  x.lineWidth = Math.max(2.2, width * 0.07); x.stroke(); x.setLineDash([]);
}

function block(x, x0, y0, x1, y1, fill = '#E7DCC7') {
  const r = 12; x.fillStyle = fill;
  x.beginPath();
  x.moveTo(x0 + r, y0 + 1.5); x.lineTo(x1 - r, y0 - 1.5); x.quadraticCurveTo(x1 + 2, y0, x1, y0 + r);
  x.lineTo(x1 + 1.5, y1 - r); x.quadraticCurveTo(x1, y1 + 2, x1 - r, y1);
  x.lineTo(x0 + r, y1 + 1.5); x.quadraticCurveTo(x0 - 2, y1, x0, y1 - r);
  x.lineTo(x0 - 1.5, y0 + r); x.quadraticCurveTo(x0, y0, x0 + r, y0 + 1.5); x.closePath();
  x.fill(); x.strokeStyle = 'rgba(56,45,32,.34)'; x.lineWidth = 2.5; x.stroke();
  // faint roof hatching
  x.save(); x.clip(); x.strokeStyle = 'rgba(56,45,32,.08)'; x.lineWidth = 1.4;
  for (let i = x0 - (y1 - y0); i < x1; i += 14) { x.beginPath(); x.moveTo(i, y1); x.lineTo(i + (y1 - y0), y0); x.stroke(); }
  x.restore();
}

/* ---------- Hand-drawn location map (Access Towers 2, Dawson Street) ---------- */
export function mapTexture() {
  const W = 1024, H = 768;
  const [c, x] = makeCanvas(W, H);
  const rnd = mulberry(63);
  x.fillStyle = '#F0E7D4'; x.fillRect(0, 0, W, H);
  paperGrain(x, W, H, rnd, 0.07);
  // survey grid
  x.strokeStyle = 'rgba(60,48,32,.055)'; x.lineWidth = 1.2;
  for (let gx = 64; gx < W; gx += 64) { x.beginPath(); x.moveTo(gx, 26); x.lineTo(gx, H - 26); x.stroke(); }
  for (let gy = 64; gy < H; gy += 64) { x.beginPath(); x.moveTo(26, gy); x.lineTo(W - 26, gy); x.stroke(); }
  // paper border
  x.strokeStyle = 'rgba(40,32,22,.8)'; x.lineWidth = 4; x.strokeRect(16, 16, W - 32, H - 32);
  x.strokeStyle = 'rgba(40,32,22,.35)'; x.lineWidth = 1.2; x.strokeRect(25, 25, W - 50, H - 50);

  // green around the lake
  x.fillStyle = 'rgba(197,211,176,.8)';
  x.beginPath();
  x.moveTo(34, 556); x.bezierCurveTo(120, 512, 250, 534, 342, 572);
  x.bezierCurveTo(412, 588, 424, 676, 372, 726); x.bezierCurveTo(300, 750, 160, 746, 60, 738);
  x.closePath(); x.fill();

  // Beira Lake
  x.fillStyle = '#A8C5BF'; x.strokeStyle = '#456A68'; x.lineWidth = 3.5;
  x.beginPath();
  x.moveTo(46, 596); x.bezierCurveTo(100, 560, 200, 574, 248, 604);
  x.bezierCurveTo(304, 594, 364, 618, 374, 654); x.bezierCurveTo(366, 700, 308, 722, 248, 706);
  x.bezierCurveTo(184, 738, 100, 730, 62, 692); x.bezierCurveTo(44, 666, 38, 628, 46, 596);
  x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(240,247,243,.65)'; x.lineWidth = 2.6; x.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const wx = 86 + i * 32, wy = 626 + (i % 3) * 22;
    x.beginPath(); x.moveTo(wx, wy); x.quadraticCurveTo(wx + 14, wy - 6, wx + 30, wy); x.stroke();
  }
  x.save(); x.translate(126, 676); x.rotate(-0.05);
  x.fillStyle = '#2E5050'; x.font = 'italic 600 27px "Fraunces", Georgia, serif';
  x.fillText('Beira Lake', 0, 0); x.restore();

  // city blocks
  block(x, 76, 296, 320, 408, '#E9DFCA');
  block(x, 392, 56, 618, 158, '#E6DBC5');
  block(x, 660, 52, 792, 170, '#E9DFCA');
  block(x, 430, 560, 660, 704, '#E6DBC5');
  block(x, 700, 520, 800, 706, '#E9DFCA');
  block(x, 878, 452, 992, 706, '#E6DBC5');
  block(x, 68, 340, 118, 402, '#DED2B9');
  // tiny roof marks inside blocks
  x.fillStyle = 'rgba(56,45,32,.2)';
  for (const [bx, by, bw, bh] of [[104, 330, 60, 34], [190, 344, 84, 42], [452, 86, 56, 36], [528, 96, 60, 34], [462, 594, 68, 46], [554, 606, 70, 50], [900, 488, 64, 54], [902, 580, 64, 60]]) {
    x.fillRect(bx, by, bw, 5); x.fillRect(bx + 6, by + 14, bw - 22, 4);
  }

  // roads
  road(x, [[-10, 178], [150, 212], [320, 248], [470, 278], [612, 292]], 26);
  road(x, [[-20, 506], [180, 492], [392, 458], [610, 416], [840, 368], [1048, 334]], 56);
  road(x, [[748, 792], [762, 640], [784, 508], [806, 392], [830, 272], [858, 122], [874, 8]], 44);

  // Gangaramaya Temple grounds (little dagoba + bodhi leaves)
  x.fillStyle = '#D6DEC3'; x.strokeStyle = 'rgba(56,45,32,.32)'; x.lineWidth = 2.5;
  x.beginPath(); x.moveTo(74, 74); x.lineTo(356, 62); x.lineTo(392, 150); x.lineTo(352, 236); x.lineTo(76, 250); x.closePath(); x.fill(); x.stroke();
  x.save(); x.translate(166, 150);
  x.fillStyle = '#F8F1E2'; x.strokeStyle = 'rgba(40,32,22,.82)'; x.lineWidth = 3.6; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(-48, 44); x.lineTo(50, 44); x.stroke(); x.beginPath(); x.moveTo(-38, 32); x.lineTo(40, 32); x.stroke();
  x.beginPath(); x.moveTo(-32, 32); x.bezierCurveTo(-38, -10, -20, -32, 2, -34); x.bezierCurveTo(24, -32, 40, -10, 34, 32); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#C8B48F'; rr(x, -12, -56, 28, 24, 5); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(2, -56); x.lineTo(2, -96); x.stroke();
  for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(-8 + k * 3, -64 - k * 10); x.lineTo(12 - k * 3, -64 - k * 10); x.stroke(); }
  x.fillStyle = TERRA; x.beginPath(); x.arc(2, -100, 6, 0, TAU); x.fill();
  x.restore();
  // bodhi tree scribble
  x.strokeStyle = '#506A46'; x.fillStyle = 'rgba(122,150,104,.72)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(282, 196); x.quadraticCurveTo(276, 160, 292, 132); x.stroke();
  for (const [lx, ly, lr] of [[268, 120, 22], [296, 108, 26], [322, 130, 20], [288, 142, 21]]) {
    x.beginPath(); x.arc(lx, ly, lr, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,86,56,.7)'; x.stroke();
  }
  x.fillStyle = INK; x.font = '800 18px "Archivo", Arial, sans-serif'; x.textAlign = 'center';
  x.fillText('GANGARAMAYA TEMPLE', 216, 224);
  x.textAlign = 'left';

  // Access Towers 2 block + Grind marker (the 3D map pin lands here)
  x.save();
  x.shadowColor = 'rgba(48,34,18,.24)'; x.shadowBlur = 14; x.shadowOffsetY = 6;
  x.fillStyle = '#D9C8AB'; rr(x, 664, 204, 248, 190, 16); x.fill();
  x.restore();
  x.strokeStyle = 'rgba(40,32,22,.88)'; x.lineWidth = 4; rr(x, 664, 204, 248, 190, 16); x.stroke();
  x.fillStyle = 'rgba(40,32,22,.06)'; rr(x, 676, 216, 224, 166, 10); x.fill();
  x.fillStyle = INK; x.font = '800 23px "Bricolage Grotesque", "Archivo", sans-serif'; x.textAlign = 'center';
  x.fillText('ACCESS TOWERS 2', 788, 250);
  x.fillStyle = INK_SOFT; x.font = '600 15px "Archivo", Arial, sans-serif';
  x.fillText('G R O U N D - F L O O R   L O B B Y', 788, 274);
  // ridge lines on the towers
  x.strokeStyle = 'rgba(40,32,22,.28)'; x.lineWidth = 2;
  for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(686, 288 + i * 23); x.lineTo(742, 288 + i * 23); x.stroke(); }
  // marker disc
  x.fillStyle = '#B4522E'; x.strokeStyle = '#7E3218'; x.lineWidth = 4;
  x.beginPath(); x.arc(778, 326, 31, 0, TAU); x.fill(); x.stroke();
  x.strokeStyle = '#F8EAD8'; x.lineWidth = 3; x.beginPath(); x.arc(778, 326, 24, 0, TAU); x.stroke();
  // cup icon
  x.fillStyle = '#F8EAD8'; x.beginPath(); x.moveTo(764, 316); x.lineTo(790, 316); x.quadraticCurveTo(788, 336, 777, 336); x.quadraticCurveTo(766, 336, 764, 316); x.fill();
  x.strokeStyle = '#F8EAD8'; x.lineWidth = 3.4; x.lineCap = 'round';
  x.beginPath(); x.arc(790, 324, 8, -1.15, 1.15); x.stroke();
  x.beginPath(); x.moveTo(772, 310); x.quadraticCurveTo(768, 304, 773, 299); x.stroke();
  x.beginPath(); x.moveTo(782, 310); x.quadraticCurveTo(778, 304, 783, 299); x.stroke();
  // GRIND wordmark to the right of the marker
  x.textAlign = 'left'; x.fillStyle = INK;
  x.font = '800 34px "Bricolage Grotesque", "Archivo", sans-serif';
  x.fillText('Grind', 820, 332);
  x.fillStyle = TERRA; x.font = '700 14px "Archivo", Arial, sans-serif';
  x.fillText('S P E C I A L I T Y   C O F F E E', 822, 352);

  // dotted stroll from Park Street to the door
  x.fillStyle = 'rgba(161,68,31,.85)';
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const px = 812 + (778 - 812) * t, py = 386 + (362 - 386) * t - Math.sin(t * Math.PI) * 5;
    x.beginPath(); x.arc(px, py, 3.6, 0, TAU); x.fill();
  }
  // hand-drawn arrow from Dawson Street label up to the door
  x.strokeStyle = 'rgba(161,68,31,.75)'; x.lineWidth = 3.2; x.beginPath();
  x.moveTo(668, 398); x.quadraticCurveTo(700, 372, 738, 366); x.stroke();
  x.beginPath(); x.moveTo(726, 360); x.lineTo(740, 366); x.lineTo(729, 376); x.stroke();

  // street names
  x.save(); x.translate(382, 468); x.rotate(-0.2);
  x.fillStyle = 'rgba(44,35,25,.82)'; x.font = '800 34px "Bricolage Grotesque", "Archivo", sans-serif';
  x.textAlign = 'center'; x.fillText('D A W S O N   S T R E E T', 0, 0); x.restore();
  x.save(); x.translate(752, 612); x.rotate(-1.42);
  x.fillStyle = 'rgba(44,35,25,.82)'; x.font = '800 28px "Bricolage Grotesque", "Archivo", sans-serif';
  x.textAlign = 'center'; x.fillText('P A R K   S T R E E T', 0, 0); x.restore();
  x.save(); x.translate(132, 198); x.rotate(0.2);
  x.fillStyle = 'rgba(44,35,25,.8)'; x.font = '700 21px "Archivo", Arial, sans-serif';
  x.fillText('PARK STREET MEWS', 0, 0); x.restore();

  // compass
  x.save(); x.translate(950, 94);
  x.strokeStyle = 'rgba(40,32,22,.85)'; x.lineWidth = 3.2;
  x.beginPath(); x.arc(0, 0, 33, 0, TAU); x.stroke();
  x.beginPath(); x.arc(0, 0, 26, 0, TAU); x.lineWidth = 1.3; x.stroke();
  x.fillStyle = TERRA; x.beginPath(); x.moveTo(0, -26); x.lineTo(7, 0); x.lineTo(0, 6); x.lineTo(-7, 0); x.closePath(); x.fill();
  x.fillStyle = 'rgba(40,32,22,.8)'; x.beginPath(); x.moveTo(0, 26); x.lineTo(5, 0); x.lineTo(0, -6); x.lineTo(-5, 0); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(40,32,22,.55)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(-26, 0); x.lineTo(26, 0); x.stroke();
  x.fillStyle = INK; x.font = '800 20px "Bricolage Grotesque", "Archivo", sans-serif'; x.textAlign = 'center';
  x.fillText('N', 0, -40); x.restore();

  // district stamp
  x.save(); x.translate(868, 688); x.rotate(-0.085);
  x.strokeStyle = 'rgba(161,68,31,.8)'; x.lineWidth = 4; rr(x, -112, -36, 224, 72, 10); x.stroke();
  x.lineWidth = 1.6; rr(x, -104, -28, 208, 56, 7); x.stroke();
  x.fillStyle = 'rgba(161,68,31,.88)'; x.font = '800 27px "Bricolage Grotesque", "Archivo", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COLOMBO 02', 0, 2);
  x.restore(); x.textAlign = 'left'; x.textBaseline = 'alphabetic';

  // notes in the margins
  x.save(); x.translate(572, 730); x.rotate(-0.035);
  x.fillStyle = TERRA; x.font = '700 46px "Caveat", "Segoe Script", cursive';
  x.fillText('not to scale — ask us for directions', 0, 0); x.restore();
  x.fillStyle = INK_SOFT; x.font = '700 16px "Archivo", Arial, sans-serif';
  x.fillText('G R I N D   ·   D A W S O N   S T R E E T   ·   E S T .  2 0 1 8', 46, 734);

  // faint fold creases
  x.fillStyle = 'rgba(60,46,28,.07)'; x.fillRect(505, 26, 2, H - 52);
  x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(507, 26, 1.5, H - 52);
  x.fillStyle = 'rgba(60,46,28,.06)'; x.fillRect(26, 390, W - 52, 2);
  return canvasTexture(c);
}

/* ---------- The terracotta wax seal face ---------- */
export function sealTexture() {
  const S = 512, cx = 256, cy = 256;
  const [c, x] = makeCanvas(S, S);
  const rnd = mulberry(77);
  const g = x.createRadialGradient(cx - 30, cy - 40, 20, cx, cy, 262);
  g.addColorStop(0, '#C9643C'); g.addColorStop(0.62, '#B4522E'); g.addColorStop(1, '#913B1D');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  // mottled wax
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU, r = rnd() * 236;
    const mg = x.createRadialGradient(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 26 + rnd() * 40);
    mg.addColorStop(0, `rgba(${rnd() > .5 ? '255,196,150' : '86,30,12'},${0.06 + rnd() * 0.06})`); mg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = mg; x.fillRect(0, 0, S, S);
  }
  const cream = '#F7E9D6';
  // raised rim embossing
  x.strokeStyle = 'rgba(88,32,14,.55)'; x.lineWidth = 11; x.beginPath(); x.arc(cx, cy, 244, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(255,212,175,.36)'; x.lineWidth = 3; x.beginPath(); x.arc(cx - 1, cy - 2, 235, Math.PI * 0.9, Math.PI * 1.9); x.stroke();
  x.strokeStyle = 'rgba(248,230,210,.55)'; x.lineWidth = 3.4; x.beginPath(); x.arc(cx, cy, 228, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(88,32,14,.45)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 220, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(248,230,210,.62)'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 146, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(88,32,14,.42)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 137, 0, TAU); x.stroke();

  const arcText = (text, r, bottom, font, spacing) => {
    x.font = font; x.fillStyle = cream; x.textAlign = 'center'; x.textBaseline = 'middle';
    const chars = [...text];
    const ws = chars.map(ch => x.measureText(ch).width + spacing);
    const total = ws.reduce((a, b) => a + b, 0);
    let acc = 0;
    chars.forEach((ch, i) => {
      const mid = acc + ws[i] / 2; acc += ws[i];
      x.save();
      if (bottom) {
        const a = Math.PI / 2 + total / (2 * r) - mid / r;
        x.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.rotate(a - Math.PI / 2);
      } else {
        const a = -Math.PI / 2 - total / (2 * r) + mid / r;
        x.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.rotate(a + Math.PI / 2);
      }
      x.fillText(ch, 0, 0); x.restore();
    });
  };
  const f = '700 20px "Archivo", Arial, sans-serif';
  arcText('GRIND · SPECIALITY COFFEE BAR & EATERY', 184, false, f, 2);
  arcText('ACCESS TOWERS 2 · COLOMBO 02 · EST. 2018', 184, true, f, 2);

  // centre emblem: sun rays around a coffee bean (echoes the masthead mark)
  x.save(); x.translate(cx, cy - 14);
  x.strokeStyle = cream; x.lineCap = 'round'; x.lineWidth = 4.4;
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + 0.13;
    x.beginPath(); x.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); x.lineTo(Math.cos(a) * (i % 2 ? 74 : 82), Math.sin(a) * (i % 2 ? 74 : 82)); x.stroke();
  }
  x.fillStyle = '#8E3A1D'; x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(248,230,210,.55)'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.stroke();
  x.save(); x.rotate(0.5);
  x.fillStyle = cream; x.beginPath(); x.ellipse(0, 0, 24, 35, 0, 0, TAU); x.fill();
  x.strokeStyle = '#9E4323'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-2, -27); x.bezierCurveTo(14, -10, -14, 10, 2, 27); x.stroke();
  x.restore(); x.restore();
  // SINCE 2018
  x.fillStyle = cream; x.font = '800 27px "Bricolage Grotesque", "Archivo", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('SINCE 2018', cx, cy + 98);
  // tiny stars flanking
  for (const sx of [cx - 118, cx + 118]) {
    x.save(); x.translate(sx, cy + 96); x.fillStyle = cream; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 3.5 : 8; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    x.closePath(); x.fill(); x.restore();
  }
  return canvasTexture(c);
}

/* ---------- A coffee ring left on the board ---------- */
export function ringTexture() {
  const S = 512;
  const [c, x] = makeCanvas(S, S);
  const rnd = mulberry(19);
  x.clearRect(0, 0, S, S);
  const ring = (off, rx, ry, w, a) => {
    x.strokeStyle = `rgba(86,52,24,${a})`; x.lineWidth = w; x.lineCap = 'round';
    x.beginPath(); x.ellipse(256 + off[0], 256 + off[1], rx, ry, off[2], 0, TAU); x.stroke();
  };
  ring([0, 0, 0], 196, 190, 17, 0.22);
  ring([6, 4, 0.2], 199, 192, 7, 0.26);
  ring([-8, -5, -0.2], 198, 189, 5, 0.3);
  // faint stain inside
  const g = x.createRadialGradient(256, 256, 160, 256, 256, 198);
  g.addColorStop(0, 'rgba(120,80,40,0)'); g.addColorStop(1, 'rgba(120,80,40,.10)');
  x.fillStyle = g; x.beginPath(); x.arc(256, 256, 198, 0, TAU); x.fill();
  // break the ring up so it feels like a real spill
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 16; i++) {
    const a = rnd() * TAU, r = 192 + rnd() * 12;
    const bx = 256 + Math.cos(a) * r, by = 256 + Math.sin(a) * r, br = 6 + rnd() * 16;
    const bg = x.createRadialGradient(bx, by, 0, bx, by, br);
    bg.addColorStop(0, `rgba(0,0,0,${0.35 + rnd() * 0.4})`); bg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = bg; x.beginPath(); x.arc(bx, by, br, 0, TAU); x.fill();
  }
  x.globalCompositeOperation = 'source-over';
  // a couple of splashed droplets
  for (let i = 0; i < 6; i++) {
    const a = rnd() * TAU, r = 214 + rnd() * 34;
    x.fillStyle = `rgba(86,52,24,${0.15 + rnd() * 0.2})`;
    x.beginPath(); x.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 3 + rnd() * 7, 0, TAU); x.fill();
  }
  return canvasTexture(c, { aniso: 4 });
}

/* ---------- Spent grounds blooming in the V60 ---------- */
export function groundsTexture() {
  const S = 256;
  const [c, x] = makeCanvas(S, S);
  const rnd = mulberry(29);
  x.fillStyle = '#4A2E1C'; x.fillRect(0, 0, S, S);
  const cols = ['rgba(27,15,8,.5)', 'rgba(106,70,42,.5)', 'rgba(70,42,24,.55)', 'rgba(134,92,58,.4)'];
  for (let i = 0; i < 950; i++) {
    x.fillStyle = cols[Math.floor(rnd() * cols.length)];
    x.beginPath(); x.arc(rnd() * S, rnd() * S, 0.7 + rnd() * 2.6, 0, TAU); x.fill();
  }
  for (let i = 0; i < 14; i++) {
    x.fillStyle = cols[Math.floor(rnd() * cols.length)];
    x.beginPath(); x.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * TAU, 0, TAU); x.fill();
  }
  return canvasTexture(c, { wrap: true });
}
