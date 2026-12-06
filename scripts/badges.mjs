// One-off: makes a badge's outer background (black or white) transparent and trims it.
// Flood-fills from the image edges, so matching colours inside the badge (e.g. white text) are kept.
// Usage: node scripts/badges.mjs <input> <output.png> <black|white>
import sharp from 'sharp';

const [, , input, output, bg = 'black'] = process.argv;
const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;

const dist = (p) => {
  const s = data[p * 4] + data[p * 4 + 1] + data[p * 4 + 2];
  return bg === 'white' ? 765 - s : s;
};

const seen = new Uint8Array(w * h);
const stack = [];
for (let x = 0; x < w; x++) stack.push(x, x + (h - 1) * w);
for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);

while (stack.length) {
  const p = stack.pop();
  if (seen[p]) continue;
  seen[p] = 1;
  const d = dist(p);
  if (d >= 120) continue; // reached the badge edge
  // Fade alpha near the edge to avoid a hard halo.
  data[p * 4 + 3] = d < 40 ? 0 : Math.round(((d - 40) / 80) * 255);
  const x = p % w;
  if (x > 0) stack.push(p - 1);
  if (x < w - 1) stack.push(p + 1);
  if (p >= w) stack.push(p - w);
  if (p < w * (h - 1)) stack.push(p + w);
}

await sharp(data, { raw: info }).trim().png({ compressionLevel: 9 }).toFile(output);
console.log('✓', output);
