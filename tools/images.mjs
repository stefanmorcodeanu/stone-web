// Makes the shipped images in assets/img from the masters in tools/masters.
// Run it only after replacing a master:  cd tools && npm install && npm run images
// One image only:                         npm run images -- ios-today
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const from = path.join(here, 'masters');
const to = path.join(here, '..', 'assets', 'img');

// First match wins. Widths are pixels; one wider than its master is an error.
const rules = [
  [/^hero-mobile-/, { widths: [780, 1170], avif: 76, webp: 90 }],
  [/^hero-desktop-/, { widths: [1600, 2400], avif: 76, webp: 90 }],
  [/^hero-wide-/, { widths: [2702, 4400], avif: 76, webp: 90 }],
  [/^(ios|android)-widget-medium$/, { widths: [510, 1014], avif: 76, webp: 90 }],
  [/^(ios|android)-widget-/, { widths: [240, 474], avif: 76, webp: 90 }],
  [/^(ios|android)-/, { widths: [400, 800], avif: 76, webp: 90 }],
  [/^stones-year$/, { widths: [1440, 2400], avif: 76, webp: 90 }],
  [/^closing-desktop$/, { widths: [1376, 2064], avif: 76, webp: 90 }],
  [/^closing-mobile$/, { widths: [450, 900], avif: 76, webp: 90 }],
  [/^count-evening$/, { widths: [205], avif: 76, webp: 90 }],
  [/^count-week$/, { widths: [365], avif: 76, webp: 90 }],
  [/^count-month$/, { widths: [490], avif: 76, webp: 90 }],
  [/^count-year$/, { widths: [540, 1080], avif: 76, webp: 90 }],
];

const only = process.argv.slice(2);
await mkdir(to, { recursive: true });
const jobs = [];
for (const file of (await readdir(from)).sort()) {
  const { name, ext } = path.parse(file);
  if (!/^\.(webp|png|jpe?g)$/.test(ext) || (only.length && !only.includes(name))) continue;
  const rule = rules.find(([match]) => match.test(name))?.[1];
  if (!rule) throw new Error(`No rule for ${file}`);
  const { width } = await sharp(path.join(from, file)).metadata();
  for (const w of rule.widths) {
    if (w > width) throw new Error(`${file} is ${width}px wide, too small for ${w}px`);
    jobs.push({ file, name, w, rule });
  }
}

let total = 0;
async function worker() {
  for (let job; (job = jobs.shift()); ) {
    const { file, name, w, rule } = job;
    const image = sharp(path.join(from, file)).resize({ width: w });
    const avif = await image.clone().avif({ quality: rule.avif, effort: 5, chromaSubsampling: '4:4:4' }).toFile(path.join(to, `${name}-${w}.avif`));
    const webp = await image.clone().webp({ quality: rule.webp, effort: 5, smartSubsample: true }).toFile(path.join(to, `${name}-${w}.webp`));
    total += avif.size + webp.size;
    console.log(`${name}-${w}`.padEnd(30), `avif ${(avif.size / 1024).toFixed(0)} KB`.padEnd(14), `webp ${(webp.size / 1024).toFixed(0)} KB`);
  }
}
await Promise.all([1, 2, 3, 4].map(worker)); // four at a time keeps the computer usable
console.log(`Total ${(total / 1024 / 1024).toFixed(1)} MB`);
