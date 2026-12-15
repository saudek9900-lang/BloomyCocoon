// P8-1 hidden-product redirects: a product marked "hidden": true in src/catalog.json no longer
// gets a built page at /products/{id}, so its old URL must 301 to its category page instead of
// 404ing. This writes one redirect per hidden product into vercel.json's "redirects" array,
// identified by their literal (non-parameterised) /products/<id> source, and leaves every other
// redirect, rewrite and header in vercel.json untouched.
// Run: npm run redirects:sync   (add --check to only verify, used by test:catalog)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCategoryPath } from '../src/route-content.mjs';
import { getCatalog } from './sync-catalog.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERCEL_JSON_PATH = path.join(ROOT, 'vercel.json');

// Matches only a literal product id (e.g. /products/rose-bouquet), never the /product/:slug or
// /products/:slug parameterised routes already in vercel.json, so hand-written redirects are safe.
const GENERATED_SOURCE_PATTERN = /^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function getHiddenRedirects(catalog = getCatalog()) {
  return catalog
    .filter((p) => p.hidden)
    .map((p) => ({ source: `/products/${p.id}`, destination: getCategoryPath(p.category), permanent: true }))
    .sort((a, b) => a.source.localeCompare(b.source));
}

export function syncedVercelJson(vercelJsonText, catalog = getCatalog()) {
  const config = JSON.parse(vercelJsonText);
  const staticRedirects = (config.redirects || []).filter((r) => !GENERATED_SOURCE_PATTERN.test(r.source));
  config.redirects = [...staticRedirects, ...getHiddenRedirects(catalog)];
  return `${JSON.stringify(config, null, 2)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = readFileSync(VERCEL_JSON_PATH, 'utf8');
  const next = syncedVercelJson(text);
  if (process.argv.includes('--check')) {
    if (next !== text) {
      console.error('vercel.json hidden-product redirects are out of date. Run: npm run redirects:sync');
      process.exit(1);
    }
    console.log('vercel.json hidden-product redirects are up to date.');
  } else if (next !== text) {
    writeFileSync(VERCEL_JSON_PATH, next);
    console.log('vercel.json hidden-product redirects updated.');
  } else {
    console.log('vercel.json hidden-product redirects already up to date.');
  }
}
