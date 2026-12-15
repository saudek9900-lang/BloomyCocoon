# How to add, edit or hide a product

`src/catalog.json` is the only place the product list is edited. Everything else (the website
pages, the sitemap, the Google feed, the AI file, the product count) is built from it.

After any change below, run these three commands in order, then check in the files they change:

```bash
npm run catalog:sync
npm run redirects:sync
npm run test:catalog
```

`test:catalog` tells you in plain English if something is missing or wrong - fix what it says,
then run the three commands again until it says "All catalog checks passed."

Then run `npm run build` once to regenerate the sitemap, the Google feed and the AI file, and
check the result in a browser before asking Claude Code to open a PR.

## Add a new product

1. Make the photo square or landscape, save it as a `.png`, and put it in `public/images/`.
2. Run `npm run image:make -- public/images/your-photo.png`. This makes the four web-sized
   copies the site needs next to it. Don't resize or edit the photo by hand first - this does it.
3. In `src/catalog.json`, copy an existing product block and change it:
   - `id`: lowercase, words separated by hyphens (e.g. `crochet-daisy-bouquet`), never used before.
   - `name`, `category` (one of: bouquets, plushies, keychains, baby-gifts, accessories,
     home-decor, gift-combos), `startingPrice` (a whole number, no decimals or symbols),
     `size`, `image` (the path to the PNG you added), `badge`, `description` (the short one-line
     description shown on product cards).
4. Write the long description in a new file `content/products/<id>.md` (copy the wording style of
   a similar product - a few short paragraphs, no invented prices, sizes or claims).
5. Run the three commands above.
6. If the product should show up on a seasonal/occasion page (Valentine's Day, Eid, birthday,
   etc.), add its id to that page's list in `OCCASION_PRODUCTS` in `src/route-content.mjs` by
   hand - the checker does not do this for you, and a new product is on no occasion page until
   you do. (There is also `UNINDEXED_GIFT_PICKS` further down the same file - a separate, specific
   list used to link to products Google hasn't indexed yet. Leave that one alone unless Claude
   Code is specifically working on indexing.)

## Edit a product

Change the fields you need in `src/catalog.json` (and the file in `content/products/` for the
long description), then run the three commands above. To replace the photo, use `image:make`
on the new PNG with the same filename so it overwrites the old sizes, or update the `image`
path if the filename changes.

## Hide a product (without deleting it)

Add `"hidden": true` to that product's entry in `src/catalog.json`. Then run the three commands
above and `npm run build`.

A hidden product:
- Gets no page built, and disappears from the sitemap, the Google feed, the AI file, every
  category/occasion list, "Gift picks", "pairs well with", and the product count.
- Its old page address now redirects visitors straight to its category page instead of showing
  an error (this is what `npm run redirects:sync` sets up).

To bring it back, remove `"hidden": true` and run the three commands again.

## If something looks wrong

- `npm run test:catalog` explains most problems (bad id, wrong category, missing photo sizes,
  missing long description, wording that shouldn't be there).
- The banned-word list it checks against is `scripts/catalog-banned-words.json` - it blocks
  mentions of how a photo was made, yarn brand names, and words like "review"/"rating"/"in
  stock" that we don't use on this site.
- If a check keeps failing and you're not sure why, ask Claude Code to look at the exact message
  it prints - it names the product id and the exact problem.
