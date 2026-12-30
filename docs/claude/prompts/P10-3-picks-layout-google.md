# P10-3: Gift picks, page alignment, Google price wording

- Model: Opus 5, high effort
- In plain words: Valentine's pages stop suggesting baby gifts, texts line up with the photos on a computer, and Google shows "Starting from" for 10 more gifts.
- Needs from Saud: nothing
- Already done if: `OCCASION_GIFT_PICKS` exists in src/route-content.mjs on origin/main
- Branch: `fix/p10-3-picks-layout-google`. PR title: "P10-3: Gift picks, page alignment, Google price wording"
- Written 30 December 2026 against main at 07ff903.

Before changing code, build main once and keep a copy of dist outside the repo. You compare against it at the end.

## Step 1. Gift Picks that fit the page
`getGiftPicks()` spreads a fixed list over all pages by category, so Valentine's shows a Baby Gift Combo, and baby shower shows couple gifts.

1. In src/route-content.mjs add:

```js
// Hand-picked "Gift Picks" for pages where the automatic choice does not fit.
// None of these is already in a product grid on that page.
export const OCCASION_GIFT_PICKS = {
  'screen-valentines-day-gifts': ['custom-crochet-hamper', 'tulip-bouquet', 'initial-letter-keychain'],
  'screen-baby-shower-gifts': ['custom-name-decor', 'crochet-garland', 'door-hanging'],
};
```

2. `getGiftPicksForOccasion()` still runs the automatic pick first and only then returns the hand-picked ones when the page has them. The automatic pick counts how often each gift was used, so skipping it would change the picks on other pages.
3. Blog posts get an optional `giftPicks:` list at the top of the file, like `products:`. In `generateBlogPostHtml()` in src/blog-engine.mjs, use the same order: automatic first, then the post's own list if it has one. An unknown product id stops the build with a clear message, as it does for `products:`. A hidden product is left out.
4. Add to content/blog/matching-crochet-gifts-for-couples.md:

```yaml
giftPicks:
  - "couple-keychain-combo"
  - "initial-letter-keychain"
  - "anniversary-gift-box"
```

Only these three pages may show different picks after the build.

## Step 2. Text in line with the photos on a computer
On screens wider than 1280px, `.bc-sec-narrow` sits at the left edge of the window (`margin-left: 0`), while `.bc-wrap` is centred. The text on the occasion pages and on /about then starts further left than the headings and photos.
In the `@media (min-width: 820px)` rule for `.bc-sec-narrow` in styles.css, change the left margin to:

```css
margin-left: max(0px, calc((100% - 1280px) / 2));
```

Update the comment above it. Check at 1366, 1440 and 1920px that the left edge of the text equals the left edge of the heading above it on /valentines-day-gifts, /return-gifts, /send-gifts-to-kerala and /about, that nothing moved at 390 and 1200px, and that no page scrolls sideways.

## Step 3. "Starting from" in Google descriptions
`buildProductDescription()` in src/route-content.mjs writes "Price ₹799." for the 10 feed products and "Starting from ₹799." for the rest.
- Always write "Starting from", with a comma from ₹1,000 (`toLocaleString('en-IN')`), in the normal text and in the fallback text.
- Remove the `fixedPrice` argument there and where it is called (app.js and `getProductRouteMetadata()`). `isFixedPrice()` stays for the feed, availability and JSON-LD.
- Tried on 30 December: 19 descriptions change (10 lose "Price", 9 gain a comma), and all stay between 110 and 160 characters.

## What must not change
Page titles, product texts, prices, the feed, JSON-LD, page addresses, the price guide post and its description.

## Tests
- Add a small check to an existing non-browser test: no built product page has "Price ₹" in its description, and the Valentine's page and the couples post don't show baby-gift-combo in Gift Picks.
- Run `npm run build` and every test:* script, the three browser ones with `PW_USE_SYSTEM_CHROME=1`.
- Compare the new dist with the copy from the start. Only these may differ: Gift Picks on three pages, the description tags of 19 products, and built file names. Tell Saud about anything else.

## Verify
- [ ] Three pages have new picks, all others are the same
- [ ] Left edges match on wide screens
- [ ] No "Price ₹" in any description
- [ ] All tests pass

## Report
The PR link, the picks on the three pages, test results and any unexpected difference.
