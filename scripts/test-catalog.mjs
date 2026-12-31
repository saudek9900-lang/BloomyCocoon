// P8-1 guard: keeps src/catalog.json safe to edit by hand or by a future admin screen.
// Checks each product's id, category, price, images, long description and short description,
// that app.js's inline copy and vercel.json's hidden-product redirects are in sync, and that no
// product text contains a banned word.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncedAppJs, getVisibleCatalog } from './sync-catalog.mjs';
import { syncedVercelJson } from './sync-hidden-redirects.mjs';
import { getProductRouteMetadata, getGiftPicksForOccasion } from '../src/route-content.mjs';
import { parseFrontmatter } from '../src/blog-engine.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const pass = (m) => console.log(`PASS  ${m}`);
const fail = (m) => { failures.push(m); console.log(`FAIL  ${m}`); };

const CATALOG_PATH = path.join(ROOT, 'src/catalog.json');
const catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf8'));

const VALID_CATEGORIES = new Set([
  'bouquets', 'plushies', 'keychains', 'baby-gifts', 'accessories', 'home-decor', 'gift-combos'
]);
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const IMAGE_SIZES = [320, 480, 640];
// A product image path must be one file sitting directly in images/, so a hand-edited or
// admin-entered value can never point somewhere else on the server or at another site.
const IMAGE_PATH_PATTERN = /^\/?images\/[a-z0-9][a-z0-9._-]*\.(?:png|webp|jpg|jpeg)$/i;

const bannedGroups = JSON.parse(readFileSync(path.join(ROOT, 'scripts/catalog-banned-words.json'), 'utf8'));
const bannedPatterns = Object.entries(bannedGroups).flatMap(([group, patterns]) =>
  patterns.map((p) => ({ group, regex: new RegExp(p, 'i') }))
);

function checkBannedWords(id, label, text) {
  if (!text) return;
  for (const { group, regex } of bannedPatterns) {
    const m = text.match(regex);
    if (m) fail(`${id}: ${label} contains a banned word ("${m[0]}", ${group})`);
  }
}

// 1. Per-product checks
const seenIds = new Set();
for (const p of catalog) {
  const id = p.id;

  if (seenIds.has(id)) fail(`${id}: duplicate id`);
  seenIds.add(id);

  if (!ID_PATTERN.test(id)) fail(`${id}: id is not lowercase-with-hyphens`);

  if (!VALID_CATEGORIES.has(p.category)) {
    fail(`${id}: category "${p.category}" is not one of the 7 in use (${[...VALID_CATEGORIES].join(', ')})`);
  }

  if (!Number.isInteger(p.startingPrice) || p.startingPrice <= 0) {
    fail(`${id}: startingPrice "${p.startingPrice}" is not a positive whole number`);
  }

  if ('hidden' in p && typeof p.hidden !== 'boolean') {
    fail(`${id}: "hidden" must be true or false, got ${JSON.stringify(p.hidden)}`);
  }

  if (!p.description || !p.description.trim()) {
    fail(`${id}: short description (catalog.json "description") is empty`);
  }

  // Image: the plain .webp, the PNG, and the -320/-480/-640 resized WebPs must all exist.
  function checkImageSizes(label, imagePath) {
    if (!IMAGE_PATH_PATTERN.test(String(imagePath)) || String(imagePath).includes('..')) {
      fail(`${id}: ${label} "${imagePath}" is not a file directly in images/ ending in .png, .webp, .jpg or .jpeg`);
      return;
    }
    const relPath = imagePath.replace(/^\//, '');
    const base = relPath.replace(/\.(png|webp)$/i, '');
    const baseAbs = path.join(ROOT, 'public', base);
    const sourceExt = path.extname(relPath).toLowerCase();
    const sourceAbs = path.join(ROOT, 'public', relPath);
    if (!existsSync(sourceAbs)) fail(`${id}: ${label} file missing: public/${relPath}`);
    if (sourceExt !== '.png' && !existsSync(`${baseAbs}.png`)) fail(`${id}: ${label} missing PNG: public/${base}.png`);
    if (!existsSync(`${baseAbs}.webp`)) fail(`${id}: ${label} missing WebP: public/${base}.webp`);
    for (const size of IMAGE_SIZES) {
      if (!existsSync(`${baseAbs}-${size}.webp`)) fail(`${id}: ${label} missing ${size}px WebP: public/${base}-${size}.webp`);
    }
  }

  if (!p.image) {
    fail(`${id}: no "image" field`);
  } else {
    checkImageSizes('image', p.image);
  }

  // Gallery (optional, P5-1a): each extra photo needs the same PNG + WebP sizes as the main image.
  if ('gallery' in p) {
    if (!Array.isArray(p.gallery) || p.gallery.length === 0) {
      fail(`${id}: "gallery" must be a non-empty array when present`);
    } else {
      p.gallery.forEach((entry, i) => {
        const img = typeof entry === 'string' ? entry : entry?.image;
        const alt = typeof entry === 'object' ? entry?.alt : undefined;
        if (!img) {
          fail(`${id}: gallery[${i}] has no image path`);
          return;
        }
        checkImageSizes(`gallery[${i}]`, img);
        if (typeof entry === 'object') {
          if (!alt || !alt.trim()) fail(`${id}: gallery[${i}] has no "alt" text`);
          else checkBannedWords(id, `gallery[${i}] alt text`, alt);
        }
      });
    }
  }

  // Long description
  const mdPath = path.join(ROOT, 'content/products', `${id}.md`);
  if (!existsSync(mdPath)) {
    fail(`${id}: content/products/${id}.md is missing`);
  } else if (!readFileSync(mdPath, 'utf8').trim()) {
    fail(`${id}: content/products/${id}.md is empty`);
  } else {
    checkBannedWords(id, 'long description (content/products/*.md)', readFileSync(mdPath, 'utf8'));
  }

  checkBannedWords(id, 'name', p.name);
  checkBannedWords(id, 'badge', p.badge);
  checkBannedWords(id, 'short description (catalog.json "description")', p.description);

  // "What's inside" (optional, P10-5): a gift box's contents, shown under the short description.
  if ('inside' in p) {
    if (!Array.isArray(p.inside) || p.inside.length === 0) {
      fail(`${id}: "inside" must be a non-empty array when present`);
    } else {
      p.inside.forEach((text, i) => {
        if (typeof text !== 'string' || !text.trim()) {
          fail(`${id}: inside[${i}] is empty`);
        } else {
          checkBannedWords(id, `inside[${i}]`, text);
        }
      });
    }
  }
}
if (!failures.length) pass(`all ${catalog.length} products have a valid id, category, price, images and descriptions`);

// 2. app.js inline copy matches src/catalog.json (visible products only - hidden ones must not
// ship in the client-side catalog either)
const appJsPath = path.join(ROOT, 'app.js');
const appJs = readFileSync(appJsPath, 'utf8');
const visibleCatalog = getVisibleCatalog(catalog);
syncedAppJs(appJs, visibleCatalog) === appJs
  ? pass('app.js product catalog is in sync with src/catalog.json')
  : fail('app.js product catalog is out of date (run: npm run catalog:sync)');

// 3. vercel.json has a 301 redirect for every hidden product's old /products/{id} URL, and only
// for hidden products
const vercelJsonPath = path.join(ROOT, 'vercel.json');
const vercelJson = readFileSync(vercelJsonPath, 'utf8');
syncedVercelJson(vercelJson, catalog) === vercelJson
  ? pass('vercel.json hidden-product redirects are in sync with src/catalog.json')
  : fail('vercel.json hidden-product redirects are out of date (run: npm run redirects:sync)');

// 4. The "Complete N-Product Catalog" line in llms.txt names the visible product count
// (npm run build corrects this automatically; this just catches it if someone commits without building)
const llmsTxt = readFileSync(path.join(ROOT, 'public/llms.txt'), 'utf8');
const llmsCountMatch = llmsTxt.match(/Complete (\d+)-Product Catalog/);
if (!llmsCountMatch) {
  fail('public/llms.txt has no "Complete N-Product Catalog" line to check');
} else if (Number(llmsCountMatch[1]) !== visibleCatalog.length) {
  fail(`public/llms.txt says "Complete ${llmsCountMatch[1]}-Product Catalog" but there are ${visibleCatalog.length} visible products (run: npm run build)`);
} else {
  pass(`public/llms.txt product count (${llmsCountMatch[1]}) matches the visible catalog`);
}

// 5. P10-3: every product page's description tag says "Starting from", never "Price", and the
// pages whose Gift Picks are hand-picked show those gifts instead of an unrelated category.
const pricedDescriptions = visibleCatalog.filter((p) => /Price ₹/.test(getProductRouteMetadata(p).description));
pricedDescriptions.length
  ? fail(`${pricedDescriptions.length} product description(s) say "Price ₹" instead of "Starting from": ${pricedDescriptions.map((p) => p.id).join(', ')}`)
  : pass('every product description says "Starting from", none says "Price ₹"');

const valentinesPicks = getGiftPicksForOccasion('screen-valentines-day-gifts', visibleCatalog).map((p) => p.id);
valentinesPicks.includes('baby-gift-combo')
  ? fail('the Valentine\'s page shows baby-gift-combo in Gift Picks')
  : pass(`Valentine's Gift Picks: ${valentinesPicks.join(', ')}`);

const couplesPost = parseFrontmatter(readFileSync(path.join(ROOT, 'content/blog/matching-crochet-gifts-for-couples.md'), 'utf8')).data;
const couplesPicks = Array.isArray(couplesPost.giftPicks) ? couplesPost.giftPicks : [];
if (couplesPicks.length === 0) {
  fail('the couples post has no "giftPicks:" list, so its Gift Picks fall back to the automatic pick');
} else if (couplesPicks.includes('baby-gift-combo')) {
  fail('the couples post lists baby-gift-combo in Gift Picks');
} else {
  pass(`couples post Gift Picks: ${couplesPicks.join(', ')}`);
}

// Summary
console.log('');
if (failures.length) {
  console.log(`${failures.length} catalog check(s) failed.`);
  process.exit(1);
} else {
  console.log('All catalog checks passed.');
}
