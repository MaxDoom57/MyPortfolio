// One-off: cut the hexagon badge (plus its "Blockchain course" ribbon) out of the
// Cyfrin Updraft share card, onto a transparent background.
// Usage: node scripts/cyfrin-badge.mjs <input.png> <output.png>
import sharp from 'sharp';

const [, , input, output] = process.argv;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
  <polygon points="512,153 737,268 737,520 512,662 287,520 287,268" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
  <rect x="327" y="480" width="370" height="116" rx="24" fill="#fff"/>
</svg>`);

const masked = await sharp(input).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
await sharp(masked)
  .extract({ left: 266, top: 130, width: 492, height: 552 })
  .resize({ width: 320 })
  .png()
  .toFile(output);
console.log('wrote', output);
