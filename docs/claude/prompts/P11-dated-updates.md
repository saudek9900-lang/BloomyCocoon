# P11: Updates that wait for a date

Each part is its own task, with its own branch and PR. Do only the one whose turn it is. Write only facts that Saud gives you in that chat or that are already on the site. If Saud has not decided yet, leave the row and take the next task.

## P11-1: Workshops page after the first workshop
- Model: Sonnet 5, high effort. From 4 January 2027.
- In plain words: the workshops page and the home page stop advertising a workshop that is over.
- Already done if: `git show origin/main:index.html | grep -c "Sunday 3 January"` gives 0
- Branch: `content/p11-1-workshops-after`. PR title: "P11-1: Workshops page after the first workshop"
- Ask Saud:
  1. What should the page say now: a next free workshop (date, time, sign-up link), or that the first one is over and people can ask on WhatsApp about the next?
  2. Should the home page keep a line about workshops?
- Change: the heading area, the text and the sign-up button on `#screen-workshops` in index.html, the page's title and description in src/route-content.mjs (they name 3 January), the home page sentence with the /workshops link, and the workshops line under "Ground rules" in CLAUDE.md. Remove the link to the old sign-up form.
- Keep: noindex, one H1, no Course or Event data, no fees. Don't add details Saud didn't ask for, and never a meeting link.
- Verify: `grep -rn "3 January" index.html src public/llms.txt` finds nothing about the workshop, all tests pass, and the page looks right at 390px.

## P11-2: "Order by 31 January" lines
- Model: Sonnet 5, high effort. From 1 February 2027.
- In plain words: pages stop asking for Valentine's orders by a date that has passed.
- Already done if: `git show origin/main:index.html | grep -c "by 31 January"` gives 0
- Branch: `content/p11-2-after-31-january`. PR title: "P11-2: After the 31 January order date"
- Ask Saud: are Valentine's orders closed now, or should people ask on WhatsApp whether their gift can still arrive in time?
- Change every line that says "by 31 January" or "by 31 Jan": the home page block, /valentines-day-gifts (top text, "Plan ahead" and its questions, and the Google description in src/route-content.mjs), the couples post, the hamper post, the Valentine's post (text, questions and description) and public/llms.txt. Find them with `grep -rnE "31 Jan" index.html src content/blog public/llms.txt`.
- Keep: page titles, and "1–2 weeks". Promise no arrival date. No countdown or "last chance" words.
- Verify: the same grep finds nothing, all tests pass.

## P11-3: Valentine's block and menu link on the home page
- Model: Sonnet 5, high effort. From 15 February 2027.
- In plain words: the home page moves on from Valentine's.
- Already done if: `git show origin/main:index.html | grep -c "bc-home-valentine"` gives 0
- Branch: `content/p11-3-after-valentines`. PR title: "P11-3: Home page after Valentine's"
- Ask Saud:
  1. What takes the place of the block: another occasion (which one, and until when), or nothing?
  2. Should the Valentine's Hamper stay for sale all year, or be hidden until next year?
- Change: the block on the home page (class `bc-home-valentine`), the Valentine's link in the two menus, the Valentine's sentence near the end of the home page, and 'valentines-hamper' in `HOME_MORE_GIFTS_IDS`. The page /valentines-day-gifts stays online with its address, and the "Other occasions" and footer links to it stay, because Google knows it.
- To hide a product, set `"hidden": true` in src/catalog.json, then run `npm run catalog:sync` and `npm run redirects:sync`. Blog posts that name the hamper need a small change first.
- If the admin page's home banner form is ready by then, ask Saud whether to use that instead.
- Verify: no empty gap or doubled scallop edge where the block was, at 390 and 1366px. All tests pass.

## P11-4: Page titles and price guide
- Model: Sonnet 5, high effort. Waits for the comparison on 25 January 2027. Saud brings the result.
- In plain words: shorter titles in Google, decided from real numbers.
- Branch: `seo/p11-4-titles-price-guide`. PR title: "P11-4: Page titles and price guide"
- Ask Saud for the result of the comparison and what it decided. Without it, stop.
- Then consider: shorter product titles ("Crochet Custom Premium Bouquet", "Crochet Couple Keychain Set"), and one title style in place of three.
- In the price guide post, "How ordering works" lists six steps, and the rest of the site says four. Use the four from src/order-steps.mjs.
