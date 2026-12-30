import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROD = 'https://www.bloomycocoon.com';

const copyAddress = process.argv[2];
if (!copyAddress) {
  console.error('Usage: node scripts/compare-copy.mjs <copy address>');
  process.exit(1);
}
const COPY = copyAddress.replace(/\/$/, '');

let checks = 0;
const differences = [];

const HEADER_NAMES = [
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'strict-transport-security',
  'cache-control',
];

const EXTRA_PATHS = [
  '/cart',
  '/workshops',
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/llms-full.txt',
  '/google-merchant-feed.xml',
  '/site.webmanifest',
  '/this-page-does-not-exist',
];

const HEADER_PATHS = ['/', '/favicon.svg', '/images/baby-cap-1.png', '/robots.txt', '/sitemap.xml'];

function fetchManual(url) {
  return fetch(url, { redirect: 'manual' });
}

function normalizeBody(text) {
  return text
    .replace(/\r/g, '')
    .replace(/<lastmod>[^<]*<\/lastmod>/g, '<lastmod/>')
    .replace(/<g:availability_date>[^<]*<\/g:availability_date>/g, '<g:availability_date/>')
    .replace(/\/assets\/([A-Za-z0-9_-]+)-[0-9a-f]{8}\.(js|css)/g, '/assets/$1-HASH.$2');
}

async function comparePath(p) {
  checks++;
  const [a, b] = await Promise.all([fetchManual(`${PROD}${p}`), fetchManual(`${COPY}${p}`)]);
  if (a.status !== b.status) {
    differences.push(`${p}: status ${a.status} (prod) vs ${b.status} (copy)`);
    return;
  }
  const [ta, tb] = await Promise.all([a.text(), b.text()]);
  if (normalizeBody(ta) !== normalizeBody(tb)) {
    differences.push(`${p}: body differs`);
  }
}

async function compareRedirect(p) {
  checks++;
  const [a, b] = await Promise.all([fetchManual(`${PROD}${p}`), fetchManual(`${COPY}${p}`)]);
  const la = a.headers.get('location');
  const lb = b.headers.get('location');
  if (a.status !== b.status || la !== lb) {
    differences.push(`${p}: redirect ${a.status} ${la} (prod) vs ${b.status} ${lb} (copy)`);
  }
}

async function compareHeaders(p) {
  const [a, b] = await Promise.all([fetchManual(`${PROD}${p}`), fetchManual(`${COPY}${p}`)]);
  for (const name of HEADER_NAMES) {
    checks++;
    const va = a.headers.get(name);
    const vb = b.headers.get(name);
    if (va !== vb) {
      differences.push(`${p}: header ${name} "${va}" (prod) vs "${vb}" (copy)`);
    }
  }
}

async function checkNoindex(address) {
  checks++;
  const res = await fetchManual(address);
  const value = res.headers.get('x-robots-tag') || '';
  if (!/noindex/i.test(value)) {
    differences.push(`${address}: x-robots-tag "${value}" does not contain noindex`);
  }
}

async function getSitemapPaths() {
  const res = await fetch(`${PROD}/sitemap.xml`);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  return locs.map((loc) => new URL(loc).pathname).filter((p) => !p.startsWith('/images/'));
}

async function main() {
  const sitemapPaths = await getSitemapPaths();
  const paths = [...new Set([...sitemapPaths, ...EXTRA_PATHS])];
  for (const p of paths) await comparePath(p);

  const config = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  for (const { source } of config.redirects) {
    if (source.includes('(')) continue;
    const testPath = source.includes(':slug') ? source.replace(':slug', 'rose-bouquet') : source;
    await compareRedirect(testPath);
  }
  await compareRedirect('/images/baby-cap-1-generated.png');

  for (const p of HEADER_PATHS) await compareHeaders(p);

  await checkNoindex(`${COPY}/`);

  console.log(`${checks} checks, ${differences.length} differences`);
  for (const d of differences) console.log(`- ${d}`);
  if (differences.length) process.exit(1);
}

main();
