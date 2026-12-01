const fs = require('fs');
const zlib = require('zlib');
const path = require('path');
const { marchingSquares } = require('./marching-squares.js');

// 1. Read logo.png
const pngPath = path.join(__dirname, '../assets/logo.png');
const buf = fs.readFileSync(pngPath);
let idats = [], offset = 8, w = 824, h = 303;
while(offset < buf.length) {
  const len = buf.readUInt32BE(offset);
  const type = buf.toString('ascii', offset+4, offset+8);
  if (type === 'IDAT') idats.push(buf.subarray(offset+8, offset+8+len));
  offset += 8 + len + 4;
}
const raw = zlib.inflateSync(Buffer.concat(idats));
const bpp = 4;
const scanlineBytes = w * bpp;
const stride = scanlineBytes + 1;
const pixels = new Uint8Array(w * h * bpp);

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

for (let y = 0; y < h; y++) {
  const filterType = raw[y * stride];
  const srcOffset = y * stride + 1;
  const dstOffset = y * scanlineBytes;
  for (let i = 0; i < scanlineBytes; i++) {
    const xByte = raw[srcOffset + i];
    const a = i >= bpp ? pixels[dstOffset + i - bpp] : 0;
    const b = y > 0 ? pixels[dstOffset - scanlineBytes + i] : 0;
    const c = (i >= bpp && y > 0) ? pixels[dstOffset - scanlineBytes + i - bpp] : 0;
    let recon;
    if (filterType === 0) recon = xByte;
    else if (filterType === 1) recon = (xByte + a) & 0xff;
    else if (filterType === 2) recon = (xByte + b) & 0xff;
    else if (filterType === 3) recon = (xByte + ((a + b) >> 1)) & 0xff;
    else if (filterType === 4) recon = (xByte + paethPredictor(a, b, c)) & 0xff;
    else throw new Error(`Unsupported PNG filter type: ${filterType}`);
    pixels[dstOffset + i] = recon;
  }
}

// Crop window: 719 x 197 (from x=50, y=34)
const minX = 50, maxX = 768, minY = 34, maxY = 230;
const cropW = maxX - minX + 1; // 719
const cropH = maxY - minY + 1; // 197

// Solid wordmark binary grid from unfiltered alpha channel
const finalWordmark = new Uint8Array(cropW * cropH);
for (let y = 0; y < cropH; y++) {
  for (let x = 290; x < cropW; x++) {
    const alpha = pixels[((y + minY) * w + (x + minX)) * bpp + 3];
    if (alpha >= 128) {
      finalWordmark[y * cropW + x] = 1;
    }
  }
}

// Run Marching Squares on finalWordmark
const rawLoops = marchingSquares(finalWordmark, cropW, cropH, 290, cropW - 1, 0, cropH - 1);
console.log('Marching Squares loops found:', rawLoops.length);

// Polyline simplification (RDP epsilon=1.2)
function rdp(points, epsilon) {
  if (points.length <= 2) return points;
  let dmax = 0, index = 0;
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    let dist;
    if (lenSq === 0) {
      dist = Math.hypot(px - x1, py - y1);
    } else {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      dist = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    if (dist > dmax) { dmax = dist; index = i; }
  }
  if (dmax > epsilon) {
    const r1 = rdp(points.slice(0, index + 1), epsilon);
    const r2 = rdp(points.slice(index), epsilon);
    return r1.slice(0, -1).concat(r2);
  }
  return [points[0], points[points.length - 1]];
}

let dList = [];
for (const loop of rawLoops) {
  const simplified = rdp(loop, 1.2);
  if (simplified.length >= 4) {
    // Format to 1 decimal place
    let d = `M ${simplified[0][0].toFixed(1)},${simplified[0][1].toFixed(1)}`;
    for (let i = 1; i < simplified.length; i++) {
      d += ` L ${simplified[i][0].toFixed(1)},${simplified[i][1].toFixed(1)}`;
    }
    d += ' Z';
    dList.push(d);
  }
}

console.log('Final vector path loops in wordmark:', dList.length);

// Monogram SVG paths:
const monogramSvg = `
  <g id="monogram" fill="currentColor">
    <!-- Screen Outer Shell & Bezel Cutout -->
    <path fill-rule="evenodd" d="M 40,0 H 244 A 16,16 0 0,1 260,16 V 154 A 12,12 0 0,1 248,166 H 36 A 12,12 0 0,1 24,154 V 16 A 16,16 0 0,1 40,0 Z M 48,14 H 236 A 8,8 0 0,1 244,22 V 146 A 8,8 0 0,1 236,154 H 48 A 8,8 0 0,1 40,146 V 22 A 8,8 0 0,1 48,14 Z" />
    
    <!-- Stylized Monogram Letters [LM] -->
    <path d="M 62,38 H 82 V 116 H 144 V 136 H 62 Z" />
    <path d="M 148,44 H 168 L 191,98 L 214,44 H 234 V 136 H 216 V 76 L 198,118 H 184 L 166,76 V 136 H 148 Z" />
    
    <!-- Laptop Base Deck with Opening Notch & Tapered Sides -->
    <path d="M 2,172 H 118 V 177 H 164 V 172 H 280 L 268,191 A 8,8 0 0,1 260,195 H 22 A 8,8 0 0,1 14,191 Z" />
  </g>
`;

const wordmarkSvg = `
  <g id="wordmark" fill="currentColor" fill-rule="evenodd">
    <path d="${dList.join(' ')}" />
  </g>
`;

const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 719 197" width="100%" height="100%" aria-label="Laptop Mitra">
${monogramSvg}
${wordmarkSvg}
</svg>`;

const outputPath = path.join(__dirname, '../assets/brand/logo.svg');
fs.writeFileSync(outputPath, fullSvg.trim(), 'utf8');
console.log('Saved faithful vector logo.svg to:', outputPath);
console.log('File size:', fs.statSync(outputPath).size, 'bytes');
