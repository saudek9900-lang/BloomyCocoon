# BloomyCocoon: instructions for Claude Code

## When Saud says "continue" (or anything like "carry on", "next task")
0. FIRST sync this local checkout with GitHub: `git fetch origin`, then `git status`. If there are uncommitted or unpushed changes, STOP and tell Saud what they are (never discard them). Otherwise `git checkout main && git pull --ff-only origin main`, and create the task branch from this fresh main.
1. Read the task queue below. If there's an OPEN PR for one of these tasks, merge it first by the "Merging" rules below (you merge, Saud does not), sync main again, then continue. If it cannot be merged, stop and tell Saud why, with the PR link.
2. Pick the first PARKED row that is now runnable: its owner answer in docs/claude/data/owner-answers.md is no longer TODO, its photos exist on main, or Saud has explicitly unparked it. If none is runnable, tell Saud which answers or photos unblock the next one, and stop.
3. Before running the chosen task, apply "Model and effort" below. Then run it: open its prompt file, follow it exactly, push only its branch, open the PR (`gh api repos/saudek9900-lang/BloomyCocoon/pulls -f title=... -f head=<branch> -f base=main -F body=@file`), merge the PR by the "Merging" rules below, sync local main again (`git checkout main && git pull --ff-only origin main`), give the final report, and STOP. One task per session.

Saud usually pastes a complete prompt directly, rather than naming a queued task. A prompt pasted by Saud counts as a task in the queue and may be merged by the Merging rules, unless the prompt says otherwise.

## Task queue
Prompts live in docs/claude/prompts/. Finished tasks and closed lanes: docs/claude/queue-history.md.

Everything else has shipped. Only these are open, and all are PARKED (never run without Saud unparking them first):
| # | Task | Branch | Status | Needs |
|---|------|--------|--------|-------|
| P3-16 | "Customise this" link, optional | ui/p3-16-customise-link | PARKED (Saud: skip) | - |
| P3-6 | Malayalam page | content/p3-6-malayalam | PARKED (owner: no Malayalam pages) | P2-2 |
| P4-2 | Workshops details | content/p4-2-workshops | PARKED (Q10: owner parked it) | - |
| P5-1 | Product photo galleries | img/p5-1-photos | PARKED (owner: no images for now) | - |
| P5-3 | Hidden IPTC tag on feed images | - | PARKED (Q14) | - |

Rules that still apply:
- Shared files that cause conflicts: index.html, app.js, styles.css, package.json, vercel.json, src/route-content.mjs, src/sitemap-generator.mjs, public/llms.txt, public/llms-full.txt. Keep edits small and local to your task.
- One code task at a time. Do NOT edit CLAUDE.md status rows or commit public/sitemap.xml in a task branch (the build regenerates it); queue status is synced in a separate docs PR.
- Before opening the PR: `git fetch origin && git merge origin/main`, then re-run `npm run build`, `npm run test:jsonld` and any test:* scripts. Fix conflicts yourself; never force-push.

## Redesign (approved 23 Dec 2026, live 24 Dec 2026)
Saud approved a full visual redesign on 23 December 2026; it went live on `main` on 24 December 2026 (pull request #112). These rules win over anything older in this file.
The whole site (every page type) now uses the `.bc` design system described below: cream background, the brand block colours, Playfair Display headings, the scallop edge between colour blocks, inline SVG icons. New task branches start from `main` as usual.
- The spec was `design-pack/README.md`, a reference for the look and feel only — it may not exist on this computer any more.
- The WhatsApp number is never shown as text, alt text or label (`wa.me` links and JSON-LD keep it). On phones the floating WhatsApp button is a round 52px icon button, bottom right, not the full-width bar in the drawings; the order bar on product pages stays.
- New brand block colours are allowed: `brand-pink` #D9B8B0, `brand-sage` #A8B5A2, `brand-beige` #DCCFC0, `brand-deep` #4A342E, `brand-green` #075E54, `brand-green-dark` #054A42. No existing colour name is renamed or removed; the surface and container values changed to the cream palette (#F7F3EE and friends) in both `tailwind.config.js` and `styles.css`.
- Pictures with a transparent background in `public/images/scene/` are allowed, and are listed in `src/scenes.mjs`.
- Classes starting with `bc-` and the `.bc` wrapper come from the approved design. `.bc` goes on the header, the footer and each rebuilt page, never on `<body>`.
- Everything in "Ground rules" below still holds, including: no invented facts, UK spelling, one H1, one canonical, one footer, valid JSON-LD, same URLs, titles, descriptions and canonicals.

## Skills (in .claude/skills/)
- `seo-skill` (`/seo audit|page|technical|content|schema|sitemap|geo|ecommerce <url>`): use for SEO checks inside a task (P1-2, P1-4, P2-x content pages) and when Saud asks for an SEO audit. Audit only; reports go to docs/claude/audits/.
- `ui-ux-pro-max`: use as a checklist for UI work (P1-3, P2-5, P3-10) and UI audits. Do not adopt its palette or fonts.
- `website-audit`: content, copy, UX and conversion audit (whole site). Audit only; reports go to docs/claude/audits/.
- `seo-geo-aeo`: AI-search (GEO) and answer/snippet (AEO) checks. Markdown report only, no .docx/.pdf.
- All four skills start with a "BloomyCocoon rules" block. Those rules and this file win over the skill text.
- Using a skill never changes the task queue, branch rules or "one task per session".

## Model and thinking level
- Default for every task: Sonnet 5.5, medium thinking.
- High thinking (Sonnet 5.5): P2-2 (Kerala/NRI copy), P2-5 (UI audit), P3-5 (Gulf pages). Opus 5.5 is also fine for these.
- Opus 5.5, high thinking: P6-2 and P6-3 (template and site-wide changes). Sonnet 5.5 high thinking: P6-5 to P6-7 (new posts). P6-1 and P6-4: Sonnet 5.5, medium.
- Low thinking: only trivial edits (renames, list updates).
- Never use Haiku for code changes, site copy or audits.
- You cannot change your own model or thinking level. Before starting a task, compare it with this list and with your current model. If the task needs a different model or a higher thinking level than you are running, DO NOT START. Tell Saud: "Change thinking to <level> (or model to <model>) with /model, then say continue." If you are not sure of the current thinking level, ask Saud.
- In every final report, say if the NEXT runnable task needs a different model or thinking level, so Saud can switch before saying "continue" (for example: "Next is P2-2: switch thinking to high").

## Project
- Handmade crochet gifts. Site: https://www.bloomycocoon.com (www is canonical). Based in Mampad, Malappuram, Kerala.
- Owner: Saud EK. Makers: his sisters. Blog byline: "BloomyCocoon Studio".
- 69 products, 7 categories (bouquets, plushies, keychains, baby-gifts, accessories, home-decor, gift-combos). Product data: src/catalog.json.
- Icons are inline SVG (no icon font). Paths live in src/icons.mjs; after adding an icon run `npm run icons:sync` (writes the sprite into index.html). `npm run test:icons` guards it. Use `<svg class="icon text-[18px]" aria-hidden="true" focusable="false"><use href="#i-NAME"/></svg>`.
- Stack: Vite + vanilla JS SPA + Tailwind v3.4 on Vercel. Build: `npm run build` (vite build + scripts/generate-route-html.mjs, which writes static HTML per route, sitemap.xml, llms-full.txt, google-merchant-feed.xml). JSON-LD guard: `npm run test:jsonld`.

## Testing
- Browser tests (`test:cart`, `test:forms`, `test:collections`) need Playwright, which is not in package.json. Install it per session with `npm i --no-save playwright`.
- On macOS 12 Playwright's Chromium cannot install. Run those 3 tests with the installed Google Chrome instead: `PW_USE_SYSTEM_CHROME=1 npm run test:cart` (same for the other two). The shim is scripts/pw-system-chrome.cjs; without the variable nothing changes.

## Git rules (override anything in older prompts)
- Prompts were first written for another tool. Where they say "Do not push", it means: push ONLY the task branch.
- Never push directly to main. Never force-push. Never delete branches. Merge only through a pull request, by the "Merging" rules below.
- One commit per task step, clear messages. Open one PR per prompt, to main, with the PR title from the queue.
- End every session with the final report the prompt asks for, plus the PR link.
- If anything is unclear or needs data that was not given: STOP and ask Saud. Do not guess.

## Merging (Claude Code merges its own task PRs; Saud does not have to)
Saud's decision on 28 Nov 2026. This replaces every older line that says Saud merges or that you must wait for him.
Merge a PR only when ALL of these are true:
- It is the PR of the task you just ran (or an open PR of the lane you were told to run, from step 4), and it is in the queue.
- `git fetch origin && git merge origin/main` is done, and `npm run build`, `npm run test:jsonld` and every `test:*` script pass.
- Every item in the prompt's "Verify" list is satisfied, and the PR changes nothing outside the task's scope.
- GitHub says the PR is mergeable (no conflicts): `gh api repos/saudek9900-lang/BloomyCocoon/pulls/<n> --jq .mergeable`.
- The Vercel preview check on the PR's head commit is green: `gh api repos/saudek9900-lang/BloomyCocoon/commits/<sha>/status --jq .state` must be `success`. If it is `pending`, poll every 60 seconds for up to 10 minutes. If it is `failure` or `error`, do not merge: report it.
Then merge with a merge commit (matches the history): `gh api -X PUT repos/saudek9900-lang/BloomyCocoon/pulls/<n>/merge -f merge_method=merge`. Afterwards confirm the commit is on origin/main.
Do NOT merge when anything above is false, when the PR is not yours, or when you are unsure: stop and tell Saud why, with the PR link. If the merge call is refused (403/405), stop and tell Saud. Merging deploys to production, so never merge on a failed or skipped check.

## Ground rules
- Never invent data: no prices, sizes, dimensions, shipping times, fees, dates, reviews or ratings.
- Prices are "Starting from"; final price confirmed on WhatsApp. Delivery charge is not fixed; confirmed on WhatsApp before making begins.
- Made and delivered in 1–2 weeks. 50% advance by UPI or Google Pay after WhatsApp confirmation; balance after photo approval, before dispatch.
- Do not name a specific yarn brand or type.
- No Google Business Profile yet. Workshops: no fees/dates yet, no Course schema.
- Never add any visible text, file name, alt text, title or caption about how images were made. Do not create images or change what they show. Resizing and format conversion with the repo's existing image setup is allowed (P5 tasks).
- og:image, twitter:image and the Merchant feed image_link stay PNG.
- Keep existing page URLs, canonicals and redirects. /cart and /workshops stay noindex; /cart stays out of the sitemap.
- Every built page: exactly one H1, one canonical, one footer, valid JSON-LD. No shippingDetails, aggregateRating or review in JSON-LD.
- Do not rename or remove Tailwind color tokens. During the redesign their values may change and the `brand-*` names may be added, as listed in "Redesign (approved 23 Dec 2026)". Fonts stay Playfair Display + Inter.
- Do not commit Faceless/, product-data/, .env files, dist/ or screenshots.
- Replies to Saud: short, direct, bullets. He is on his phone.
