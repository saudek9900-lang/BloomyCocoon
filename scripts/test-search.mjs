// Guard for the shop search on /collections (src/search.mjs): the words a visitor is most
// likely to type must find the right gifts, and a word that fits nothing must find nothing.
// Usage: npm run test:search   (pure Node, no browser needed)
import { readFileSync } from 'node:fs';
import { matchesSearch } from '../src/search.mjs';

const catalog = JSON.parse(readFileSync(new URL('../src/catalog.json', import.meta.url), 'utf8'))
  .filter((product) => !product.hidden);

const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

const found = (query) => catalog.filter((product) => matchesSearch(product, query)).map((p) => p.id);
const inCategory = (category) => catalog.filter((p) => p.category === category).map((p) => p.id);
const same = (a, b) => a.length === b.length && a.every((id, i) => id === b[i]);
const holds = (ids, wanted) => wanted.every((id) => ids.includes(id));

{
  const roses = found('roses');
  const rose = found('rose');
  check(same(roses, rose), `"roses" and "rose" give the same gifts (${roses.length} vs ${rose.length})`);
  const wanted = ['rose-bouquet', 'single-crochet-rose', 'rose-claw-clip'];
  check(holds(roses, wanted), `"roses" finds ${wanted.join(', ')} (${roses.length} gifts)`);
}

for (const category of ['keychains', 'plushies']) {
  const ids = found(category);
  const wanted = inCategory(category);
  check(holds(ids, wanted), `"${category}" gives every gift in the ${category} category (${wanted.length} wanted, ${ids.length} found)`);
}

{
  const ids = found('hair');
  const wanted = ['crochet-scrunchie', 'crochet-bow-clip', 'rose-claw-clip', 'crochet-hair-band', 'sunflower-gajra'];
  check(holds(ids, wanted), `"hair" finds ${wanted.join(', ')} (${ids.length} gifts)`);
}

check(found('gifts').length === catalog.length, `"gifts" gives every gift (${found('gifts').length} of ${catalog.length})`);

{
  const ids = found('wedding');
  const wanted = ['couple-bouquet-combo', 'rose-bouquet'];
  check(holds(ids, wanted), `"wedding" finds at least ${wanted.join(' and ')} (${ids.length} gifts)`);
}

check(found('scrunchies').includes('crochet-scrunchie'), '"scrunchies" finds crochet-scrunchie');
check(found('berry').includes('strawberry-keychain'), '"berry" finds strawberry-keychain');
check(found('1,199').includes('valentines-hamper'), '"1,199" finds valentines-hamper');
check(found('zzzz').length === 0, `"zzzz" finds nothing (${found('zzzz').length})`);

if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll search checks passed.');
