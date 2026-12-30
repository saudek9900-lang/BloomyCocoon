# P10-4: One answer everywhere

- Model: Sonnet 5, high effort
- In plain words: bulk orders, damage, delivery, payment and the FAQ say the same thing on every page.
- Needs from Saud: 3 answers (Q21, Q22 and Q23 in docs/claude/data/owner-answers.md). Ask those that still say TODO. Parts 1 to 9 need no answer.
- Already done if: `grep -c "bundle pricing" content/blog/crochet-return-gift-ideas.md` gives 0 on origin/main
- Branch: `content/p10-4-one-answer`. PR title: "P10-4: One answer everywhere"
- Written 30 December 2026 against main at 07ff903.

Texts are in index.html, src/route-content.mjs and content/blog/. Find each one by its words. British spelling. No new facts: everything below comes from the site itself or from Saud's earlier answers.

## Parts that need no answer
1. **Return gifts** (Saud's Q5: packs up to 20, no pack discount, larger orders on WhatsApp). In content/blog/crochet-return-gift-ideas.md, two places promise "10, 25, 50 or 100+ items" and "special bundle pricing".
   - Under "How to order return gifts in bulk": "Our [return gifts page](/return-gifts) has ready-made packs of 10 or 20 keychains, and you can order any number of single pieces too. There is no pack discount. For larger quantities, ask us on WhatsApp."
   - Under "What is the minimum quantity for return gifts?": "There is no minimum. Order any number of single pieces, or a ready-made pack of 10 or 20 keychains. The final price is confirmed on WhatsApp."
   - On /return-gifts, "How much time is required for large bulk orders?" gets: "Gifts are made and delivered in 1–2 weeks. For a larger quantity, ask us on WhatsApp first, and we confirm the date with you before we start making."
2. **Damage** (Saud's Q15: video evidence within 48 hours). The FAQ page and the product page row "If it arrives damaged" ask for "photos and an unboxing video". Say "an unboxing video" only, like every other page.
3. **Delivery page** (/shipping-delivery). Under "Where we deliver" add "We deliver within India only. You can order from abroad for someone in India." Add a heading "How long it takes" with "Gifts are made and delivered in 1–2 weeks. We confirm the exact date with you before we start."
4. **Coaster.** The shop sells single coasters. On /custom-order the button and its value become "Coasters". On Father's Day "a coaster set for his desk" becomes "a coaster for his desk". On home decor "Each coaster set," becomes "Each coaster,".
5. **Anniversary page.** Replace the sentence about the note card "with your partner's favourite colours" with: "Colours and details are confirmed with you on WhatsApp, so you can ask for your partner's favourites. You can also add a handwritten note card (+₹49)."
6. **Birthday price range.** Answer with: "Gifts on this page start from {{FROM_PRICE:strawberry-keychain}} and go up to {{FROM_PRICE:custom-crochet-hamper}} for a Custom Crochet Hamper. These are Starting from prices, and the final price is confirmed on WhatsApp." First check that these are still the cheapest and dearest gifts in OCCASION_PRODUCTS for that page.
7. **"Checkout".** The site has no checkout. Birthday: "You can give us the recipient's address on WhatsApp." Plushies page and the gift combo questions in src/route-content.mjs: "Yes, a handwritten note card can be added for ₹49."
8. **FAQ page.** Four groups, each question once:
   - Ordering: How do I order? / Can I order on Instagram? / How long does it take? / Do you make custom crochet gifts? / Can I choose colours or add a name?
   - Prices and payment: the three questions there now, without the custom gifts one
   - Delivery and changes: Where do you deliver? ("Across Kerala and the rest of India. The delivery charge is confirmed on WhatsApp.") / Can I order from abroad? ("Yes, for someone in India. Message us from any number, including a Gulf number. We don't deliver outside India." with a link to /send-gifts-to-kerala) / Can I cancel? ("Message us on WhatsApp as early as possible. The 50% advance is non-refundable once making has begun." with a link to /returns-cancellations) / What if it arrives damaged?
   - About BloomyCocoon: What is BloomyCocoon? / Are the products handmade?
   - "Can I order through WhatsApp?", "Do you deliver outside Kerala?" and "Do you deliver across Kerala?" are covered by the above and go away.
9. **Small ones**
   - content/blog/crochet-keychain-gift-guide.md: the Car Hanging Charm is in home decor. Link the bag and phone charm to the accessories page and the car charm to /crochet-home-decor.
   - /about says "run by sisters from their home in Mampad" twice. Keep the line at the top. "Our story" starts with "What started as a cosy afternoon project has blossomed into…".
   - "Read more" on four category pages still points to the Christmas post. Keychains: the Crochet Keychain Gift Guide. Baby gifts: Handmade Gifts for a Newborn Baby. Gift combos: Crochet Gift Hamper Ideas. Home decor: remove the Christmas link and keep the other one.

## Parts that wait for an answer
10. **Paying from abroad** (Q21). The same sentence on /send-gifts-to-kerala, content/blog/send-gift-to-kerala-from-uae.md and content/blog/birthday-gift-to-kerala-from-uae.md, and in "Can I order from abroad?".
11. **Washing** (Q22). The same rule on /crochet-care, the plushies, baby gifts and home decor pages.
12. **Lines to check** (Q23). Keep the true ones. Change the others to something true, such as "Yes. Quantity and colours are confirmed on WhatsApp.", or take them out. Never write that one named person crochets every piece.

## What must not change
Page titles, Google descriptions, prices, page addresses, product texts (that is P10-5), and the bouquet price guide post.

## Verify
- [ ] `grep -rn "bundle pricing\|100+\|coaster set\|photos and an unboxing" index.html src content app.js` finds nothing (ignore "Coaster set" inside old docs)
- [ ] No question appears twice on /faq, and its FAQ data matches the page
- [ ] `npm run build` and every test:* script pass, browser ones with `PW_USE_SYSTEM_CHROME=1`
- [ ] /faq, /shipping-delivery and /return-gifts look right at 390px

## Report
The PR link, the parts done, the parts that still wait for an answer, and test results.
