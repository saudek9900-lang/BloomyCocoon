# P9-1: Valentine's SEO push

Start by syncing with GitHub (CLAUDE.md step 0). Branch: seo/p9-1-valentines. PR title: "P9-1: Valentine's SEO push". Lane L7. Model: Sonnet 5.5, medium thinking. PRIORITY: should be live before 1 Jan 2027 (Instagram Valentine's push starts 1 Jan, order cut-off 31 Jan).

## Why (Search Console, 18 Nov to 15 Dec 2026)
- /valentines-day-gifts: 17 impressions, 0 clicks, average position 19.8.
- "valentine's day gifts kerala" position 32; "valentine's day gift delivery in kerala" position 42.7.
- /blog/valentines-day-crochet-gift-ideas: no impressions in the period.
- Rankings take weeks to move, so this goes first.

## Steps
T1 Title and description (src/route-content.mjs entry 'screen-valentines-day-gifts', plus anything that copies it)
- Title must contain "Valentine's Day Gifts" and "Kerala", 60 characters or less including " | BloomyCocoon". Example shape: "Crochet Valentine's Day Gifts in Kerala | BloomyCocoon".
- Description 140 to 155 characters: handmade crochet Valentine's gifts, delivery across India, order by 31 Jan 2027 for 14 Feb, ordering on WhatsApp or Instagram DM. Only name products that are actually listed on the page. No prices in the description unless read from src/catalog.json ("From ₹X", lowest startingPrice among products on the page).
- H1 and visible intro: make sure the words "Valentine's Day gifts" and "Kerala" appear in the H1 or first paragraph. Keep all existing facts; add no new claims.

T2 Blog post frontmatter (content/blog/valentines-day-crochet-gift-ideas.md)
- Title: keep the main phrase, add "Kerala" or "India" only if it reads naturally; 60 characters or less with the suffix.
- Description 140 to 155 characters, mentions order-by 31 Jan and links nothing new.
- Set `updated` to today's date.

T3 Internal links (no new pages)
- Add one plain sentence link to /valentines-day-gifts near the top of: content/blog/crochet-bouquet-price-guide.md, content/blog/crochet-keychain-gift-guide.md, content/blog/crochet-gift-hamper-ideas.md, and the couple-keychain-set product page copy if the product template allows a per-product note (if not, skip it and say so in the report).
- Make sure /valentines-day-gifts links to /blog/valentines-day-crochet-gift-ideas and the post links back near the top. Add the missing one only.
- Add /valentines-day-gifts to the homepage occasion area only if it is not already there (it already has links; do not duplicate).

## Rules
- No URL, canonical or redirect changes. No invented facts, prices, dates or "best/No.1" claims. Prices only as "Starting from" or "From".
- UK spelling for visible text. Do not commit public/sitemap.xml.
- Shipping is "confirmed on WhatsApp"; never add a delivery fee.

## Verify (final report)
- Table: old vs new title and description for both pages, with character counts.
- List of every link added (file, sentence, target).
- Built pages: one H1, one canonical, title/og/twitter consistent. `git fetch origin && git merge origin/main`, then npm run build, test:jsonld, test:catalog, test:feed, test:icons pass (run test:collections/forms/cart too if Playwright is installed).
- Merge by the CLAUDE.md Merging rules, sync main, give the merge commit. Next task: P9-2 (Sonnet 5.5, medium).
