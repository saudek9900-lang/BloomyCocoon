// The one site footer (approved redesign, 23 Dec 2026). Deep cocoa, five groups.
// Fold-out groups on phones, open columns on desktop: the markup ships <details open> so a
// page without JavaScript shows every link, and app.js closes them below 820px.
//
// Built pages: scripts/generate-route-html.mjs calls getSiteFooterHtml() with the newest blog
// posts and swaps it into every page. The source footers in index.html are the empty
// <footer data-site-footer></footer> placeholder, which app.js fills when it is still empty
// (npm run dev), so the unbuilt app shows a footer too.

export const WHATSAPP_URL = 'https://wa.me/919061174579';
export const WHATSAPP_DISPLAY = '+91 90611 74579';
export const INSTAGRAM_URL = 'https://www.instagram.com/bloomy_cocoon_/';
export const INSTAGRAM_HANDLE = '@bloomy_cocoon_';
export const WHATSAPP_FOOTER_MESSAGE = 'Hi BloomyCocoon, I would like to enquire about your handmade crochet gifts.';

export const FOOTER_PLACEHOLDER = '<footer data-site-footer></footer>';

// Every link that was in the built footer before the redesign is still here, in one of these
// groups, plus the category and occasion links the drawing adds.
export const FOOTER_GROUPS = [
  {
    label: 'Shop',
    links: [
      ['All handmade gifts', '/collections'],
      ['Bouquets', '/crochet-bouquets'],
      ['Plushies', '/crochet-plushies'],
      ['Keychains', '/crochet-keychains'],
      ['Baby gifts', '/crochet-baby-gifts'],
      ['Accessories', '/crochet-accessories'],
      ['Home & Decor', '/crochet-home-decor'],
      ['Gift combos', '/crochet-gift-combos'],
    ],
  },
  {
    label: 'Occasions',
    links: [
      ["Valentine's Day", '/valentines-day-gifts'],
      ['Anniversary', '/anniversary-gifts'],
      ['Birthday', '/birthday-gifts'],
      ['Baby shower', '/baby-shower-gifts'],
      ['Return gifts', '/return-gifts'],
      ['Eid', '/eid-gifts'],
    ],
  },
  {
    label: 'Help',
    links: [
      ['Delivery', '/shipping-delivery'],
      ['Returns', '/returns-cancellations'],
      ['Crochet care', '/crochet-care'],
      ['FAQ', '/faq'],
      ['Contact', '/contact'],
      ['Privacy policy', '/privacy-policy'],
      ['Order terms', '/order-terms'],
    ],
  },
  {
    label: 'BloomyCocoon',
    links: [
      ['Our story', '/about'],
      ['Custom orders', '/custom-order'],
      ['Send to Kerala', '/send-gifts-to-kerala'],
      ['Gifts in Kerala', '/crochet-gifts-kerala'],
      ['Blog', '/blog'],
      ['Workshops', '/workshops'],
      ['Instagram', INSTAGRAM_URL],
      ['WhatsApp', WHATSAPP_URL],
    ],
  },
];

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function linkHtml([label, href]) {
  const external = href.startsWith('http');
  const extra = external
    ? ` target="_blank" rel="noopener"${href === WHATSAPP_URL ? ` data-whatsapp-message="${escapeHtml(WHATSAPP_FOOTER_MESSAGE)}"` : ''}`
    : '';
  return `<a href="${escapeHtml(href)}"${extra}>${escapeHtml(label)}</a>`;
}

function groupHtml({ label, links }) {
  return `<details open><summary>${escapeHtml(label)}</summary><div class="bc-foot-links">${links.map(linkHtml).join('')}</div></details>`;
}

// guidePosts: [{ slug, title }], newest first. Empty when the footer is filled at run time.
export function getSiteFooterHtml({ guidePosts = [] } = {}) {
  const guides = guidePosts.length > 0
    ? groupHtml({ label: 'Gift guides', links: guidePosts.map((post) => [post.title, `/blog/${post.slug}`]) })
    : '';
  return `<footer class="bc bc-foot">
                <div class="bc-scallop" style="--c: #F7F3EE"></div>
                <div class="bc-wrap bc-foot-inner">
                    <div class="bc-foot-top">
                        <a data-nav-logo class="nav-logo bc-foot-logo" href="/"><span class="bc-logo-text bc-foot-wordmark"><span class="bc-logo-i">Bloomy</span><span class="bc-logo-b">Cocoon</span></span></a>
                        <p>Handmade crochet gifts from Mampad, Malappuram, Kerala.<br>Delivered across India.</p>
                    </div>
                    <div class="bc-foot-grid">${FOOTER_GROUPS.map(groupHtml).join('')}${guides}</div>
                    <p class="bc-foot-meta">WhatsApp <a href="${WHATSAPP_URL}" target="_blank" rel="noopener" data-whatsapp-message="${escapeHtml(WHATSAPP_FOOTER_MESSAGE)}">${escapeHtml(WHATSAPP_DISPLAY)}</a> &nbsp; Instagram <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener">${escapeHtml(INSTAGRAM_HANDLE)}</a></p>
                    <p class="bc-foot-meta">&copy; 2026 BloomyCocoon. Crafted for your moments.</p>
                </div>
            </footer>`;
}

// Run time: fill the placeholder when it is still empty (npm run dev), and keep the fold-out
// groups closed on phones / open on desktop.
export function hydrateSiteFooter(root = document) {
  root.querySelectorAll('footer[data-site-footer]').forEach((el) => {
    if (el.children.length === 0) el.outerHTML = getSiteFooterHtml();
  });
  syncFooterGroups(root);
}

export function syncFooterGroups(root = document) {
  const wide = typeof window !== 'undefined' && window.matchMedia('(min-width: 820px)').matches;
  root.querySelectorAll('.bc-foot-grid > details').forEach((el) => {
    el.open = wide;
  });
}
