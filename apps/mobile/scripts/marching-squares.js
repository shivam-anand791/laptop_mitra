// Marching Squares contour generator
// For a binary grid of width W, height H
function marchingSquares(grid, W, H, minX, maxX, minY, maxY) {
  // Edge lookup for a 2x2 square:
  // v0 (x,y)   --- edge 0 --- v1 (x+1,y)
  //   |                        |
  // edge 3                   edge 1
  //   |                        |
  // v3 (x,y+1) --- edge 2 --- v2 (x+1,y+1)
  //
  // Edge midpoint coordinates:
  // edge 0: (x + 0.5, y)
  // edge 1: (x + 1,   y + 0.5)
  // edge 2: (x + 0.5, y + 1)
  // edge 3: (x,       y + 0.5)

  let segments = [];
  let sId = 0;

  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      const v0 = grid[y * W + x] ? 1 : 0;
      const v1 = grid[y * W + (x + 1)] ? 1 : 0;
      const v2 = grid[(y + 1) * W + (x + 1)] ? 1 : 0;
      const v3 = grid[(y + 1) * W + x] ? 1 : 0;
      const cell = (v0 << 3) | (v1 << 2) | (v2 << 1) | v3;

      if (cell === 0 || cell === 15) continue;

      const p0 = `${x + 0.5},${y}`;
      const p1 = `${x + 1},${y + 0.5}`;
      const p2 = `${x + 0.5},${y + 1}`;
      const p3 = `${x},${y + 0.5}`;

      function addSeg(from, to) {
        segments.push({ id: sId++, from, to });
      }

      switch (cell) {
        case 1:  addSeg(p3, p2); break;
        case 2:  addSeg(p2, p1); break;
        case 3:  addSeg(p3, p1); break;
        case 4:  addSeg(p1, p0); break;
        case 5:  addSeg(p3, p0); addSeg(p1, p2); break; // saddle
        case 6:  addSeg(p2, p0); break;
        case 7:  addSeg(p3, p0); break;
        case 8:  addSeg(p0, p3); break;
        case 9:  addSeg(p0, p2); break;
        case 10: addSeg(p0, p1); addSeg(p2, p3); break; // saddle
        case 11: addSeg(p0, p1); break;
        case 12: addSeg(p1, p3); break;
        case 13: addSeg(p1, p2); break;
        case 14: addSeg(p2, p3); break;
      }
    }
  }

  // Chain segments into closed loops
  let fromMap = new Map();
  for (const s of segments) {
    if (!fromMap.has(s.from)) fromMap.set(s.from, []);
    fromMap.get(s.from).push(s);
  }

  let used = new Set();
  let loops = [];

  for (const s of segments) {
    if (used.has(s.id)) continue;
    let loop = [];
    let cur = s;
    used.add(cur.id);
    const startPt = cur.from;
    loop.push(cur.from.split(',').map(Number));

    while (cur) {
      loop.push(cur.to.split(',').map(Number));
      if (cur.to === startPt) break;
      const nextList = fromMap.get(cur.to) || [];
      let next = null;
      for (const cand of nextList) {
        if (!used.has(cand.id)) {
          used.add(cand.id);
          next = cand;
          break;
        }
      }
      cur = next;
    }

    if (loop.length >= 8) {
      loops.push(loop);
    }
  }

  return loops;
}

module.exports = { marchingSquares };
