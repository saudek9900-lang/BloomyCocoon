import { isFixedPrice, getGalleryItems } from './product-cards.mjs';

const SITE_ORIGIN = 'https://www.bloomycocoon.com';
const FEED_PREORDER_LEAD_DAYS = 14;

const GOOGLE_PRODUCT_CATEGORIES = {
  bouquets: 'Home & Garden > Decor > Artificial Flora',
  plushies: 'Toys & Games > Toys > Stuffed Animals',
  keychains: 'Apparel & Accessories > Handbag & Wallet Accessories > Keychains',
  'baby-gifts': 'Baby & Toddler > Baby Toys & Activity Equipment',
  accessories: 'Apparel & Accessories > Clothing Accessories',
  'home-decor': 'Home & Garden > Decor',
  'gift-combos': 'Home & Garden > Decor > Artificial Flora',
};

const CATEGORY_LABELS = {
  bouquets: 'Bouquets',
  plushies: 'Plushies',
  keychains: 'Keychains',
  'baby-gifts': 'Baby Gifts',
  accessories: 'Accessories',
  'home-decor': 'Home & Decor',
  'gift-combos': 'Gift Combos',
};

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ISO 8601 date-time with a fixed +05:30 (IST) offset, `leadDays` after
// `buildDate`. Computed from the build date so nothing is hard-coded.
function formatAvailabilityDate(buildDate, leadDays) {
  const future = new Date(buildDate.getTime() + leadDays * 24 * 60 * 60 * 1000);
  const istMillis = future.getTime() + (5 * 60 + 30) * 60 * 1000;
  const ist = new Date(istMillis);
  const pad = (n) => String(n).padStart(2, '0');
  const y = ist.getUTCFullYear();
  const m = pad(ist.getUTCMonth() + 1);
  const d = pad(ist.getUTCDate());
  return `${y}-${m}-${d}T00:00:00+05:30`;
}

export function generateGoogleMerchantXml(catalog, buildDate = new Date(), { hasFile = null } = {}) {
  const availabilityDate = formatAvailabilityDate(buildDate, FEED_PREORDER_LEAD_DAYS);
  const feedItems = catalog.filter(isFixedPrice);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n';
  xml += '  <channel>\n';
  xml += '    <title>BloomyCocoon Handmade Crochet Gifts</title>\n';
  xml += `    <link>${SITE_ORIGIN}</link>\n`;
  xml += '    <description>Handcrafted crochet bouquets, amigurumi plushies, keychains, and custom gifts made slowly in Kerala. Pan-India delivery.</description>\n';

  for (const product of feedItems) {
    const safePrice = Number(product.startingPrice) || 149;
    const priceFormatted = `${safePrice}.00 INR`;
    const productUrl = `${SITE_ORIGIN}/products/${product.id}`;
    // Owner decision, 17 Dec 2026: image_link is a small JPEG, not the multi-MB
    // PNG. Every feed item is fixedPrice, so the <name>-feed.jpg (1200x1200,
    // scripts/generate-social-jpegs.mjs) sibling is expected to exist; falls
    // back to the PNG if it hasn't been generated yet for a given product.
    const rawImage = product.image || 'images/hero_crochet_scene.png';
    const feedImageRel = rawImage.replace(/\.png$/i, '-feed.jpg');
    const canUseFeedJpg = typeof hasFile === 'function' ? hasFile(feedImageRel) : feedImageRel !== rawImage;
    const imageUrl = `${SITE_ORIGIN}/${canUseFeedJpg ? feedImageRel : rawImage}`;
    // P5-1a: extra catalog.json "gallery" photos (PNG), if any, as additional_image_link.
    const additionalImageUrls = getGalleryItems(product).slice(1).map((item) => `${SITE_ORIGIN}${item.image}`);
    const googleCategory = GOOGLE_PRODUCT_CATEGORIES[product.category] || 'Home & Garden > Decor > Artificial Flora';
    const categoryLabel = CATEGORY_LABELS[product.category] || 'Handmade Gift';
    const cleanDesc = (product.description || '').trim();
    const fullDesc = `${cleanDesc} Handmade to order in Kerala. Custom colours and personalised options available on WhatsApp.`;
    const productTitle = `${product.name} - Handmade Crochet ${categoryLabel}`;

    xml += '    <item>\n';
    xml += `      <g:id>${escapeXml(product.id)}</g:id>\n`;
    xml += `      <g:title>${escapeXml(productTitle)}</g:title>\n`;
    xml += `      <g:description>${escapeXml(fullDesc)}</g:description>\n`;
    xml += `      <g:link>${escapeXml(productUrl)}</g:link>\n`;
    xml += `      <g:image_link>${escapeXml(imageUrl)}</g:image_link>\n`;
    for (const url of additionalImageUrls) {
      xml += `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>\n`;
    }
    xml += '      <g:condition>new</g:condition>\n';
    xml += '      <g:availability>preorder</g:availability>\n';
    xml += `      <g:availability_date>${availabilityDate}</g:availability_date>\n`;
    xml += `      <g:price>${priceFormatted}</g:price>\n`;
    xml += '      <g:brand>BloomyCocoon</g:brand>\n';
    xml += `      <g:mpn>${escapeXml(product.id)}</g:mpn>\n`;
    xml += '      <g:identifier_exists>no</g:identifier_exists>\n';
    xml += '      <g:custom_label_0>Handmade in Kerala</g:custom_label_0>\n';
    xml += `      <g:google_product_category>${escapeXml(googleCategory)}</g:google_product_category>\n`;
    xml += `      <g:product_type>${escapeXml(`Handmade Crochet > ${categoryLabel}`)}</g:product_type>\n`;
    xml += '    </item>\n';
  }

  xml += '  </channel>\n';
  xml += '</rss>\n';
  return xml;
}
