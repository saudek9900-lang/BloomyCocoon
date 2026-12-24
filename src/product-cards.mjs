// Pure product helpers: no node:fs here, because app.js and src/route-content.mjs import
// this module in the browser. The build-only card markup lives in src/product-cards-build.mjs.
export const categoryFallbackImages = {
  bouquets: 'images/mixed_luxury_bouquet.png',
  plushies: 'images/cozy_bear_plushie.png',
  keychains: 'images/mini_animal_keychain.png',
  'baby-gifts': 'images/crochet_bunny_plush.png',
  accessories: 'images/crochet_tote_bag.png',
  'home-decor': 'images/crochet_wall_hanging.png',
  'gift-combos': 'images/hero_crochet_scene.png',
  default: 'images/hero_crochet_scene.png'
};

export function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getSafePrice(price) {
  const num = Number(price);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function formatPrice(price) {
  return getSafePrice(price).toLocaleString('en-IN');
}

export function formatStartingPrice(price) {
  const safePrice = getSafePrice(price);
  return safePrice > 0 ? `₹${formatPrice(safePrice)}` : 'Confirm on WhatsApp';
}

// Merchant feed test set (P3-8, docs/claude/data/owner-answers.md Q13): these
// products are the 10 in the Google Merchant feed and use PreOrder availability
// in JSON-LD (owner decision, 17 Dec 2026). Visible price display no longer
// branches on this flag - every product consistently shows "Starting from".
export function isFixedPrice(product) {
  return Boolean(product?.fixedPrice);
}

export function formatCardPrice(product) {
  return `Starting from ${formatStartingPrice(product?.startingPrice)}`;
}

// Product detail "craftsmanship assurance" middle badge (owner decision, 17 Dec
// 2026): "Never-Wilting Yarn" only makes sense for florals (it never wilts,
// unlike real flowers). Every other category gets a truthful, category-neutral
// claim instead - no yarn type or material is named here (ground rule).
export function getMaterialBadge(product) {
  return product?.category === 'bouquets'
    ? { icon: 'spa', text: 'Never-Wilting Yarn' }
    : { icon: 'verified', text: 'Handmade to Order' };
}

export function getProductImage(product) {
  const img = product?.image || categoryFallbackImages[product?.category] || categoryFallbackImages.default;
  if (!img) return '/images/hero_crochet_scene.png';
  return img.startsWith('/') ? img : `/${img}`;
}

// The main image plus any extra photos from catalog.json's optional "gallery"
// array (each entry a path string, or { image, alt }). Always has at least one
// item; products without "gallery" return just the main image, unchanged.
export function getGalleryItems(product) {
  const mainAlt = getProductAltText(product);
  const items = [{ image: getProductImage(product), alt: mainAlt }];
  const extra = Array.isArray(product?.gallery) ? product.gallery : [];
  for (const entry of extra) {
    const img = typeof entry === 'string' ? entry : entry?.image;
    if (!img) continue;
    const alt = (typeof entry === 'object' && entry?.alt) ? entry.alt : mainAlt;
    items.push({ image: img.startsWith('/') ? img : `/${img}`, alt });
  }
  return items;
}

// The drawn grid: 2 columns on phones, 4 on desktop (3 where a page file shows 3), inside
// .bc-wrap (max 1280px, 20px/48px side padding).
export const PRODUCT_CARD_SIZES = '(min-width: 1200px) 280px, (min-width: 820px) 23vw, 44vw';

export function getProductCategoryIds(product) {
  return [product.category, ...(product.filterCategories || [])];
}

export const CATEGORY_SINGULAR = {
  bouquets: 'bouquet',
  plushies: 'plushie',
  keychains: 'keychain',
  'baby-gifts': 'baby gift',
  accessories: 'accessory',
  'home-decor': 'home decor piece',
  'gift-combos': 'gift combo',
};

export function getProductAltText(product) {
  const categorySingular = CATEGORY_SINGULAR[product.category] || 'gift';
  return `${product.name} – handmade crochet ${categorySingular} by BloomyCocoon`;
}
