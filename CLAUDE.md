# BloomyCocoon: instructions for Claude Code

## When Saud asks "what next" (or "what's next", "next task?", "what's left")
This is a question. Only answer it: change no file, make no branch, start no work.
1. Read the queue as it is on GitHub: `git fetch origin`, then `git show origin/main:CLAUDE.md`. If that fails, use the local copy and say it may be old. Get today's date with `TZ=Asia/Kolkata date +%F`.
2. List the open pull requests: `gh api "repos/saudek9900-lang/BloomyCocoon/pulls?state=open" --jq '.[] | "\(.number) \(.head.ref) \(.title)"'`. If one belongs to a queue task (its branch name contains the task id), that task comes first: tell Saud to say "start" to finish it.
3. Otherwise find the next task by "How to pick the next task", open its prompt file and check "Already done if".
4. Answer in plain words, short, with no task ids, in this shape:
   - **Next: the task**, and in one line what changes for customers
   - **Model:** model and effort, from the table
   - **Why now:** one line
   - **Needs from you:** nothing, or how many questions you will ask first, or a date
   - **After that:** the next one, with its model and effort
   - **Waiting:** every row that can't run yet, one short line each with its date or what it waits for (Parked rows: one line together)
5. Last line: if this chat already runs on that model and has done no task yet, "Set effort to <effort>, then say **start**." Otherwise "This chat is on <model>. Open a new chat on <model>, <effort> effort, and say **start**."

## When Saud says "start", "continue" or "carry on"
0. FIRST sync this local checkout with GitHub: `git fetch origin`, then `git status`. If tracked files have uncommitted changes, or there are unpushed commits, STOP and tell Saud what they are (never discard them). Untracked files (such as iCloud copies named "file 2.md") are no reason to stop: leave them alone, and never use `git add -A` or `git add .`. Otherwise `git checkout main && git pull --ff-only origin main`, and create the task branch from this fresh main.
1. If there's an OPEN PR for a queue task, finish it first by the "Merging" rules below (you merge, Saud does not), then sync main again and stop. If it cannot be merged, tell Saud why, with the PR link.
2. Pick the task by "How to pick the next task", unless Saud names another one. Say its name in one line. A PARKED or WAITING task runs only if Saud names it and says to unpark it.
3. If you are running on a different model than the table says, say so in one line and wait until Saud has switched or says to start anyway. Never stop for the effort, because you can't see it.
4. ASK FIRST: ask the prompt's open questions in one short numbered message before changing anything. Never guess an answer. If Saud skips some, do the parts that need no answer and leave the row in the queue with what is left.
5. Run it: open its prompt file, follow it exactly, close it out (see "Queue rules"), push only its branch, open the PR (`gh api repos/saudek9900-lang/BloomyCocoon/pulls -f title=... -f head=<branch> -f base=main -F body=@file`), merge the PR by the "Merging" rules below, sync local main again (`git checkout main && git pull --ff-only origin main`), and give the final report. End it with one line: the next task, its model and effort. Then STOP. One task per session.

A complete prompt pasted by Saud counts as a task in the queue and may be merged by the Merging rules, unless the prompt says otherwise.

## Task queue
Prompts live in docs/claude/prompts/, named by task id (P11-1 to P11-4 share P11-dated-updates.md). Finished tasks and closed lanes: docs/claude/queue-history.md.
| # | Task | Model, effort | Status |
|---|------|---------------|--------|
| P10-1 | Package updates and safety upkeep | Opus 5, high | READY. Prompt: claude-local/P10-1-safety.md, only on Saud's Mac. If it is missing, ask Saud to paste it |
| P10-2 | Search, cart colours and WhatsApp button | Opus 5, high | READY |
| P10-3 | Gift picks, page alignment, Google price wording | Opus 5, high | READY |
| P10-4 | One answer everywhere: return gifts, damage, delivery, FAQ | Sonnet 5, high | ASK FIRST (3 questions) |
| P10-5 | Product texts and what's inside each gift box | Sonnet 5, high | ASK FIRST (5 questions) |
| P11-1 | Workshops page after the first workshop | Sonnet 5, high | FROM 2027-01-04, ASK FIRST |
| P11-2 | "Order by 31 January" lines | Sonnet 5, high | FROM 2027-02-01, ASK FIRST |
| P11-3 | Valentine's block and menu link on the home page | Sonnet 5, high | FROM 2027-02-15, ASK FIRST |
| P11-4 | Page titles and price guide | Sonnet 5, high | WAITING: result of the 25 January comparison |
| P12 | Admin page, in steps (each step's model is in the file) | see file | WAITING: Saud's OK of the plan, then a full prompt per step |
| P3-16 | "Customise this" link, optional | Sonnet 5, high | PARKED (Saud: skip) |
| P5-1 | Product photo galleries | Sonnet 5, high | PARKED (owner: no images for now) |

### How to pick the next task
1. A FROM row whose date has come goes first, oldest date first, because the site shows something out of date. If Saud says "later", take the next one.
2. Then the first READY or ASK FIRST row from the top.
3. Skip WAITING, PARKED and FROM rows before their date, and give the reason. Never start them early.
4. If "Already done if" in the prompt file is true, and the row doesn't say that parts are left, the task was done outside the queue. Say so, skip it, and close its row in the next task's PR.
5. If nothing can run, say that, and what each row waits for.

### Queue rules
- Close out in the task's own PR: take the row out of the table above and add it to "Finished tasks" in docs/claude/queue-history.md as `DONE (date)`. If parts are left, keep the row and write what is left. Write Saud's answers in docs/claude/data/owner-answers.md.
- When Saud gives an OK, an answer, a date or a new task without starting one, update the table and owner-answers in a small docs PR.
- This repository is public. Never write customer details, bank details, passwords, meeting links or an unfixed security problem in it. Prompts that must stay private go in claude-local/, which Git ignores.
- Until P11-4 is done, don't change any page title (except /workshops), or anything on the bouquet price guide post.
- Shared files that cause conflicts: index.html, app.js, styles.css, package.json, vercel.json, src/route-content.mjs, src/sitemap-generator.mjs, public/llms.txt, public/llms-full.txt. Keep edits small and local to your task.
- One code task at a time. Do NOT commit public/sitemap.xml or public/google-merchant-feed.xml in a task branch (the build regenerates them).
- Before opening the PR: `git fetch origin && git merge origin/main`, then re-run `npm run build`, `npm run test:jsonld` and every test:* script. Fix conflicts yourself; never force-push.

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

## Model and effort
- The task queue names the model and effort for each task, and that wins. This Mac has Opus 5 and Sonnet 5. Only Saud can switch.
- For anything else: Opus 5, high effort for template or site-wide changes (touches most/every page, a shared component, or a build script). Sonnet 5, high effort for everything else.
- Never use Haiku for code changes, site texts or audits.
- If a prompt Saud pastes names a model, that prompt wins, and you don't stop to ask about it.

## Project
- Handmade crochet gifts. Site: https://www.bloomycocoon.com (www is canonical). Based in Mampad, Malappuram, Kerala.
- Owner: Saud EK. Makers: his sisters. Blog byline: "BloomyCocoon Studio".
- Product count: see src/catalog.json. 7 categories (bouquets, plushies, keychains, baby-gifts, accessories, home-decor, gift-combos).
- Icons are inline SVG (no icon font). Paths live in src/icons.mjs; after adding an icon run `npm run icons:sync` (writes the sprite into index.html). `npm run test:icons` guards it. Use `<svg class="icon text-[18px]" aria-hidden="true" focusable="false"><use href="#i-NAME"/></svg>`.
- Stack: Vite + vanilla JS SPA + Tailwind v3.4 on Vercel. Build: `npm run build` (vite build + scripts/generate-route-html.mjs, which writes static HTML per route, sitemap.xml, llms-full.txt, google-merchant-feed.xml). JSON-LD guard: `npm run test:jsonld`.

## Testing
- Browser tests (`test:cart`, `test:forms`, `test:collections`) need Playwright, which is not in package.json. Install it per session with `npm i --no-save playwright`.
- On macOS 12 Playwright's Chromium cannot install. Run those 3 tests with the installed Google Chrome instead: `PW_USE_SYSTEM_CHROME=1 npm run test:cart` (same for the other two). The shim is scripts/pw-system-chrome.cjs; without the variable nothing changes.

## Git rules (override anything in older prompts)
- Prompts were first written for another tool. Where they say "Do not push", it means: push ONLY the task branch.
- Never push directly to main. Never force-push. Never delete branches. Merge only through a pull request, by the "Merging" rules below.
- One commit per task step, clear messages. Open one PR per prompt, to main, with the PR title from the prompt.
- End every session with the final report the prompt asks for, plus the PR link.
- If anything is unclear or needs data that was not given: STOP and ask Saud. Do not guess.

## Merging (Claude Code merges its own task PRs; Saud does not have to)
Saud's decision on 28 Nov 2026. This replaces every older line that says Saud merges or that you must wait for him.
Merge a PR only when ALL of these are true:
- It is the PR of the task you just ran, or an OPEN PR for a task already in the queue, and it is in the queue.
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
- A Google Business Profile exists and is waiting for verification (December 2026). Saud handles it himself. Workshops: first free workshop is 3 January 2027; paid course fees/dates are not public. No Course schema.
- Never add any visible text, file name, alt text, title or caption about how images were made. Do not create images or change what they show. Resizing and format conversion with the repo's existing image setup is allowed (P5 tasks).
- og:image, twitter:image and the feed image_link use the JPEG files made by scripts/generate-social-jpegs.mjs. Never WebP.
- Keep existing page URLs, canonicals and redirects. /cart and /workshops stay noindex; /cart stays out of the sitemap.
- Every built page: exactly one H1, one canonical, one footer, valid JSON-LD. No shippingDetails, aggregateRating or review in JSON-LD.
- Do not rename or remove Tailwind color tokens, and do not change their values unless Saud asks. The `brand-*` names from the redesign (see "Redesign" above) stay. Fonts stay Playfair Display + Inter.
- Do not commit Faceless/, product-data/, .env files, dist/ or screenshots.
- Merchant feed pictures carry a hidden IPTC source tag (scripts/image-source-tag.mjs), which Google requires. If a feed picture is replaced by a real camera photo, add its file name to CAMERA_PHOTOS there and make the file again without the tag.
- Replies to Saud: short, direct, bullets. He is on his phone.
