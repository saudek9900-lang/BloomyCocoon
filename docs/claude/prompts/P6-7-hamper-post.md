# P6-7: Blog post "crochet gift hamper ideas"

Plan: docs/claude/growth-plan-2026-11-28.md (P2-3 row). Model: Sonnet 5.5, high. Blog files only.

## Why
"crochet hampers" shows 5 impressions at position 4.2 and the combos page sits at position 12.6. A focused post gives the combos page and hamper products an indexed internal-link source.

## Task
- New file content/blog/crochet-gift-hamper-ideas.md (frontmatter like the other posts, date = real commit date).
- 900-1,200 words. Intro, what goes in a hamper, ideas grouped by occasion (small, birthday, anniversary, baby), a build-your-own section, how to order, 3-4 FAQs.
- Only real products from src/catalog.json with their "Starting from" price and a /products/<id> link. Link /crochet-gift-combos at least twice and the matching occasion pages.
- Add one line for the post to public/llms.txt and public/llms-full.txt (their blog lists are hand-kept).

## Facts allowed
- Made to order, delivered in 1-2 weeks, across Kerala and India. Final price and delivery charge confirmed on WhatsApp before making begins. 50% advance by UPI or Google Pay; photo approval; balance before dispatch.
- Combo contents and colours confirmed on WhatsApp. Handwritten note card and fairy lights can be added to combos as add-ons.
- No invented prices, totals, bulk or corporate hamper terms, sizes, dates, reviews. No yarn brand. No wording about how images were made.

## Verify
- npm run build and every test:* script pass.
- One H1, one canonical, BlogPosting JSON-LD; post appears in sitemap.xml and the /blog index.
- Every product price matches catalog.json; every internal link resolves to a built page.
- Do not commit public/sitemap.xml.
