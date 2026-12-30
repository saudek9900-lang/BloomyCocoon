// P3-8 guard: the Merchant feed test set (docs/claude/data/owner-answers.md Q13).
// Run after `npm run build`. Checks the feed and the 10 fixedPrice product pages.
// Owner decision, 17 Dec 2026: visible price wording is "Starting from" for every
// product now, so the fixedPrice flag only drives feed membership, JSON-LD
// availability (PreOrder vs InStock) and the delivery/preorder note - not price text.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMERA_PHOTOS, hasSourceTag } from './image-source-tag.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const pass = (m) => console.log(`PASS  ${m}`);
const fail = (m) => { failures.push(m); console.log(`FAIL  ${m}`); };

const dist = path.join(ROOT, 'dist');
if (!existsSync(dist)) {
  console.log('SKIP  dist/ not found (run npm run build first)');
  process.exit(0);
}

const catalog = JSON.parse(readFileSync(path.join(ROOT, 'src/catalog.json'), 'utf8'));
const fixedPriceProducts = catalog.filter((p) => p.fixedPrice === true);
const otherProducts = catalog.filter((p) => p.fixedPrice !== true);

// 1. Feed has exactly 10 items
const feedXml = readFileSync(path.join(dist, 'google-merchant-feed.xml'), 'utf8');
const itemBlocks = [...feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
itemBlocks.length === 10
  ? pass(`feed has exactly 10 items (found ${itemBlocks.length})`)
  : fail(`feed should have exactly 10 items, found ${itemBlocks.length}`);

const field = (block, tag) => {
  const m = block.match(new RegExp(`<g:${tag}>([\\s\\S]*?)</g:${tag}>`));
  return m ? m[1].trim() : null;
};

const feedById = new Map();
for (const block of itemBlocks) {
  const id = field(block, 'id');
  if (id) feedById.set(id, block);
}

// 2. Every fixedPrice product is in the feed, with no extra/missing items
const fixedIds = new Set(fixedPriceProducts.map((p) => p.id));
const extraInFeed = [...feedById.keys()].filter((id) => !fixedIds.has(id));
const missingFromFeed = [...fixedIds].filter((id) => !feedById.has(id));
extraInFeed.length
  ? fail(`feed includes non-fixedPrice product(s): ${extraInFeed.join(', ')}`)
  : pass('feed contains no product outside the fixedPrice test set');
missingFromFeed.length
  ? fail(`feed is missing fixedPrice product(s): ${missingFromFeed.join(', ')}`)
  : pass('every fixedPrice product is in the feed');

// 3-8. Per fixedPrice product: feed price, shipping, availability, image, and
// the built product page's visible price + JSON-LD offers.price must all match.
for (const product of fixedPriceProducts) {
  const block = feedById.get(product.id);
  if (!block) continue; // already reported as missing above

  // Every picture the feed points to carries the source tag, camera photos do not.
  for (const m of block.matchAll(/<g:(?:additional_)?image_link>([^<]+)</g)) {
    const file = path.join(dist, decodeURIComponent(new URL(m[1]).pathname));
    const name = path.basename(file);
    const tagged = existsSync(file) && hasSourceTag(readFileSync(file));
    existsSync(file) && tagged !== CAMERA_PHOTOS.has(name)
      ? pass(`${product.id}: ${name} source tag is right`)
      : fail(`${product.id}: ${name} is missing or its source tag is wrong`);
  }

  const expectedPrice = `${Number(product.startingPrice)}.00 INR`;
  const feedPrice = field(block, 'price');
  feedPrice === expectedPrice
    ? pass(`${product.id}: feed price ${feedPrice} matches catalog startingPrice`)
    : fail(`${product.id}: feed price "${feedPrice}" does not match catalog startingPrice "${expectedPrice}"`);

  // Owner decision, 17 Dec 2026: shipping is not a flat fee, so the feed no
  // longer hardcodes a <g:shipping> node. Merchant Center shipping settings
  // (if needed) are configured at the account level, not per item.
  block.includes('<g:shipping>')
    ? fail(`${product.id}: feed still has a hardcoded <g:shipping> block`)
    : pass(`${product.id}: feed has no hardcoded shipping block`);

  field(block, 'availability') === 'preorder'
    ? pass(`${product.id}: feed availability is preorder`)
    : fail(`${product.id}: feed availability is "${field(block, 'availability')}", expected preorder`);

  const availabilityDate = field(block, 'availability_date');
  const isoWithOffset = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/;
  const parsed = availabilityDate ? new Date(availabilityDate) : null;
  const validShape = availabilityDate && isoWithOffset.test(availabilityDate);
  const validAndFuture = validShape && parsed instanceof Date && !Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now();
  validAndFuture
    ? pass(`${product.id}: availability_date ${availabilityDate} is valid ISO 8601 +05:30 in the future`)
    : fail(`${product.id}: availability_date "${availabilityDate}" is not a valid future ISO 8601 +05:30 date`);

  const imageLink = field(block, 'image_link') || '';
  imageLink.endsWith('.jpg')
    ? pass(`${product.id}: image_link ends .jpg`)
    : fail(`${product.id}: image_link "${imageLink}" does not end .jpg`);

  const pagePath = path.join(dist, 'products', product.id, 'index.html');
  if (!existsSync(pagePath)) {
    fail(`${product.id}: built product page not found at dist/products/${product.id}/index.html`);
    continue;
  }
  const pageHtml = readFileSync(pagePath, 'utf8');

  // Owner decision, 17 Dec 2026: visible price wording is "Starting from" for
  // every product, including the fixedPrice/feed set. Only the feed price,
  // JSON-LD availability and preorder note still distinguish these 10.
  const visiblePriceMatch = pageHtml.match(/id="detail-product-price"[^>]*>([^<]*)</);
  const visiblePrice = visiblePriceMatch ? visiblePriceMatch[1].trim() : null;
  const expectedVisiblePrice = `Starting from ₹${Number(product.startingPrice)}`;
  visiblePrice === expectedVisiblePrice
    ? pass(`${product.id}: visible page price is "${visiblePrice}"`)
    : fail(`${product.id}: visible page price is "${visiblePrice}", expected "${expectedVisiblePrice}"`);

  let jsonLdPrice = null;
  for (const m of pageHtml.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const graphs = Array.isArray(data) ? data : (data['@graph'] || [data]);
      for (const node of graphs) {
        if (node['@type'] === 'Product' && node.offers) {
          jsonLdPrice = node.offers.lowPrice ?? node.offers.price ?? null;
        }
      }
    } catch {
      // ignore non-JSON script blocks
    }
  }
  String(jsonLdPrice) === String(Number(product.startingPrice))
    ? pass(`${product.id}: JSON-LD offers.price (${jsonLdPrice}) matches catalog startingPrice`)
    : fail(`${product.id}: JSON-LD offers.price is "${jsonLdPrice}", expected "${product.startingPrice}"`);

  feedPrice === expectedPrice && String(jsonLdPrice) === String(Number(product.startingPrice)) && visiblePrice === expectedVisiblePrice
    ? pass(`${product.id}: feed price, JSON-LD price and visible price all agree`)
    : fail(`${product.id}: feed/JSON-LD/visible price mismatch`);
}

// 9. The other 61 product pages are untouched: still "Starting from"
const untouched = [];
for (const product of otherProducts) {
  const pagePath = path.join(dist, 'products', product.id, 'index.html');
  if (!existsSync(pagePath)) {
    untouched.push(`${product.id}: page not found`);
    continue;
  }
  const pageHtml = readFileSync(pagePath, 'utf8');
  const visiblePriceMatch = pageHtml.match(/id="detail-product-price"[^>]*>([^<]*)</);
  const visiblePrice = visiblePriceMatch ? visiblePriceMatch[1].trim() : null;
  if (!visiblePrice || !visiblePrice.startsWith('Starting from ₹')) {
    untouched.push(`${product.id}: visible price is "${visiblePrice}", expected "Starting from ₹..."`);
  }
}
untouched.length
  ? fail(`${untouched.length} non-test-set product page(s) changed: ${untouched.slice(0, 5).join('; ')}${untouched.length > 5 ? ` (+${untouched.length - 5} more)` : ''}`)
  : pass(`all ${otherProducts.length} non-test-set product pages still say "Starting from"`);

if (failures.length) { console.error(`\n${failures.length} merchant feed check(s) failed.`); process.exit(1); }
console.log('\nAll merchant feed checks passed.');
