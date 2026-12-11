// Writes the SVG icon sprite (from src/icons.mjs) into index.html between the icon-sprite markers.
// Run: npm run icons:sync   (add --check to only verify, used by test:icons)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getIconSpriteHtml } from '../src/icons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX_PATH = path.join(ROOT, 'index.html');
const MARKER = /([ \t]*)<!-- icon-sprite:start[^>]*-->[\s\S]*?<!-- icon-sprite:end -->/;

export function syncedIndexHtml(html) {
  if (!MARKER.test(html)) throw new Error('index.html has no icon-sprite markers');
  return html.replace(MARKER, (_, indent) => `${indent}${getIconSpriteHtml().replace(/\n/g, `\n${indent}`)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = readFileSync(INDEX_PATH, 'utf8');
  const next = syncedIndexHtml(html);
  if (process.argv.includes('--check')) {
    if (next !== html) { console.error('index.html icon sprite is out of date. Run: npm run icons:sync'); process.exit(1); }
    console.log('Icon sprite in index.html is up to date.');
  } else if (next !== html) {
    writeFileSync(INDEX_PATH, next);
    console.log('Icon sprite written to index.html');
  } else {
    console.log('Icon sprite already up to date.');
  }
}
