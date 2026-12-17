import { existsSync } from 'node:fs';
import path from 'node:path';

const responsiveImageWidths = [320, 480, 640];

const collectionCategories = [
  { id: 'bouquets', label: 'Bouquets' },
  { id: 'plushies', label: 'Plushies' },
  { id: 'keychains', label: 'Keychains' },
  { id: 'baby-gifts', label: 'Baby Gifts' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'home-decor', label: 'Home & Decor' },
  { id: 'gift-combos', label: 'Gift Combos' }
];

const categoryFallbackImages = {
  bouquets: 'images/mixed_luxury_bouquet.png',
  plushies: 'images/cozy_bear_plushie.png',
  keychains: 'images/mini_animal_keychain.png',
  'baby-gifts': 'images/crochet_bunny_plush.png',
  accessories: 'images/crochet_tote_bag.png',
  'home-decor': 'images/crochet_wall_hanging.png',
  'gift-combos': 'images/hero_crochet_scene.png',
  default: 'images/hero_crochet_scene.png'
};

function escapeHTML(str) {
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

function getWebpImagePath(imagePath) {
  const clean = imagePath.replace(/^\//, '');
  return `/${clean.replace(/\.png$/i, '.webp')}`;
}

export function getResponsiveWebpSrcset(imagePath) {
  const webpPath = getWebpImagePath(imagePath);
  const basePath = webpPath.replace(/\.webp$/i, '');
  const srcset = responsiveImageWidths
    .filter(width => existsSync(path.resolve('public', `${basePath.replace(/^\//, '')}-${width}.webp`)))
    .map(width => `${basePath}-${width}.webp ${width}w`);
  if (srcset.length === 0) return webpPath;
  srcset.push(`${webpPath} 1024w`);
  return srcset.join(', ');
}

function getProductImageSizes(isFeatured) {
  return isFeatured
    ? '(min-width: 1200px) 728px, (min-width: 768px) 64vw, 92vw'
    : '(min-width: 1200px) 352px, (min-width: 768px) 31vw, 46vw';
}

function getProductCategoryIds(product) {
  return [product.category, ...(product.filterCategories || [])];
}

function getCategoryLabel(catId) {
  const cat = collectionCategories.find(c => c.id === catId);
  return cat ? cat.label : 'Handmade';
}

const CATEGORY_SINGULAR = {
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

export function getProductCardMarkup(product) {
  const image = getProductImage(product);
  const rawFallback = categoryFallbackImages[product.category] || categoryFallbackImages.default;
  const fallbackImage = rawFallback.startsWith('/') ? rawFallback : `/${rawFallback}`;
  const badgeMarkup = product.badge
    ? `<span class="bg-[#fbd8d0] text-[#775d56] px-3 py-1 rounded-full font-label-md text-xs">${escapeHTML(product.badge)}</span>`
    : '';
  const filterCategories = getProductCategoryIds(product).join(' ');
  const categoryLabel = getCategoryLabel(product.category);
  const productAlt = getProductAltText(product);

  if (product.featured) {
    const tagMarkup = product.tag
      ? `<span class="bg-tertiary text-on-tertiary px-4 py-1 rounded-full font-label-md text-sm">${escapeHTML(product.tag)}</span>`
      : '';
    return `
      <article data-product-id="${product.id}" data-category="${product.category}" data-filter-categories="${filterCategories}" class="col-span-2 md:col-span-8 group product-card relative overflow-hidden bg-primary-container rounded-xl soft-glow transition-all duration-500">
        <div class="relative h-[260px] md:h-[420px] overflow-hidden group/img">
          <a href="/products/${product.id}" class="block w-full h-full" aria-label="View ${escapeHTML(product.name)} details">
            <picture class="contents">
              <source srcset="${escapeHTML(getResponsiveWebpSrcset(image))}" sizes="${getProductImageSizes(true)}" type="image/webp">
              <img alt="${escapeHTML(productAlt)}" class="product-image w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105" src="${escapeHTML(image)}" data-fallback-src="${escapeHTML(fallbackImage)}" loading="lazy" decoding="async" width="800" height="500">
            </picture>
          </a>
          <button type="button" data-quick-look="${product.id}" class="quick-look-btn absolute bottom-3 right-3 bg-white/90 hover:bg-white backdrop-blur-sm text-secondary text-xs font-label-md px-3.5 py-2 min-w-[44px] min-h-[44px] rounded-full shadow-sm flex items-center justify-center gap-1.5 focus-visible:opacity-100 transition-opacity cursor-pointer border border-secondary/20 z-10" aria-label="Quick look at ${escapeHTML(product.name)}">
            <svg class="icon text-[18px] leading-none" aria-hidden="true" focusable="false"><use href="#i-visibility"/></svg>
            <span>Quick Look</span>
          </button>
          <div class="absolute top-md right-md flex flex-col gap-2 items-end pointer-events-none">
            ${product.badge ? `<span class="bg-secondary text-on-secondary px-4 py-1 rounded-full font-label-md text-sm uppercase tracking-wider">${escapeHTML(product.badge)}</span>` : ''}
            ${tagMarkup}
          </div>
        </div>
        <div class="p-6 md:p-lg">
          <div class="flex justify-between items-end flex-wrap gap-4">
            <div class="max-w-xl">
              <span class="text-caption text-on-surface-variant font-label-md uppercase tracking-wide">${escapeHTML(categoryLabel)}</span>
              <h3 class="font-headline-md text-2xl md:text-headline-md text-secondary mb-xs"><a href="/products/${product.id}" class="hover:underline">${escapeHTML(product.name)}</a></h3>
              <p class="font-body-md text-on-surface-variant">${escapeHTML(product.description)}</p>
            </div>
            <div class="text-right">
              <span class="font-headline-sm text-secondary block font-bold tabular-nums">${formatCardPrice(product)}</span>
              <button type="button" data-add-to-cart="${product.id}" aria-controls="sideCart" aria-label="Add to Cart: ${escapeHTML(product.name)}" class="mt-base flex items-center gap-xs text-secondary font-label-md group/btn bg-white/70 hover:bg-secondary hover:text-white px-4 py-2 rounded-full transition-colors border border-secondary shadow-sm min-h-[44px]">
                Add to Cart <svg class="icon" data-icon="add" aria-hidden="true" focusable="false"><use href="#i-add"/></svg>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  return `
    <article data-product-id="${product.id}" data-category="${product.category}" data-filter-categories="${filterCategories}" class="col-span-1 md:col-span-4 group product-card bg-surface-container-low rounded-xl soft-glow transition-all duration-500">
      <div class="relative h-[180px] md:h-[260px] overflow-hidden rounded-t-xl bg-surface-container group/img">
        <a href="/products/${product.id}" class="block w-full h-full" aria-label="View ${escapeHTML(product.name)} details">
          <picture class="contents">
            <source srcset="${escapeHTML(getResponsiveWebpSrcset(image))}" sizes="${getProductImageSizes(false)}" type="image/webp">
            <img alt="${escapeHTML(productAlt)}" class="product-image w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105" src="${escapeHTML(image)}" data-fallback-src="${escapeHTML(fallbackImage)}" loading="lazy" decoding="async" width="400" height="500">
          </picture>
        </a>
        <button type="button" data-quick-look="${product.id}" class="quick-look-btn absolute bottom-2 right-2 bg-white/90 hover:bg-white backdrop-blur-sm text-secondary text-xs font-label-md w-11 h-11 min-w-[44px] min-h-[44px] p-0 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full shadow-sm flex items-center justify-center gap-1.5 focus-visible:opacity-100 transition-opacity cursor-pointer border border-secondary/20 z-10" aria-label="Quick look at ${escapeHTML(product.name)}">
          <svg class="icon text-[20px] leading-none" aria-hidden="true" focusable="false"><use href="#i-visibility"/></svg>
          <span class="hidden sm:inline">Quick Look</span>
        </button>
        <div class="absolute top-base left-base pointer-events-none">
          ${badgeMarkup}
        </div>
      </div>
      <div class="p-md">
        <span class="text-caption text-on-surface-variant font-label-md uppercase tracking-wide">${escapeHTML(categoryLabel)}</span>
        <h3 class="font-headline-sm text-headline-sm text-secondary mb-xs"><a href="/products/${product.id}" class="hover:underline">${escapeHTML(product.name)}</a></h3>
        <p class="product-card-description text-caption text-on-surface-variant mb-sm">${escapeHTML(product.description)}</p>
        <div class="flex justify-between items-center gap-2 pt-1 border-t border-outline-variant/10 mt-2">
          <span class="font-body-md text-on-surface font-bold text-sm md:text-base tabular-nums">${formatCardPrice(product)}</span>
          <button type="button" data-add-to-cart="${product.id}" aria-controls="sideCart" aria-label="Add ${escapeHTML(product.name)} to cart" class="min-w-[44px] min-h-[44px] px-3 py-2 rounded-full border border-secondary flex items-center justify-center gap-1 text-secondary font-label-md text-xs hover:bg-secondary hover:text-white active:scale-95 transition-all shadow-sm">
            <svg class="icon text-[18px]" data-icon="add" aria-hidden="true" focusable="false"><use href="#i-add"/></svg>
            <span class="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderCollectionProductsHtml(catalog) {
  return catalog.map(getProductCardMarkup).join('\n');
}
