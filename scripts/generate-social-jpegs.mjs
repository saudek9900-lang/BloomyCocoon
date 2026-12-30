// Owner decision, 17 Dec 2026: og:image, twitter:image and the Merchant feed
// g:image_link move from multi-MB PNGs to small JPEGs. This writes, next to a
// source PNG, a <name>-social.jpg (1200x630, for og:image/twitter:image) and,
// when --feed is passed, a <name>-feed.jpg (1200x1200, for the Merchant feed).
//
// Never crops the product out of frame: uses sharp's "contain" fit so the
// whole photo stays visible, padded to the target canvas with the site's
// card background colour (#f7f3ee, Tailwind primary-container) rather than
// cropping. Quality starts at 85 and steps down until the file is under the
// 250 KB cap, never changing what the image shows.
//
// Single file:  node scripts/generate-social-jpegs.mjs public/images/foo.png [--feed]
// Whole catalog: node scripts/generate-social-jpegs.mjs
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { addSourceTag, CAMERA_PHOTOS } from './image-source-tag.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BYTES = 250 * 1024;
const PAD_BACKGROUND = { r: 0xf7, g: 0xf3, b: 0xee, alpha: 1 }; // Tailwind primary-container

async function writeUnderCap(image, width, height, outPath) {
  let quality = 85;
  let buffer;
  while (quality >= 50) {
    buffer = await image
      .clone()
      .resize({ width, height, fit: 'contain', background: PAD_BACKGROUND })
      .flatten({ background: PAD_BACKGROUND })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
    if (buffer.length <= MAX_BYTES) break;
    quality -= 5;
  }
  await writeFile(outPath, buffer);
  return buffer.length;
}

async function processOne(srcPath, { feed = false } = {}) {
  if (!existsSync(srcPath)) {
    console.error(`File not found: ${srcPath}`);
    return false;
  }
  const dir = path.dirname(srcPath);
  const base = path.basename(srcPath, '.png');
  const image = sharp(srcPath);

  const socialOut = path.join(dir, `${base}-social.jpg`);
  const socialBytes = await writeUnderCap(image, 1200, 630, socialOut);
  console.log(`wrote ${path.relative(ROOT, socialOut)} (${Math.round(socialBytes / 1024)} KB)`);

  if (feed) {
    const feedOut = path.join(dir, `${base}-feed.jpg`);
    const feedBytes = await writeUnderCap(image, 1200, 1200, feedOut);
    if (!CAMERA_PHOTOS.has(path.basename(feedOut))) await writeFile(feedOut, addSourceTag(await readFile(feedOut)));
    console.log(`wrote ${path.relative(ROOT, feedOut)} (${Math.round(feedBytes / 1024)} KB)`);
  }
  return true;
}

async function runBatch() {
  const catalog = JSON.parse(await readFile(path.join(ROOT, 'src/catalog.json'), 'utf8'));
  const feedIds = new Set(catalog.filter((p) => p.fixedPrice).map((p) => p.id));

  const hero = path.join(ROOT, 'public/images/hero_crochet_scene.png');
  if (existsSync(hero)) await processOne(hero);

  for (const product of catalog) {
    const srcPath = path.join(ROOT, 'public', product.image);
    await processOne(srcPath, { feed: feedIds.has(product.id) });
  }
}

const arg = process.argv[2];
if (!arg) {
  await runBatch();
} else {
  const feed = process.argv.includes('--feed');
  const srcPath = path.isAbsolute(arg) ? arg : path.resolve(process.cwd(), arg);
  if (path.extname(srcPath).toLowerCase() !== '.png') {
    console.error('Expects a .png source file.');
    process.exit(1);
  }
  const ok = await processOne(srcPath, { feed });
  if (!ok) process.exit(1);
}
