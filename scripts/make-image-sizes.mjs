// P8-1 image helper: makes the four WebP files a catalog product needs from its PNG.
// Run: npm run image:make -- public/images/my-new-product.png
//
// Writes, next to the source PNG:
//   <name>.webp        full size (native PNG dimensions), quality 82
//   <name>-320.webp    resized to 320px wide, quality 82
//   <name>-480.webp    resized to 480px wide, quality 82
//   <name>-640.webp    resized to 640px wide, quality 82
// (height scales to keep the original aspect ratio; quality 82 was reverse-engineered from the
// existing product images in public/images - it reproduces their full-size WebP byte-for-byte
// and comes within ~1% on the resized sizes, which is as close as a different sharp/libwebp
// version can get.)
//
// Never changes what the image shows - only resizes and re-encodes the format.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QUALITY = 82;
const SIZES = [320, 480, 640];

const input = process.argv[2];
if (!input) {
  console.error('Usage: npm run image:make -- <path-to-png>');
  process.exit(1);
}

const srcPath = path.resolve(process.cwd(), input);
if (!existsSync(srcPath)) {
  console.error(`File not found: ${srcPath}`);
  process.exit(1);
}
if (path.extname(srcPath).toLowerCase() !== '.png') {
  console.error('image:make expects a .png source file.');
  process.exit(1);
}
if (srcPath.includes(`${path.sep}Faceless${path.sep}`) || srcPath.includes(`${path.sep}product-data${path.sep}`)) {
  console.error('Refusing to read from Faceless/ or product-data/ - copy the file into public/images first.');
  process.exit(1);
}

const dir = path.dirname(srcPath);
const base = path.basename(srcPath, '.png');
const outPrefix = path.join(dir, base);
const relOut = (suffix) => {
  const abs = `${outPrefix}${suffix}`;
  const rel = path.relative(ROOT, abs);
  return rel.startsWith('..') ? abs : rel;
};

const run = async () => {
  const image = sharp(srcPath);

  await image.clone().webp({ quality: QUALITY }).toFile(`${outPrefix}.webp`);
  console.log(`wrote ${relOut('.webp')} (full size)`);

  for (const width of SIZES) {
    await image.clone().resize({ width }).webp({ quality: QUALITY }).toFile(`${outPrefix}-${width}.webp`);
    console.log(`wrote ${relOut(`-${width}.webp`)}`);
  }
};

run().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
