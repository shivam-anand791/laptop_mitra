const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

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
const stride = w * 4 + 1;

// Crop bounds: minX = 48, maxX = 770, minY = 32, maxY = 232
const minX = 48, maxX = 770, minY = 32, maxY = 232;
const cropW = maxX - minX + 1; // 723
const cropH = maxY - minY + 1; // 201

// Create alpha grid in cropped coordinate space
const grid = new Float32Array(cropW * cropH);
for (let y = 0; y < cropH; y++) {
  const origY = y + minY;
  for (let x = 0; x < cropW; x++) {
    const origX = x + minX;
    const a = raw[origY * stride + 1 + origX * 4 + 3];
    grid[y * cropW + x] = a / 255.0;
  }
}

console.log('Grid created, size:', cropW, 'x', cropH);
