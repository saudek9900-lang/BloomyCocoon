// P6-3 guard: icons are inline SVG, no icon-font leftovers, every <use> resolves.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_NAMES, DYNAMIC_ICON_NAMES } from '../src/icons.mjs';
import { syncedIndexHtml } from './sync-icon-sprite.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const pass = (m) => console.log(`PASS  ${m}`);
const fail = (m) => { failures.push(m); console.log(`FAIL  ${m}`); };

// 1. Sprite in index.html is in sync with src/icons.mjs
const indexHtml = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
syncedIndexHtml(indexHtml) === indexHtml ? pass('index.html sprite matches src/icons.mjs') : fail('index.html sprite is out of date (npm run icons:sync)');

// 2. No icon-font leftovers in source
const sourceFiles = ['index.html', 'app.js', 'styles.css', 'vercel.json',
  ...readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.mjs') && f !== 'icons.mjs').map((f) => `src/${f}`),
  ...readdirSync(path.join(ROOT, 'scripts')).filter((f) => f.endsWith('.mjs') && f !== 'test-icons.mjs').map((f) => `scripts/${f}`)];
const leftovers = sourceFiles.filter((f) => existsSync(path.join(ROOT, f)) && /material-symbols|Material\+Symbols|Material Symbols/i.test(readFileSync(path.join(ROOT, f), 'utf8')));
leftovers.length ? fail(`icon-font references remain in: ${leftovers.join(', ')}`) : pass('no Material Symbols references in source');

// 3. Every #i-name referenced in source exists (dynamic ${...} names are covered by the dist check)
const known = new Set(ICON_NAMES);
const unknown = new Set();
for (const f of sourceFiles) {
  if (!existsSync(path.join(ROOT, f))) continue;
  for (const m of readFileSync(path.join(ROOT, f), 'utf8').matchAll(/href="#i-([a-z0-9_]+)"/g)) if (!known.has(m[1])) unknown.add(m[1]);
}
unknown.size ? fail(`unknown icons in source: ${[...unknown].join(', ')}`) : pass('every icon name in source is in src/icons.mjs');

// 4. app.js inserts icons via HTML template strings at runtime (toasts, cart-button flash, the
// sideCart/quick-look markup). A page's built-time trimmed sprite (src/icons.mjs,
// trimIconSpriteToUsed) always keeps DYNAMIC_ICON_NAMES regardless of that page's own markup, so
// that list must cover every such icon app.js can actually insert.
const appJsHtml = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const dynamicInAppJs = new Set([...appJsHtml.matchAll(/href="#i-([a-z0-9_]+)"/g)].map((m) => m[1]));
const dynamicKnown = new Set(DYNAMIC_ICON_NAMES);
const missingDynamic = [...dynamicInAppJs].filter((n) => !dynamicKnown.has(n));
missingDynamic.length
  ? fail(`app.js inserts #i-${missingDynamic.join(', #i-')} at runtime but DYNAMIC_ICON_NAMES (src/icons.mjs) doesn't list ${missingDynamic.length > 1 ? 'them' : 'it'} - built pages without it in their own markup would ship a broken icon`)
  : pass('DYNAMIC_ICON_NAMES covers every icon app.js inserts via HTML template strings');

// 5. Built pages: every <use> resolves, no font words, no font request
const dist = path.join(ROOT, 'dist');
if (existsSync(dist)) {
  const pages = [];
  (function walk(dir) {
    for (const e of readdirSync(dir)) {
      const p = path.join(dir, e);
      if (statSync(p).isDirectory()) walk(p); else if (e.endsWith('.html')) pages.push(p);
    }
  })(dist);
  const bad = [];
  let uses = 0;
  const LEAK = /\b(?:add_shopping_cart|expand_more|arrow_forward|arrow_back|shopping_bag|account_balance_wallet|local_shipping|photo_camera|receipt_long|volunteer_activism|calendar_today|edit_note)\b/;
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const rel = path.relative(dist, file);
    const ids = new Set([...html.matchAll(/<symbol id="i-([a-z0-9_]+)"/g)].map((m) => m[1]));
    for (const m of html.matchAll(/<use href="#i-([a-z0-9_]+)"/g)) { uses++; if (!ids.has(m[1])) bad.push(`${rel}: missing symbol ${m[1]}`); }
    if (/fonts\.googleapis\.com\/css2\?family=Material/i.test(html)) bad.push(`${rel}: still requests the icon font`);
    if (/material-symbols/i.test(html)) bad.push(`${rel}: material-symbols class left`);
    const visible = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<[^>]+>/g, ' ');
    if (LEAK.test(visible)) bad.push(`${rel}: icon name appears as text`);
  }
  bad.length ? fail(`built pages: ${bad.slice(0, 10).join('; ')}${bad.length > 10 ? ` (+${bad.length - 10} more)` : ''}`) : pass(`${pages.length} built pages: ${uses} icon uses resolve, no icon names as text, no icon-font request`);
} else {
  console.log('SKIP  dist/ not found (run npm run build first)');
}

if (failures.length) { console.error(`\n${failures.length} icon check(s) failed.`); process.exit(1); }
console.log('\nAll icon checks passed.');
