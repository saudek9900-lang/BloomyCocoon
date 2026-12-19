# P9-2: CTR titles for the price guide and baby pages

Start by syncing with GitHub (CLAUDE.md step 0). Branch: seo/p9-2-ctr-titles. PR title: "P9-2: CTR titles: price guide + baby pages". Lane L7. Model: Sonnet 5.5, medium thinking. Needs P9-1 merged (both edit src/route-content.mjs).

## Why (Search Console, 18 Nov to 15 Dec 2026: impressions, clicks, average position)
- /blog/crochet-bouquet-price-guide: 1,109, 5, 7.7. Top queries: "crochet bouquet price" 204 at 8.2, "crochet bouquet top price" 64 at 9.4, "crochet flower bouquet price" 48 at 11.6, "crochet rose bouquet price" 42 at 10.1, "crochet bouquet price in india" 15 at 9.3.
- /crochet-baby-gifts: 201, 1, 7.0. /products/baby-booties-cap-set: 134, 1, 4.7. Queries: "crochet gifts for babies" 27 at 9.1, "baby crochet gifts" 18 at 5.9, "crochet baby shower gifts" 14 at 4.8, "crochet baby set price" 10 at 1.1.
- These pages are seen on page 1 but rarely clicked: titles and descriptions need to match the searches better.
- P6-1 already rewrote the price guide title once ("Crochet Bouquet Price Guide: From ₹149"). Do not undo the "From ₹X" idea; improve the match.

## Steps
T1 Price guide (content/blog/crochet-bouquet-price-guide.md frontmatter)
- Title starts with "Crochet Bouquet Price in India" and keeps "From ₹X" (X = lowest startingPrice in the bouquets category of src/catalog.json, read it, do not hardcode). 60 characters or less with the suffix.
- Description 140 to 155 characters: starting-from prices for rose, lily, tulip, sunflower and mixed bouquets (only types that exist in the catalog), single stems, final price confirmed on WhatsApp. "Starting from" wording only.
- In the body, make sure there is one short answer near the top that says the price range in one sentence, using catalog values (lowest and highest bouquet startingPrice). If such a sentence exists, leave it.

T2 Baby pages
- /crochet-baby-gifts (src/route-content.mjs 'screen-crochet-baby-gifts'): title keeps "Crochet Baby Gifts" and adds "Newborn" or "Baby Shower" if it fits in 60 characters with the suffix; keep "From ₹X" read from the catalog (lowest baby-gifts startingPrice). Description mentions only items on the page, plus baby shower and newborn.
- baby-booties-cap-set product page: only if product titles/descriptions are built per product with an override option. If there is no clean per-product override, change nothing and say so.

## Rules
Same as P9-1: no URL/canonical changes, no invented facts, UK spelling, "Starting from" prices only, do not commit public/sitemap.xml.

## Verify (final report)
- Table: old vs new title and description, with character counts, for every changed page.
- Build and all test:* scripts pass after merging origin/main. Merge by the CLAUDE.md Merging rules, sync main, give the merge commit. Next task: P9-3.
