// Build-time product card markup. Split out of src/product-cards.mjs because it reads the
// filesystem to see which responsive widths exist, which a browser cannot do. Only the build
// (scripts/generate-route-html.mjs, src/blog-engine.mjs) imports this; app.js has its own copy
// of the same markup in getProductCardMarkup - change both.
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  PRODUCT_CARD_SIZES,
  categoryFallbackImages,
  escapeHTML,
  formatCardPrice,
  getProductAltText,
  getProductCategoryIds,
  getProductImage,
} from './product-cards.mjs';

const responsiveImageWidths = [320, 480, 640];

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

// The drawn product card: picture, name, "Starting from ₹…", and the whole card is one link.
// No badge, description, Quick Look or add button.
//
// withAddButton adds the round + button the cart page uses to add a small gift without
// leaving the page. It is a sibling of the link, not inside it (a button inside a link is
// invalid HTML), so .product-card and the data-* hooks sit on the wrapper.
//
// app.js has the same markup in its own getProductCardMarkup: change both, so a page opened
// directly and the same page reached by tapping a link look the same.
export function getProductCardMarkup(product, { withAddButton = false } = {}) {
  const image = getProductImage(product);
  const rawFallback = categoryFallbackImages[product.category] || categoryFallbackImages.default;
  const fallbackImage = rawFallback.startsWith('/') ? rawFallback : `/${rawFallback}`;
  const filterCategories = getProductCategoryIds(product).join(' ');
  const productAlt = getProductAltText(product);
  const addButton = withAddButton
    ? `
      <button type="button" data-add-to-cart="${product.id}" aria-controls="sideCart" aria-label="Add ${escapeHTML(product.name)} to cart" class="bc-card-add">
        <svg class="bc-ico" aria-hidden="true" focusable="false"><use href="#i-bc_plus"/></svg>
      </button>`
    : '';

  return `
    <article data-product-id="${product.id}" data-category="${product.category}" data-filter-categories="${filterCategories}" class="product-card bc-card-wrap">
      <a class="bc-card" href="/products/${product.id}">
        <span class="bc-pic">
          <picture class="contents">
            <source srcset="${escapeHTML(getResponsiveWebpSrcset(image))}" sizes="${PRODUCT_CARD_SIZES}" type="image/webp">
            <img alt="${escapeHTML(productAlt)}" class="product-image" src="${escapeHTML(image)}" data-fallback-src="${escapeHTML(fallbackImage)}" loading="lazy" decoding="async" width="400" height="440">
          </picture>
        </span>
        <b>${escapeHTML(product.name)}</b>
        <span class="bc-price">${formatCardPrice(product)}</span>
      </a>${addButton}
    </article>
  `;
}

export function renderCollectionProductsHtml(catalog) {
  return catalog.map((product) => getProductCardMarkup(product)).join('\n');
}
