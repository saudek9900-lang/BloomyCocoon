import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync, rmdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const config = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const list = () => readdirSync(DIST, { recursive: true, withFileTypes: true });
const nested = list()
.filter((e) => e.isFile() && e.name === 'index.html' && path.resolve(e.parentPath) !== DIST)
.map((e) => path.resolve(e.parentPath))
.sort((a, b) => b.length - a.length);
if (!nested.length) throw new Error('cloudflare-files: no pages to move. Run `npm run build` first.');
for (const dir of nested) {
if (existsSync(`${dir}.html`)) throw new Error(`cloudflare-files: ${dir}.html already exists.`);
renameSync(path.join(dir, 'index.html'), `${dir}.html`);
if (!readdirSync(dir).length) rmdirSync(dir);
}
const files = list()
.filter((e) => e.isFile())
.map((e) => '/' + path.relative(DIST, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
.sort();
const isLiteral = (s) => !/[()*:\\|?+[\]]/.test(s);
const fail = (what) => { throw new Error(`cloudflare-files: ${what}. Update scripts/cloudflare-files.mjs.`); };
const blocks = [];
const prefixes = [];
for (const { source, headers } of config.headers) {
const lines = headers.map((h) => `  ${h.key}: ${h.value}`);
const prefix = source.match(/^\/([a-z0-9/_-]*)\(\.\*\)$/i);
const extensions = source.match(/^\/\(\.\*\)\\\.\(([a-z0-9|]+)\)$/i);
if (prefix) {
const base = `/${prefix[1]}`;
if (base !== '/') prefixes.push(base);
blocks.push([`${base}*`, lines]);
} else if (extensions) {
const pattern = new RegExp(`\\.(${extensions[1]})$`);
for (const file of files) {
if (pattern.test(file) && !prefixes.some((p) => file.startsWith(p))) blocks.push([file, lines]);
}
} else if (isLiteral(source)) {
blocks.push([source, lines]);
} else {
fail(`unknown header source ${source}`);
}
}
for (const address of ['https://:project.pages.dev/*', 'https://:version.:project.pages.dev/*']) {
blocks.push([address, ['  X-Robots-Tag: noindex']]);
}
const fixed = [];
const dynamic = [];
for (const { source, destination, permanent } of config.redirects) {
const code = permanent ? 308 : 307;
if (isLiteral(source)) {
fixed.push(`${source} ${destination} ${code}`);
} else if (/^\/[a-z0-9/_-]+\/:slug$/i.test(source)) {
dynamic.push(`${source} ${destination} ${code}`);
} else if (source === '/images/:name(.*)-generated(.*)') {
for (const file of files.filter((f) => f.startsWith('/images/'))) {
const [, stem, tail] = file.match(/^(.*?)((?:-(?:320|480|640|social))?\.[a-z0-9]+)$/i) || [];
if (stem) fixed.push(`${stem}-generated${tail} ${file} ${code}`);
}
} else {
fail(`unknown redirect source ${source}`);
}
}
for (const { source, destination } of config.rewrites) {
if (destination !== `${source}/index.html`) fail(`unknown rewrite ${source} -> ${destination}`);
if (!source.includes(':') && !existsSync(path.join(DIST, `${source}.html`))) fail(`missing page ${source}`);
}
const headersText = blocks.map(([p, lines]) => [p, ...lines].join('\n')).join('\n') + '\n';
const redirectsText = [...fixed, ...dynamic].join('\n') + '\n';
if (blocks.length > 100) fail(`${blocks.length} header rules, the limit is 100`);
if (headersText.split('\n').some((l) => l.length > 2000)) fail('a header line is over 2,000 characters');
if (fixed.length > 2000 || dynamic.length > 100) fail(`too many redirects (${fixed.length} fixed, ${dynamic.length} dynamic)`);
writeFileSync(path.join(DIST, '_headers'), headersText);
writeFileSync(path.join(DIST, '_redirects'), redirectsText);
console.log(`Cloudflare files written: ${blocks.length} header rules, ${fixed.length + dynamic.length} redirects, ${files.length} files.`);
