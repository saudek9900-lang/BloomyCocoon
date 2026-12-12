# P6-4: Internal links to unindexed products + remove SearchAction

Start by syncing local files with GitHub (CLAUDE.md step 0). Branch: seo/p6-4-links. PR title: "P6-4: Internal links to unindexed products + remove SearchAction". Lane L6. Model: Sonnet 5.5, medium thinking.
Read first: docs/claude/growth-plan-2026-11-28.md (why this task exists), docs/claude/data/owner-answers.md Q20 (the exact unindexed list this task uses), and CLAUDE.md (rules).

## Why
- Search Console (owner-answers.md Q20, 12 Dec 2026): 37 of 71 products are not indexed. Category pages already list every product in their category, and /collections lists all 71, but occasion pages and blog posts only link to a hand-picked few products each. Indexed pages that Google already crawls regularly can pass discovery to the unindexed products they link to.
- The WebSite JSON-LD on every page still carries a SearchAction `potentialAction` pointing at a sitelinks search box. Google retired the sitelinks search box in Nov 2024; this template URL shows up as a "referring page" for most products in Search Console and does nothing useful.

## T1: Remove the dead SearchAction schema
In `index.html`, inside the `#site-schema` JSON-LD `@graph`, the `WebSite` entry has a `"potentialAction": { "@type": "SearchAction", ... }` property. Delete that property (keep the rest of the `WebSite` entry: `@type`, `@id`, `name`, `url`, `description`, `inLanguage`, `publisher`). This block is untouched by the per-route build step, so it is present on every generated page — removing it here removes it everywhere. Run `npm run test:jsonld` after, to confirm nothing else depended on it.

## T2: "Gift picks" on occasion pages (15 pages)
Each occasion screen in `index.html` (`<section id="screen-X-gifts">`) has a curated product grid (e.g. `id="anniversary-product-grid"`) inside a `<section class="mb-14">` with an `<h2>Curated ... Selections</h2>`. Immediately after that section's closing `</section>` (before the FAQ section), add a new, lightweight section — no product images, just pill-style links, to keep the per-page weight small (this follows the P6-8 icon-payload work: new content should not add it back):

```html
<section class="mb-14">
    <h2 class="font-headline-md text-2xl text-primary mb-4">More Gift Picks</h2>
    <ul class="flex flex-wrap gap-3">
        <li><a href="/products/<id>" class="inline-flex items-center gap-2 bg-surface-container-low hover:bg-secondary-container px-4 py-2.5 rounded-full text-sm font-label-md text-on-surface transition-colors"><svg class="icon text-[16px]" aria-hidden="true" focusable="false"><use href="#i-arrow_forward"/></svg> <Product Name></a></li>
        ...
    </ul>
</section>
```

For each occasion screen, the picks are: every unindexed product (owner-answers.md Q20) whose category is already one of that occasion's existing curated categories, that is not already in that occasion's own product grid, capped at 4. Use each product's real name and category from `src/catalog.json` (do not retype them by hand — look them up). This is the exact, already-computed list (screen id | picks by product id):

| Screen | Picks |
|---|---|
| screen-anniversary-gifts | single-crochet-rose, single-sunflower-stem, mini-bouquet-note-card, baby-gift-combo |
| screen-valentines-day-gifts | single-sunflower-stem, custom-crochet-hamper, baby-gift-combo, initial-letter-keychain |
| screen-send-gifts-to-kerala | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| screen-crochet-gifts-kerala | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, initial-letter-keychain |
| screen-eid-gifts | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| screen-vishu-gifts | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| screen-mothers-day-gifts | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| screen-diwali-gifts | couple-bouquet-combo, baby-gift-combo, couple-keychain-combo, initial-letter-keychain |
| screen-onam-gifts | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| screen-raksha-bandhan-gifts | couple-bouquet-combo, baby-gift-combo, couple-keychain-combo, strawberry-keychain |
| screen-friendship-day-gifts | single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo, custom-crochet-hamper |
| screen-fathers-day-gifts | couple-bouquet-combo, baby-gift-combo, couple-keychain-combo, strawberry-keychain |
| screen-birthday-gifts | single-crochet-rose, custom-premium-bouquet, couple-bouquet-combo, baby-gift-combo |
| screen-baby-shower-gifts | mini-bouquet-note-card, couple-bouquet-combo, custom-crochet-hamper, couple-keychain-combo |
| screen-return-gifts | single-sunflower-stem, custom-premium-bouquet, mini-bouquet-note-card, couple-bouquet-combo |

Do not add this block to /collections, category pages, /cart or /workshops — only the 15 occasion screens above.

## T3: "Gift picks" on blog posts (append to existing `products:` frontmatter)
Blog posts already render a "Gifts from this guide" product-card section from the `products:` list in each post's frontmatter (`src/blog-engine.mjs`, `generateBlogPostHtml`). For this task, just add more product ids to each post's existing `products:` list (reuses the existing mechanism, no new code) — append the ids below in order, after the ids already there:

| Post | Add to `products:` |
|---|---|
| crochet-bouquet-price-guide.md | single-sunflower-stem, custom-premium-bouquet |
| crochet-bouquet-vs-fresh-flowers.md | single-sunflower-stem, custom-premium-bouquet |
| crochet-gift-hamper-ideas.md | mini-bouquet-note-card, couple-bouquet-combo, baby-gift-combo, couple-keychain-combo |
| crochet-gift-ideas-christmas-new-year.md | mini-bouquet-note-card, couple-bouquet-combo, custom-crochet-hamper, baby-gift-combo |
| crochet-keychain-gift-guide.md | cat-keychain, mushroom-keychain |
| crochet-return-gift-ideas.md | single-crochet-rose, strawberry-keychain, teddy-keychain, crochet-earrings |
| crochet-vs-knitting-difference.md | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, bunny-plushie |
| handmade-crochet-gifts-for-newborn-baby.md | baby-booties, baby-cap, baby-name-garland, baby-bunny-plushie |
| send-gift-to-kerala-from-uae.md | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, couple-bouquet-combo |
| valentines-day-crochet-gift-ideas.md | single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, mini-bouquet-note-card |
| what-is-amigurumi-crochet-plushies-guide.md | frog-plushie, dinosaur-plushie, custom-animal-plushie, mini-pocket-plushies |

`crochet-return-gift-ideas.md` and `handmade-crochet-gifts-for-newborn-baby.md` currently have no `products:` field at all — add a new one with just the ids above (the post's own `related:` links and visible description already name these categories: return-gift-ideas names "single flowers, keychains and charms"; the newborn post names "booties, caps... name garlands... plushies").

Each post's "Gifts from this guide" section will now show more cards than before (up to 8 total for the two hamper/combo-heavy posts). That is expected and fine — do not cap or trim it.

## Rules
- Only use the unindexed list in owner-answers.md Q20. Do not add links for the "now indexed" exceptions it lists (anniversary-gift-box, mini-teddy-plushie, couple-keychain-set, custom-character-keychain) — they don't need this.
- Do not touch /custom-order or /crochet-care (owner-answers.md Q20 flags them as unindexed pages, but that's a separate, undrafted problem — out of scope here).
- No invented product facts, prices or names: pull name/category straight from `src/catalog.json`.
- Every new link must be a plain `<a href="/products/<id>">`, matching the site's existing internal product-link convention (so `npm run test:jsonld` and the build's own link checks stay happy).
- Do not commit `public/sitemap.xml` (the build regenerates it) or edit CLAUDE.md status rows (synced separately).

## Verify (in the final report)
- `grep -c 'potentialAction' index.html` is 0, and `npm run test:jsonld` still passes (nothing else referenced the SearchAction).
- Count of `<a href="/products/` across all 15 occasion screens in built `dist/` output went up by exactly 4 per screen (or fewer where fewer than 4 unindexed products matched that screen's categories) — paste the before/after counts.
- For the 11 blog posts: each post's rendered "Gifts from this guide" section now includes every id in its table row above, in addition to what was already there.
- `npm run build`, `npm run test:jsonld`, `npm run test:icons` all pass.
- `git fetch origin && git merge origin/main` before opening the PR.
- After all checks pass, merge the PR yourself by the "Merging" rules in CLAUDE.md, then sync local main and confirm the commit is on origin/main. Include the merge commit id in the final report.
- Next runnable L6 task after this: none currently drafted beyond this (P6-5 to P6-7 are already merged). Tell Saud if a new one needs drafting.
