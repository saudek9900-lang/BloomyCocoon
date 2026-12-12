# P6-4: Internal links to unindexed products + remove SearchAction

Start by syncing local files with GitHub (CLAUDE.md step 0). Branch: seo/p6-4-links. PR title: "P6-4: Internal links to unindexed products + remove SearchAction". Lane L6. Needs P6-2 merged. Model: Sonnet 5.5, medium thinking.
Read first: docs/claude/growth-plan-2026-11-28.md (why), CLAUDE.md (rules).

## Why
41 product URLs are not indexed. 15 of them are the owner's current Search Console priority list (as of 11 Dec 2026): frog-plushie, mushroom-keychain, initial-letter-keychain, baby-bunny-plushie, baby-bear-plushie, baby-name-garland, crochet-earrings, bag-charm, crochet-coin-pouch, crochet-phone-sleeve, mini-flower-pot, crochet-plant-holder, baby-gift-combo, custom-premium-bouquet, custom-crochet-hamper. Google needs a crawl path (an internal link) to find and index a URL; the occasion pages and blog posts that already rank are the best source of that path. Also: Google retired the sitelinks search box in Nov 2024, so the WebSite SearchAction schema (`/collections?search={search_term_string}`) is dead weight and shows up as a "referring page" for most products in URL Inspection.

## Steps
T1 Gift picks data
- In `src/route-content.mjs` add `UNINDEXED_GIFT_PICKS` (the 15 ids above, in that order) and a deterministic picker `getGiftPicks(catalog, { categories, exclude, seed, limit })`: rotate the list by `seed`, keep only products whose category is in `categories` and whose id is not in `exclude`, return the first `limit`. Add `getGiftPicksForOccasion(screenId, catalog)` that derives `categories` from the products already on that occasion page (`OCCASION_PRODUCTS[screenId]`), excludes those same ids, and seeds on the screen's position in `OCCASION_PRODUCTS` so picks rotate across pages instead of repeating the same 3.

T2 Occasion pages
- For each of the 15 occasion screens in index.html (anniversary, valentines, send-kerala, kerala-gifts, eid, vishu, mothers-day, fathers-day, friendship-day, raksha-bandhan, onam, diwali, birthday, baby-shower, return-gifts), add an empty "Gift picks" section right after the existing product grid section, with an empty container `id="<prefix>-gift-picks"` (same prefix as its `-product-grid` id).
- In `scripts/generate-route-html.mjs`, after filling `OCCASION_GRID_MAP` grids, fill each `-gift-picks` container using `getGiftPicksForOccasion` + `renderCollectionProductsHtml`, so both the static per-route HTML and the SPA shell (same `dist/index.html`) carry the links. Skip the section (leave the container empty, no heading left dangling) if a page has zero matches.

T3 Blog posts
- In `src/blog-engine.mjs`, add a "Gift picks" section (new heading, separate from the existing "Gifts from this guide" block) after the existing per-post product cards. Derive the post's categories from its `products:` frontmatter ids and from any category-page path in its `related:` list (map path -> category via `CATEGORY_PAGES`/`ROUTE_CONTENT`). Exclude ids already in `products:`. Seed on the post's index in `getAllBlogPosts()` so picks rotate across posts. Apply to every post in content/blog/ (all are indexed per the 28 Nov check).
- Limit to 3 picks per post/page. No pick on a page/post where nothing matches its categories — do not force it.

T4 Remove SearchAction
- Delete the `potentialAction` (`SearchAction`) property from the `WebSite` node in index.html's `#site-schema` JSON-LD. Leave the rest of the WebSite node (name, url, description, inLanguage, publisher) untouched.

## Rules
- Only real catalog items and data (src/catalog.json). Invent nothing: no new products, no sizes, no prices beyond "Starting from", no claims.
- Keep every URL, canonical and redirect. Exactly one H1, one canonical, one footer per page. Valid JSON-LD. No shippingDetails, aggregateRating or review.
- Do not touch product pages, category pages, or app.js (occasion/category grids and now gift-picks blocks are filled at build time into the shared dist/index.html, which is also the SPA shell — no runtime JS needed).
- Do not commit public/sitemap.xml.

## Verify (in the final report)
- List, for each of the 15 occasion pages and each blog post, which gift-pick products were linked (or "none matched").
- Confirm all 15 priority product ids are linked from at least one page.
- `git fetch origin && git merge origin/main`, then `npm run build`, `npm run test:jsonld` and every `test:*` script must pass.
- Confirm the SearchAction/potentialAction block is gone from the built site-schema and nothing else in the WebSite node changed.
- Confirm one H1 and one canonical on a sample of built pages (an occasion page and a blog post).
- If everything passes, merge the PR yourself by the "Merging" rules in CLAUDE.md, sync main, report the merge commit id.
- Next runnable task: P6-3 (icons to inline SVG) is NOT DRAFTED and runs alone (Opus 5.5, high). Tell Saud to ask the planning chat for it.

## 2026-12-12 update: fuller unindexed list exists, not yet acted on
After this prompt was written and the task below was implemented (PR #66), a fresher Search Console check (owner-answers.md Q20, 12 Dec 2026) found 37 unindexed products, not 15 — a superset of the 15 above plus 22 more (single-crochet-rose, single-sunflower-stem, mini-bouquet-note-card, couple-bouquet-combo, couple-keychain-combo, strawberry-keychain, teddy-keychain, cat-keychain, bunny-plushie, cat-plushie, dinosaur-plushie, custom-animal-plushie, mini-pocket-plushies, baby-booties, baby-cap, baby-shower-mini-set, crochet-coaster, table-decor-piece, door-hanging, custom-name-decor, wall-hanging, and custom-crochet-hamper/custom-premium-bouquet/baby-gift-combo/initial-letter-keychain/crochet-earrings, already in the 15). `UNINDEXED_GIFT_PICKS` in `src/route-content.mjs` still only lists the original 15. Extending it to the fuller 37-list is real follow-up work (bigger rotation pool, same mechanism) — not done here. Ask Saud whether to draft a P6-4b for it before running one.
