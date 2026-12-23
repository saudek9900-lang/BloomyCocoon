// Single source of truth for the "How ordering works" steps, the cart drawer line and the product trust strip.
// Used at build time (scripts/generate-route-html.mjs) and at runtime (app.js) so the wording never drifts.

// The four drawn steps. Each one has a title and a line.
export const ORDER_STEPS = [
  { title: 'Message us', text: 'Tell us the gift, your colours and the date you need it.' },
  { title: 'We confirm everything', text: 'You get the final price and delivery charge, then pay a 50% advance by UPI or Google Pay.' },
  { title: 'We make it by hand', text: 'When it is finished, we send you a photo.' },
  { title: 'You approve it', text: 'Pay the balance and we dispatch your gift.' },
];

export const ORDER_STEPS_HEADING = 'Four steps, all on WhatsApp';

export const ORDER_DRAWER_LINE = 'About 50% advance. Exact amount confirmed on WhatsApp. You approve a photo before paying the rest.';

export const TRUST_ITEMS = [
  { icon: 'verified', text: 'Handmade in Mampad, Kerala' },
  { icon: 'account_balance_wallet', text: '50% advance after WhatsApp confirmation' },
  { icon: 'photo_camera', text: 'Photo approval before dispatch' },
  { icon: 'schedule', text: 'Made and delivered in 1–2 weeks' },
];

export const WHATSAPP_DISPLAY_NUMBER = '+91 90611 74579';

function escapeText(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function getOrderStepsHtml({ heading = true } = {}) {
  const items = ORDER_STEPS.map((step, index) => `
      <li><i aria-hidden="true">${index + 1}</i><h3>${escapeText(step.title)}</h3><p>${escapeText(step.text)}</p></li>`).join('');
  return `${heading ? `<h2 class="bc-order-steps-heading">${escapeText(ORDER_STEPS_HEADING)}</h2>` : ''}
    <ol class="order-steps-list bc-steps">${items}
    </ol>`;
}

export function getTrustStripHtml() {
  const items = TRUST_ITEMS.map((item) => `
      <li class="flex items-center gap-1.5"><svg class="icon text-secondary text-[16px]" aria-hidden="true" focusable="false"><use href="#i-${item.icon}"/></svg><span>${escapeText(item.text)}</span></li>`).join('');
  return `<ul class="product-trust-strip flex flex-wrap gap-x-4 gap-y-1.5 mt-3 text-xs text-on-surface-variant list-none p-0">${items}
    </ul>`;
}

// Build time: fill placeholders in an HTML string.
export function fillOrderPlaceholders(html) {
  return html
    .replace(/<div data-order-steps(?:="(no-heading)")?><\/div>/g, (_m, variant) => `<div data-order-steps${variant ? '="no-heading"' : ''}>${getOrderStepsHtml({ heading: !variant })}</div>`)
    .replace(/<div data-trust-strip><\/div>/g, () => `<div data-trust-strip>${getTrustStripHtml()}</div>`);
}

// Run time: fill any placeholder that is still empty (for example when running the unbuilt app).
export function hydrateOrderPlaceholders(root = document) {
  root.querySelectorAll('[data-order-steps]').forEach((el) => {
    if (el.children.length === 0) el.innerHTML = getOrderStepsHtml({ heading: el.getAttribute('data-order-steps') !== 'no-heading' });
  });
  root.querySelectorAll('[data-trust-strip]').forEach((el) => {
    if (el.children.length === 0) el.innerHTML = getTrustStripHtml();
  });
}
