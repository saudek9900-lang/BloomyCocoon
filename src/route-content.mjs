import { isFixedPrice, getGalleryItems } from './product-cards.mjs';
import { WHATSAPP_URL } from './site-footer.mjs';
import { getWorkshopRouteMeta } from './workshop.mjs';

// /workshops gets its title and description from content/workshop.json, which Saud edits in the
// editor (admin/). Everything else on this page stays as it is written below.
const WORKSHOP_ROUTE_META = getWorkshopRouteMeta();

export const SITE_ORIGIN = 'https://www.bloomycocoon.com';
export const CANONICAL_URL = `${SITE_ORIGIN}/`;
export const ROUTE_SCHEMA_ID = 'catalog-faq-schema';

export const ENTITY_DESCRIPTION = 'BloomyCocoon is a handmade crochet gifting brand from Mampad, Malappuram, Kerala, India, offering custom crochet bouquets, plushies, keychains, accessories, home decor, and personalised handmade gifts through WhatsApp-based ordering.';
export const PAYMENT_DESCRIPTION = '50% advance by UPI or Google Pay once your order is confirmed on WhatsApp. Balance after you approve the photos, before dispatch.';
export const FINAL_PRICE_NOTE = 'Final price may vary based on size, colour, custom name, flowers, and delivery. Final price is confirmed on WhatsApp.';

export const ROUTE_CONTENT = {
  'screen-home': {
    path: '/',
    outputDir: '',
    title: 'Handmade Crochet Gifts in Kerala & India | BloomyCocoon',
    description: 'Handmade crochet gifts from Mampad, Kerala: bouquets, plushies, keychains and baby gifts. Custom orders on WhatsApp, delivered across Kerala and India.',
    schemaType: 'WebPage',
    breadcrumbName: 'Home',
  },
  'screen-collection': {
    path: '/collections',
    outputDir: 'collections',
    title: 'Crochet Bouquets, Plushies & Keychains | BloomyCocoon',
    description: 'Browse {{PRODUCT_COUNT}} handmade crochet bouquets, plushies, keychains, baby gifts, accessories and home decor from BloomyCocoon. Custom orders across India.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Handmade Collection',
  },
  'screen-custom-orders': {
    path: '/custom-order',
    outputDir: 'custom-order',
    title: 'Custom Crochet Gifts in Kerala | BloomyCocoon',
    description: 'Create custom crochet bouquets, plushies, keychains, baby gifts and handmade gift combos with BloomyCocoon. Share your idea and finalize your order on WhatsApp.',
    schemaType: 'Service',
    breadcrumbName: 'Custom Orders',
  },
  'screen-about': {
    path: '/about',
    outputDir: 'about',
    title: 'About BloomyCocoon | Crochet Gifts from Malappuram, Kerala',
    description: 'Meet the sisters behind BloomyCocoon, a home crochet studio in Mampad, Malappuram, Kerala, with no factory. Every gift is made to order on WhatsApp.',
    schemaType: 'AboutPage',
    breadcrumbName: 'About BloomyCocoon',
  },
  'screen-faq': {
    path: '/faq',
    outputDir: 'faq',
    title: 'BloomyCocoon FAQ | Crochet Orders, Delivery & Care',
    description: 'Find answers about custom crochet orders, WhatsApp ordering, delivery across Kerala and India, Starting from prices and crochet gift care.',
    schemaType: 'FAQPage',
    breadcrumbName: 'BloomyCocoon FAQ',
  },
  'screen-contact': {
    path: '/contact',
    outputDir: 'contact',
    title: 'Contact BloomyCocoon | WhatsApp Crochet Gift Orders',
    description: 'Contact BloomyCocoon for handmade crochet gifts and custom orders. Based in Mampad, Malappuram, Kerala and delivering across India.',
    schemaType: 'ContactPage',
    breadcrumbName: 'Contact BloomyCocoon',
  },
  'screen-shipping-delivery': {
    path: '/shipping-delivery',
    outputDir: 'shipping-delivery',
    title: 'Shipping & Delivery | BloomyCocoon',
    description: 'Learn how BloomyCocoon confirms delivery charges on WhatsApp and delivers handmade crochet gifts across Kerala and India after production is complete.',
    schemaType: 'WebPage',
    breadcrumbName: 'Shipping & Delivery',
  },
  'screen-returns-cancellations': {
    path: '/returns-cancellations',
    outputDir: 'returns-cancellations',
    title: 'Returns & Cancellations | BloomyCocoon',
    description: 'Read BloomyCocoon’s cancellation and damage-support information for handmade crochet gifts ordered through WhatsApp.',
    schemaType: 'WebPage',
    breadcrumbName: 'Returns & Cancellations',
  },
  'screen-privacy-policy': {
    path: '/privacy-policy',
    outputDir: 'privacy-policy',
    title: 'Privacy Policy | BloomyCocoon',
    description: 'Understand how BloomyCocoon uses enquiry and order details to respond to customers and fulfil handmade crochet gift orders.',
    schemaType: 'WebPage',
    breadcrumbName: 'Privacy Policy',
  },
  'screen-order-terms': {
    path: '/order-terms',
    outputDir: 'order-terms',
    title: 'Order Terms | BloomyCocoon',
    description: 'Review BloomyCocoon’s Starting from pricing, WhatsApp confirmation, advance payment and handmade custom-order terms.',
    schemaType: 'WebPage',
    breadcrumbName: 'Order Terms',
  },
  'screen-crochet-care': {
    path: '/crochet-care',
    outputDir: 'crochet-care',
    title: 'Crochet Care Guide | BloomyCocoon',
    description: 'Simple care guidance to help preserve BloomyCocoon handmade crochet gifts, bouquets, plushies and keepsakes.',
    schemaType: 'WebPage',
    breadcrumbName: 'Crochet Care Guide',
  },
  'screen-anniversary-gifts': {
    path: '/anniversary-gifts',
    outputDir: 'anniversary-gifts',
    title: 'Handmade Crochet Anniversary Gifts in Kerala | BloomyCocoon',
    description: 'Handmade crochet anniversary gifts in Kerala: flower bouquets, couple combos and keepsakes. Order 12-14 days ahead. Details confirmed on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Anniversary Gifts',
  },
  'screen-valentines-day-gifts': {
    path: '/valentines-day-gifts',
    outputDir: 'valentines-day-gifts',
    title: "Crochet Valentine's Day Gifts in Kerala | BloomyCocoon",
    description: "Handmade crochet Valentine's Day gifts delivered across India. Order by 31 Jan 2027 for 14 February delivery; message us on WhatsApp or Instagram DM.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Valentine's Day Gifts",
  },
  'screen-send-gifts-to-kerala': {
    path: '/send-gifts-to-kerala',
    outputDir: 'send-gifts-to-kerala',
    title: 'Send Gifts to Kerala from the UAE and Gulf | BloomyCocoon',
    description: 'Sending a birthday gift to Kerala from the UAE or Gulf? Order a handmade crochet gift on WhatsApp or Instagram DM and pay by UPI or Google Pay.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Send Gifts to Kerala',
  },
  'screen-crochet-gifts-kerala': {
    path: '/crochet-gifts-kerala',
    outputDir: 'crochet-gifts-kerala',
    title: 'Handmade Crochet Gifts in Kerala | BloomyCocoon',
    description: 'Handmade crochet gifts made in Mampad, Malappuram and delivered across Kerala: bouquets, plushies, keychains and gift boxes. Order on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Crochet Gifts in Kerala',
  },
  'screen-eid-gifts': {
    path: '/eid-gifts',
    outputDir: 'eid-gifts',
    title: 'Handmade Crochet Eid Gifts in Kerala | BloomyCocoon',
    description: 'Handmade crochet Eid gifts for Eid al-Fitr and Eid al-Adha: bouquets, gift combos, home decor and plushies. Message us 2 weeks ahead on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Eid Gifts',
  },
  'screen-vishu-gifts': {
    path: '/vishu-gifts',
    outputDir: 'vishu-gifts',
    title: "Handmade Crochet Vishu Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Vishu gifts from Kerala: bouquets, gift combos and home decor, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Vishu Gifts",
  },
  'screen-mothers-day-gifts': {
    path: '/mothers-day-gifts',
    outputDir: 'mothers-day-gifts',
    title: "Handmade Crochet Mother's Day Gifts | BloomyCocoon",
    description: "Handmade crochet Mother's Day gifts for 9 May 2027: bouquets, combos, tote bags and decor. Made to order; message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Mother's Day Gifts",
  },
  'screen-diwali-gifts': {
    path: '/diwali-gifts',
    outputDir: 'diwali-gifts',
    title: "Handmade Crochet Diwali Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Diwali gifts from Kerala: gift combos, hampers and home decor, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Diwali Gifts",
  },
  'screen-onam-gifts': {
    path: '/onam-gifts',
    outputDir: 'onam-gifts',
    title: "Handmade Crochet Onam Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Onam gifts from Kerala: bouquets, gift combos and home decor, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Onam Gifts",
  },
  'screen-raksha-bandhan-gifts': {
    path: '/raksha-bandhan-gifts',
    outputDir: 'raksha-bandhan-gifts',
    title: "Crochet Raksha Bandhan Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Raksha Bandhan gifts from Kerala: keychains, mini bouquets and hampers, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Raksha Bandhan Gifts",
  },
  'screen-friendship-day-gifts': {
    path: '/friendship-day-gifts',
    outputDir: 'friendship-day-gifts',
    title: "Crochet Friendship Day Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Friendship Day gifts from Kerala: keychains, plushies and mini bouquets, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Friendship Day Gifts",
  },
  'screen-fathers-day-gifts': {
    path: '/fathers-day-gifts',
    outputDir: 'fathers-day-gifts',
    title: "Crochet Father's Day Gifts from Kerala | BloomyCocoon",
    description: "Handmade crochet Father's Day gifts from Kerala: keychains, car charms and home decor, made to order. Message us 2 weeks ahead on WhatsApp.",
    schemaType: 'CollectionPage',
    breadcrumbName: "Father's Day Gifts",
  },
  'screen-birthday-gifts': {
    path: '/birthday-gifts',
    outputDir: 'birthday-gifts',
    title: 'Crochet Birthday Gifts in Kerala & India | BloomyCocoon',
    description: 'Handmade crochet birthday gifts from BloomyCocoon in Kerala: custom plushies, flower boxes and note-card combos. WhatsApp ordering, delivery across India.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Birthday Gifts',
  },
  'screen-baby-shower-gifts': {
    path: '/baby-shower-gifts',
    outputDir: 'baby-shower-gifts',
    title: 'Crochet Baby Shower & Newborn Gifts in Kerala | BloomyCocoon',
    description: 'Handmade crochet baby booties, caps, rattles, name garlands and newborn gift hampers from BloomyCocoon in Mampad, Kerala. Delivery across India.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Baby Shower Gifts',
  },
  'screen-return-gifts': {
    path: '/return-gifts',
    outputDir: 'return-gifts',
    title: 'Crochet Return Gifts, Bulk OK: From ₹149 | BloomyCocoon',
    description: 'Handmade crochet return gifts from ₹149. Bulk orders, no minimum quantity, made in Kerala, delivery across India. Price confirmed on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Return Gifts & Favours',
  },
  'screen-crochet-bouquets': {
    path: '/crochet-bouquets',
    outputDir: 'crochet-bouquets',
    title: 'Handmade Crochet Bouquets & Stems | BloomyCocoon',
    description: 'Shop handmade crochet rose, tulip, sunflower, lily and lavender bouquets starting from ₹149 at BloomyCocoon. Custom flower shades confirmed on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Bouquets',
  },
  'screen-crochet-plushies': {
    path: '/crochet-plushies',
    outputDir: 'crochet-plushies',
    title: 'Handmade Crochet Plushies & Amigurumi | BloomyCocoon',
    description: 'Discover soft handmade crochet plushies including teddy, bunny, cat, duck, bee, frog, penguin and dinosaur keepsakes starting from ₹299 on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Plushies',
  },
  'screen-crochet-keychains': {
    path: '/crochet-keychains',
    outputDir: 'crochet-keychains',
    title: 'Handmade Crochet Keychains & Charms | BloomyCocoon',
    description: 'Shop cute handmade crochet keychains in strawberry, heart, flower, teddy, bunny, cat, duck and initial letter designs starting from ₹149 at BloomyCocoon.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Keychains',
  },
  'screen-crochet-baby-gifts': {
    path: '/crochet-baby-gifts',
    outputDir: 'crochet-baby-gifts',
    title: 'Crochet Baby Shower Gifts: From ₹299 | BloomyCocoon',
    description: 'Shop handmade crochet baby gifts in Kerala: booties, caps, mittens, rattles, baby shower sets and newborn hampers. Starting from ₹299 on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Baby Gifts',
  },
  'screen-crochet-accessories': {
    path: '/crochet-accessories',
    outputDir: 'crochet-accessories',
    title: 'Handmade Crochet Accessories & Totes | BloomyCocoon',
    description: 'Explore handmade crochet bow clips, scrunchies, hair bands, brooches, bracelets, pouches, phone sleeves and tote bags starting from ₹149 on WhatsApp.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Accessories',
  },
  'screen-crochet-home-decor': {
    path: '/crochet-home-decor',
    outputDir: 'crochet-home-decor',
    title: 'Handmade Crochet Home Decor Pieces | BloomyCocoon',
    description: 'Warm up desks, shelves and rooms with handmade crochet coasters, mini flower pots, plant holders, garlands, cushion covers and wall hangings from ₹149.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Home & Decor',
  },
  'screen-crochet-gift-combos': {
    path: '/crochet-gift-combos',
    outputDir: 'crochet-gift-combos',
    title: 'Handmade Crochet Gift Combos & Hampers | BloomyCocoon',
    description: 'Explore curated crochet gift combos, plushie flower pairings, anniversary gift boxes, birthday mini boxes and custom hampers from ₹399 at BloomyCocoon.',
    schemaType: 'CollectionPage',
    breadcrumbName: 'Gift Combos',
  },
  'screen-cart': {
    path: '/cart',
    outputDir: 'cart',
    title: 'Shopping Cart | BloomyCocoon Handmade Crochet Gifts',
    description: 'Review your handcrafted crochet bouquets, plushies, and custom gifts in your cart. Add personalised notes and gift add-ons before WhatsApp order confirmation.',
    schemaType: 'CheckoutPage',
    breadcrumbName: 'Shopping Cart',
    robots: 'noindex, follow',
  },
  'screen-workshops': {
    path: '/workshops',
    outputDir: 'workshops',
    title: WORKSHOP_ROUTE_META.title,
    description: WORKSHOP_ROUTE_META.description,
    schemaType: 'WebPage',
    breadcrumbName: 'Workshops',
    robots: 'noindex, follow',
  },
};

export const OCCASION_PRODUCTS = {
  'screen-anniversary-gifts': [
    'couple-bouquet-combo',
    'anniversary-gift-box',
    'rose-bouquet',
    'tulip-bouquet',
    'lily-bouquet',
    'custom-premium-bouquet',
    'couple-keychain-set',
    'couple-keychain-combo',
    'lavender-bouquet',
    'heart-keychain',
    'custom-crochet-hamper',
    'rose-heart-bouquet',
    'rose-flower-basket',
    'couple-teddy-pair',
    'crochet-3d-rose-bag',
    'crochet-ring-box',
  ],
  'screen-valentines-day-gifts': [
    'rose-bouquet',
    'single-crochet-rose',
    'couple-bouquet-combo',
    'couple-keychain-set',
    'heart-keychain',
    'plushie-flower-combo',
    'mini-bouquet-note-card',
    'custom-premium-bouquet',
    'crochet-bracelet',
    'flower-brooch',
    'valentines-hamper',
    'rose-heart-bouquet',
    'rose-flower-basket',
    'couple-teddy-pair',
    'crochet-3d-rose-bag',
    'rose-claw-clip',
    'crochet-ring-box',
  ],
  'screen-send-gifts-to-kerala': [
    'rose-bouquet',
    'mini-bouquet-note-card',
    'plushie-flower-combo',
    'birthday-mini-gift-box',
    'anniversary-gift-box',
    'newborn-gift-hamper',
    'custom-crochet-hamper',
    'door-hanging',
    'crochet-cushion-cover',
    'wall-hanging',
  ],
  'screen-crochet-gifts-kerala': [
    'lavender-bouquet',
    'tulip-bouquet',
    'cat-plushie',
    'bunny-plushie',
    'heart-keychain',
    'strawberry-keychain',
    'crochet-tote-bag',
    'crochet-coaster',
    'baby-booties-cap-set',
    'crochet-plant-holder',
  ],
  'screen-eid-gifts': [
    'rose-bouquet',
    'tulip-bouquet',
    'lavender-bouquet',
    'mini-bouquet-note-card',
    'plushie-flower-combo',
    'custom-crochet-hamper',
    'table-decor-piece',
    'wall-hanging',
    'mini-teddy-plushie',
    'bunny-plushie',
  ],
  'screen-vishu-gifts': [
    'rose-bouquet',
    'mini-bouquet-note-card',
    'keychain-flower-combo',
    'plushie-flower-combo',
    'custom-crochet-hamper',
    'table-decor-piece',
    'mini-flower-pot',
    'crochet-cushion-cover',
    'crochet-plant-holder',
    'crochet-coaster',
  ],
  'screen-mothers-day-gifts': [
    'rose-bouquet',
    'tulip-bouquet',
    'lavender-bouquet',
    'mini-bouquet-note-card',
    'plushie-flower-combo',
    'custom-crochet-hamper',
    'flower-brooch',
    'crochet-tote-bag',
    'mini-flower-pot',
    'crochet-plant-holder',
    'tulip-pot',
    'crochet-3d-rose-bag',
  ],
  'screen-diwali-gifts': [
    'custom-crochet-hamper',
    'birthday-mini-gift-box',
    'mini-bouquet-note-card',
    'keychain-flower-combo',
    'table-decor-piece',
    'door-hanging',
    'crochet-garland',
    'mini-flower-pot',
    'crochet-coaster',
    'flower-keychain',
  ],
  'screen-onam-gifts': [
    'rose-bouquet',
    'tulip-bouquet',
    'lavender-bouquet',
    'mini-bouquet-note-card',
    'crochet-garland',
    'door-hanging',
    'wall-hanging',
    'table-decor-piece',
    'plushie-flower-combo',
    'custom-crochet-hamper',
    'tulip-pot',
    'sunflower-gajra',
  ],
  'screen-raksha-bandhan-gifts': [
    'initial-letter-keychain',
    'custom-character-keychain',
    'teddy-keychain',
    'mini-teddy-plushie',
    'bunny-plushie',
    'crochet-coin-pouch',
    'keychain-flower-combo',
    'mini-bouquet-note-card',
    'birthday-mini-gift-box',
    'custom-crochet-hamper',
  ],
  'screen-friendship-day-gifts': [
    'couple-keychain-set',
    'flower-keychain',
    'teddy-keychain',
    'mini-pocket-plushies',
    'bag-charm',
    'phone-charm',
    'crochet-bracelet',
    'single-crochet-rose',
    'mini-bouquet-note-card',
    'keychain-flower-combo',
    'crochet-phone-sling-bag',
    'rose-claw-clip',
  ],
  'screen-fathers-day-gifts': [
    'car-hanging-charm',
    'initial-letter-keychain',
    'custom-character-keychain',
    'crochet-coaster',
    'table-decor-piece',
    'crochet-phone-sleeve',
    'keychain-flower-combo',
    'mini-bouquet-note-card',
    'custom-crochet-hamper',
    'custom-name-decor',
  ],
  'screen-birthday-gifts': [
    'birthday-mini-gift-box',
    'plushie-flower-combo',
    'mini-bouquet-note-card',
    'single-sunflower-stem',
    'sunflower-bouquet',
    'bunny-plushie',
    'mini-teddy-plushie',
    'cat-plushie',
    'strawberry-keychain',
    'crochet-tote-bag',
    'custom-animal-plushie',
    'custom-crochet-hamper',
    'rose-flower-basket',
    'tulip-pot',
    'crochet-sunflower-bag',
    'crochet-phone-sling-bag',
  ],
  'screen-baby-shower-gifts': [
    'baby-shower-mini-set',
    'newborn-gift-hamper',
    'baby-booties-cap-set',
    'baby-booties',
    'baby-cap',
    'baby-mittens',
    'baby-rattle',
    'baby-name-garland',
    'baby-bunny-plushie',
    'baby-bear-plushie',
    'baby-gift-combo',
  ],
  'screen-return-gifts': [
    'single-crochet-rose',
    'single-crochet-tulip',
    'strawberry-keychain',
    'heart-keychain',
    'flower-keychain',
    'crochet-bow-clip',
    'crochet-scrunchie',
    'crochet-coaster',
    'crochet-bracelet',
    'mini-pocket-plushies',
    'keychain-flower-combo',
    'rose-claw-clip',
  ],
};

// Valentine's Day groups (step 5, 23 Dec 2026; "For him" promoted to a card group in step 6,
// 24 Dec 2026): "For her", "For couples" and "For him" show as drawn card grids. These are the
// same products the page's old "for her / for him / for couples" text lists named, not
// OCCASION_PRODUCTS (which still drives the Gift Picks exclude-list below).
export const VALENTINES_FOR_HER_IDS = [
  'valentines-hamper',
  'rose-bouquet',
  'rose-heart-bouquet',
  'rose-flower-basket',
  'custom-premium-bouquet',
  'mini-bouquet-note-card',
  'single-crochet-rose',
  'crochet-3d-rose-bag',
  'rose-claw-clip',
  'crochet-bracelet',
  'flower-brooch',
  'plushie-flower-combo',
];
export const VALENTINES_FOR_COUPLES_IDS = [
  'couple-keychain-set',
  'couple-keychain-combo',
  'couple-bouquet-combo',
  'couple-teddy-pair',
  'crochet-ring-box',
];
export const VALENTINES_FOR_HIM_IDS = ['heart-keychain'];

export const CATEGORY_PAGES = {
  'screen-crochet-bouquets': 'bouquets',
  'screen-crochet-plushies': 'plushies',
  'screen-crochet-keychains': 'keychains',
  'screen-crochet-baby-gifts': 'baby-gifts',
  'screen-crochet-accessories': 'accessories',
  'screen-crochet-home-decor': 'home-decor',
  'screen-crochet-gift-combos': 'gift-combos',
};

export function getMatchingOccasions(productId) {
  return Object.entries(OCCASION_PRODUCTS)
    .filter(([, ids]) => ids.includes(productId))
    .map(([screenId]) => ({
      path: ROUTE_CONTENT[screenId].path,
      label: ROUTE_CONTENT[screenId].breadcrumbName,
    }));
}

const CATEGORY_SCREEN_BY_ID = Object.fromEntries(
  Object.entries(CATEGORY_PAGES).map(([screenId, categoryId]) => [categoryId, screenId]),
);

const PATH_TO_CATEGORY = Object.fromEntries(
  Object.entries(CATEGORY_PAGES).map(([screenId, categoryId]) => [ROUTE_CONTENT[screenId].path, categoryId]),
);

// Maps a category page path (e.g. "/crochet-keychains") to its catalog category id.
// Returns null for any other path (occasion pages, /custom-order, etc).
export function getCategoryIdFromPath(path) {
  return PATH_TO_CATEGORY[path] || null;
}

export const ROUTE_SCREEN_IDS = Object.keys(ROUTE_CONTENT);
export const STATIC_ROUTE_SCREEN_IDS = ROUTE_SCREEN_IDS.filter(screenId => screenId !== 'screen-home');

const CATEGORY_LIST = [
  'Bouquets',
  'Plushies',
  'Keychains',
  'Baby Gifts',
  'Accessories',
  'Home Decor',
  'Gift Combos',
];

export function getRouteContent(screenId) {
  return ROUTE_CONTENT[screenId] || ROUTE_CONTENT['screen-home'];
}

export function getRouteCanonical(screenId) {
  const route = getRouteContent(screenId);
  return `${SITE_ORIGIN}${route.path}`;
}

// og:image / twitter:image per category and occasion page, each an existing product
// photo that fits the page. Routes not listed here (home, policy pages, /collections,
// /custom-order, /about, /faq, /contact, /cart, /workshops) keep the default hero
// image already in index.html, so social cards for the site's core pages stay as-is.
const ROUTE_OG_IMAGE = {
  // Category pages
  'screen-crochet-bouquets': 'images/crochet_lavender_bouquet_lavender-bouquet.png',
  'screen-crochet-plushies': 'images/crochet_bunny_plush_bunny-plushie.png',
  'screen-crochet-keychains': 'images/crochet_flower_keychain_flower-keychain.png',
  'screen-crochet-baby-gifts': 'images/crochet_bunny_plush_baby-booties-cap-set.png',
  'screen-crochet-accessories': 'images/crochet_tote_bag_crochet-tote-bag.png',
  'screen-crochet-home-decor': 'images/crochet_wall_hanging_wall-hanging.png',
  'screen-crochet-gift-combos': 'images/mixed_luxury_bouquet_anniversary-gift-box.png',
  // Occasion / gift pages
  'screen-anniversary-gifts': 'images/mixed_luxury_bouquet_couple-bouquet-combo.png',
  'screen-valentines-day-gifts': 'images/crochet_rose_bouquet_rose-bouquet.png',
  'screen-send-gifts-to-kerala': 'images/crochet_rose_bouquet_mini-bouquet-note-card.png',
  'screen-crochet-gifts-kerala': 'images/crochet_cat_plushie_cat-plushie.png',
  'screen-eid-gifts': 'images/crochet_tulip_bouquet_tulip-bouquet.png',
  'screen-vishu-gifts': 'images/crochet_mini_flower_pot.png',
  'screen-mothers-day-gifts': 'images/crochet_flower_brooch.png',
  'screen-diwali-gifts': 'images/crochet_wall_hanging_crochet-garland.png',
  'screen-onam-gifts': 'images/doily_table_decor_table-decor-piece.png',
  'screen-raksha-bandhan-gifts': 'images/mini_animal_keychain_teddy-keychain.png',
  'screen-friendship-day-gifts': 'images/crochet_bag_charm_bag-charm.png',
  'screen-fathers-day-gifts': 'images/crochet_car_hanging.png',
  'screen-birthday-gifts': 'images/crochet_birthday_gift_box.png',
  'screen-baby-shower-gifts': 'images/crochet_bunny_plush_baby-shower-mini-set.png',
  'screen-return-gifts': 'images/heart_keychain_heart-keychain.png',
};

// og:image / twitter:image (owner decision, 17 Dec 2026): point social-preview
// tags at the small <name>-social.jpg sibling (1200x630 JPEG, under 250 KB)
// generated by scripts/generate-social-jpegs.mjs, falling back to the source
// PNG if that sibling hasn't been generated yet for a given image.
export function getSocialImageUrl(imagePath, hasFile = null) {
  if (!imagePath) return null;
  const socialRel = imagePath.replace(/\.png$/i, '-social.jpg');
  const canUseSocial = typeof hasFile === 'function' ? hasFile(socialRel) : socialRel !== imagePath;
  return `${SITE_ORIGIN}/${canUseSocial ? socialRel : imagePath}`;
}

export function getRouteMetadata(screenId, { productCount, hasFile } = {}) {
  const route = getRouteContent(screenId);
  const description = typeof productCount === 'number'
    ? route.description.replace('{{PRODUCT_COUNT}}', String(productCount))
    : route.description;
  const ogImagePath = ROUTE_OG_IMAGE[screenId];
  return {
    title: route.title,
    description,
    canonical: getRouteCanonical(screenId),
    robots: route.robots || null,
    image: ogImagePath ? getSocialImageUrl(ogImagePath, hasFile) : null,
  };
}

export function getBreadcrumbList(screenId) {
  const route = getRouteContent(screenId);
  const itemListElement = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: CANONICAL_URL,
    },
  ];

  if (OCCASION_PRODUCTS[screenId] || CATEGORY_PAGES[screenId]) {
    itemListElement.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Handmade Collection',
      item: `${SITE_ORIGIN}/collections`,
    });
    itemListElement.push({
      '@type': 'ListItem',
      position: 3,
      name: route.breadcrumbName,
      item: getRouteCanonical(screenId),
    });
  } else if (screenId !== 'screen-home') {
    itemListElement.push({
      '@type': 'ListItem',
      position: 2,
      name: route.breadcrumbName,
      item: getRouteCanonical(screenId),
    });
  }

  return {
    '@type': 'BreadcrumbList',
    '@id': `${getRouteCanonical(screenId)}#breadcrumb`,
    itemListElement,
  };
}

const CATEGORY_LABELS = {
  bouquets: 'Bouquets',
  plushies: 'Plushies',
  keychains: 'Keychains',
  'baby-gifts': 'Baby Gifts',
  accessories: 'Accessories',
  'home-decor': 'Home & Decor',
  'gift-combos': 'Gift Combos',
};

export function getCategoryLabel(categoryId) {
  return CATEGORY_LABELS[categoryId] || 'Handmade';
}

// Heading above the 3 category FAQs on a product page. Category-specific, so the
// heading matches the questions underneath it instead of promising care answers
// that some categories do not have.
export function getCategoryFaqHeading(categoryId) {
  const label = CATEGORY_LABELS[categoryId];
  return label ? `Common questions about ${label.toLowerCase()}` : 'Common questions';
}

export const CATEGORY_PRODUCT_FAQS = {
  bouquets: [
    ['Are there standard sizes for bouquets?', 'The size shown on this page is about right for that bouquet and varies by order. Stem colour and any changes are confirmed with you on WhatsApp.'],
    ['How early should I order for an anniversary?', 'We recommend ordering at least 12–14 days ahead for anniversary gifting.'],
    ['How should I look after a crochet bouquet?', 'Keep it out of prolonged direct sunlight and avoid pulling at the stems or attached details. For light dust, use a soft, dry brush.'],
  ],
  plushies: [
    ['Can I add a note card with this plushie?', 'Yes, a handwritten note card can be added as a gift add-on.'],
    ['What if my plushie arrives damaged?', 'Please send an unboxing video within 48 hours of delivery. We do not accept returns after purchase, but a damaged item is replaced where feasible.'],
    ['How should I look after a crochet plushie?', 'Dust it with a soft, dry brush, keep it out of prolonged direct sunlight and avoid placing heavy objects on top of it.'],
  ],
  keychains: [
    ['What size is this keychain?', 'The size shown on this page is about right for that keychain and varies by order. Colour and any changes are confirmed with you on WhatsApp.'],
    ['Can I order keychains in bulk for a party?', 'Yes, quantity and colours for bulk orders are confirmed directly on WhatsApp.'],
    ['How should I look after a crochet keychain?', 'Avoid pulling at the stitches or attached details, and use a soft, dry brush for light dust.'],
  ],
  'baby-gifts': [
    ['Are standard sizes available for baby items?', 'The size shown on this page is about right for that item and varies by order. Colour and any changes are confirmed with you on WhatsApp.'],
    ['What if the baby gift arrives damaged?', 'Please send an unboxing video within 48 hours of delivery. We do not accept returns after purchase, but a damaged item is replaced where feasible.'],
    ['Can I choose the colours and add a name?', 'Yes. Colour and name are confirmed with you on WhatsApp before making begins; size is about what is shown on this page and varies by order.'],
  ],
  accessories: [
    ['Does the yarn come in a specific brand or type?', "Yarn varies by preference and availability — we don't commit to a specific brand or type."],
    ['Can I add a gift note card with this accessory?', 'Yes, a handwritten note card can be added as a gift add-on.'],
    ['How should I look after a crochet accessory?', 'Avoid pulling at the stitches, keep it out of prolonged direct sunlight and use a soft, dry brush for light dust.'],
  ],
  'home-decor': [
    ['What size is this home decor piece?', 'The size shown on this page is about right for that piece and varies by order. Colour and any changes are confirmed with you on WhatsApp.'],
    ['What if my home decor piece arrives damaged?', 'Please send an unboxing video within 48 hours of delivery. We do not accept returns after purchase, but a damaged item is replaced where feasible.'],
    ['How should I look after a crochet decor piece?', 'Keep it out of prolonged direct sunlight, avoid placing heavy objects on it and use a soft, dry brush for light dust.'],
  ],
  'gift-combos': [
    ["Can I customise what's included in this combo?", 'Yes, the mix of items in a combo is confirmed with you directly on WhatsApp.'],
    ['Can I add a note card to this combo?', 'Yes, a handwritten note card can be added for ₹49.'],
    ['How long does a gift combo take to make?', 'Every combo is made to order and delivered in 1–2 weeks. The timeline is confirmed with you on WhatsApp before making begins.'],
  ],
};

// Which category a product page points to in its "Pairs well with" line.
// A different category every time, so the two links can never collide with the
// related-products grid (that grid fills up from the product's own category).
const PAIRS_WITH_CATEGORY = {
  bouquets: 'keychains',
  plushies: 'baby-gifts',
  keychains: 'plushies',
  'baby-gifts': 'plushies',
  accessories: 'keychains',
  'home-decor': 'accessories',
  'gift-combos': 'bouquets',
};

// Fixed, deterministic pick: walk the partner category in catalog order, starting
// at twice this product's position inside its own category. Same input, same two
// products every build, and the links spread across the whole partner category
// instead of every page pointing at the same two items.
export function getPairsWellWith(productId, catalog) {
  const product = catalog.find((p) => p.id === productId);
  if (!product) return [];
  const partnerCategory = PAIRS_WITH_CATEGORY[product.category];
  if (!partnerCategory) return [];

  const partners = catalog.filter((p) => p.category === partnerCategory && p.id !== productId);
  if (partners.length < 2) return [];

  const ownCategory = catalog.filter((p) => p.category === product.category);
  const position = Math.max(0, ownCategory.findIndex((p) => p.id === productId));
  const start = (position * 2) % partners.length;

  const excluded = new Set(getRelatedProductIds(productId, catalog));
  const picked = [];
  for (let step = 0; step < partners.length && picked.length < 2; step += 1) {
    const candidate = partners[(start + step) % partners.length];
    if (excluded.has(candidate.id) || picked.some((p) => p.id === candidate.id)) continue;
    picked.push(candidate);
  }
  return picked.length === 2 ? picked : [];
}

// Home page gift finder (step 3, design-pack/prompts/step-3-home.md). Each list is a fixed,
// hand-picked order; a budget only ever narrows it down, it never reorders it.
export const GIFT_FINDER_LISTS = {
  partner: ['single-crochet-rose', 'couple-keychain-combo', 'lily-bouquet', 'heart-keychain', 'couple-keychain-set', 'anniversary-gift-box'],
  baby: ['baby-booties', 'newborn-gift-hamper', 'baby-rattle', 'baby-cap', 'custom-name-decor', 'baby-mittens'],
  friend: ['sunflower-bouquet', 'mini-pocket-plushies', 'initial-letter-keychain', 'strawberry-keychain', 'crochet-bow-clip', 'octopus-plushie', 'flower-brooch'],
  home: ['door-hanging', 'custom-name-decor', 'crochet-cushion-cover', 'crochet-garland', 'wall-hanging', 'crochet-plant-holder', 'mini-flower-pot', 'car-hanging-charm', 'crochet-coaster'],
};

export const GIFT_FINDER_WHO_LABELS = { partner: 'my partner', baby: 'a baby', friend: 'a friend', home: 'a home' };
export const GIFT_FINDER_BUDGET_LABELS = { 99999: 'at any price', 199: 'under ₹200', 499: 'under ₹500', 999: 'under ₹1,000' };

// The first 4 catalog products from that list whose starting price fits the budget, in list
// order. Fewer than 4 may fit; none fitting is a real, expected outcome (the caller shows the
// "nothing at that price yet" message instead).
export function getGiftFinderMatches(who, budgetMax, catalog) {
  const ids = GIFT_FINDER_LISTS[who] || [];
  const matches = [];
  for (const id of ids) {
    const product = catalog.find((p) => p.id === id);
    if (!product || product.startingPrice > budgetMax) continue;
    matches.push(product);
    if (matches.length === 4) break;
  }
  return matches;
}

// Home page redesign (step 3): products the pre-redesign home page linked to that are not
// in any of the new sections (hero, category tiles, the gift finder's default 4, Valentine's,
// Kerala, custom order, about). Shown as one last "More gifts" row of plain cards so none of
// these links are dropped from the page.
export const HOME_MORE_GIFTS_IDS = [
  'rose-bouquet',
  'bunny-plushie',
  'strawberry-keychain',
  'baby-booties-cap-set',
  'crochet-tote-bag',
  'crochet-plant-holder',
  'couple-bouquet-combo',
  'valentines-hamper',
];

// /collections "Featured" order (step 5 fix, 23 Dec 2026): these 16 show first, in this order,
// then every other visible product in catalog.json's own order. Used at build time
// (scripts/generate-route-html.mjs, for the pre-rendered card order) and at run time
// (app.js's "featured" sort comparator), so a page opened directly and the same page reached by
// tapping a link show gifts in the same order. Never reorders src/catalog.json itself.
export const COLLECTION_FEATURED_FIRST_IDS = [
  'tulip-bouquet',
  'octopus-plushie',
  'duck-keychain',
  'newborn-gift-hamper',
  'crochet-bow-clip',
  'crochet-garland',
  'anniversary-gift-box',
  'sunflower-bouquet',
  'mini-pocket-plushies',
  'initial-letter-keychain',
  'baby-booties',
  'flower-brooch',
  'door-hanging',
  'couple-keychain-combo',
  'lily-bouquet',
  'penguin-plushie',
];

// Reorders a catalog array so the COLLECTION_FEATURED_FIRST_IDS come first, in that order, then
// every other product keeps its original relative order.
export function getFeaturedOrderedCatalog(catalog) {
  const first = COLLECTION_FEATURED_FIRST_IDS
    .map((id) => catalog.find((p) => p.id === id))
    .filter(Boolean);
  const firstIds = new Set(first.map((p) => p.id));
  const rest = catalog.filter((p) => !firstIds.has(p.id));
  return [...first, ...rest];
}

export function buildGiftFinderWhatsAppUrl(who, budgetMax) {
  const whoLabel = GIFT_FINDER_WHO_LABELS[who] || 'someone';
  const budgetLabel = GIFT_FINDER_BUDGET_LABELS[budgetMax] || 'at any price';
  const message = `Hi BloomyCocoon, I'm looking for a gift for ${whoLabel}, ${budgetLabel}. Can you suggest something?`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

// 37 real catalog products the owner's Search Console data flagged as not yet
// indexed by Google as of 12 Dec 2026 (docs/claude/data/owner-answers.md Q20).
// Internal links from pages that already rank (occasion pages, blog posts)
// give Google a crawl path to find them.
export const UNINDEXED_GIFT_PICKS = [
  'single-crochet-rose',
  'single-sunflower-stem',
  'custom-premium-bouquet',
  'mini-bouquet-note-card',
  'couple-bouquet-combo',
  'custom-crochet-hamper',
  'baby-gift-combo',
  'couple-keychain-combo',
  'initial-letter-keychain',
  'strawberry-keychain',
  'teddy-keychain',
  'cat-keychain',
  'mushroom-keychain',
  'bunny-plushie',
  'cat-plushie',
  'frog-plushie',
  'dinosaur-plushie',
  'custom-animal-plushie',
  'mini-pocket-plushies',
  'baby-booties',
  'baby-cap',
  'baby-name-garland',
  'baby-shower-mini-set',
  'baby-bunny-plushie',
  'baby-bear-plushie',
  'crochet-earrings',
  'bag-charm',
  'crochet-coin-pouch',
  'crochet-phone-sleeve',
  'crochet-coaster',
  'mini-flower-pot',
  'crochet-garland',
  'table-decor-piece',
  'door-hanging',
  'custom-name-decor',
  'crochet-plant-holder',
  'wall-hanging',
];

// Build-time only: how many times each unindexed id has already been picked
// in this process. getGiftPicks uses it to prefer ids that haven't had a
// gift-pick link yet. A fresh `node` process runs for every `npm run build`,
// so this always starts empty; output stays deterministic for one build as
// long as pages/posts ask for picks in the same order every time, which they
// do (occasion pages in OCCASION_PRODUCTS order via generate-route-html.mjs,
// then blog posts in getAllBlogPosts() order via blog-engine.mjs).
const giftPickUsage = new Map();

// Fixed, deterministic pick: filter UNINDEXED_GIFT_PICKS down to the ids whose
// category is in `categories` and whose id is not in `exclude`, rotate that
// filtered list by `seed` (so two pages requesting the same category don't
// request it in the same order), then sort by how little each id has been
// used so far across the build (ties broken by the rotation order) and take
// the first `limit`. The usage-based sort is what actually spreads the fixed
// 37-item pool across every page and post instead of a handful of ids near
// the front of a category winning every pick.
export function getGiftPicks(catalog, { categories, exclude = [], seed = 0, limit = 3 } = {}) {
  const categorySet = new Set(categories);
  const excludeSet = new Set(exclude);
  const pool = UNINDEXED_GIFT_PICKS.filter((id) => {
    if (excludeSet.has(id)) return false;
    const product = catalog.find((p) => p.id === id);
    return Boolean(product) && categorySet.has(product.category);
  });
  if (pool.length === 0) return [];
  const offset = ((seed % pool.length) + pool.length) % pool.length;
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];
  const ranked = [...rotated].sort((a, b) => (giftPickUsage.get(a) || 0) - (giftPickUsage.get(b) || 0));
  const picks = ranked.slice(0, limit);
  for (const id of picks) {
    giftPickUsage.set(id, (giftPickUsage.get(id) || 0) + 1);
  }
  return picks.map((id) => catalog.find((p) => p.id === id));
}

// Hand-picked "Gift Picks" for pages where the automatic choice does not fit.
// None of these is already in a product grid on that page.
export const OCCASION_GIFT_PICKS = {
  'screen-valentines-day-gifts': ['custom-crochet-hamper', 'tulip-bouquet', 'initial-letter-keychain'],
  'screen-baby-shower-gifts': ['custom-name-decor', 'crochet-garland', 'door-hanging'],
};

// Gift picks for one occasion screen: categories come from the products already
// shown on that page, those same ids are excluded, and the seed is the screen's
// position in OCCASION_PRODUCTS so picks rotate across the 15 occasion pages.
// The automatic pick runs even for a page in OCCASION_GIFT_PICKS, because it is
// what counts each id's usage across the build; skipping it would change the
// picks every later page gets.
export function getGiftPicksForOccasion(screenId, catalog) {
  const productIds = OCCASION_PRODUCTS[screenId];
  if (!productIds) return [];
  const categories = new Set(
    productIds
      .map((id) => catalog.find((p) => p.id === id)?.category)
      .filter(Boolean),
  );
  const seed = Object.keys(OCCASION_PRODUCTS).indexOf(screenId);
  const automatic = getGiftPicks(catalog, { categories, exclude: productIds, seed, limit: 3 });
  const handPicked = OCCASION_GIFT_PICKS[screenId];
  if (!handPicked) return automatic;
  return handPicked.map((id) => catalog.find((p) => p.id === id)).filter(Boolean);
}

// The 4 cards in the "You May Also Like" grid. Kept here so the product page,
// the generator and the "Pairs well with" rule all agree on one definition.
export function getRelatedProductIds(productId, catalog) {
  const product = catalog.find((p) => p.id === productId);
  if (!product) return [];
  const categoryList = catalog.filter((p) => p.category === product.category);
  const categoryIndex = categoryList.findIndex((p) => p.id === productId);
  const sameCategory = [...categoryList.slice(categoryIndex + 1), ...categoryList.slice(0, categoryIndex)];
  const otherCategory = catalog.filter((p) => p.id !== productId && p.category !== product.category);
  return [...sameCategory, ...otherCategory].slice(0, 4).map((p) => p.id);
}

export function getCategoryPath(categoryId) {
  const screenId = CATEGORY_SCREEN_BY_ID[categoryId];
  return screenId && ROUTE_CONTENT[screenId] ? ROUTE_CONTENT[screenId].path : '/collections';
}

export function getProductCanonical(productId) {
  return `${SITE_ORIGIN}/products/${productId}`;
}

export function buildProductTitle(name) {
  const prefixed = /crochet/i.test(name) ? name : `Crochet ${name}`;
  const full = `${prefixed} | Handmade in Kerala | BloomyCocoon`;
  return full.length > 60 ? `${prefixed} | Handmade in Kerala` : full;
}

export function buildProductDescription(name, description, price) {
  const safePrice = Number(price) || 149;
  const priceLabel = `₹${safePrice.toLocaleString('en-IN')}`;
  const priceSentence = ` Starting from ${priceLabel}.`;
  const madeWithWhatsapp = ' Made to order in Kerala, customise on WhatsApp.';
  const madeWithoutWhatsapp = ' Made to order in Kerala.';
  const fallback = `Handmade crochet ${name}, made to order in Kerala. Starting from ${priceLabel}.`;

  const raw = (description || '').trim();
  let firstSentence = (raw.split(/(?<=[.!?])\s+/)[0] || '').trim();
  if (!firstSentence) return fallback;
  if (!/[.!?]$/.test(firstSentence)) firstSentence += '.';

  const candidates = [
    `${firstSentence}${priceSentence}${madeWithWhatsapp}`,
    `${firstSentence}${priceSentence}${madeWithoutWhatsapp}`,
  ];

  // If the full first sentence is too long, drop its trailing comma clauses
  // one at a time (never slicing mid-word) until the result fits.
  const bareSentence = firstSentence.replace(/[.!?]$/, '');
  const clauses = bareSentence.split(/,\s+/);
  for (let keep = clauses.length - 1; keep >= 1; keep -= 1) {
    const trimmedSentence = `${clauses.slice(0, keep).join(', ')}.`;
    candidates.push(`${trimmedSentence}${priceSentence}${madeWithWhatsapp}`);
    candidates.push(`${trimmedSentence}${priceSentence}${madeWithoutWhatsapp}`);
  }

  const fit = candidates.find((candidate) => candidate.length >= 110 && candidate.length <= 160);
  return fit || fallback;
}

// "Size: about 30 x 20 cm, varies by order" for every product with size data
// (owner decision, 30 December 2026, docs/claude/data/owner-answers.md Q1).
// Returns '' when a product has no size data, so the caller can hide the row.
export function formatProductSize(product) {
  const size = product?.size;
  if (!size || typeof size.h !== 'number' || typeof size.w !== 'number') return '';
  return size.varies
    ? `Size: about ${size.h} x ${size.w} cm, varies by order`
    : `Size: ${size.h} x ${size.w} cm`;
}

export function getProductRouteMetadata(product, { hasFile } = {}) {
  const safePrice = Number(product.startingPrice) || 149;
  const fixedPrice = isFixedPrice(product);
  return {
    title: buildProductTitle(product.name),
    description: buildProductDescription(product.name, product.description, safePrice),
    canonical: getProductCanonical(product.id),
    image: getSocialImageUrl(product.image || 'images/hero_crochet_scene.png', hasFile),
    category: CATEGORY_LABELS[product.category] || 'Handmade Gift',
    price: safePrice,
    id: product.id,
    // P3-8 merchant feed test set: the 10 fixedPrice products are preorder
    // (made to order), not "in stock". See docs/claude/data/owner-answers.md Q13.
    availability: fixedPrice ? 'preorder' : 'in stock',
  };
}

export function getProductBreadcrumbs(product) {
  const categoryLabel = CATEGORY_LABELS[product.category] || 'Collection';
  return {
    '@type': 'BreadcrumbList',
    '@id': `${getProductCanonical(product.id)}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: CANONICAL_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Handmade Collection',
        item: `${SITE_ORIGIN}/collections`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: categoryLabel,
        item: `${SITE_ORIGIN}${getCategoryPath(product.category)}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: product.name,
        item: getProductCanonical(product.id),
      },
    ],
  };
}

export function getSchemaImageUrl(product, hasWebp = null) {
  const rel = product?.image || 'images/hero_crochet_scene.png';
  const cleanRel = rel.replace(/^\/+/, '');
  const webpRel = cleanRel.replace(/\.png$/i, '.webp');
  const canUseWebp = typeof hasWebp === 'function' ? hasWebp(webpRel) : /\.png$/i.test(cleanRel);
  return `${SITE_ORIGIN}/${canUseWebp ? webpRel : cleanRel}`;
}

export function getProductSchema(product, { hasWebp = null } = {}) {
  const productUrl = getProductCanonical(product.id);
  const imageUrl = getSchemaImageUrl(product, hasWebp);
  const safePrice = Number(product.startingPrice) || 149;

  // P5-1a: a product with a catalog.json "gallery" lists every photo here (main + gallery);
  // a product without one keeps the single image string, unchanged.
  const galleryItems = getGalleryItems(product);
  const imageField = galleryItems.length > 1
    ? galleryItems.map((item) => getSchemaImageUrl({ image: item.image }, hasWebp))
    : imageUrl;

  return {
    '@type': 'Product',
    '@id': `${productUrl}-product`,
    name: product.name,
    description: product.description || `Handmade crochet ${product.name} crafted in Kerala by BloomyCocoon.`,
    image: imageField,
    sku: product.id,
    mpn: product.id,
    category: CATEGORY_LABELS[product.category] || 'Handmade',
    brand: {
      '@type': 'Brand',
      name: 'BloomyCocoon',
    },
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: String(safePrice),
      priceCurrency: 'INR',
      offerCount: '1',
      availability: isFixedPrice(product) ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      url: productUrl,
      priceValidUntil: '2027-12-31',
      seller: {
        '@id': `${SITE_ORIGIN}/#organization`,
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        merchantReturnLink: `${SITE_ORIGIN}/returns-cancellations`,
      },
    },
  };
}

export function getRoutePageSchema(screenId, { faqItems = [], products = [], hasWebp = null } = {}) {
  const route = getRouteContent(screenId);
  const canonical = getRouteCanonical(screenId);

  if (route.schemaType === 'FAQPage') {
    return {
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      name: route.title,
      description: route.description,
      mainEntity: faqItems,
    };
  }

  if (route.schemaType === 'Service') {
    return {
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: route.title,
      description: `${route.description} ${PAYMENT_DESCRIPTION}`,
      areaServed: [
        'Kerala',
        'Kochi',
        'Thiruvananthapuram',
        'Kozhikode',
        'Thrissur',
        'Malappuram',
        'Bengaluru',
        'Chennai',
        'Mumbai',
        'India',
      ],
      provider: {
        '@id': `${SITE_ORIGIN}/#localbusiness`,
      },
      serviceType: 'Custom crochet gifts',
    };
  }

  const page = {
    '@type': route.schemaType,
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: route.title,
    description: route.schemaType === 'AboutPage' ? ENTITY_DESCRIPTION : route.description,
    isPartOf: {
      '@id': `${SITE_ORIGIN}/#website`,
    },
    about: {
      '@id': route.schemaType === 'AboutPage' ? `${SITE_ORIGIN}/#organization` : `${SITE_ORIGIN}/#localbusiness`,
    },
  };

  if (route.schemaType === 'CollectionPage') {
    const isOccasion = Boolean(OCCASION_PRODUCTS[screenId]);
    const categoryId = CATEGORY_PAGES[screenId];
    const filteredProducts = isOccasion
      ? products.filter(p => OCCASION_PRODUCTS[screenId].includes(p.id))
      : (categoryId ? products.filter(p => p.category === categoryId) : products);

    if (filteredProducts && filteredProducts.length > 0) {
      page.mainEntity = {
        '@type': 'ItemList',
        name: (isOccasion || categoryId) ? route.title : 'BloomyCocoon Handmade Crochet Gift Collection',
        description: route.description,
        numberOfItems: filteredProducts.length,
        itemListElement: filteredProducts.map((product, index) => (
          isOccasion
            ? {
                '@type': 'ListItem',
                position: index + 1,
                item: getProductSchema(product, { hasWebp }),
              }
            : {
                '@type': 'ListItem',
                position: index + 1,
                url: getProductCanonical(product.id),
                name: product.name,
                image: getSchemaImageUrl(product, hasWebp),
              }
        )),
      };
    } else {
      page.mainEntity = {
        '@type': 'ItemList',
        name: 'BloomyCocoon handmade crochet gift categories',
        itemListElement: CATEGORY_LIST.map((name, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name,
        })),
      };
    }
  }

  if (route.schemaType === 'ContactPage') {
    page.mainEntity = {
      '@id': `${SITE_ORIGIN}/#localbusiness`,
    };
  }

  return page;
}

export function getRouteSchemaGraph(screenId, options = {}) {
  const graph = [getBreadcrumbList(screenId), getRoutePageSchema(screenId, options)];
  if (options.faqItems && options.faqItems.length > 0 && ROUTE_CONTENT[screenId]?.schemaType !== 'FAQPage') {
    const canonical = getRouteCanonical(screenId);
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      name: `${ROUTE_CONTENT[screenId]?.title || 'Gifting'} FAQ`,
      mainEntity: options.faqItems,
    });
  }
  return graph;
}

export function getProductSchemaGraph(product, { faqItems = [], hasWebp = null } = {}) {
  const graph = [getProductBreadcrumbs(product), getProductSchema(product, { hasWebp })];
  if (faqItems && faqItems.length > 0) {
    const canonical = getProductCanonical(product.id);
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      url: canonical,
      name: `${product.name} Care & Ordering FAQ`,
      mainEntity: faqItems,
    });
  }
  return graph;
}

