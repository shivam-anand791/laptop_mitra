const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '../assets/brand/logo.svg');
const svg = fs.readFileSync(svgPath, 'utf8');

const wordmarkMatch = svg.match(/<g id="wordmark"[^>]*>\s*<path d="([^"]+)"/);
const wordmarkD = wordmarkMatch ? wordmarkMatch[1] : '';

const tsContent = `// Vector paths extracted faithfully from assets/brand/logo.svg
export const MONOGRAM_PATHS = {
  screenShell: 'M 40,0 H 244 A 16,16 0 0,1 260,16 V 154 A 12,12 0 0,1 248,166 H 36 A 12,12 0 0,1 24,154 V 16 A 16,16 0 0,1 40,0 Z M 48,14 H 236 A 8,8 0 0,1 244,22 V 146 A 8,8 0 0,1 236,154 H 48 A 8,8 0 0,1 40,146 V 22 A 8,8 0 0,1 48,14 Z',
  letterL: 'M 62,38 H 82 V 116 H 144 V 136 H 62 Z',
  letterM: 'M 148,44 H 168 L 191,98 L 214,44 H 234 V 136 H 216 V 76 L 198,118 H 184 L 166,76 V 136 H 148 Z',
  baseDeck: 'M 2,172 H 118 V 177 H 164 V 172 H 280 L 268,191 A 8,8 0 0,1 260,195 H 22 A 8,8 0 0,1 14,191 Z',
};

export const WORDMARK_PATH_D = \`${wordmarkD}\`;
`;

const outPath = path.join(__dirname, '../src/components/brandLogoPaths.ts');
fs.writeFileSync(outPath, tsContent, 'utf8');
console.log('Saved brandLogoPaths.ts, wordmark length:', wordmarkD.length);
