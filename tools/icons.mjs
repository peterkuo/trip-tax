// TripTax app icon generator — warm paper border, aviation blue badge, stylized globe/split-ticket glyph.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

function mix(c1, c2, t) {
  const u = clamp(t);
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * u),
    Math.round(c1[1] + (c2[1] - c1[1]) * u),
    Math.round(c1[2] + (c2[2] - c1[2]) * u)
  ];
}

function distRoundedRect(px, py, hw, hh, r) {
  const dx = Math.abs(px) - hw + r;
  const dy = Math.abs(py) - hh + r;
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  const inside = Math.min(Math.max(dx, dy), 0);
  return outside + inside - r;
}

function distSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function alphaFromSDF(d, aa) {
  return clamp(0.5 - d / aa);
}

mkdirSync('icons', { recursive: true });

const paper = [250, 248, 245];
const blueTop = [29, 78, 216];
const blueBot = [37, 99, 235];
const emerald = [16, 185, 129];
const white = [255, 255, 255];

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const aa = 1.35 / n;

  for (let y = 0; y < n; y++) {
    const rowOffset = y * (n * 3 + 1);
    data[rowOffset] = 0;
    for (let x = 0; x < n; x++) {
      // Normalized coords centered at (0,0) in [-0.5, 0.5]
      const px = (x + 0.5) / n - 0.5;
      const py = (y + 0.5) / n - 0.5;

      // Full-bleed gradient background (looks sharp on iOS masked icons too)
      const gradT = clamp((px + py + 1) * 0.5);
      let col = mix(blueTop, blueBot, gradT);

      // Subtle emerald accent band along bottom-right
      const cornerGlow = clamp(1 - Math.hypot(px - 0.42, py - 0.42) / 0.65);
      col = mix(col, emerald, cornerGlow * 0.55);

      // Crisp boarding-pass / receipt card in center
      const dCard = distRoundedRect(px, py + 0.01, 0.29, 0.21, 0.045);
      const aCard = alphaFromSDF(dCard, aa);
      col = mix(col, paper, aCard * 0.98);

      // Ticket notches left and right on card
      const dNotchL = Math.hypot(px + 0.29, py + 0.01) - 0.042;
      const dNotchR = Math.hypot(px - 0.29, py + 0.01) - 0.042;
      const aNotch = Math.max(alphaFromSDF(dNotchL, aa), alphaFromSDF(dNotchR, aa));
      if (aNotch > 0 && aCard > 0) {
        const bgCol = mix(mix(blueTop, blueBot, gradT), emerald, cornerGlow * 0.55);
        col = mix(col, bgCol, aNotch);
      }

      // Stylized Yen/percent split glyph inside card
      // Horizontal split dashed line
      if (Math.abs(py + 0.01) < 0.013 && Math.abs(px) < 0.20) {
        const dashPhase = ((px + 0.2) * 16) % 1;
        if (dashPhase < 0.55) {
          col = mix(col, [203, 213, 225], 0.9);
        }
      }

      // Top part: crisp blue Yen/V-bars mark (left) + emerald tax badge pill (right)
      const dLeft1 = distSegment(px, py, -0.17, -0.135, -0.11, -0.065) - 0.022;
      const dLeft2 = distSegment(px, py, -0.05, -0.135, -0.11, -0.065) - 0.022;
      const dStem = distSegment(px, py, -0.11, -0.065, -0.11, 0.125) - 0.022;
      const dBar1 = distSegment(px, py, -0.165, -0.025, -0.055, -0.025) - 0.018;
      const dBar2 = distSegment(px, py, -0.165, 0.045, -0.055, 0.045) - 0.018;
      const dYen = Math.min(dLeft1, dLeft2, dStem, dBar1, dBar2);
      col = mix(col, blueTop, alphaFromSDF(dYen, aa));

      // Right side: percentage / tax-free emerald circle & check
      const dBadge = Math.hypot(px - 0.11, py - 0.01) - 0.095;
      col = mix(col, emerald, alphaFromSDF(dBadge, aa));
      const dChk1 = distSegment(px, py, 0.065, 0.012, 0.098, 0.045) - 0.019;
      const dChk2 = distSegment(px, py, 0.098, 0.045, 0.158, -0.025) - 0.019;
      col = mix(col, white, alphaFromSDF(Math.min(dChk1, dChk2), aa));

      const offset = rowOffset + 1 + x * 3;
      data[offset] = col[0];
      data[offset + 1] = col[1];
      data[offset + 2] = col[2];
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(`icons/app-${n}.png`, png);
}
console.log('Generated TripTax icons: 180, 192, 512');
