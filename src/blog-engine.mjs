import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import { ROUTE_SCHEMA_ID, getGiftPicks, getCategoryIdFromPath } from './route-content.mjs';
import { formatStartingPrice } from './product-cards.mjs';
import { getProductCardMarkup } from './product-cards-build.mjs';
import { stringifyJsonLd } from './json-ld.mjs';

const SITE_ORIGIN = 'https://www.bloomycocoon.com';

// Closing "Custom Orders CTA" copy on blog posts, varied by what the post slug is
// about so it doesn't read as a copy-pasted box on every article.
const CLOSING_CTA_COPY = {
  keychain: 'Have a specific keychain design, colour, or charm combination in mind? We craft custom keepsakes slowly for your meaningful celebrations.',
  baby: 'Have a specific colour, size, or personalised name idea for your baby gift in mind? We craft custom keepsakes slowly for your meaningful celebrations.',
  bouquet: 'Have a specific flower combination or colour theme in mind for your bouquet? We craft custom keepsakes slowly for your meaningful celebrations.',
  general: 'Have a specific flower combination, custom plushie idea, or personalised colour theme in mind? We craft custom keepsakes slowly for your meaningful celebrations.',
};

function getClosingCtaCopy(slug) {
  if (/baby|newborn/.test(slug)) return CLOSING_CTA_COPY.baby;
  if (/keychain/.test(slug)) return CLOSING_CTA_COPY.keychain;
  if (/bouquet|flower|valentine/.test(slug)) return CLOSING_CTA_COPY.bouquet;
  return CLOSING_CTA_COPY.general;
}

// Step 7 (24 Dec 2026): the pink "Want an exact price?" block from design-pack/pages/
// article.html. On a post with a {{price-table:}} it goes right after the first table; on
// every other post it goes at the end, with wording that fits a post that has no price table.
const WANT_PRICE_CTA = {
  bouquet: {
    heading: 'Want an exact price?',
    body: "Tell us the flowers and colours. We'll reply with the price and delivery charge.",
    whatsapp: 'Hi BloomyCocoon, I would like a price for a crochet bouquet.',
  },
  keychain: {
    heading: 'Want an exact price?',
    body: "Tell us the design and colours you'd like. We'll reply with the price and delivery charge.",
    whatsapp: 'Hi BloomyCocoon, I would like a price for a crochet keychain.',
  },
  baby: {
    heading: 'Want this made for your baby?',
    body: "Tell us the size and colours. We'll reply with the price and delivery charge.",
    whatsapp: 'Hi BloomyCocoon, I would like a price for a handmade baby gift.',
  },
  general: {
    heading: 'Want this made for you?',
    body: "Tell us your idea on WhatsApp. We'll reply with the price and delivery charge.",
    whatsapp: 'Hi BloomyCocoon, I would like a price for a handmade crochet gift.',
  },
};

function getWantPriceCta(slug) {
  if (/baby|newborn/.test(slug)) return WANT_PRICE_CTA.baby;
  if (/keychain/.test(slug)) return WANT_PRICE_CTA.keychain;
  if (/bouquet|flower|valentine/.test(slug)) return WANT_PRICE_CTA.bouquet;
  return WANT_PRICE_CTA.general;
}

function renderWantPriceCtaHtml(slug) {
  const cta = getWantPriceCta(slug);
  return `
        <div style="background: #D9B8B0; border-radius: 24px; padding: 26px 22px; margin: 36px 0; max-width: 42em">
          <p class="bc-big" style="font-size: 27px">${escapeHtml(cta.heading)}</p>
          <p style="margin: 8px 0 18px">${escapeHtml(cta.body)}</p>
          <a class="bc-btn bc-btn-wa" href="https://wa.me/919061174579" target="_blank" rel="noopener" data-whatsapp-message="${escapeHtml(cta.whatsapp)}">
            <svg class="bc-ico bc-ico-20" aria-hidden="true" focusable="false"><use href="#i-bc_whatsapp"/></svg>
            Get a price on WhatsApp
          </a>
        </div>`;
}

// Configure marked for clean, semantic HTML output
marked.setOptions({
  gfm: true,
  breaks: false,
});

// A blog post is content, not code, so nothing in it is allowed to become markup or a
// script. Raw HTML written in a post is printed as plain text, and a link or image address
// may only start with https://, http://, mailto:, / (one slash) or # — anything else, such
// as javascript: or data:, keeps its text and loses the link.
const SAFE_URL_PATTERN = /^(?:https?:\/\/|mailto:|#|\/(?!\/))/i;

export function isSafeUrl(href) {
  // Strip the whitespace and control characters a browser ignores before it reads the
  // scheme, so "java\tscript:..." cannot slip past the check.
  const cleaned = String(href || '').replace(/[\u0000-\u0020\u007f-\u00a0]/g, '');
  return SAFE_URL_PATTERN.test(cleaned);
}

marked.use({
  renderer: {
    // Raw HTML in a post, block or inline, is shown as the text that was written.
    html({ text }) {
      return escapeHtml(text);
    },
    // Returning false hands the token back to marked's own renderer.
    link(token) {
      if (isSafeUrl(token.href)) return false;
      return token.autolink ? escapeHtml(token.text) : this.parser.parseInline(token.tokens);
    },
    image(token) {
      if (isSafeUrl(token.href)) return false;
      const altText = token.tokens
        ? this.parser.parseInline(token.tokens, this.parser.textRenderer)
        : token.text;
      return escapeHtml(altText);
    },
  },
});

/**
 * Parses frontmatter (YAML-like) and markdown body.
 */
export function parseFrontmatter(markdownText) {
  const match = markdownText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    throw new Error('Missing frontmatter delimiters (--- ... ---)');
  }

  const yamlContent = match[1];
  const body = match[2].trim();
  const data = {};
  let currentList = null;

  for (const rawLine of yamlContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    if (line.startsWith('- ') && currentList) {
      currentList.push(line.slice(2).trim().replace(/^['"]|['"]$/g, ''));
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1].trim();
      let val = kvMatch[2].trim();
      if (!val) {
        currentList = [];
        data[key] = currentList;
      } else {
        currentList = null;
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        } else if (val.startsWith('[') && val.endsWith(']')) {
          val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, ''));
        }
        data[key] = val;
      }
    }
  }

  // Validate required frontmatter fields
  const required = ['title', 'description', 'slug', 'date', 'image', 'related'];
  for (const req of required) {
    if (!data[req]) {
      throw new Error(`Missing required frontmatter field "${req}"`);
    }
  }

  // The slug becomes a URL, the date a <time> value and the image an <img> address, so each
  // is checked here and the build stops on anything unexpected.
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
    throw new Error(`Invalid frontmatter slug "${data.slug}": use only a-z, 0-9 and hyphens`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    throw new Error(`Invalid frontmatter date "${data.date}": use YYYY-MM-DD`);
  }
  if (!/^images\/[a-z0-9][a-z0-9._-]*\.(?:png|webp|jpg|jpeg)$/i.test(data.image) || data.image.includes('..')) {
    throw new Error(`Invalid frontmatter image "${data.image}": use a file directly in images/ ending in .png, .webp, .jpg or .jpeg`);
  }

  return { data, content: body };
}

/**
 * Loads and parses all markdown blog posts from content/blog/
 */
export async function getAllBlogPosts(contentDir = path.resolve('content/blog')) {
  if (!existsSync(contentDir)) {
    return [];
  }

  const files = await readdir(contentDir);
  const mdFiles = files.filter((f) => f.endsWith('.md'));
  const posts = [];

  for (const file of mdFiles) {
    const filePath = path.join(contentDir, file);
    const raw = await readFile(filePath, 'utf8');
    const { data, content } = parseFrontmatter(raw);

    const expectedSlug = file.replace(/\.md$/, '');
    if (data.slug !== expectedSlug) {
      throw new Error(`Post slug "${data.slug}" in ${file} does not match filename without .md ("${expectedSlug}")`);
    }

    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.ceil(words / 200));
    const readingTime = `${readingMinutes} min read`;
    const parsedHtml = marked.parse(content);
    const htmlContent = parsedHtml.replace(/<img\s+(?![^>]*loading=)/gi, '<img loading="lazy" decoding="async" ');

    posts.push({
      ...data,
      wordCount: words,
      readingMinutes,
      readingTime,
      htmlContent,
      rawMarkdown: content,
      filePath,
    });
  }

  // Sort newest first by date
  posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return posts;
}

/**
 * Helper to escape HTML characters
 */
export function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Replaces {{price-table:<category>}} placeholders (written on their own line in a post)
 * with a plain price row table: name, link and "Starting from" price, matching design-pack's
 * .bc-prose table (step 7, 24 Dec 2026). Built from the catalog at build time so prices never
 * drift from src/catalog.json. Drops the "Want an exact price?" block right after the first
 * table it renders; returns usedPriceTable so the caller knows whether it still needs to add
 * that block at the end of the post instead.
 */
export function renderPriceTables(htmlContent, catalog, slug = 'post') {
  let tableCount = 0;
  const html = htmlContent.replace(/<p>\s*\{\{price-table:([a-z0-9-]+)\}\}\s*<\/p>/gi, (_match, category) => {
    const items = catalog.filter((item) => item.category === category);
    if (items.length === 0) {
      throw new Error(`Blog post "${slug}" uses {{price-table:${category}}} but the catalog has no products in that category`);
    }
    tableCount += 1;
    const rows = items.map((item) => `
          <tr>
            <td><a href="/products/${escapeHtml(item.id)}">${escapeHtml(item.name)}</a></td>
            <td>Starting from ${escapeHtml(formatStartingPrice(item.startingPrice))}</td>
          </tr>`).join('');
    const tableHtml = `<div style="overflow-x: auto"><table style="min-width: 320px"><tbody>${rows}
        </tbody></table></div>`;
    return tableCount === 1 ? `${tableHtml}${renderWantPriceCtaHtml(slug)}` : tableHtml;
  });
  return { html, usedPriceTable: tableCount > 0 };
}

/**
 * Generate picture tag for responsive site images
 */
export function renderResponsivePicture(imagePath, altText, isAboveFold = false, forCard = false) {
  const cleanPath = String(imagePath || '').replace(/^\/+/, '');
  const baseNameMatch = cleanPath.match(/^images\/([^.]+)\.(png|webp)$/i);
  const imgClass = forCard ? 'bc-blog-card-img' : 'bc-blog-feature-img';
  const sizeAttrs = forCard ? '' : ' width="800" height="450"';

  if (baseNameMatch) {
    const name = baseNameMatch[1];
    return `<picture class="contents">
        <source srcset="/images/${name}-320.webp 320w, /images/${name}-480.webp 480w, /images/${name}-640.webp 640w" sizes="(min-width: 1024px) 768px, 100vw" type="image/webp">
        <img src="/${cleanPath.replace(/\.webp$/i, '.png')}" alt="${escapeHtml(altText)}" class="${imgClass}"${sizeAttrs} ${isAboveFold ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    </picture>`;
  }

  return `<img src="/${cleanPath}" alt="${escapeHtml(altText)}" class="${imgClass}"${sizeAttrs} ${isAboveFold ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

/**
 * Format YYYY-MM-DD date into friendly readable string (e.g. November 13, 2026)
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const mIdx = parseInt(month, 10) - 1;
  return `${months[mIdx] || month} ${parseInt(day, 10)}, ${year}`;
}

/**
 * Replace the metadata, open-graph, schema, and app-viewport content in baseHtml
 */
function applyBlogShell({
  baseHtml,
  title,
  description,
  canonicalUrl,
  ogType = 'website',
  ogImage = 'images/hero_crochet_scene.png',
  schemaGraph,
  screenId,
  mainContentHtml,
  unifiedFooterHtml,
}) {
  let next = baseHtml;

  // 1. Meta title & description
  next = next.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  next = next.replace(
    /<meta\s+name=["']description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}">`
  );

  // 2. Canonical
  next = next.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`
  );

  // 3. Robots (ensure index, follow for blog pages)
  next = next.replace(
    /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`
  );

  // 4. OpenGraph tags
  next = next.replace(
    /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}">`
  );
  next = next.replace(
    /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}">`
  );
  next = next.replace(
    /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`
  );
  next = next.replace(
    /<meta\s+property=["']og:type["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}">`
  );
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_ORIGIN}/${ogImage.replace(/^\/+/, '').replace(/\.webp$/i, '.png')}`;
  next = next.replace(
    /<meta\s+property=["']og:image["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(fullOgImage)}">`
  );

  // 5. Twitter tags
  next = next.replace(
    /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`
  );
  next = next.replace(
    /<meta\s+name=["']twitter:description["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`
  );
  next = next.replace(
    /<meta\s+property=["']twitter:url["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta property="twitter:url" content="${escapeHtml(canonicalUrl)}">`
  );
  next = next.replace(
    /<meta\s+name=["']twitter:image["']\s+content=["'][^"']*["']\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(fullOgImage)}">`
  );

  // 6. Schema JSON-LD replacement
  const schemaBlock = `<script type="application/ld+json" id="${ROUTE_SCHEMA_ID}">
${stringifyJsonLd({ '@context': 'https://schema.org', '@graph': schemaGraph })}
    </script>`;

  const schemaRegex = new RegExp(`<script\\b[^>]*\\bid=["'](?:${ROUTE_SCHEMA_ID}|route-schema)["'][^>]*>[\\s\\S]*?<\\/script>`, 'i');
  if (schemaRegex.test(next)) {
    next = next.replace(schemaRegex, schemaBlock);
  } else {
    next = next.replace('</head>', `    ${schemaBlock}\n</head>`);
  }

  // 7. Inject isolated screen into app-viewport
  const viewportPattern = /(<div\b[^>]*\bid=["']app-viewport["'][^>]*>)([\s\S]*?)(<\/div>\s*<!--\s*Global Floating WhatsApp Button)/i;
  const screenHtml = `\n        <section class="screen active bc" id="${screenId}">
            ${mainContentHtml}
            ${unifiedFooterHtml}
        </section>\n    `;

  if (viewportPattern.test(next)) {
    next = next.replace(viewportPattern, `$1${screenHtml}$3`);
  } else {
    // Fallback: replace within any app-viewport closing
    const altViewportPattern = /(<div\b[^>]*\bid=["']app-viewport["'][^>]*>)([\s\S]*?)(<\/div>)/i;
    next = next.replace(altViewportPattern, `$1${screenHtml}$3`);
  }

  return next;
}

/**
 * Generate Blog Index (/blog) HTML
 */
export function generateBlogIndexHtml({ baseHtml, posts, unifiedFooterHtml }) {
  const title = 'BloomyCocoon Blog: Handmade Crochet Gift Ideas and Guides';
  const intro = 'Gift ideas and simple guides on handmade crochet, from BloomyCocoon Studio.';
  const canonicalUrl = `${SITE_ORIGIN}/blog`;

  const schemaGraph = [
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_ORIGIN,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description: intro,
      isPartOf: {
        '@id': `${SITE_ORIGIN}/#website`,
      },
      breadcrumb: {
        '@id': `${canonicalUrl}#breadcrumb`,
      },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'ItemList',
      '@id': `${canonicalUrl}#itemlist`,
      itemListElement: posts.map((post, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: post.title,
        url: `${SITE_ORIGIN}/blog/${post.slug}`,
      })),
    },
  ];

  // Step 7 (24 Dec 2026): the drawn card is picture + title only; the date, author, reading
  // time and description are live today and not in the drawing, so they go below the title in
  // the same plain small-text style used for a product card's price (design-pack/README.md
  // rule 3).
  const postCardsHtml = posts.length > 0
    ? posts.map((post, idx) => {
        const isAboveFold = idx === 0;
        const formattedDate = formatDisplayDate(post.date);
        return `
            <a class="bc-card" href="/blog/${post.slug}">
              <span class="bc-pic" style="aspect-ratio: 4/3">${renderResponsivePicture(post.image, post.imageAlt || post.title, isAboveFold, true)}</span>
              <h2 style="font-size: 25px; margin-top: 14px; line-height: 1.2">${escapeHtml(post.title)}</h2>
              <p style="font-size: 14px; color: #5C463F; margin-top: 6px">
                <time datetime="${post.date}">${formattedDate}</time> &middot; By BloomyCocoon Studio &middot; ${escapeHtml(post.readingTime || '4 min read')}
              </p>
              <p style="font-size: 15px; margin-top: 8px">${escapeHtml(post.description)}</p>
            </a>`;
      }).join('')
    : `
            <div style="grid-column: 1 / -1; text-align: center; padding: 48px 0">
              <h2>New stories coming soon</h2>
              <p class="bc-lead" style="margin-top: 10px">We are preparing thoughtful crochet guides and handcrafted gift ideas. Check back soon.</p>
            </div>`;

  const mainContentHtml = `
      <main>
        <section style="background: #D9B8B0; color: #2A1611">
          <div class="bc-wrap" style="padding-top: 22px; padding-bottom: 36px">
            <nav aria-label="Breadcrumb" style="font-size: 15px; margin-bottom: 6px"><a href="/" style="color: #2A1611; display: inline-flex; align-items: center; min-height: 44px">Home</a> / Blog</nav>
            <h1>BloomyCocoon Blog</h1>
            <p class="bc-lead" style="margin-top: 16px">${escapeHtml(intro)}</p>
          </div>
        </section>
        <div class="bc-scallop" style="--c: #D9B8B0"></div>
        <section class="bc-wrap" style="padding-top: 44px">
          <div class="bc-grid bc-g3 bc-blog-grid">${postCardsHtml}</div>
        </section>
      </main>`;

  return applyBlogShell({
    baseHtml,
    title,
    description: intro,
    canonicalUrl,
    ogType: 'website',
    ogImage: posts[0]?.image || 'images/hero_crochet_scene.png',
    schemaGraph,
    screenId: 'screen-blog',
    mainContentHtml,
    unifiedFooterHtml,
  });
}

/**
 * Helper to get clean human labels for related paths
 */
function getPathDisplayLabel(relPath, allPosts = []) {
  if (relPath.startsWith('/blog/')) {
    const slug = relPath.replace('/blog/', '');
    const match = allPosts.find((p) => p.slug === slug);
    if (match) return match.title;
  }
  const map = {
    '/crochet-bouquets': 'Handmade Crochet Bouquets',
    '/crochet-plushies': 'Crochet Plushies & Amigurumi',
    '/crochet-keychains': 'Crochet Keychains & Charms',
    '/crochet-baby-gifts': 'Crochet Baby Gifts & Sets',
    '/crochet-accessories': 'Crochet Accessories & Totes',
    '/crochet-home-decor': 'Crochet Home & Decor',
    '/crochet-gift-combos': 'Crochet Gift Combos & Hampers',
    '/anniversary-gifts': 'Curated Anniversary Gifts',
    '/valentines-day-gifts': "Valentine's Day Gifts",
    '/send-gifts-to-kerala': 'Send Gifts to Kerala from Abroad',
    '/crochet-gifts-kerala': 'Crochet Gifts in Kerala',
    '/eid-gifts': 'Eid Gifts',
    '/vishu-gifts': "Vishu Gifts",
    '/mothers-day-gifts': "Mother's Day Gifts",
    '/diwali-gifts': "Diwali Gifts",
    '/onam-gifts': "Onam Gifts",
    '/raksha-bandhan-gifts': "Raksha Bandhan Gifts",
    '/friendship-day-gifts': "Friendship Day Gifts",
    '/fathers-day-gifts': "Father's Day Gifts",
    '/birthday-gifts': 'Curated Birthday Gifts',
    '/baby-shower-gifts': 'Baby Shower & Newborn Gifts',
    '/return-gifts': 'Return Gifts & Small Celebrations',
    '/custom-order': 'Custom Crochet Orders',
    '/crochet-care': 'Crochet Care & Wash Guide',
    '/collections': 'Full Handmade Collection',
    '/about': 'About BloomyCocoon',
  };
  if (map[relPath]) return map[relPath];
  if (relPath.startsWith('/products/')) {
    const slug = relPath.replace('/products/', '');
    return slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  return relPath.replace(/^\//, '').replace(/-/g, ' ');
}

/**
 * Generate Single Blog Post (/blog/<slug>) HTML
 */
export function generateBlogPostHtml({ baseHtml, post, allPosts, unifiedFooterHtml, catalog = [] }) {
  // Optional frontmatter titleSuffix lets a post shorten or drop the default suffix to keep <title> within ~60 characters.
  const titleSuffix = typeof post.titleSuffix === 'string' ? post.titleSuffix : ' | BloomyCocoon Blog';
  const title = `${post.title}${titleSuffix}`;
  const description = post.description;
  const canonicalUrl = `${SITE_ORIGIN}/blog/${post.slug}`;
  const formattedDate = formatDisplayDate(post.date);

  const schemaGraph = [
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_ORIGIN,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: `${SITE_ORIGIN}/blog`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: post.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      isPartOf: {
        '@id': `${SITE_ORIGIN}/#website`,
      },
      mainEntityOfPage: canonicalUrl,
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      author: {
        '@type': 'Organization',
        name: 'BloomyCocoon Studio',
        url: SITE_ORIGIN,
      },
      publisher: {
        '@type': 'Organization',
        name: 'BloomyCocoon',
        url: SITE_ORIGIN,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/icon-512.png`,
        },
      },
      image: `${SITE_ORIGIN}/${post.image.replace(/^\/+/, '').replace(/\.webp$/i, '.png')}`,
      inLanguage: 'en-IN',
    },
  ];

  // Optional "products:" frontmatter list (catalog ids) rendered as product cards at the end of the post
  const productIds = Array.isArray(post.products) ? post.products : [];
  const postProducts = productIds.map((id) => {
    const product = catalog.find((item) => item.id === id);
    if (!product) {
      throw new Error(`Blog post "${post.slug}" lists unknown product id "${id}" in frontmatter products`);
    }
    return product;
  });
  const productsHtml = postProducts.length > 0 ? `
        <section class="bc-wrap bc-sec" aria-labelledby="blog-gifts-heading">
          <h2 id="blog-gifts-heading" style="margin-bottom: 26px">Gifts from this guide</h2>
          <div class="bc-grid bc-g4">
            ${postProducts.map((product) => getProductCardMarkup({ ...product, featured: false })).join('\n')}
          </div>
        </section>` : '';

  // Gift picks: real catalog products not yet indexed by Google, matched by
  // category to this post's own featured products and related category pages.
  // Gives Google a crawl path to them. Deterministic: same post, same picks.
  const postCategories = new Set();
  for (const id of productIds) {
    const category = catalog.find((item) => item.id === id)?.category;
    if (category) postCategories.add(category);
  }
  for (const relPath of Array.isArray(post.related) ? post.related : []) {
    const categoryId = getCategoryIdFromPath(relPath);
    if (categoryId) postCategories.add(categoryId);
  }
  const postSeed = allPosts.findIndex((p) => p.slug === post.slug);
  // The automatic pick runs even for a post with its own "giftPicks:" list, because
  // it is what counts each id's usage across the build; skipping it would change the
  // picks every later post gets.
  const automaticPicks = getGiftPicks(catalog, {
    categories: postCategories,
    exclude: productIds,
    seed: postSeed,
    limit: 3,
  });
  const giftPickIds = Array.isArray(post.giftPicks) ? post.giftPicks : null;
  const giftPicks = giftPickIds
    ? giftPickIds
      .map((id) => {
        const product = catalog.find((item) => item.id === id);
        if (!product) {
          throw new Error(`Blog post "${post.slug}" lists unknown product id "${id}" in frontmatter giftPicks`);
        }
        return product;
      })
      .filter((product) => !product.hidden)
    : automaticPicks;
  const giftPicksHtml = giftPicks.length > 0 ? `
        <section class="bc-wrap bc-sec" aria-labelledby="blog-gift-picks-heading">
          <h2 id="blog-gift-picks-heading" style="margin-bottom: 26px">Gift Picks</h2>
          <div class="bc-grid bc-g4">
            ${giftPicks.map((product) => getProductCardMarkup({ ...product, featured: false })).join('\n')}
          </div>
        </section>` : '';

  // Related links block, as the chip row used for "Other occasions" on category pages
  const relatedLinks = Array.isArray(post.related) ? post.related : [];
  const relatedChipsHtml = relatedLinks.map((relPath) => `<a class="bc-chip" href="${relPath}">${escapeHtml(getPathDisplayLabel(relPath, allPosts))}</a>`).join('');

  // More from blog (2 other posts), the same card as the blog list
  const otherPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const otherPostsHtml = otherPosts.map((other) => `
            <a class="bc-card" href="/blog/${other.slug}">
              <span class="bc-pic" style="aspect-ratio: 4/3">${renderResponsivePicture(other.image, other.imageAlt || other.title, false, true)}</span>
              <h2 style="font-size: 22px; margin-top: 14px; line-height: 1.2">${escapeHtml(other.title)}</h2>
              <p style="font-size: 14px; color: #5C463F; margin-top: 6px"><time datetime="${other.date}">${formatDisplayDate(other.date)}</time></p>
            </a>`).join('');

  const { html: proseHtml, usedPriceTable } = renderPriceTables(post.htmlContent, catalog, post.slug);

  const mainContentHtml = `
      <main>
        <section style="background: #A8B5A2; color: #2A1611">
          <div class="bc-wrap" style="padding-top: 22px; padding-bottom: 36px">
            <nav aria-label="Breadcrumb" style="font-size: 15px"><a href="/" style="color: #2A1611; display: inline-flex; align-items: center; min-height: 44px">Home</a> / <a href="/blog" style="color: #2A1611; display: inline-flex; align-items: center; min-height: 44px">Blog</a></nav>
            <h1>${escapeHtml(post.title)}</h1>
            <p class="bc-lead" style="margin-top: 16px">By BloomyCocoon Studio, ${formattedDate} &middot; ${escapeHtml(post.readingTime || '4 min read')}</p>
          </div>
        </section>
        <div class="bc-scallop" style="--c: #A8B5A2"></div>

        <article class="bc-wrap" style="padding-top: 40px">
          <div class="bc-prose">
            <div style="border-radius: 18px; overflow: hidden; margin-bottom: 28px; background: #DCCFC0">
              ${renderResponsivePicture(post.image, post.imageAlt || post.title, true)}
            </div>
            ${proseHtml}
          </div>
          ${!usedPriceTable ? renderWantPriceCtaHtml(post.slug) : ''}
        </article>

        ${productsHtml}
        ${giftPicksHtml}

        ${relatedChipsHtml ? `
        <section class="bc-wrap bc-sec">
          <h2 style="margin-bottom: 20px">Related guides and collections</h2>
          <div class="bc-row">${relatedChipsHtml}</div>
        </section>` : ''}

        <section style="background: #A8B5A2; margin-top: 12px">
          <div class="bc-wrap" style="padding-top: 44px; padding-bottom: 44px; text-align: center">
            <h2>Looking for a custom crochet gift?</h2>
            <p class="bc-lead" style="margin: 14px auto 22px; max-width: 42em">${escapeHtml(getClosingCtaCopy(post.slug))}</p>
            <a class="bc-btn" href="/custom-order">Start a custom order</a>
          </div>
        </section>
        <div class="bc-scallop" style="--c: #A8B5A2"></div>

        ${otherPosts.length > 0 ? `
        <section class="bc-wrap bc-sec">
          <h2 style="margin-bottom: 26px">More from the blog</h2>
          <div class="bc-grid">${otherPostsHtml}</div>
        </section>` : `
        <section class="bc-wrap bc-sec" style="text-align: center">
          <a class="bc-btn" href="/blog">Back to the blog</a>
        </section>`}
      </main>`;

  return applyBlogShell({
    baseHtml,
    title,
    description,
    canonicalUrl,
    ogType: 'article',
    ogImage: post.image,
    schemaGraph,
    screenId: 'screen-blog-post',
    mainContentHtml,
    unifiedFooterHtml,
  });
}

