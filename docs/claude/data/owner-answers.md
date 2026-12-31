# Owner answers (Saud fills these in)

Replace TODO with the real answer (edit this file on GitHub from your phone, commit to main).
An ASK FIRST task in the CLAUDE.md queue asks for the answers that are still TODO before it starts.
Never guessed by Claude. Leave TODO if unsure.

## Q1 Product sizes (used by P3-3)
Height x width in cm (or "fits in palm" style text), at least the top 20 products. Format: product-id: size
Sizes are now provided for all 71 products (approved 13 Dec 2026) and may be stated on product pages. See src/catalog.json for the per-product `size` field.

Answer (Saud, 30 Dec 2026): Every product size is "about", not exact — it varies by order. All products with a `size` field now have `"varies": true` set on that field (the same flag the Sunflower Bag already used), so every size shown on the site reads "about H x W cm, varies by order." No size numbers or prices changed.

## Q2 Gulf shipping (P2-2, P3-5)
Can you courier to UAE / Saudi / Qatar / Oman / Kuwait / Bahrain? Which courier, cost, transit time? Or Kerala delivery only?
No Gulf shipping. No delivery outside India.

## Q3 Payment for customers abroad (P2-2, P3-5)
Which methods work for NRIs (international card, NRE/NRO UPI, bank transfer, PayPal...)?
Same as Indian customers (UPI / Google Pay).

## Q4 Local hand delivery or pickup (Google Business Profile, owner task)
Do you or your sisters hand-deliver locally (which towns) or allow pickup? Google only allows a profile with in-person contact.
No hand delivery, no pickup. Postal delivery only.

## Q5 Return-gift packs (P3-7)
Minimum quantity, pack sizes and pack prices for return gifts and keychains.
Answer (Saud, 14 Dec 2026): Still no minimum order quantity — buyers can order any number of single pieces, with larger quantities discussed on WhatsApp. Approved pack sizes and starting-from prices:

| Pack | Items (one design or a mix of the listed designs) | Pieces | Starting from |
|---|---|---|---|
| Mini Pack | Heart or Flower Keychain | 10 | ₹1,490 |
| Party Pack | Heart or Flower Keychain | 20 | ₹2,980 |
| Cute Pack | Mushroom, Strawberry or Initial Letter Keychain | 20 | ₹3,980 |
| Character Pack | Teddy, Bunny, Cat or Duck Keychain | 20 | ₹4,980 |

Packs go up to 20 pieces. No pack discount — pack prices equal the catalog price per keychain (Heart/Flower ₹149, Mushroom/Strawberry/Initial ₹199, Teddy/Bunny/Cat/Duck ₹249) multiplied by the pieces. All prices are "Starting from"; the final price is confirmed on WhatsApp.

## Q6 Damage / remake / refund policy (P3-9)
Customer must send an unboxing video, or raise a query within 2 days of delivery.
See Q15: the window is 48 hours.

## Q7 Hours of work per piece (P3-4)
e.g. rose bouquet about X hours, plushie about Y hours.
No data on hours per piece. Do not state hours.

## Q8 GST registration (Amazon Karigar / Etsy, owner task)
No GST registration.

## Q9 Makers story and photos (P3-4)
Are your sisters OK to appear in photos/video? Short true story: who makes what, since when, why.
Answer (Saud): Write the story from data already on the site. No names, dates or personal details. No photos or video for now; may be added later.

## Q10 Workshops (P4-2)
Dates, fees, place or online, how to book.
Not now. Owner will answer later.

## Q11 NRI delivery details (P2-2)
Can the sender's (Gulf) number be the contact? Can you deliver on a fixed date? Surprise delivery?
Yes to all three (sender's number as contact, fixed-date delivery, surprise delivery).

## Q12 Malayalam page text (P3-6)
Approved Malayalam text for the page (Claude will not translate it).
No Malayalam text needed.

## Q13 Merchant feed test items (P3-8)
5-10 product ids with an exact fixed price and a fixed shipping charge.
Answer (Saud, 14 Dec 2026): Test set of 10: rose-bouquet, tulip-bouquet, sunflower-bouquet, single-crochet-tulip, mini-teddy-plushie, penguin-plushie, heart-keychain, couple-keychain-set, baby-booties-cap-set, crochet-tote-bag. Price = catalog startingPrice, shown as a fixed price. Flat delivery fee Rs 60 (India). Availability: preorder (made to order, 1-2 weeks).
Changed by Saud, 17 Dec 2026: no flat delivery fee. The delivery charge is confirmed on WhatsApp and is not in the feed.

## Q14 Merchant feed images (P5-3)
Do you use the Merchant feed? Which product images need Google's DigitalSourceType tag?
Merchant feed not submitted so far.
Answer (Saud, 30 Dec 2026): The feed is in use since 14 Dec 2026. All 10 feed products need the tag.

## Q15 Return policy wording (P3-14)
Should the site say "no returns after purchase" (matches the product JSON-LD today), or "repair or replacement where feasible for damaged items" (matches the returns page today)? Q6 stays: send an unboxing video, or raise a query within 2 days of delivery.
Answer (Saud): No returns after purchase. Damaged items are replaced where feasible, replacement only, no repairs. Video evidence needed within 48 hours of delivery (replaces the earlier 2 days in Q6; updated from 24 to 48 hours on 11 Dec 2026, Saud).

## Q16 Order tracking (full-site audit T1, used by P3-22)
Does every order ship with courier tracking?
Answer (Saud, 20 Nov 2026): No tracking feature on the website. Saud sends the tracking details to the customer manually after dispatch. Mention it only where it is needed (FAQ and shipping page), not on every page.

## Q17 Customer proof (full-site audit C1)
Customer messages or delivered-gift photos that can be shown with permission?
Answer (Saud, 20 Nov 2026): None for now. Do not add testimonials, reviews or customer photos. Ask again later.

## Q18 Spelling style (full-site audit W1, used by P3-23)
UK spelling ("colour", "customise") or US ("color", "customize")?
Answer (Saud, 20 Nov 2026): UK spelling for all visible text.

## Q19 About-page durability wording (full-site audit X1, used by P3-22)
Change "securing every thread for a lifetime of use" to "so it lasts for years with gentle care"?
Answer (Saud, 20 Nov 2026): OK.

## Q20 Unindexed products per Search Console (P6-4)
Which products are currently not indexed by Google, so Claude knows which ones the "Gift picks" links should target? (Search Console -> Pages -> Not indexed, or URL Inspection per product.)
Answer (Saud, 12 Dec 2026): Unindexed per Search Console URL Inspection, 12 Dec 2026 (37 of 71): single-crochet-rose, single-sunflower-stem, custom-premium-bouquet, mini-bouquet-note-card, couple-bouquet-combo, custom-crochet-hamper, baby-gift-combo, couple-keychain-combo, initial-letter-keychain, strawberry-keychain, teddy-keychain, cat-keychain, mushroom-keychain, bunny-plushie, cat-plushie, frog-plushie, dinosaur-plushie, custom-animal-plushie, mini-pocket-plushies, baby-booties, baby-cap, baby-name-garland, baby-shower-mini-set, baby-bunny-plushie, baby-bear-plushie, crochet-earrings, bag-charm, crochet-coin-pouch, crochet-phone-sleeve, crochet-coaster, mini-flower-pot, crochet-garland, table-decor-piece, door-hanging, custom-name-decor, crochet-plant-holder, wall-hanging. Now indexed, so these don't need links: anniversary-gift-box, mini-teddy-plushie, couple-keychain-set, custom-character-keychain. Also unindexed, but pages not products (out of scope for P6-4): /custom-order, /crochet-care.

## Q21 Paying from abroad (P10-4)
Q3 says "same as Indian customers (UPI / Google Pay)". Two blog posts say you'll find another way if UPI does not work. Is there another way (name the method only, no account details), or is it UPI and Google Pay only?
Answer (Saud, 30 Dec 2026): UPI and Google Pay only.

## Q22 Washing (P10-4)
Which one rule is right for every gift: "ask us before washing", or "spot clean gently and air dry in the shade"?
Answer (Saud, 30 Dec 2026): Spot clean gently and air dry in the shade.

## Q23 Lines to check (P10-4)
Are these true? (a) "The person who reads your message is the person who makes your gift" (home page). (b) "many customers order them as birthday and return gifts" (keychains page). (c) "they're popular as return gifts" (accessories page).
Answer (Saud, 30 Dec 2026): Replace all three. (a) home page: "Message us directly. Every gift is handmade by us." (b) keychains page: "People order them for birthdays, as return gifts and for themselves." (c) accessories page: "They also make good return gifts."

## Q24 What is inside each gift box (P10-5)
The photos show the items below. Confirm or correct each one.
- couple-bouquet-combo: lavender bouquet, 2 bear keychains
- anniversary-gift-box: rose, small bouquet, 2 heart keychains, card
- baby-shower-mini-set: booties, cap, mittens, rattle
- birthday-mini-gift-box: bouquet, teddy, star keychain, cards
- baby-gift-combo: bear, sun hat, rattle
- newborn-gift-hamper: cap, booties, bunny, rattle, blanket
Answer (Saud, 31 Dec 2026): All six are correct exactly as listed above.

## Q25 Couple keychains (P10-5)
What does the Couple Keychain Combo (from ₹499) have that the Couple Keychain Set (from ₹399) does not? The Combo photo shows the letters A and R.
Answer (Saud, 31 Dec 2026): Both should be the same starting price. Change Couple Keychain Combo from ₹499 to starting from ₹399, the same as Couple Keychain Set. No difference between the two otherwise — don't invent one.

## Q26 Mini Flower Pot (P10-5)
The text says a crochet flower in a crochet pot. The photo shows a crochet cactus in a clay pot. Which is it?
Answer (Saud, 31 Dec 2026): It's a crochet flower in a crochet pot. The text stays as is — the photo is wrong and needs to be replaced (not done in this task).

## Q27 How many pieces for the price (P10-5)
Scrunchie (photo shows 5), Mini Pocket Plushies (photo shows 6), and are the earrings in the Crochet Bracelet photo included?
Answer (Saud, 31 Dec 2026): Crochet Scrunchie starting price covers 3 scrunchies. Mini Pocket Plushies starting price covers 3 plushies. The photos show more (5 and 6) for display only — make the actual starting-price count clear in the text. The earrings in the Crochet Bracelet photo are not included.

## Q28 Baby Cap (P10-5)
The photo shows a sun hat with a brim. Is that what the customer gets?
Answer (Saud, 31 Dec 2026): Yes, it is the sun hat with a brim shown in the photo.

## Q29 Admin page plan (P12)
Is the plan OK, and where does the website stay?
Answer (Saud, 30 Dec 2026): Plan approved. The website stays on Vercel. Don't move it unless Vercel stops it or Saud asks for the change.

## Q30 Running P12-1 early (P12-1)
The P12-1 prompt says to run it after P11-1 and never before 4 January 2027, because the workshops page takes sign-ups until Sunday 3 January.
Answer (Saud, 31 Dec 2026): Run it now anyway. He knows sign-ups are still open. P11-1 is not done, so the "no workshop planned" wording on /workshops is the fallback line from the P12-1 prompt; P11-1 can still replace it later.

