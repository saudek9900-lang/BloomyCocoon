# P6-3: Icons to inline SVG

Branch: ui/p6-3-svg-icons. PR title: "P6-3: Icons to inline SVG". Lane L6. Run ALONE (no other task PR open). Plan: docs/claude/growth-plan-2026-11-28.md (P1-2). Model per CLAUDE.md: Opus 5.5 high; Saud asked for Sonnet 5.5 high on 11 Dec 2026.

## Why
Icons were Material Symbols ligatures, so icon names were real words in the HTML (47 on home, 64 on a product page). Google reads them ("pan_tool" showed up as a search query). If the font loads slowly, visitors see words such as "add_shopping_cart" instead of icons. Goal: no icon words in the HTML, no icon-font request, same look and same layout.

## Steps
1. Before any edit: build, serve `dist/`, take full-page screenshots at 375 px and 1440 px of home, a product page, /collections, /cart, /blog, /faq, a category page and /contact. Record `scrollHeight` of every sitemap route at both widths. Keep these in /tmp (do not commit).
2. `src/icons.mjs`: one entry per icon used (outlined, weight 400, no fill, matching what the font showed). `npm run icons:sync` writes one `<symbol>` per icon into index.html between the `icon-sprite` markers. Every icon is `<svg class="icon ..." aria-hidden="true" focusable="false"><use href="#i-NAME"/></svg>`.
3. Replace every icon span in index.html, app.js, src/*.mjs and scripts/generate-route-html.mjs. Where the old span was also a styled box (circle with background), wrap the svg in a span that keeps the box classes.
4. app.js: the sticky "Added to Cart" flash uses `setIcon()`; the contact-form success icon is an svg.
5. styles.css: `.icon` replaces `.material-symbols-outlined` (same 24 px default, `line-height: 1`, `height: 1lh` so text-size classes give the same box as before, `vertical-align: baseline` to undo Tailwind's svg reset).
6. Remove the Material Symbols stylesheet link from index.html. Keep the Playfair and Inter requests.
7. `npm run test:icons` (new): sprite in sync, no icon-font references in source, every `#i-name` exists, and in every built page every `<use>` resolves, no icon name appears as text, no icon-font request.

## Rules
- Do not change what an icon looks like. If a name is missing from the icon source, say which and what replaced it.
- Do not change copy, URLs, canonicals, JSON-LD, images or the footer text.
- Do not commit public/sitemap.xml.

## Verify (in the final report)
- Screenshots (not committed) at 375 and 1440 before and after: describe any difference.
- scrollHeight of every sitemap route at 375 and 1440: before equals after; no horizontal scroll.
- `npm run build`, `npm run test:jsonld`, `test:collections`, `test:forms`, `test:cart`, `test:icons` all pass.
- Page weight before and after (raw and gzip) for home and one product page.
- Merge by the "Merging" rules in CLAUDE.md.
