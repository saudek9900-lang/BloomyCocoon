// Guard for the custom-order and contact flows: WhatsApp opens from the tap itself, honest wording, no email field,
// 44px swatches, floating button label matches its aria-label, no horizontal scroll,
// and the WhatsApp number is never written out (only inside wa.me links and JSON-LD).
// Usage: npm run build && npm run test:forms   (needs Playwright; Chromium must be installed)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is not installed. Install it to run this check.'); process.exit(2); }
require('./pw-system-chrome.cjs')(chromium);

const PORT = 4182;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch {} };
process.on('exit', stop);
async function waitUp() {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`${BASE}/custom-order`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  throw new Error('preview server did not start (run npm run build first)');
}
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

async function open(browser, path, width = 375) {
  const ctx = await browser.newContext({ viewport: { width, height: 812 } });
  await ctx.addInitScript(() => {
    window.__opened = [];
    window.open = (url) => { window.__opened.push({ url: String(url), at: performance.now() }); return null; };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  return { page, errors, ctx };
}

// The WhatsApp number is never shown as text, alt text or label.
{
  const files = readdirSync('dist', { recursive: true })
    .filter((f) => f.endsWith('.html') || /(^|\/)llms[^/]*\.txt$/.test(f))
    .map((f) => `dist/${f}`)
    .concat('public/llms.txt', 'public/llms-full.txt');
  const shown = files.filter((f) => {
    const text = readFileSync(f, 'utf8')
      .replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/https:\/\/wa\.me\/[^"'\s<)]*/g, '')
      .replace(/&nbsp;|&#160;/g, ' ');
    return /90611[\s-]*74579/.test(text);
  });
  check(files.length > 50 && shown.length === 0, `WhatsApp number is not written out in ${files.length} built pages and llms files${shown.length ? ` (found in ${shown.slice(0, 5).join(', ')})` : ''}`);
}

try {
  await waitUp();
  const browser = await chromium.launch();

  for (const width of [375, 768]) {
    const { page, errors, ctx } = await open(browser, '/custom-order', width);
    check(errors.length === 0, `custom order @${width}: no script errors`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `custom order @${width}: no horizontal scroll`);
    if (width === 375) {
      const swatches = await page.$$eval('#custom-color-swatches .bc-swatch', (els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
      check(swatches.length === 6 && swatches.every((h) => h >= 44), `custom order: colour swatches are 44px tall (${swatches.join(',')})`);

      // Missing name: the tap is blocked, an error shows under the field, and focus moves there.
      await page.click('#custom-order-send-btn');
      await page.waitForTimeout(200);
      check((await page.textContent('#order-name-error') || '').includes('name'), 'custom order: missing-name error is shown');
      check((await page.evaluate(() => document.activeElement.id)) === 'order-name', 'custom order: focus moves to the name field on a missing name');

      // A past date: also blocked, with its own error and focus.
      await page.fill('#order-name', 'Asha');
      await page.fill('#custom-needed-by', '2020-01-01');
      await page.click('#custom-order-send-btn');
      await page.waitForTimeout(200);
      check((await page.textContent('#custom-needed-by-error') || '').includes('today or later'), 'custom order: past-date error is shown');
      check((await page.evaluate(() => document.activeElement.id)) === 'custom-needed-by', 'custom order: focus moves to the date field on a past date');

      // Every field answered: the preview is the exact drawn message, line for line.
      await page.click('#custom-type-pills button:has-text("Bouquet")');
      await page.click('#custom-color-swatches [aria-label="Blush Pink"]');
      await page.fill('#custom-needed-by', '2027-02-14');
      await page.selectOption('#custom-occasion', 'Birthday');
      await page.fill('#custom-notes', 'a bunny holding a sunflower');
      await page.fill('#order-name', 'Asha');
      await page.waitForTimeout(200);
      const expectedMessage = [
        'Hi BloomyCocoon, I would like a custom order.',
        'Gift: Bouquet',
        'Colours: Blush Pink',
        'Occasion: Birthday',
        'Needed by: 14 February 2027',
        'Idea: a bunny holding a sunflower',
        'Name: Asha',
      ].join('\n');
      const preview = await page.textContent('#custom-order-preview');
      check(preview === expectedMessage, `custom order: preview is the exact message (${JSON.stringify(preview)})`);

      // Tapping Send opens WhatsApp immediately (it is a plain <a>, not a delayed window.open).
      const [popup] = await Promise.all([
        page.waitForEvent('popup', { timeout: 3000 }).catch(() => null),
        page.click('#custom-order-send-btn'),
      ]);
      // wa.me redirects straight to api.whatsapp.com (which form-encodes with "+" for spaces,
      // not "%20"), so by the time the popup event fires its url has moved past the wa.me
      // domain and needs "+" turned back into a space before decoding.
      const popupText = popup ? decodeURIComponent(popup.url().replace(/\+/g, ' ')) : '';
      check(Boolean(popup) && /wa\.me|whatsapp\.com/.test(popup.url()) && popupText.includes('Name: Asha'), `custom order: WhatsApp opens immediately from the tap, with the message (${popup ? popup.url() : 'no popup'})`);
      if (popup) await popup.close();

      const success = await page.textContent('#custom-order-success');
      check(/Your request is ready/.test(success) && /Tap Send in WhatsApp to share it with us/.test(success), 'custom order: success wording is the approved one');
      check((await page.inputValue('#order-name')) === 'Asha', 'custom order: the form stays filled in above the success note');
      check((await page.getAttribute('#custom-order-wa-link', 'href') || '').includes('text='), 'custom order: fallback WhatsApp link carries the message');
      check(!/submitted|Hand-Stitched|Custom Build/i.test(await page.content()), 'custom order: no leftover step-builder wording');

      // The send button stays reachable: still on screen once it gets keyboard focus.
      await page.evaluate(() => document.getElementById('custom-order-send-btn').focus());
      const btnBox = await page.evaluate(() => {
        const r = document.getElementById('custom-order-send-btn').getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, viewport: innerHeight };
      });
      check(btnBox.top >= 0 && btnBox.bottom <= btnBox.viewport, `custom order: send button is on screen when focused (top ${btnBox.top}, bottom ${btnBox.bottom}, viewport ${btnBox.viewport})`);
    }
    await ctx.close();
  }

  {
    const { page, errors, ctx } = await open(browser, '/contact');
    check(errors.length === 0, 'contact: no script errors');
    check((await page.$('#contact-email')) === null, 'contact: email field is gone');
    check((await page.textContent('form button[type="submit"]')).trim() === 'Message us on WhatsApp', 'contact: button says "Message us on WhatsApp"');
    await page.fill('#contact-name', 'Test');
    await page.fill('#contact-message', 'Hello there');
    await page.click('form button[type="submit"]');
    const opened = await page.evaluate(() => window.__opened);
    check(opened.length === 1 && decodeURIComponent(opened[0].url).includes('Customer name: Test') && !/Email:/.test(decodeURIComponent(opened[0].url)), 'contact: opens WhatsApp with name and message, no email line');
    const floatInfo = await page.evaluate(() => {
      const el = document.getElementById('whatsapp-global-float');
      return { aria: el.getAttribute('aria-label'), text: el.querySelector('.whatsapp-label-text')?.textContent.trim() };
    });
    check(floatInfo.aria === floatInfo.text, `floating button: aria-label matches visible text ("${floatInfo.aria}" / "${floatInfo.text}")`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'contact: no horizontal scroll');
    await ctx.close();
  }

  await browser.close();
} catch (e) {
  failures.push(String(e)); console.error(e);
} finally { stop(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll form checks passed.');
