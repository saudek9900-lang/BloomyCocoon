# P10-5: Product texts and what's inside each gift box

- Model: Sonnet 5, high effort
- In plain words: six gift boxes say what is inside, texts match the photos, and odd lines about badges and page lists go away.
- Needs from Saud: 5 answers (Q24 to Q28 in docs/claude/data/owner-answers.md). Ask those that still say TODO, one message. Parts 1 to 5 need no answer.
- Already done if: `grep -il "badge" content/products/*.md` finds nothing on origin/main
- Branch: `content/p10-5-product-texts`. PR title: "P10-5: Product texts and what's inside each box"
- Written 30 December 2026 against main at 07ff903.

Read docs/claude/how-to-add-a-product.md first. Product data is edited in src/catalog.json only, then `npm run catalog:sync`. Leave files such as "name 2.md" alone: they are iCloud copies.

## Parts that need no answer
1. **Badges nobody sees.** 16 files in content/products/ talk about a badge ("It carries a Retro Charm badge"). Take the badge out and keep any useful fact in the sentence. Example: "Its badge says Name Custom, because the letters are made to spell the name you choose." becomes "The letters are made to spell the name you choose."
2. **"We list it on our … page".** More than 40 texts tell the buyer where we list the gift. Take those words out, and keep the rest of the sentence natural ("It suits baby showers and newborn gifts."). Find them with: `grep -niE "we (also )?(list|feature)|listed (on|among)|appears on our|featured on our|gifts pages?" content/products/*.md`.
3. **British spelling.** cozy to cosy, finalized to finalised, favors to favours, in text people can read: product descriptions and the "Cozy Soft" badge in src/catalog.json, the category texts in app.js, the Christmas post, the /return-gifts heading and breadcrumb name, and public/llms.txt. Don't rename picture files, code names or page addresses.
4. **Phone Sleeve.** Replace "Tell us on WhatsApp what you need the sleeve for and we confirm the details together." with "Tell us your phone model too, so we can make the sleeve to fit."
5. **Pairs.** Baby Booties and Crochet Earrings come in pairs, so the care lines say "them" and not "it".

## Parts that wait for an answer
6. **What's inside** (Q24). Add an optional `inside` list of short texts to a product in src/catalog.json. Show it under the short description in "About this gift combo" as "What's inside:" with a list, on the built page and in app.js, so it is also there after tapping from another product. Fill it for the six boxes with Saud's answers only. The Valentine's Hamper already says what is in it: a crochet rose, a couple keychain set, a mini teddy and a handwritten note card. Give it the same list. `test:catalog` checks that `inside`, where present, is a list of non-empty texts without banned words.
   If a box includes a card, also add its id to `NOTE_CARD_INCLUDED_IDS` in src/product-colours.mjs (from P10-2), so its page doesn't sell the card again.
7. **Couple keychains** (Q25). One sentence in both texts that says how they differ.
8. **Mini Flower Pot** (Q26). Make the name's texts match the photo, or write in the report that the photo has to change.
9. **How many pieces** (Q27). Say what the starting price covers in the scrunchie, Mini Pocket Plushies and bracelet texts.
10. **Baby Cap** (Q28). Describe the cap in the photo.

## What must not change
Prices, sizes, product names, ids, pictures, page titles and the price guide post. Google descriptions change only where a product description changes. They stay between 110 and 160 characters.

## Verify
- [ ] No "badge" and no "we list it" left in content/products
- [ ] `grep -rniwE "cozy|finalized|favors" src/catalog.json content index.html app.js public/llms.txt` finds only file names
- [ ] `npm run catalog:sync` ran, `npm run build` and every test:* script pass, browser ones with `PW_USE_SYSTEM_CHROME=1`
- [ ] Read five changed texts aloud: each sentence still makes sense

## Report
The PR link, how many texts changed, the parts that still wait for an answer, and test results.
