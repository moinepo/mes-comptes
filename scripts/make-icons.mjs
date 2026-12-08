// Génère les icônes PNG de l'appli à partir d'un SVG (Playwright/Chromium).
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement
import fs from 'fs';

const svg = (pad) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4A3B32"/><stop offset="1" stop-color="#2E241F"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <g transform="translate(256 256) scale(${pad}) translate(-256 -256)">
    <!-- carnet beige -->
    <rect x="136" y="118" width="240" height="290" rx="34" fill="#EFE7DA"/>
    <rect x="136" y="118" width="240" height="72" rx="34" fill="#D9C9AE"/>
    <rect x="136" y="160" width="240" height="30" fill="#D9C9AE"/>
    <!-- barres -->
    <rect x="178" y="300" width="40" height="66" rx="12" fill="#C9A57A"/>
    <rect x="236" y="252" width="40" height="114" rx="12" fill="#8C6A4F"/>
    <rect x="294" y="222" width="40" height="144" rx="12" fill="#3B2F28"/>
  </g>
</svg>`;

const out = [
  ['icon-512.png', 512, 1],
  ['icon-192.png', 192, 1],
  ['apple-touch-icon.png', 180, 1],
  ['icon-maskable-512.png', 512, 0.78],
];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of out) {
  await page.setViewportSize({ width: size, height: size });
  const rounded = name.startsWith('icon-') && !name.includes('maskable') ? 'border-radius:22%;overflow:hidden;' : '';
  await page.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;${rounded}">${svg(pad).replace('width="512" height="512"', `width="${size}" height="${size}"`)}</div></body></html>`);
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: true });
}
await browser.close();
fs.writeFileSync('public/icons/.gitkeep', '');
console.log('icônes générées');
