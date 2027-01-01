import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  ROUTE_CONTENT,
  ROUTE_SCHEMA_ID,
  STATIC_ROUTE_SCREEN_IDS,
  OCCASION_PRODUCTS,
  CATEGORY_PAGES,
  CATEGORY_PRODUCT_FAQS,
  getCategoryLabel,
  getCategoryPath,
  getRouteMetadata,
  getRouteSchemaGraph,
  getProductRouteMetadata,
  getProductSchemaGraph,
  getMatchingOccasions,
  getCategoryFaqHeading,
  getPairsWellWith,
  getGiftPicksForOccasion,
  formatProductSize,
  getGiftFinderMatches,
  HOME_MORE_GIFTS_IDS,
  getFeaturedOrderedCatalog,
  VALENTINES_FOR_HER_IDS,
  VALENTINES_FOR_COUPLES_IDS,
  VALENTINES_FOR_HIM_IDS,
} from '../src/route-content.mjs';
import {
  getProductImage,
  getProductAltText,
  getGalleryItems,
  isFixedPrice,
  CATEGORY_SINGULAR,
} from '../src/product-cards.mjs';
import { getSizeDiagramSvg } from '../src/product-size-diagram.mjs';
import { PHOTO_COLOUR, NOTE_CARD_INCLUDED_IDS, NAME_BOX_IDS, getColourSwatchesHtml, getColourHint, buildProductWhatsAppMessage, buildProductWhatsAppUrl } from '../src/product-colours.mjs';
import { renderCollectionProductsHtml, getResponsiveWebpSrcset, getProductCardMarkup } from '../src/product-cards-build.mjs';
import { generateSitemapXml, generateLlmsFullTxt } from '../src/sitemap-generator.mjs';
import { generateGoogleMerchantXml } from '../src/merchant-feed-generator.mjs';
import { fillOrderPlaceholders } from '../src/order-steps.mjs';
import { fillWorkshopPlaceholders } from '../src/workshop.mjs';
import { getSiteFooterHtml } from '../src/site-footer.mjs';
import { getAllBlogPosts, generateBlogIndexHtml, generateBlogPostHtml } from '../src/blog-engine.mjs';
import { trimIconSpriteToUsed } from '../src/icons.mjs';
import { stringifyJsonLd } from '../src/json-ld.mjs';

const DIST_DIR = path.resolve('dist');
const PUBLIC_DIR = path.resolve('public');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');
const CATALOG_PATH = path.resolve('src/catalog.json');
const hasPublicWebp = (relPath) => existsSync(path.join(PUBLIC_DIR, String(relPath || '').replace(/^\/+/, '')));
const fullCatalog = JSON.parse(await readFile(CATALOG_PATH, 'utf8'));
// Hidden products ("hidden": true) get no page, no sitemap/feed/llms entry, and are dropped from
// every list (category, occasion, gift picks, pairs-well-with, JSON-LD, product count) - all of
// which read from `catalog` below. Their old /products/{id} URL instead 301s to its category page
// (npm run redirects:sync writes that into vercel.json); see scripts/sync-hidden-redirects.mjs.
const catalog = fullCatalog.filter((p) => !p.hidden);
const preRenderedProductsHtml = renderCollectionProductsHtml(getFeaturedOrderedCatalog(catalog));

const OCCASION_GRID_MAP = {
  'screen-anniversary-gifts': 'anniversary-product-grid',
  'screen-valentines-day-gifts': 'valentines-product-grid',
  'screen-send-gifts-to-kerala': 'send-kerala-product-grid',
  'screen-crochet-gifts-kerala': 'kerala-gifts-product-grid',
  'screen-eid-gifts': 'eid-product-grid',
  'screen-vishu-gifts': 'vishu-product-grid',
  'screen-mothers-day-gifts': 'mothers-day-product-grid',
  'screen-diwali-gifts': 'diwali-product-grid',
  'screen-onam-gifts': 'onam-product-grid',
  'screen-raksha-bandhan-gifts': 'raksha-bandhan-product-grid',
  'screen-friendship-day-gifts': 'friendship-day-product-grid',
  'screen-fathers-day-gifts': 'fathers-day-product-grid',
  'screen-birthday-gifts': 'birthday-product-grid',
  'screen-baby-shower-gifts': 'baby-shower-product-grid',
  'screen-return-gifts': 'return-gifts-product-grid',
};

const CATEGORY_GRID_MAP = {
  'screen-crochet-bouquets': 'crochet-bouquets-product-grid',
  'screen-crochet-plushies': 'crochet-plushies-product-grid',
  'screen-crochet-keychains': 'crochet-keychains-product-grid',
  'screen-crochet-baby-gifts': 'crochet-baby-gifts-product-grid',
  'screen-crochet-accessories': 'crochet-accessories-product-grid',
  'screen-crochet-home-decor': 'crochet-home-decor-product-grid',
  'screen-crochet-gift-combos': 'crochet-gift-combos-product-grid',
};

function injectPreRenderedProducts(html) {
  const pattern = /(<div\b[^>]*\bid=["']collection-product-grid["'][^>]*>)([\s\S]*?)(<\/div>)/i;
  if (!pattern.test(html)) {
    throw new Error('Could not find #collection-product-grid in HTML.');
  }
  let next = html.replace(pattern, `$1\n${preRenderedProductsHtml}\n$3`);

  // Valentine's "For her" / "For couples" / "For him" card grids (step 5, 23 Dec 2026; "For him"
  // added step 6, 24 Dec 2026) - a one-off, since only this occasion page splits its products
  // into drawn groups instead of one flat grid.
  for (const [gridId, ids] of Object.entries({
    'valentines-for-her-grid': VALENTINES_FOR_HER_IDS,
    'valentines-for-couples-grid': VALENTINES_FOR_COUPLES_IDS,
    'valentines-for-him-grid': VALENTINES_FOR_HIM_IDS,
  })) {
    const groupCatalog = ids.map((id) => catalog.find((p) => p.id === id)).filter(Boolean);
    const groupHtml = renderCollectionProductsHtml(groupCatalog);
    const groupPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${gridId}["'][^>]*>)([\\s\\S]*?)(<\\/div>)`, 'i');
    if (groupPattern.test(next)) {
      next = next.replace(groupPattern, `$1\n${groupHtml}\n$3`);
    }
  }

  for (const [screenId, gridId] of Object.entries(OCCASION_GRID_MAP)) {
    const productIds = OCCASION_PRODUCTS[screenId];
    if (!productIds) continue;
    const occasionCatalog = catalog.filter((p) => productIds.includes(p.id));
    const occasionHtml = renderCollectionProductsHtml(occasionCatalog);
    const gridPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${gridId}["'][^>]*>)([\\s\\S]*?)(<\\/div>)`, 'i');
    if (gridPattern.test(next)) {
      next = next.replace(gridPattern, `$1\n${occasionHtml}\n$3`);
    }

    const giftPicksId = gridId.replace(/-product-grid$/, '-gift-picks');
    const giftPicks = getGiftPicksForOccasion(screenId, catalog);
    if (giftPicks.length === 0) continue;
    const giftPicksHtml = renderCollectionProductsHtml(giftPicks);
    const giftPicksPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${giftPicksId}["'][^>]*>)([\\s\\S]*?)(<\\/div>)`, 'i');
    if (giftPicksPattern.test(next)) {
      next = next.replace(giftPicksPattern, `$1\n${giftPicksHtml}\n$3`);
    }
  }

  for (const [screenId, gridId] of Object.entries(CATEGORY_GRID_MAP)) {
    const categoryId = CATEGORY_PAGES[screenId];
    if (!categoryId) continue;
    const categoryCatalog = catalog.filter((p) => p.category === categoryId);
    let categoryHtml = renderCollectionProductsHtml(categoryCatalog);
    // Bouquets step 5 fix (23 Dec 2026): the last card, Custom Premium Bouquet, shows full-width
    // on phones, as drawn. app.js's renderCategoryLandingGrid does the same thing at runtime.
    if (screenId === 'screen-crochet-bouquets') {
      categoryHtml = categoryHtml.replace(
        /(<article data-product-id="custom-premium-bouquet"[^>]*\bclass=")/,
        '$1bc-wide ',
      );
    }
    const gridPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${gridId}["'][^>]*>)([\\s\\S]*?)(<\\/div>)`, 'i');
    if (gridPattern.test(next)) {
      next = next.replace(gridPattern, `$1\n${categoryHtml}\n$3`);
    }
  }

  // /cart's two fixed grids (step 6, 24 Dec 2026): "You may like" (the empty-cart fallback,
  // same products as app.js's renderPageEmptyCart) and "Small gifts to add" (same products as
  // its small-gifts fill in renderCart). Both are JS-rendered at runtime regardless, but the
  // static build should carry the same cards and links, not an empty grid.
  for (const [gridId, ids] of Object.entries({
    'cart-empty-picks-grid': ['single-crochet-rose', 'bunny-plushie', 'strawberry-keychain', 'couple-bouquet-combo'],
    'cart-small-gifts-grid': ['heart-keychain', 'crochet-bow-clip', 'crochet-bracelet', 'strawberry-keychain'],
  })) {
    const picks = ids.map((id) => catalog.find((p) => p.id === id)).filter(Boolean);
    const picksHtml = picks.map((p) => getProductCardMarkup(p, { withAddButton: true })).join('\n');
    const gridPattern = new RegExp(`(<div\\b[^>]*\\bid=["']${gridId}["'][^>]*>)([\\s\\S]*?)(<\\/div>)`, 'i');
    if (gridPattern.test(next)) {
      next = next.replace(gridPattern, `$1\n${picksHtml}\n$3`);
    }
  }

  return next;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeHtml(value) {
  return String(value)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function stripTags(value) {
  return decodeHtml(String(value).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function stripIconText(value) {
  return String(value)
    .replace(/\b(?:expand_more|keyboard_arrow_\w+|chevron_\w+|chevron)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function replaceOne(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`Could not find ${label} in built HTML.`);
  }
  return html.replace(pattern, replacement);
}

function removeRouteSchema(html) {
  const pattern = new RegExp(
    String.raw`\s*<script\b(?=[^>]*\bid=["']${ROUTE_SCHEMA_ID}["'])(?=[^>]*\btype=["']application/ld\+json["'])[^>]*>[\s\S]*?<\/script>`,
    'i',
  );
  return html.replace(pattern, '');
}

function updateMetadata(html, metadata) {
  const title = escapeHtml(metadata.title);
  const description = escapeHtml(metadata.description);
  const canonical = escapeHtml(metadata.canonical);

  let next = removeRouteSchema(html);
  next = replaceOne(next, /<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`, 'title');
  next = replaceOne(
    next,
    /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="description" content="${description}">`,
    'meta description',
  );
  next = replaceOne(
    next,
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${canonical}">`,
    'canonical link',
  );
  next = next.replace(
    /<link\s+rel=["']alternate["']\s+hreflang=["']en-IN["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="alternate" hreflang="en-IN" href="${canonical}">`,
  );
  next = next.replace(
    /<link\s+rel=["']alternate["']\s+hreflang=["']x-default["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="alternate" hreflang="x-default" href="${canonical}">`,
  );
  next = replaceOne(
    next,
    /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:url" content="${canonical}">`,
    'og:url',
  );
  next = replaceOne(
    next,
    /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:title" content="${title}">`,
    'og:title',
  );
  next = replaceOne(
    next,
    /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:description" content="${description}">`,
    'og:description',
  );
  next = replaceOne(
    next,
    /<meta\s+property=["']twitter:url["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="twitter:url" content="${canonical}">`,
    'twitter:url',
  );
  next = replaceOne(
    next,
    /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="twitter:title" content="${title}">`,
    'twitter:title',
  );
  next = replaceOne(
    next,
    /<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="twitter:description" content="${description}">`,
    'twitter:description',
  );
  if (metadata.image) {
    next = next.replace(
      /<meta\s+property=["']og:image["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(metadata.image)}">`,
    );
    next = next.replace(
      /<meta\s+name=["']twitter:image["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(metadata.image)}">`,
    );
  }
  next = next.replace(/\s*<meta\s+property=["']product:[^"']+["'][^>]*>/gi, '');
  const ogType = metadata.isProduct ? 'product' : 'website';
  let ogTypeMarkup = `<meta property="og:type" content="${ogType}">`;
  if (metadata.isProduct) {
    const productTags = [
      `    <meta property="product:price:amount" content="${metadata.price}">`,
      `    <meta property="product:price:currency" content="INR">`,
      `    <meta property="product:availability" content="${escapeHtml(metadata.availability || 'in stock')}">`,
      `    <meta property="product:condition" content="new">`,
      `    <meta property="product:retailer_item_id" content="${escapeHtml(metadata.id)}">`,
      `    <meta property="product:brand" content="BloomyCocoon">`,
      `    <meta property="product:category" content="${escapeHtml(metadata.category)}">`,
    ].join('\n');
    ogTypeMarkup += `\n${productTags}`;
  }
  next = next.replace(
    /<meta\s+property=["']og:type["']\s+content=["'][^"']*["']\s*\/?>/i,
    ogTypeMarkup,
  );
  if (metadata.robots) {
    next = next.replace(
      /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta name="robots" content="${escapeHtml(metadata.robots)}">`,
    );
  }
  return next;
}

function isolateScreen(html, activeScreenId) {
  const screenBounds = [];
  const regex = /<section\b[^>]*\bid=["'](screen-[^"']+)["'][^>]*>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const id = match[1];
    const start = match.index;
    let depth = 0;
    const tagRegex = /<\/?section\b[^>]*>/gi;
    tagRegex.lastIndex = start;
    let tagMatch;
    let end = -1;
    while ((tagMatch = tagRegex.exec(html)) !== null) {
      if (tagMatch[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          end = tagMatch.index + tagMatch[0].length;
          break;
        }
      } else {
        depth++;
      }
    }
    if (end > start) {
      screenBounds.push({ id, start, end });
    }
  }

  screenBounds.sort((a, b) => b.start - a.start);

  let next = html;
  for (const screen of screenBounds) {
    if (screen.id !== activeScreenId) {
      next = next.slice(0, screen.start) + next.slice(screen.end);
    } else {
      const screenChunk = next.slice(screen.start, screen.end);
      const updatedChunk = screenChunk.replace(
        /(<section\b[^>]*\bclass=["'])([^"']*)(["'][^>]*>)/i,
        (m, prefix, classList, suffix) => {
          const classes = classList
            .split(/\s+/)
            .filter(Boolean)
            .filter((c) => c !== 'hidden' && c !== 'active');
          classes.push('active');
          return `${prefix}${classes.join(' ')}${suffix}`;
        }
      );
      next = next.slice(0, screen.start) + updatedChunk + next.slice(screen.end);
    }
  }

  return next;
}

function restoreFaqFocusOutline(html) {
  return html.replace(
    /(<summary\b[^>]*\bclass=["'][^"']*)\s+focus:outline-none\b/gi,
    '$1',
  );
}

function extractFaqItems(html) {
  const items = [];
  const faqPattern = /<details\b[^>]*class=["'][^"']*\bfaq-details\b[^"']*["'][^>]*>([\s\S]*?)<\/details>/gi;
  for (const match of html.matchAll(faqPattern)) {
    const detailsHtml = match[1];
    const summaryMatch = detailsHtml.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    const answerMatch = detailsHtml.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    const question = summaryMatch ? stripTags(stripIconText(summaryMatch[1])) : '';
    const answer = answerMatch ? stripTags(answerMatch[1]) : '';
    if (!question || !answer) continue;
    items.push({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    });
  }
  return items;
}

function extractFaqItemsForScreen(html, screenId) {
  const screenStart = html.indexOf(`id="${screenId}"`);
  if (screenStart === -1) return [];
  const nextScreen = html.indexOf('<section class="screen', screenStart + 1);
  const screenChunk = nextScreen !== -1 ? html.slice(screenStart, nextScreen) : html.slice(screenStart);
  return extractFaqItems(screenChunk);
}

function insertRouteSchema(html, screenId, baseHtml) {
  const route = ROUTE_CONTENT[screenId];
  const faqItems = extractFaqItemsForScreen(baseHtml, screenId);
  if (route.schemaType === 'FAQPage' && faqItems.length === 0) {
    throw new Error('Could not extract visible FAQ items from built HTML.');
  }

  const schema = {
    '@context': 'https://schema.org',
    '@graph': getRouteSchemaGraph(screenId, { faqItems, products: catalog, hasWebp: hasPublicWebp }),
  };
  const script = [
    `    <script type="application/ld+json" id="${ROUTE_SCHEMA_ID}">`,
    stringifyJsonLd(schema)
      .split('\n')
      .map((line) => `    ${line}`)
      .join('\n'),
    '    </script>',
  ].join('\n');

  return replaceOne(html, /<\/head>/i, `${script}\n</head>`, 'closing head tag');
}

async function writeRouteHtml(baseHtml, screenId) {
  const route = ROUTE_CONTENT[screenId];
  const metadataOptions = { hasFile: hasPublicWebp, ...(screenId === 'screen-collection' ? { productCount: catalog.length } : {}) };
  const routeHtml = insertRouteSchema(
    updateMetadata(ensureUnifiedFooter(isolateScreen(baseHtml, screenId)), getRouteMetadata(screenId, metadataOptions)),
    screenId,
    baseHtml,
  );
  const outputDir = path.join(DIST_DIR, route.outputDir);
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, 'index.html'), trimIconSpriteToUsed(routeHtml));
}

function injectProductDetail(html, product, catalog) {
  const image = getProductImage(product);
  const webpSrcset = getResponsiveWebpSrcset(image);
  const safePrice = Number(product.startingPrice) || 149;
  // Shown to the visitor, so ₹1,199 and not ₹1199. JSON-LD, meta tags, the feed and the
  // data attributes keep the plain number.
  const priceText = `Starting from ₹${safePrice.toLocaleString('en-IN')}`;
  const categoryLabel = getCategoryLabel(product.category);
  const categoryPath = getCategoryPath(product.category);
  const waOptions = { name: product.name, price: safePrice, colour: PHOTO_COLOUR, noteCard: false };
  const waUrl = buildProductWhatsAppUrl(waOptions);

  // Find 4 related products
  // Same-category products, starting after the current one and wrapping, so every product is linked from its neighbours.
  const categoryList = catalog.filter((p) => p.category === product.category);
  const categoryIndex = categoryList.findIndex((p) => p.id === product.id);
  const sameCategory = [...categoryList.slice(categoryIndex + 1), ...categoryList.slice(0, categoryIndex)];
  const otherCategory = catalog.filter((p) => p.id !== product.id && p.category !== product.category);
  const relatedProducts = [...sameCategory, ...otherCategory].slice(0, 4);
  const relatedHtml = renderCollectionProductsHtml(relatedProducts.map((p) => ({ ...p, featured: false })));

  let next = html;

  // 1. Breadcrumbs
  const breadcrumbNav = `<nav aria-label="Breadcrumb" class="bc-crumbs" id="detail-breadcrumbs" itemscope itemtype="https://schema.org/BreadcrumbList">
                            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                                <a href="/" itemprop="item"><span itemprop="name">Home</span></a>
                                <meta itemprop="position" content="1">
                            </span>
                            <span class="bc-crumb-sep" aria-hidden="true">/</span>
                            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                                <a href="/collections" itemprop="item"><span itemprop="name">Handmade Collection</span></a>
                                <meta itemprop="position" content="2">
                            </span>
                            <span class="bc-crumb-sep" aria-hidden="true">/</span>
                            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                                <a href="${escapeHtml(categoryPath)}" id="detail-breadcrumb-cat" itemprop="item"><span itemprop="name">${escapeHtml(categoryLabel)}</span></a>
                                <meta itemprop="position" content="3">
                            </span>
                            <span class="bc-crumb-sep" aria-hidden="true">/</span>
                            <span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
                                <span id="detail-breadcrumb-name" itemprop="name" class="bc-crumb-current">${escapeHtml(product.name)}</span>
                                <meta itemprop="position" content="4">
                            </span>
                        </nav>`;
  next = replaceOne(next, /<nav\b[^>]*\bid=["']detail-breadcrumbs["'][^>]*>[\s\S]*?<\/nav>/i, breadcrumbNav, 'product breadcrumbs');

  // 2. Picture / Gallery (P5-1a: optional catalog.json "gallery", main image is always slide 1).
  // Each photo is a button, so tapping it or reaching it with the keyboard opens the large view.
  const galleryItems = getGalleryItems(product);
  const hasGallery = galleryItems.length > 1;

  const slidesHtml = galleryItems.map((item, i) => {
    const itemSrcset = i === 0 ? webpSrcset : getResponsiveWebpSrcset(item.image);
    const itemWebpFull = `/${item.image.replace(/^\//, '').replace(/\.png$/i, '.webp')}`;
    const pictureIdAttr = i === 0 ? ' id="detail-product-picture"' : '';
    const imgIdAttr = i === 0 ? ' id="detail-product-img"' : '';
    const loadingAttrs = i === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    return `<div class="bc-gallery-slide" data-gallery-slide="${i}">
                                    <button type="button" class="bc-gallery-zoom" onclick="openProductLightbox(undefined, undefined, this)" aria-label="See this photo larger">
                                        <picture${pictureIdAttr} class="contents">
                                            <source srcset="${escapeHtml(itemSrcset)}" sizes="(min-width: 820px) 50vw, 100vw" type="image/webp">
                                            <img${imgIdAttr} src="${escapeHtml(itemWebpFull)}" alt="${escapeHtml(item.alt)}" width="600" height="450" ${loadingAttrs} decoding="async">
                                        </picture>
                                    </button>
                                </div>`;
  }).join('\n');
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-gallery-track["'][^>]*>)[\s\S]*?(<\/div>\s*<button\b[^>]*\bid=["']detail-gallery-prev["'])/i,
    `$1\n${slidesHtml}\n                            $2`,
    'product gallery track',
  );

  // 2a. Gallery nav controls (prev/next, count) - shown only when there is more than one photo
  const navClass = (side) => `bc-gallery-nav bc-gallery-${side}${hasGallery ? '' : ' hidden'}`;
  next = replaceOne(
    next,
    /<button\b[^>]*\bid=["']detail-gallery-prev["'][^>]*>/i,
    `<button type="button" id="detail-gallery-prev" class="${navClass('prev')}" aria-label="Previous photo">`,
    'gallery prev button',
  );
  next = replaceOne(
    next,
    /<button\b[^>]*\bid=["']detail-gallery-next["'][^>]*>/i,
    `<button type="button" id="detail-gallery-next" class="${navClass('next')}" aria-label="Next photo">`,
    'gallery next button',
  );
  next = replaceOne(
    next,
    /<span\b[^>]*\bid=["']detail-gallery-count["'][^>]*>[\s\S]*?<\/span>/i,
    `<span id="detail-gallery-count" class="bc-gallery-count${hasGallery ? '' : ' hidden'}" aria-live="polite">${hasGallery ? `1 / ${galleryItems.length}` : ''}</span>`,
    'gallery count indicator',
  );

  // 2b. The small pictures. Plain buttons in a group, never a role="list" holding buttons.
  const thumbsHtml = hasGallery
    ? galleryItems.map((item, i) => `<button type="button" class="bc-gallery-thumb" data-gallery-thumb="${i}" aria-label="Show photo ${i + 1} of ${galleryItems.length}" aria-current="${i === 0 ? 'true' : 'false'}"><img src="${escapeHtml(`/${item.image.replace(/^\//, '').replace(/\.png$/i, '-320.webp')}`)}" alt="" width="80" height="80" loading="lazy" decoding="async"></button>`).join('')
    : '';
  next = replaceOne(
    next,
    /<div\b[^>]*\bid=["']detail-gallery-thumbs["'][^>]*>[\s\S]*?<\/div>/i,
    `<div id="detail-gallery-thumbs" class="bc-gallery-thumbs${hasGallery ? '' : ' hidden'}" role="group" aria-label="Choose a photo">${thumbsHtml}</div>`,
    'gallery thumbnail strip',
  );

  // 3. Name
  next = replaceOne(
    next,
    /(<h1\b[^>]*\bid=["']detail-product-name["'][^>]*>)[\s\S]*?(<\/h1>)/i,
    `$1${escapeHtml(product.name)}$2`,
    'product name',
  );

  // 4. Price
  next = replaceOne(
    next,
    /(<p\b[^>]*\bid=["']detail-product-price["'][^>]*>)[\s\S]*?(<\/p>)/i,
    `$1${priceText}$2`,
    'product price',
  );

  // 5. The seven colour choices. "As in the photo" is chosen at the start and shows the
  // product's own small picture instead of a colour.
  const photoThumb = `/${image.replace(/^\//, '').replace(/\.png$/i, '-320.webp')}`;
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-colours["'][^>]*>)[\s\S]*?(<\/div>)/i,
    `$1${getColourSwatchesHtml(photoThumb, PHOTO_COLOUR)}$2`,
    'product colours',
  );

  // 5a. The line under the circles. Every product page starts on "As in the photo".
  next = replaceOne(
    next,
    /(<p\b[^>]*\bid=["']detail-colour-hint["'][^>]*>)[\s\S]*?(<\/p>)/i,
    `$1${escapeHtml(getColourHint(PHOTO_COLOUR))}$2`,
    'colour hint line',
  );

  // 5b. The box for the name, on the two name products only. Hidden everywhere else, and
  // display:none keeps it off the Tab key there.
  const hasNameBox = NAME_BOX_IDS.includes(product.id);
  next = replaceOne(
    next,
    /<div\b[^>]*\bid=["']detail-name-row["'][^>]*>/i,
    `<div class="bc-name-row${hasNameBox ? '' : ' hidden'}" id="detail-name-row">`,
    'name box row',
  );

  // 5c. Products that already come with a handwritten card say so, in place of the tick box.
  const noteCardIncluded = NOTE_CARD_INCLUDED_IDS.includes(product.id);
  next = replaceOne(
    next,
    /<label\b[^>]*\bid=["']detail-note-card-row["'][^>]*>/i,
    `<label class="bc-note-row${noteCardIncluded ? ' hidden' : ''}" id="detail-note-card-row" for="detail-addon-card">`,
    'note card row',
  );
  next = replaceOne(
    next,
    /<p\b[^>]*\bid=["']detail-note-card-included["'][^>]*>/i,
    `<p class="bc-note-included${noteCardIncluded ? '' : ' hidden'}" id="detail-note-card-included">`,
    'note card included line',
  );

  // 6. "Your message to us": the same text the script builds, so it is right before the
  // script loads, and both order buttons send it.
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-wa-preview["'][^>]*>)[\s\S]*?(<\/div>)/i,
    `$1${escapeHtml(buildProductWhatsAppMessage(waOptions))}$2`,
    'WhatsApp message preview',
  );
  next = replaceOne(
    next,
    /(<a\b[^>]*\bid=["']detail-whatsapp-btn["'][^>]*\bhref=")[^"]*(")/i,
    `$1${waUrl}$2`,
    'WhatsApp order button',
  );
  next = replaceOne(
    next,
    /(<a\b[^>]*\bid=["']detail-sticky-wa-btn["'][^>]*\bhref=")[^"]*(")/i,
    `$1${waUrl}$2`,
    'order bar WhatsApp button',
  );

  // 7. Add to cart
  next = replaceOne(
    next,
    /<button\b[^>]*\bid=["']detail-add-to-cart-btn["'][^>]*>/i,
    `<button type="button" id="detail-add-to-cart-btn" data-add-to-cart="${escapeHtml(product.id)}" aria-controls="sideCart" onclick="handleDetailAddToCart()" class="bc-btn bc-add-btn">`,
    'add to cart button',
  );

  // 8. "How big is it?": the drawing, then the size as text.
  const sizeSvg = getSizeDiagramSvg(product);
  const sizeText = formatProductSize(product);
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-size-block["'])([^>]*)>/i,
    `$1 class="${sizeSvg ? '' : 'hidden'}">`,
    'size block',
  );
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-size-card["'][^>]*>)[\s\S]*?(<\/div>)/i,
    `$1${sizeSvg || ''}$2`,
    'size drawing',
  );
  next = replaceOne(
    next,
    /(<p\b[^>]*\bid=["']detail-product-size["'][^>]*>)[\s\S]*?(<\/p>)/i,
    `$1${sizeText ? `${escapeHtml(sizeText)}. Any change is agreed with you on WhatsApp.` : ''}$2`,
    'size text',
  );

  // 9. "About this <category>": the short description, then the full text from
  // content/products/<id>.md (paragraphs separated by a blank line).
  next = replaceOne(
    next,
    /(<span\b[^>]*\bid=["']detail-about-heading["'][^>]*>)[\s\S]*?(<\/span>)/i,
    `$1About this ${escapeHtml(CATEGORY_SINGULAR[product.category] || 'gift')}$2`,
    'about heading',
  );
  const longDescriptionPath = path.resolve('content/products', `${product.id}.md`);
  const longParagraphs = existsSync(longDescriptionPath)
    ? readFileSync(longDescriptionPath, 'utf8').split(/\r?\n\s*\r?\n/).map((text) => text.trim()).filter(Boolean)
    : [];
  const insideHtml = Array.isArray(product.inside) && product.inside.length > 0
    ? [
        '<p class="bc-inside-label">What\'s inside:</p>',
        `<ul class="bc-inside-list">${product.inside.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}</ul>`,
      ]
    : [];
  const aboutHtml = [
    `<p id="detail-product-desc">${escapeHtml(product.description || '')}</p>`,
    ...insideHtml,
    ...longParagraphs.map((text) => `<p>${escapeHtml(text)}</p>`),
  ].join('\n                                ');
  next = replaceOne(
    next,
    /<div\b[^>]*\bid=["']detail-about-body["'][^>]*>[\s\S]*?<\/div>/i,
    `<div id="detail-about-body" data-about-for="${escapeHtml(product.id)}">\n                                ${aboutHtml}\n                            </div>`,
    'about body',
  );

  // 10. The 3 category FAQs. The shared FAQs that used to sit above them were
  // removed in P6-2: they are on /faq, so repeating them on 71 pages only
  // duplicated text. The accordion in index.html is empty and gets filled here.
  const categoryFaqs = CATEGORY_PRODUCT_FAQS[product.category] || [];
  if (categoryFaqs.length > 0) {
    const categoryFaqHtml = categoryFaqs.map(([question, answer]) => `
                        <details class="faq-details">
                            <summary><span>${escapeHtml(question)}</span></summary>
                            <p>${escapeHtml(answer)}</p>
                        </details>`).join('');
    next = replaceOne(
      next,
      /(<div\b[^>]*\bid=["']detail-faq-accordion["'][^>]*>)([\s\S]*?)(<\/div>)/i,
      `$1${categoryFaqHtml}\n                    $3`,
      'product FAQ accordion',
    );
    next = replaceOne(
      next,
      /(<h2\b[^>]*\bid=["']detail-faq-heading["'][^>]*>)([\s\S]*?)(<\/h2>)/i,
      `$1${escapeHtml(getCategoryFaqHeading(product.category))}$3`,
      'product FAQ heading',
    );
  }

  // 11. Phone order bar
  next = replaceOne(
    next,
    /(<b\b[^>]*\bid=["']detail-sticky-name["'][^>]*>)[\s\S]*?(<\/b>)/i,
    `$1${escapeHtml(product.name)}$2`,
    'order bar name',
  );
  next = replaceOne(
    next,
    /(<span\b[^>]*\bid=["']detail-sticky-price["'][^>]*>)[\s\S]*?(<\/span>)/i,
    `$1From ₹${safePrice.toLocaleString('en-IN')}$2`,
    'order bar price',
  );

  // 12. Lightbox Image
  next = replaceOne(
    next,
    /<img\b[^>]*\bid=["']lightbox-img["'][^>]*>/i,
    `<img id="lightbox-img" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="${escapeHtml(product.name)} - Handcrafted crochet stitch detail" class="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl transition-transform duration-300" loading="lazy" decoding="async">`,
    'lightbox image',
  );

  // 13. Related products grid
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-related-products-grid["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1\n${relatedHtml}\n$3`,
    'related products grid',
  );

  // 13b. Matching occasion page links
  const matchingOccasions = getMatchingOccasions(product.id);
  const occasionLinksHtml = matchingOccasions.length > 0
    ? `<span class="bc-links-label">Also a great fit for</span><div class="bc-chip-row">${matchingOccasions.map((o) => `<a class="bc-chip" href="${escapeHtml(o.path)}">${escapeHtml(o.label)}</a>`).join('')}</div>`
    : '';
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-occasion-links["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1${occasionLinksHtml}$3`,
    'occasion links',
  );

  // 14. "Pairs well with": 2 real catalog products, never this product and never
  // one of the 4 cards in the related-products grid below.
  const pairsWith = getPairsWellWith(product.id, catalog);
  const pairsHtml = pairsWith.length === 2
    ? `<span class="bc-links-label">Pairs well with</span><div class="bc-chip-row">${pairsWith.map((p) => `<a class="bc-chip" href="/products/${escapeHtml(p.id)}">${escapeHtml(p.name)}</a>`).join('')}</div>`
    : '';
  next = replaceOne(
    next,
    /(<div\b[^>]*\bid=["']detail-pairs-with["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1${pairsHtml}$3`,
    'pairs well with',
  );

  return next;
}

// The one site footer (src/site-footer.mjs). "Gift guides" lists the newest posts, so a new
// post in content/blog appears in the footer of every page without another edit here.
const UNIFIED_FOOTER_HTML = getSiteFooterHtml({ guidePosts: (await getAllBlogPosts()).slice(0, 8).map(({ slug, title }) => ({ slug, title })) });

function ensureUnifiedFooter(html) {
  return html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, UNIFIED_FOOTER_HTML);
}

function insertProductSchema(html, product, baseHtml) {
  const faqItems = extractFaqItemsForScreen(baseHtml, 'screen-product-detail');
  const schema = {
    '@context': 'https://schema.org',
    '@graph': getProductSchemaGraph(product, { faqItems, hasWebp: hasPublicWebp }),
  };
  const script = [
    `    <script type="application/ld+json" id="${ROUTE_SCHEMA_ID}">`,
    stringifyJsonLd(schema)
      .split('\n')
      .map((line) => `    ${line}`)
      .join('\n'),
    '    </script>',
  ].join('\n');

  return replaceOne(html, /<\/head>/i, `${script}\n</head>`, 'closing head tag');
}

function injectHomeHeroPreload(html) {
  const heroMatch = html.match(
    /<img\b[^>]*\bsrc=["']\/images\/scene\/tulip-bouquet\.webp["'][^>]*>/i
  );
  if (!heroMatch) return html;
  const tag = heroMatch[0];
  const srcsetMatch = tag.match(/\bsrcset=["']([^"']*)["']/i);
  const sizesMatch = tag.match(/\bsizes=["']([^"']*)["']/i);
  if (!srcsetMatch || !sizesMatch) return html;
  const preloadTag = `    <link rel="preload" as="image" imagesrcset="${escapeHtml(srcsetMatch[1])}" imagesizes="${escapeHtml(sizesMatch[1])}" fetchpriority="high">`;
  return replaceOne(html, /<\/head>/i, `${preloadTag}\n</head>`, 'closing head tag for hero preload');
}

async function writeProductHtml(baseHtml, product, catalog) {
  const metadata = getProductRouteMetadata(product, { hasFile: hasPublicWebp });
  metadata.isProduct = true;
  const detailHtml = injectProductDetail(baseHtml, product, catalog);
  const initialHtml = ensureUnifiedFooter(isolateScreen(detailHtml, 'screen-product-detail'));
  const metaHtml = updateMetadata(initialHtml, metadata);
  const finalHtml = insertProductSchema(metaHtml, product, detailHtml);
  const outputDir = path.join(DIST_DIR, 'products', product.id);
  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, 'index.html'), trimIconSpriteToUsed(finalHtml));
}

// {{FROM_PRICE:product-id}} becomes "₹<startingPrice>", {{CATEGORY_COUNT:category-id}} and
// {{CATEGORY_MIN_PRICE:category-id}} become that category's visible product count and lowest
// starting price, {{CATALOG_COUNT}} and {{CATALOG_MIN_PRICE}} are the same across the whole
// catalog - all from src/catalog.json, so prices and gift counts written into page copy never
// drift from the catalog. An unknown or hidden id fails the build.
function fillCatalogPlaceholders(html) {
  return html
    .replace(/\{\{FROM_PRICE:([a-z0-9-]+)\}\}/g, (_, id) => {
      const product = catalog.find((p) => p.id === id);
      if (!product) throw new Error(`index.html uses {{FROM_PRICE:${id}}} but no visible catalog product has that id`);
      return `₹${Number(product.startingPrice).toLocaleString('en-IN')}`;
    })
    .replace(/\{\{CATEGORY_COUNT:([a-z0-9-]+)\}\}/g, (_, categoryId) => {
      const count = catalog.filter((p) => p.category === categoryId).length;
      if (count === 0) throw new Error(`index.html uses {{CATEGORY_COUNT:${categoryId}}} but no visible catalog product has that category`);
      return String(count);
    })
    .replace(/\{\{CATEGORY_MIN_PRICE:([a-z0-9-]+)\}\}/g, (_, categoryId) => {
      const prices = catalog.filter((p) => p.category === categoryId).map((p) => Number(p.startingPrice));
      if (prices.length === 0) throw new Error(`index.html uses {{CATEGORY_MIN_PRICE:${categoryId}}} but no visible catalog product has that category`);
      return `₹${Math.min(...prices).toLocaleString('en-IN')}`;
    })
    .replace(/\{\{CATALOG_MIN_PRICE\}\}/g, () => `₹${Math.min(...catalog.map((p) => Number(p.startingPrice))).toLocaleString('en-IN')}`)
    .replace(/\{\{CATALOG_COUNT\}\}/g, () => String(catalog.length));
}

// Home page gift finder (step 3): the default state ("my partner", "at any price") rendered
// into the static HTML, so the page never ships empty and never jumps when app.js hydrates it.
function injectHomeGiftFinder(html) {
  const defaultMatches = getGiftFinderMatches('partner', 99999, catalog);
  return replaceOne(
    html,
    /(<div\b[^>]*\bid=["']gift-finder-grid["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1\n${renderCollectionProductsHtml(defaultMatches)}\n$3`,
    'gift finder default grid',
  );
}

// Home page "More gifts": plain cards for the pre-redesign home page's product links that are
// not in any of the new sections (step-3-home.md item 5).
function injectHomeMoreGifts(html) {
  const moreGifts = HOME_MORE_GIFTS_IDS.map((id) => {
    const product = catalog.find((p) => p.id === id);
    if (!product) throw new Error(`HOME_MORE_GIFTS_IDS has "${id}" but no visible catalog product has that id`);
    return product;
  });
  return replaceOne(
    html,
    /(<div\b[^>]*\bid=["']home-more-gifts-grid["'][^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1\n${renderCollectionProductsHtml(moreGifts)}\n$3`,
    'home more-gifts grid',
  );
}

const rawBaseHtml = fillCatalogPlaceholders(restoreFaqFocusOutline(await readFile(INDEX_PATH, 'utf8')));
const baseHtml = injectHomeMoreGifts(injectHomeGiftFinder(fillWorkshopPlaceholders(fillOrderPlaceholders(injectPreRenderedProducts(rawBaseHtml)))));
await writeFile(
  INDEX_PATH,
  trimIconSpriteToUsed(
    injectHomeHeroPreload(
      insertRouteSchema(
        updateMetadata(ensureUnifiedFooter(isolateScreen(baseHtml, 'screen-home')), getRouteMetadata('screen-home')),
        'screen-home',
        baseHtml,
      ),
    ),
  ),
);

for (const screenId of STATIC_ROUTE_SCREEN_IDS) {
  await writeRouteHtml(baseHtml, screenId);
}

console.log(`Generated route HTML for ${STATIC_ROUTE_SCREEN_IDS.map((screenId) => ROUTE_CONTENT[screenId].path).join(', ')}`);

for (const product of catalog) {
  await writeProductHtml(baseHtml, product, catalog);
}
console.log(`Generated route HTML for ${catalog.length} standalone product pages under /products/`);

async function writeBlogPages(baseHtml) {
  const posts = await getAllBlogPosts();
  const blogDir = path.join(DIST_DIR, 'blog');
  await mkdir(blogDir, { recursive: true });

  const blogIndexHtml = generateBlogIndexHtml({
    baseHtml,
    posts,
    unifiedFooterHtml: UNIFIED_FOOTER_HTML,
  });
  await writeFile(path.join(blogDir, 'index.html'), trimIconSpriteToUsed(blogIndexHtml));

  for (const post of posts) {
    const postDir = path.join(blogDir, post.slug);
    await mkdir(postDir, { recursive: true });
    const postHtml = generateBlogPostHtml({
      baseHtml,
      post,
      allPosts: posts,
      unifiedFooterHtml: UNIFIED_FOOTER_HTML,
      catalog,
    });
    await writeFile(path.join(postDir, 'index.html'), trimIconSpriteToUsed(postHtml));
  }

  console.log(`Generated route HTML for /blog and ${posts.length} blog posts`);
  return posts;
}

const blogPosts = await writeBlogPages(baseHtml);

// Generate sitemap.xml with image entries
const sitemapXml = generateSitemapXml(catalog, undefined, blogPosts);
await writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml);
await writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);
console.log('Generated sitemap.xml with product image entries');

// Generate llms-full.txt with complete catalog
let baseLlms = await readFile(path.join(PUBLIC_DIR, 'llms.txt'), 'utf8');
// Keeps the "Complete N-Product Catalog" line in llms.txt in sync with the catalog, whatever N
// currently reads, so it never drifts when a product is added, removed or hidden.
const syncedBaseLlms = baseLlms.replace(/Complete \d+-Product Catalog/, `Complete ${catalog.length}-Product Catalog`);
if (syncedBaseLlms !== baseLlms) {
  await writeFile(path.join(PUBLIC_DIR, 'llms.txt'), syncedBaseLlms);
  console.log(`Updated product count in llms.txt to ${catalog.length}`);
  baseLlms = syncedBaseLlms;
}
const llmsFullTxt = generateLlmsFullTxt(catalog, baseLlms);
await writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt);
await writeFile(path.join(DIST_DIR, 'llms-full.txt'), llmsFullTxt);
console.log(`Generated llms-full.txt with ${catalog.length} catalog products`);

// Generate Google Merchant Centre XML feed (P3-8 test set: fixedPrice products only)
const merchantXml = generateGoogleMerchantXml(catalog, new Date(), { hasFile: hasPublicWebp });
await writeFile(path.join(PUBLIC_DIR, 'google-merchant-feed.xml'), merchantXml);
await writeFile(path.join(DIST_DIR, 'google-merchant-feed.xml'), merchantXml);
const feedItemCount = catalog.filter(isFixedPrice).length;
console.log(`Generated google-merchant-feed.xml for ${feedItemCount} catalog products`);
