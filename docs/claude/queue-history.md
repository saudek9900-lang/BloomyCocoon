# Task queue history

Finished tasks (MERGED or DONE) and closed lanes, moved out of `CLAUDE.md` to keep it short. GitHub is the source of truth for what actually shipped; this is a record of what ran and why, not something to re-run. Current task queue (parked/open items only) and the live rules: `../../CLAUDE.md`.

## Finished tasks
Prompts live in docs/claude/prompts/. Plan and reasons: docs/claude/roadmap.md. Growth plan (28 Nov 2026, tasks P6-x): docs/claude/growth-plan-2026-11-28.md.
| # | Task | Branch | Status | Needs |
|---|------|--------|--------|-------|
| P3-10a | B1: Collections deep-link bug + tidy (PRIORITY) | ui/b1-collections | MERGED (#29) | - |
| P3-11 | Return-gifts FAQ: bulk orders, no minimum (PRIORITY) | content/p3-11-return-faq | MERGED (#30) | - |
| P3-12 | SEO audit + indexing check, docs only (PRIORITY) | seo/p3-12-audit | MERGED (#31) | - |
| P3-10b | B2: Custom order + contact clarity (PRIORITY) | ui/b2-custom-order | MERGED (#32) | - |
| P3-10c | C1: Cart polish (PRIORITY) | ui/c1-cart | MERGED (#33) | P3-10a |
| P3-13 | SEO quick fix: titles, meta, blog links, llms.txt (L1) | seo/p3-13-titles-links | MERGED (#36) | - |
| P3-14 | Return policy alignment (L2) | content/p3-14-return-policy | MERGED (#37) | - |
| P3-15 | Footer tap targets, run ALONE (L4) | ui/p3-15-footer-targets | MERGED (#46) | - |
| P3-17 | Related products grid fix (L4) | ui/p3-17-related-grid | MERGED (#40) | - |
| P3-18 | Font layout shift fix (L4) | ui/p3-18-font-cls | MERGED (#41) | - |
| P3-19 | Product page image weight (L4) | ui/p3-19-image-weight | MERGED (#43) | - |
| P3-20 | Keyboard focus fixes (L4) | ui/p3-20-keyboard-focus | MERGED (#44) | - |
| P3-21 | Tap targets, small text, bottom overlap (L4) | ui/p3-21-targets-text | MERGED (#45) | - |
| P3-22 | Audit content fixes: H1s, tracking wording, llms price, small copy (L1) | content/p3-22-audit-fixes | MERGED (#49) | - |
| P3-24 | Category answer blocks (L1) | content/p3-24-category-answers | MERGED (#50) | P3-22 |
| P3-23 | UK spelling pass, run ALONE | content/p3-23-uk-spelling | MERGED (#52) | P3-22, P3-24 |
| P1-1 | Tracking follow-up (live-host gate + missing events) | track/p1-1-tracking | MERGED (#9) | - |
| P1-2 | Internal links for indexing + IndexNow key | seo/p1-2-internal-links | MERGED (#10) | - |
| P1-3 | Order steps + trust strip | ux/p1-3-order-steps | MERGED (#11) | - |
| P1-4 | Titles and meta (CTR) | content/p1-4-titles-meta | MERGED (#12) | - |
| P1-5 | Valentine's Day gifts page (live by 20 Dec) | content/p1-5-valentines | MERGED (#13) | - |
| P2-1 | Unique product descriptions | content/p2-1-product-descriptions | MERGED (#14) | - |
| P2-2 | Kerala + NRI gifting pages | content/p2-2-kerala-nri | MERGED (#15) | P1-3 |
| P2-3 | Return gift ideas post | content/p2-3-return-gifts-post | MERGED (#17) | - |
| P2-4 | Eid gifts page (live by 15 Jan) | content/p2-4-eid | MERGED (#18) | P2-2 |
| P2-5 | UI Phase B/C audit (docs only) | ui/p2-5-audit | MERGED (#20) | - |
| P3-1 | Vishu + Mother's Day pages | content/p3-1-spring-pages | MERGED (#21) | P2-4 |
| P3-2 | Crochet bouquet price guide | content/p3-2-price-guide | MERGED (#22) | - |
| P3-3 | Product sizes | seo/p3-3-sizes | MERGED (#75) | - |
| P3-4 | About the makers (L3) | content/p3-4-about | MERGED (#39) | - |
| P3-5 | Gulf country pages (L3) | content/p3-5-gulf-pages | MERGED (#38) | P2-2 |
| P3-7 | Return-gift packs | content/p3-7-packs | DONE (PR #78, merged 14 Dec 2026) | - |
| P3-8 | Merchant feed test set | seo/p3-8-feed | DONE (PR #79, merged 14 Dec 2026) | - |
| P3-9 | Damage and remake policy | content/p3-9-policy | MERGED (#26) | - |
| P3-10 | Phase B/C UI builds | - | MERGED (split into P3-10a, b, c)| P2-5 |
| P4-1 | Seasonal pages (Father's Day to Diwali) | content/p4-1-seasonal | MERGED (#25) | P3-1 |
| P5-1a | Single Sunflower Stem: price + photos (saud, 16 Dec 2026, PRIORITY) | img/p5-1a-sunflower-stem | MERGED (#87) | - |
| P5-1b | Baby Cap: price + photos, product page location cleanup (saud, 17 Dec 2026, PRIORITY) | img/p5-1b-baby-cap | MERGED (#89) | - |
| P8 | Remove sunflower gallery 6th photo + fairy lights add-on (saud, ad hoc) | feat/p8-remove-fairylights-sunflower-gallery | MERGED (#88) | - |
| P5-2 | New Sunflower + Lily bouquets | feat/p5-2-new-bouquets | MERGED (#54) | - |
| P6-1 | Product meta fix + CTR titles (L6) | content/p6-1-snippets | MERGED (#56) | - |
| P6-2 | Product page de-duplication, run ALONE (L6) | content/p6-2-product-dedupe | MERGED (#58) | P6-1 |
| P6-3 | Icons to inline SVG, run ALONE (L6) | ui/p6-3-svg-icons | MERGED (#64) | P6-2 |
| P6-4 | Internal links to unindexed products + remove SearchAction (L6) | seo/p6-4-links | MERGED (#66) | P6-2 |
| P6-4b | Extend Gift picks to the fuller 37-unindexed list (L6) | seo/p6-4b-gift-picks | MERGED (#72) | P6-4 |
| P6-5 | Post: crochet keychain gift guide (L6) | content/p6-5-keychain-post | MERGED (#59) | - |
| P6-6 | Post: handmade gifts for a newborn (L6) | content/p6-6-newborn-post | MERGED (#60) | - |
| P6-7 | Post: crochet gift hamper ideas (L6) | content/p6-7-hamper-post | MERGED (#61) | - |
| P6-8 | Icon sprite payload trim, run ALONE (L6, follow-up to P6-3) | ui/p6-8-icon-sprite-trim | MERGED (#68) | P6-3 |
| P9-1 | Valentine's SEO push (L7, PRIORITY, before 1 Jan) | seo/p9-1-valentines | MERGED (#92) | - |
| P9-2 | CTR titles: price guide + baby pages (L7) | seo/p9-2-ctr-titles | MERGED (#93) | P9-1 |
| P9-3 | Page-2 pushes: UAE to Kerala + couple keychains (L7) | seo/p9-3-page2-pushes | MERGED (#94) | P9-2 |
| P9-1b | Valentine's content follow-up (L7) | seo/p9-1b-valentines-content | MERGED (#95) | P9-1 |
| R1 | Redesign: colours, header, footer, shared parts | ui/r1-foundation | MERGED (#103, #105) | - |
| R2 | Redesign: product page | ui/r2-product | MERGED (#106) | R1 |
| R3 | Redesign: home | ui/r3-home | MERGED (#107) | R1 |
| R4 | Redesign: category pages | ui/r4-categories | MERGED (#108) | R2 |
| R5 | Redesign: occasion and Kerala pages | ui/r5-occasions | MERGED (#109) | R4 |
| R6 | Redesign: order pages (cart, custom order, contact) | ui/r6-order-pages | MERGED (#110) | R1 |
| R7 | Redesign: the rest and final check | ui/r7-rest | MERGED (#111) | R2, R3, R4, R5, R6 |
| R8 | Last small fixes (faq, blog, custom-order, home, favicon) | ui/r8-last-fixes | MERGED (#113) | R7 |
| Redesign launch | Merge `redesign` into `main` — the live switch for the whole redesign | redesign | MERGED (#112) | R1-R8 |
| P10-1 | Package updates and safety upkeep | fix/p10-1-security-before-admin | DONE (2026-12-30) | - |
| P10-2 | Search, cart colours and WhatsApp button | fix/p10-2-search-cart-whatsapp | DONE (2026-12-30) | - |
| P5-3 | Hidden IPTC tag on feed images | img/p5-3-feed-label | DONE | - |
| CF-1 | Cloudflare build files | chore/cloudflare-build-files | DONE (2026-12-30) | - |
| P10-3 | Gift picks, page alignment, Google price wording | fix/p10-3-picks-layout-google | DONE (2026-12-30) | - |
| P10-4 | One answer everywhere: return gifts, damage, delivery, FAQ | content/p10-4-one-answer | DONE (2026-12-30) | - |
| P10-5 | Product texts and what's inside each gift box | content/p10-5-product-texts | DONE (2026-12-31) | - |
| P12-1 | Admin page, login and the workshop form | feat/p12-1-admin-workshop | DONE (2026-12-31) | Saud: 3 jobs after the merge (see docs/claude/prompts/P12-1-admin-workshop.md, "Saud's part") |
| - | Clarity visitor fixes: colour line, name box, Valentine's block higher | fix/clarity-visitor-fixes | DONE (2027-01-01) | - |

Image tasks (P5) always ran last, and only once Saud had uploaded the images.

## Closed lanes (Saud ran one chat per lane while these were open)
These lanes are done; kept here for why tasks ran in this order and which rules kept them from conflicting. The live task queue no longer uses lanes — see `CLAUDE.md`.

| Lane | Tasks, in order | Model |
|------|-----------------|-------|
| L1 SEO | P3-13, then P3-22, P3-24 (audit: docs/claude/audits/2026-11-20-full-site-audit.md) | Sonnet 5.5, medium |
| L2 Policy | P3-14 | Sonnet 5.5, medium |
| L3 Content pages (CLOSED: P3-5 and P3-4 merged, P4-2 parked) | P3-5, P3-4, P4-2 | P3-5 high; others medium |
| L4 UI | P3-17, P3-18, P3-19, P3-20, P3-21, then P3-15 (alone), then P3-16. Audit: docs/claude/audits/2026-11-20-ui-site-audit.md | Sonnet 5.5, medium |
| L5 Images | P5-1, P5-2, P5-3 (last, alone) | Sonnet 5.5, medium |
| L6 Growth (CLOSED: all tasks merged) | P6-1, then P6-2 (alone), P6-3 (alone), P6-4, then P6-5 to P6-7, then P6-8 (alone), then P6-4b. Plan: docs/claude/growth-plan-2026-11-28.md | P6-1, P6-4: Sonnet 5.5 medium; P6-2, P6-3: Opus 5.5 high; posts: Sonnet 5.5 high; P6-8: Sonnet 5.5 medium |
| L7 SEO keywords (18 Dec 2026) | P9-1, then P9-2, then P9-3, one at a time (all edit src/route-content.mjs) | Sonnet 5.5, medium |

Can run at the same time: L1, L2 and L3 (different files, small overlaps). L0 (Saud only, no code) could always run alongside any lane.
Could not run at the same time, while these tasks were open:
- P3-15 (footer) edited 36 footers in index.html, so it conflicted with every lane. Ran alone, first or last.
- L5 images: P5-1 changed the product template and images, P5-2 added products (count, sitemap, feed, llms-full). Ran alone, after everything else was merged. P5-1 and P5-2 also could not run together.
- P3-16 and P5-1 both change the product page (P3-16 is still parked, so this still matters if either is unparked while the other runs).
- P3-17 and P3-19 also changed the product page: not together with P3-16 or P5-1.
- P3-21 touched the page bottom next to the footer: never at the same time as P3-15.
- P3-23 (UK spelling) edited text in index.html, app.js, route-content, catalog.json and llms files, so it conflicted with every lane. Ran alone, after P3-22 and P3-24 were merged and no other task PR was open.
- Two tasks inside L3 both added or edited pages and shared lists. Ran one after another.
- P6-2 (product template, 71 pages) and P6-3 (icons, site-wide) ran ALONE, when no other task PR was open. P6-4 started after P6-2 was merged. P6-5 to P6-7 only added blog files and could run next to P6-4, one PR at a time.
- P6-8 (build-time icon-sprite trim in scripts/generate-route-html.mjs and src/icons.mjs, affects every built page) also ran ALONE, after P6-3 was merged.
- P6-1 edited src/route-content.mjs and blog frontmatter: did not run next to another task that edited them.

## Redesign (approved 23 Dec 2026, live 24 Dec 2026)
While the redesign was being built (R1-R8), all redesign work went into the branch `redesign`, never into `main`. Step branches came from `redesign` and their pull requests used base `redesign`, merged into `redesign` by the same "Merging" rules as `main`. A draft pull request from `redesign` to `main`, titled "Redesign launch", stayed open and unmerged until Saud decided to go live. Claude Code did not merge anything into `main` during this period — see `CLAUDE.md` for the live rules now that the redesign has shipped.

## Removed tasks
P3-6 Malayalam page: removed by Saud, 30 December 2026.

P4-2 Workshops details: replaced by P11-1, 30 December 2026.
