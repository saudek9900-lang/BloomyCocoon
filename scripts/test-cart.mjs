// Guard for the cart drawer and /cart page: toast never covers the drawer's main button, header does not wrap,
// 44px tap targets on /cart, advance amounts labelled as estimates, no popularity claims in the empty cart,
// floating WhatsApp button hidden on /cart, phone header buttons work, footer groups stay open.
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

  await browser.close();
} catch (e) {
  failures.push(String(e));
  console.error(e);
} finally {
  stop();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll cart checks passed.');
