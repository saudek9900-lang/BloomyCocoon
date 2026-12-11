# P6-5: Post "Crochet keychain gift guide + price"

Branch: content/p6-5-keychain-post (a thread may use its own assigned branch). PR title: "P6-5: Crochet keychain gift guide". Lane L6. Model: Sonnet 5.5, high thinking. Blog files only.
Read first: docs/claude/growth-plan-2026-11-28.md (P2-1 row), CLAUDE.md (rules), docs/claude/data/owner-answers.md.

## Why
"Keyring crochet" is the biggest term the shop sells into (~33k searches a month in the owner's data), and head terms go to national sites. A guide with every real keychain, its real starting price and a clear order path targets the long-tail and informational queries.

## Task
- New file content/blog/crochet-keychain-gift-guide.md (frontmatter as the other posts; slug crochet-keychain-gift-guide; date = commit date). Title shows the lowest keychain price read from src/catalog.json.
- Price table via {{price-table:keychains}} so prices never drift. Every other price in the text must match src/catalog.json exactly.
- Sections: why a keychain gifts well; which keychain for whom (friends, animals, name/story, couples, keychain + flower, other charms); occasions (link existing occasion pages only); bulk orders; how ordering works; care; quick answers.
- 900-1,300 words. `products:` frontmatter lists 4 real catalog ids. Link /crochet-keychains, /crochet-gift-combos, /return-gifts, /custom-order, /crochet-care and the post crochet-return-gift-ideas.

## Facts allowed (nothing else)
- Prices "Starting from"; final price and delivery charge confirmed on WhatsApp before making begins.
- Made and delivered in 1-2 weeks; message 2 weeks ahead. 50% advance by UPI or Google Pay after WhatsApp confirmation; balance after photo approval, before dispatch.
- Bulk orders welcome, no minimum quantity, price confirmed on WhatsApp (Q5, /return-gifts).
- Colours/yarn shade confirmed on WhatsApp; product descriptions in catalog.json; care wording from /crochet-care.
- Delivery across Kerala and India.

## Rules
- No sizes, hours, yarn brand/type, reviews, competitor names or "best" claims. Nothing about how images were made. imageAlt describes only what is visible.
- Do not hand-edit generated files (sitemap, llms-full, blog index). Do not touch CLAUDE.md status rows in the task commit except this task's own row if the thread was told to.

## Verify (in the final report)
- Word count; every price matches catalog.json; every internal link resolves to a built page.
- Built post: one H1, one canonical, valid BlogPosting JSON-LD, listed in sitemap.xml and /blog and llms-full.txt.
- `npm run build` and every `test:*` script pass.
- Paste the final title and description.
