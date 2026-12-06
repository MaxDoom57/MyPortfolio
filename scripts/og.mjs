// Generates public/og.png (social share card), public/sandaruwan-rathnayaka.jpg (schema.org photo)
// and public/apple-touch-icon.png. Runs automatically before `npm run build`.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (f) => path.join(root, 'public', f);
const portrait = path.join(root, 'src', 'assets', 'portrait.jpg');

const W = 1200;
const H = 630;
const grid = [];
for (let x = 0; x <= W; x += 30) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`);
for (let y = 0; y <= H; y += 30) grid.push(`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`);

const font = "'Segoe UI', 'Segoe UI Variable Display', Arial, sans-serif";
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#190649"/>
      <stop offset="0.6" stop-color="#311a7f"/>
      <stop offset="1" stop-color="#512bd4"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g stroke="#b9aaee" stroke-opacity="0.08">${grid.join('')}</g>
  <g transform="translate(80 78) scale(0.906)">
    <defs>
      <linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a45e6"/><stop offset="1" stop-color="#311a7f"/></linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#mk)" stroke="#b9aaee" stroke-opacity="0.5"/>
    <path d="M41.5 17H26.5a7.5 7.5 0 0 0 0 15h11a7.5 7.5 0 0 1 0 15H24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="46" cy="17" r="4.2" fill="none" stroke="#fff" stroke-width="3"/>
    <circle cx="19.5" cy="47" r="5" fill="#53ceda"/>
  </g>
  <text x="156" y="116" font-family="${font}" font-size="24" fill="#b9aaee">sandaruwanrathnayaka.com</text>
  <g font-family="${font}" fill="#ffffff">
    <text x="78" y="250" font-size="78" font-weight="700" letter-spacing="-2">From blueprint</text>
    <text x="78" y="338" font-size="78" font-weight="700" letter-spacing="-2" fill="#b9aaee">to production.</text>
    <text x="80" y="430" font-size="38" font-weight="600">Sandaruwan Rathnayaka</text>
    <text x="80" y="476" font-size="26" fill="#d6d6d6">.NET Full-Stack Engineer · C# · React · Flutter · AI agents</text>
  </g>
  <rect x="80" y="520" width="300" height="44" rx="22" fill="#ffffff" fill-opacity="0.1" stroke="#b9aaee" stroke-opacity="0.4"/>
  <circle cx="104" cy="542" r="6" fill="#6ccb5f"/>
  <text x="120" y="550" font-family="${font}" font-size="20" fill="#fff">Kandy, Sri Lanka · Open to work</text>
</svg>`;

const size = 330;
const r = 24;
const photo = await sharp(portrait).resize(size, Math.round(size * 1.15), { fit: 'cover', position: 'north' }).toBuffer();
const mask = Buffer.from(
  `<svg width="${size}" height="${Math.round(size * 1.15)}"><rect width="${size}" height="${Math.round(size * 1.15)}" rx="${r}" fill="#fff"/></svg>`
);
const rounded = await sharp(photo).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
const frame = Buffer.from(
  `<svg width="${size + 16}" height="${Math.round(size * 1.15) + 16}"><rect x="1" y="1" width="${size + 14}" height="${Math.round(size * 1.15) + 14}" rx="${r + 8}" fill="#ffffff" fill-opacity="0.08" stroke="#b9aaee" stroke-opacity="0.5" stroke-width="2"/></svg>`
);
const px = W - 80 - size;
const py = Math.round((H - size * 1.15) / 2);

await sharp(Buffer.from(svg))
  .composite([
    { input: frame, left: px - 8, top: py - 8 },
    { input: rounded, left: px, top: py },
  ])
  .png({ compressionLevel: 9 })
  .toFile(out('og.png'));

await sharp(portrait).resize(800, 1000, { fit: 'cover', position: 'north' }).jpeg({ quality: 82, mozjpeg: true }).toFile(out('sandaruwan-rathnayaka.jpg'));

await sharp(path.join(root, 'public', 'favicon.svg'), { density: 300 }).resize(180, 180).png().toFile(out('apple-touch-icon.png'));

console.log('✓ og.png, sandaruwan-rathnayaka.jpg, apple-touch-icon.png generated');
