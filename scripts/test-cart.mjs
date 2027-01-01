// Guard for the cart drawer and /cart page: toast never covers the drawer's main button, header does not wrap,
// 44px tap targets on /cart, advance amounts labelled as estimates, no popularity claims in the empty cart,
// floating WhatsApp button hidden on /cart, phone header buttons work, footer groups stay open,
// and the name box on the two name products (message, two lines per name, an older saved cart).
// Usage: npm run build && npm run test:cart   (needs Playwright; Chromium must be installed)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is not installed. Install it to run this check.'); process.exit(2); }
require('./pw-system-chrome.cjs')(chromium);

const PORT = 4185;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch {} };
process.on('exit', stop);
async function waitUp() {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`${BASE}/cart`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  throw new Error('preview server did not start (run npm run build first)');
}
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// Product cards are one link now, with no add button (approved redesign), so the drawer is
// filled from a product page's own add button instead.
const ADD_FROM_PRODUCT = '/products/single-crochet-rose';
async function addFromProductPage(page) {
  await page.goto(`${BASE}${ADD_FROM_PRODUCT}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.click('#detail-add-to-cart-btn');
  await page.waitForTimeout(500);
}

const toastCoversButton = (page) => page.evaluate(() => {
  const t = document.querySelector('.toast.show');
  const b = document.querySelector('#sideCart .checkout-btn');
  if (!t || !b) return false;
  const a = t.getBoundingClientRect();
  const d = b.getBoundingClientRect();
  return !(a.bottom < d.top || a.top > d.bottom || a.right < d.left || a.left > d.right);
});

try {
  await waitUp();
  const browser = await chromium.launch();

  {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/collections`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const card = await page.evaluate(() => {
      const el = document.querySelector('#collection-product-grid .product-card');
      if (!el) return null;
      const link = el.querySelector('a.bc-card');
      return {
        hasLink: Boolean(link && /^\/products\//.test(new URL(link.href).pathname)),
        addButtons: el.querySelectorAll('[data-add-to-cart]').length,
        price: (el.querySelector('.bc-price')?.textContent || '').trim(),
        hasDescription: Boolean(el.querySelector('.product-card-description')),
      };
    });
    check(Boolean(card?.hasLink), 'collections card: the whole card is one link to the product page');
    check(card?.addButtons === 0, 'collections card: no add button on the card');
    check(/^Starting from /.test(card?.price || ''), `collections card: shows "Starting from ₹…" (${card?.price})`);
    check(card?.hasDescription === false, 'collections card: no description');
    await ctx.close();
  }

  for (const width of [375, 768]) {
    const ctx = await browser.newContext({ viewport: { width, height: 812 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await addFromProductPage(page);

    if (width === 375) {
      check(await page.evaluate(() => document.getElementById('sideCart').classList.contains('cart-visible')), 'drawer opens after add to cart');
      check(!(await toastCoversButton(page)), 'drawer: no toast covers the main "Send order on WhatsApp" button after add');
      const fp = await page.$eval('#sideCart a[aria-label="Open full cart page"]', (e) => Math.round(e.getBoundingClientRect().height));
      check(fp <= 48, `drawer: "Full Page" button does not wrap (height ${fp}px)`);
      await page.click('#sideCart [data-remove-btn]').catch(() => {});
      await page.waitForTimeout(400);
      check(!(await toastCoversButton(page)), 'drawer: no toast covers the main button after remove');
      // put an item back so the /cart checks below have something to measure
      await addFromProductPage(page);
    }

    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const targets = await page.evaluate(() => {
      const root = document.querySelector('#screen-cart');
      const h = (el) => (el ? Math.round(el.getBoundingClientRect().height) : 0);
      return {
        home: h(root.querySelector('#cart-breadcrumbs a[href="/"]')),
        collection: h(root.querySelector('#cart-breadcrumbs a[href="/collections"]')),
        cont: h([...root.querySelectorAll('a')].find((a) => a.textContent.includes('Continue Shopping'))),
        product: h(root.querySelector('.cart-page-item-card .cart-item-name')),
        note: h(root.querySelector('input[data-item-note]')),
        addonRows: [...root.querySelectorAll('.gift-addon-item label')].map((l) => h(l)),
      };
    });
    check(targets.home >= 44 && targets.collection >= 44, `/cart @${width}: breadcrumb links are 44px (${targets.home}, ${targets.collection})`);
    check(targets.cont >= 44, `/cart @${width}: Continue Shopping is 44px (${targets.cont})`);
    check(targets.product >= 44, `/cart @${width}: product name link has a 44px tap area (${targets.product})`);
    check(targets.note >= 44, `/cart @${width}: item note input is 44px (${targets.note})`);
    check(targets.addonRows.length === 1 && targets.addonRows.every((x) => x >= 44), `/cart @${width}: gift add-on rows are 44px (${targets.addonRows.join(',')})`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `/cart @${width}: no horizontal scroll`);
    if (width === 375) {
      check(await page.evaluate(() => document.getElementById('whatsapp-global-float').classList.contains('whatsapp-hidden')), '/cart: floating WhatsApp button is hidden');
      const adv = await page.$$eval('#screen-cart .cart-advance-amount', (els) => els.map((e) => e.textContent.trim()));
      check(adv.length > 0 && adv.every((t) => t.startsWith('about ')), `/cart: advance amount is labelled "about" (${adv.join(',')})`);
      const txt = await page.innerText('#screen-cart');
      check(/You pay nothing now\. We confirm the final price first\./.test(txt), '/cart: "you pay nothing now" wording is shown');
      const msg = await page.evaluate(() => window.buildCartWhatsAppMessage());
      check(/50% advance \(to start crafting\), after we confirm: about ₹/.test(msg) && /50% balance, before dispatch: about ₹/.test(msg), 'WhatsApp message states the advance and balance amounts, labelled "about"');
    }
    check(errors.length === 0, `cart @${width}: no script errors`);
    await ctx.close();
  }

  // P10-2: two colours of one gift are two lines, and the colour travels with the line.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${BASE}/products/rose-bouquet`, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    // Adding opens the drawer, which makes the page behind it inert - close it before the next pick.
    const addInColour = async (colour) => {
      await page.click(`#detail-colours [data-colour="${colour}"]`);
      await page.click('#detail-add-to-cart-btn');
      await page.waitForTimeout(400);
      await page.evaluate(() => window.closeCart());
      await page.waitForTimeout(400);
    };
    await addInColour('Lavender');
    await addInColour('Baby Blue');

    const lines = await page.evaluate(() => JSON.parse(localStorage.getItem('bloomy_cart')).map((i) => ({ lineId: i.lineId, colour: i.colour, qty: i.qty })));
    check(lines.length === 2 && lines.every((l) => l.qty === 1), `two colours of one gift make 2 lines of 1 (${JSON.stringify(lines)})`);
    check(lines.some((l) => l.colour === 'Lavender') && lines.some((l) => l.colour === 'Baby Blue'), 'each line keeps its own colour');

    const msg = await page.evaluate(() => window.buildCartWhatsAppMessage());
    check(/ {3}Colours: Lavender\n/.test(msg) && / {3}Colours: Baby Blue\n/.test(msg), 'cart message names both colours');

    // The floating button on a product page sends that same order, with every name and colour.
    const floatMsg = await page.getAttribute('#whatsapp-global-float', 'data-whatsapp-message');
    check(/Rose Bouquet/.test(floatMsg) && /Colours: Lavender/.test(floatMsg) && /Colours: Baby Blue/.test(floatMsg), 'floating button on a product page holds each gift name and colour');

    await page.evaluate(() => window.removeFromCart(JSON.parse(localStorage.getItem('bloomy_cart'))[0].lineId));
    await page.waitForTimeout(300);
    const left = await page.evaluate(() => JSON.parse(localStorage.getItem('bloomy_cart')).map((i) => i.colour));
    check(left.length === 1 && left[0] === 'Baby Blue', `removing one colour keeps the other (${left.join(',')})`);

    // A cart saved before P10-2 carried the colour as the note "Colours: X".
    await page.evaluate(() => localStorage.setItem('bloomy_cart', JSON.stringify([
      { id: 'rose-bouquet', name: 'Rose Bouquet', category: 'bouquets', price: 799, img: 'images/crochet_rose_bouquet_rose-bouquet.png', badge: '', description: '', itemNote: 'Colours: Lavender', qty: 1 },
    ])));
    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem('bloomy_cart'))[0]);
    check(migrated.colour === 'Lavender' && !migrated.itemNote, `an old saved cart opens as a Lavender line (colour "${migrated.colour}", note "${migrated.itemNote}")`);
    check((await page.innerText('#screen-cart')).includes('Colours: Lavender'), '/cart shows the chosen colour on the line');
    check(errors.length === 0, `cart colours: no script errors ${errors[0] ? '(' + errors[0] + ')' : ''}`);
    await ctx.close();
  }

  // P10-2: the note card, the long text and the price comma on a product page.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const noteRowShown = () => page.isVisible('#detail-note-card-row');

    await page.goto(`${BASE}/products/valentines-hamper`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check(!(await noteRowShown()), 'hamper page: no note card tick box');
    check(await page.isVisible('#detail-note-card-included'), 'hamper page: says the note card is included');
    check((await page.innerText('#detail-product-price')) === 'Starting from ₹1,199', `hamper page: price reads ₹1,199 (${await page.innerText('#detail-product-price')})`);

    // Tapping a card under "Goes well with it" must bring that product's full text with it.
    await page.click('#detail-related-products-grid a.bc-card');
    await page.waitForTimeout(1500);
    const paragraphs = await page.$$eval('#detail-about-body p', (els) => els.length);
    check(paragraphs > 1, `after tapping a card under "Goes well with it", About has more than one paragraph (${paragraphs})`);
    check(await noteRowShown(), 'after tapping through, a normal gift gets the note card tick box back');

    await page.goto(`${BASE}/products/rose-bouquet`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check(await noteRowShown(), 'rose bouquet page: has the note card tick box');
    check(errors.length === 0, `product page: no script errors ${errors[0] ? '(' + errors[0] + ')' : ''}`);
    await ctx.close();
  }

  {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const txt = (await page.innerText('#screen-cart')).replace(/Anniversary Gifts/g, '');
    check(!/Popular|Bestseller|Pocket Love|Anniversary/.test(txt), 'empty cart: no Popular / Bestseller style claims');
    check(/You may like/.test(txt), 'empty cart: heading is "You may like"');
    // Step 6 (24 Dec 2026): "Small gifts to add" is a second, separate fixed grid, hidden by
    // CSS (not removed from the DOM) while the cart is empty - scope to "You may like" only.
    check((await page.$$('#cart-empty-picks-grid [data-add-to-cart]')).length === 4, 'empty cart: 4 picks from the catalog');
    check(!(await page.isVisible('#cart-small-gifts-section')), 'empty cart: "Small gifts to add" stays hidden until there is an order');
    await ctx.close();
  }

  // Header buttons on a phone, on pages that once lost them to a logo binder, and the footer groups.
  for (const path of ['/', '/faq', ADD_FROM_PRODUCT]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const open = async () => {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
    };
    const pathNow = () => new URL(page.url()).pathname;

    await open();
    await page.tap('#site-header button[aria-controls="mobile-menu"]');
    await page.waitForTimeout(400);
    const menuOpen = await page.evaluate(() => !document.getElementById('mobile-menu').classList.contains('hidden'));
    check(menuOpen && pathNow() === path, `phone ${path}: menu button opens the menu and stays on the page (open ${menuOpen}, at ${pathNow()})`);

    await open();
    await page.tap('#site-header a[aria-label="Search gifts"]');
    await page.waitForTimeout(500);
    check(pathNow() === '/collections', `phone ${path}: search button goes to /collections (at ${pathNow()})`);

    await open();
    await page.tap('#site-header a.cart-trigger');
    await page.waitForTimeout(500);
    check(pathNow() === '/cart', `phone ${path}: cart button goes to /cart (at ${pathNow()})`);
    await ctx.close();
  }

  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/faq`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const group = page.locator('.bc-foot-grid > details:visible').first();
    await group.locator('summary').tap();
    await page.setViewportSize({ width: 390, height: 700 });
    await page.waitForTimeout(400);
    check(await group.evaluate((el) => el.open), 'phone footer: an opened group stays open when the window height changes');
    await ctx.close();
  }

  // The name box on the two name products: a name with a colour, two different names as two
  // lines, and a cart saved before the box existed.
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/products/custom-name-decor`, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());

    // 1. A name with a colour.
    await page.goto(`${BASE}/products/custom-name-decor`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check(await page.isVisible('#detail-custom-name'), 'name box: shows on /products/custom-name-decor');
    const boxFont = await page.$eval('#detail-custom-name', (el) => parseFloat(getComputedStyle(el).fontSize));
    check(boxFont >= 16, `name box: at least 16px text so iPhones do not zoom (${boxFont}px)`);
    check(await page.$eval('#detail-custom-name', (el) => el.getAttribute('maxlength') === '30' && el.getAttribute('autocomplete') === 'off' && el.getAttribute('data-clarity-mask') === 'true'),
      'name box: 30 characters, autocomplete off, masked for Clarity');
    await page.fill('#detail-custom-name', 'Ayaan');
    await page.click('#detail-colours [data-colour="Sage Green"]');
    await page.waitForTimeout(300);
    const preview = await page.innerText('#detail-wa-preview');
    check(/Colours: Sage Green\nName: Ayaan/.test(preview), 'name box: preview sends "Name:" right after "Colours:"');
    check(decodeURIComponent(await page.getAttribute('#detail-whatsapp-btn', 'href')).includes('Name: Ayaan')
      && decodeURIComponent(await page.getAttribute('#detail-sticky-wa-btn', 'href')).includes('Name: Ayaan'),
      'name box: both order buttons send the name');
    await page.click('#detail-add-to-cart-btn');
    await page.waitForTimeout(500);

    // 2. The same gift with a second name is a second line. A name in Malayalam keeps its own.
    await page.goto(`${BASE}/products/custom-name-decor`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check(await page.$eval('#detail-custom-name', (el) => el.value === ''), 'name box: empty again when the product opens');
    await page.fill('#detail-custom-name', 'ആയാൻ');
    await page.click('#detail-colours [data-colour="Sage Green"]');
    await page.waitForTimeout(300);
    await page.click('#detail-add-to-cart-btn');
    await page.waitForTimeout(600);
    const drawerText = await page.innerText('#sideCart');
    check(drawerText.includes('Name: Ayaan') && drawerText.includes('Name: ആയാൻ'), 'name box: the side cart shows both names under the colour');
    const lines = await page.evaluate(() => JSON.parse(localStorage.getItem('bloomy_cart') || '[]'));
    check(lines.length === 2, `name box: two different names make two cart lines (${lines.length})`);
    check(new Set(lines.map((l) => l.lineId)).size === 2, 'name box: the two lines have different ids');
    check(lines.every((l) => /^[a-z0-9-]+$/.test(l.lineId)), `name box: line ids hold only a-z, 0-9 and hyphens (${lines.map((l) => l.lineId).join(', ')})`);
    const cartMsg = await page.evaluate(() => window.buildCartWhatsAppMessage());
    check(/Colours: Sage Green\n   Name: Ayaan/.test(cartMsg) && cartMsg.includes('Name: ആയാൻ'),
      'name box: the cart message sends each name right after its colour');

    // 3. Both names show on /cart and in the drawer.
    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const cartText = await page.innerText('#screen-cart');
    check(cartText.includes('Name: Ayaan') && cartText.includes('Name: ആയാൻ'), 'name box: /cart shows both names under the colour');
    check(await page.$$eval('#screen-cart .cart-item-colour', (els) => els.filter((e) => /^Name:/.test(e.textContent.trim())).every((e) => e.getAttribute('data-clarity-mask') === 'true')),
      'name box: the names on /cart are masked for Clarity');

    // 4. No box on a product that is not a name product.
    await page.goto(`${BASE}/products/single-crochet-rose`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    check(!(await page.isVisible('#detail-custom-name')), 'name box: hidden on a product that is not a name product');
    check(await page.evaluate(() => {
      const el = document.getElementById('detail-custom-name');
      return !el.matches(':focus') && getComputedStyle(document.getElementById('detail-name-row')).display === 'none';
    }), 'name box: display:none there, so it is off the Tab key');

    // 5. A cart saved before the name box still loads, and keeps its old line id.
    await page.evaluate(() => {
      localStorage.setItem('bloomy_cart', JSON.stringify([
        { id: 'custom-name-decor', lineId: 'custom-name-decor--sage-green', colour: 'Sage Green', name: 'Custom Name Decor', category: 'home-decor', price: 599, img: '', badge: '', description: '', itemNote: '', qty: 2 },
      ]));
    });
    await page.goto(`${BASE}/cart`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const old = await page.evaluate(() => JSON.parse(localStorage.getItem('bloomy_cart') || '[]'));
    const oldText = await page.innerText('#screen-cart');
    check(old.length === 1 && old[0].lineId === 'custom-name-decor--sage-green' && old[0].customName === '',
      `old cart: a cart saved before the name box loads unchanged (${JSON.stringify(old.map((l) => l.lineId))})`);
    check(oldText.includes('Colours: Sage Green') && !/Name:/.test(oldText), 'old cart: shows its colour and no empty "Name:" line');
    await ctx.close();
  }

  await browser.close();
} catch (e) {
  failures.push(String(e));
  console.error(e);
} finally {
  stop();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll cart checks passed.');
