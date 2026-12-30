# P10-2: Search, cart colours and WhatsApp button

- Model: Opus 5, high effort
- In plain words: shoppers can find gifts by typing "roses" or "hair", two colours of one gift stay two lines in the cart, and the green WhatsApp button sends the whole order.
- Needs from Saud: nothing
- Already done if: `src/search.mjs` exists on origin/main
- Branch: `fix/p10-2-search-cart-whatsapp`. PR title: "P10-2: Search, cart colours and WhatsApp button"
- Written 30 December 2026 against main at 07ff903. Function names are given instead of line numbers. If something named here no longer exists, look for what replaced it; if you can't tell, stop and ask.

One commit per step.

## Step 1. Search on /collections
Today `applyCombinedCollectionFilters()` in app.js only looks at the text on the card (name and price). "roses", "keychains" and "gifts" find nothing, "plushies" finds 1 and "hair" finds 1.

1. Add `src/search.mjs` exactly as below. It was tried against the 82 products on 30 December.

```js
// Shop search on /collections: decides which gifts match what a visitor types.
// Pure functions. app.js uses them in the browser, scripts/test-search.mjs checks them in Node.
import { getCategoryLabel, getMatchingOccasions } from './route-content.mjs';

// Words that fit every gift, so they never narrow the results ("gifts" shows everything).
const FILLER_WORDS = new Set(['crochet', 'handmade', 'gift', 'gifts', 'present', 'presents', 'for', 'a', 'an', 'the', 'and', 'of', 'with', 'my', 'to', 'in']);

// What a visitor may type, and the words the product data uses for it.
const ALSO_MEANS = {
  wedding: ['wedding', 'anniversary', 'couple'],
  teddy: ['teddy', 'bear'],
  bear: ['bear', 'teddy'],
  toy: ['plushie'],
  doll: ['plushie'],
  flower: ['flower', 'bouquet'],
  hair: ['hair', 'scrunchie', 'bow', 'claw', 'gajra'],
};

function toWords(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/['\u2019]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// The word itself plus its singular, so "roses" finds "rose" and "bunnies" finds "bunny".
function getForms(word) {
  const forms = [word];
  if (word.length > 4 && word.endsWith('ies')) forms.push(`${word.slice(0, -3)}y`, word.slice(0, -1));
  else if (word.length > 4 && /(ch|sh|ss|x)es$/.test(word)) forms.push(word.slice(0, -2));
  else if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) forms.push(word.slice(0, -1));
  return forms;
}

const wordsByProduct = new WeakMap();

function getProductWords(product) {
  let found = wordsByProduct.get(product);
  if (!found) {
    const name = `${product.name} ${getCategoryLabel(product.category)}`;
    const occasions = getMatchingOccasions(product.id).map((occasion) => occasion.label).join(' ');
    const all = `${name} ${product.description} ${product.startingPrice} ${occasions}`;
    found = { name: toWords(name).flatMap(getForms), all: toWords(all).flatMap(getForms) };
    wordsByProduct.set(product, found);
  }
  return found;
}

// In the name or category any part of a word counts ("berry" finds Strawberry). Elsewhere the
// word must start with it, and words of 3 letters or fewer must match whole ("car", not "card").
function hasWord({ name, all }, word) {
  if (name.some((part) => part.includes(word))) return true;
  return all.some((part) => (word.length > 3 ? part.startsWith(word) : part === word));
}

// True when every word the visitor typed fits the gift. An empty search, or one made only of
// filler words, fits every gift.
export function matchesSearch(product, query) {
  const productWords = getProductWords(product);
  return toWords(query)
    .filter((word) => !FILLER_WORDS.has(word))
    .every((word) => {
      const forms = getForms(word);
      const options = forms.flatMap((form) => ALSO_MEANS[form] || [form]);
      return options.some((option) => hasWord(productWords, option));
    });
}
```

2. In `applyCombinedCollectionFilters()`, replace the `cardText.includes(query)` check with `matchesSearch(product, query)`, where `product` is the `collectionProducts` entry with the card's `data-product-id`. Keep the category filter, the "show 16 first" rule, sorting, the count, the empty message and the web address as they are.
3. Add `scripts/test-search.mjs` and `"test:search": "node scripts/test-search.mjs"`. It reads src/catalog.json, leaves out hidden products, and checks:
   - "roses" and "rose" give the same gifts, and rose-bouquet, single-crochet-rose and rose-claw-clip are among them
   - "keychains" gives every product in the keychains category
   - "plushies" gives every product in the plushies category
   - "hair" gives crochet-scrunchie, crochet-bow-clip, rose-claw-clip, crochet-hair-band and sunflower-gajra
   - "gifts" gives every product
   - "wedding" gives at least couple-bouquet-combo and rose-bouquet
   - "scrunchies" finds crochet-scrunchie, "berry" finds strawberry-keychain, "1,199" finds valentines-hamper, "zzzz" finds nothing

## Step 2. One cart line per colour
Today `addToCart()` merges by product id, and `handleDetailAddToCart()` then overwrites the line's note with the last colour. Lavender, then Baby Blue, becomes 2 in Baby Blue.

1. Give each cart line a `colour` ('' means "As in the photo") and a `lineId`: the product id alone for '', otherwise the product id, two hyphens, and the colour in lowercase with hyphens (`rose-bouquet--baby-blue`). A `lineId` holds only a-z, 0-9 and hyphens, so it stays safe inside the onclick attributes.
2. `addToCart()` takes the colour as one more, last, optional argument and merges only when the `lineId` is the same. The old call with 4 arguments and the "+" buttons keep working and add the photo colour.
3. `handleDetailAddToCart()` passes the chosen colour and no longer writes to `itemNote`. A note the customer typed is never changed by adding another gift.
4. `updateQty`, `removeFromCart`, `updateItemNote`, and the data attributes and focus code (`captureCartFocusTarget`, `restoreCartFocusTarget`) use the `lineId`. Product links, the picture and analytics keep the product id.
5. Show `Colours: Baby Blue` as plain text on the line, in the cart panel and on /cart, when a colour was chosen. The note box stays for extra wishes. Add the colour to the labels screen readers hear for the quantity and remove buttons, so two lines can be told apart.
6. `buildCartWhatsAppMessage()` writes `   Colours: Baby Blue` under the category when a colour was chosen, before the note.
7. Carts already saved on a customer's phone must survive. In `loadCartFromStorage()`, work out the `lineId` for every line. If an old line's note is exactly `Colours: X`, and X is a name in `PRODUCT_COLOURS`, move X to `colour` and empty the note. Keep every other note.

## Step 3. The floating WhatsApp button
In `updateContextualWhatsAppFloat()`, when the cart has gifts, send `buildCartWhatsAppMessage()` instead of "I have 2 handcrafted items in my cart". Keep the label "Order on WhatsApp".
The message must never be old: notes and the card text save without redrawing the cart, so also refresh the button from `saveCartToStorage()`. With an empty cart nothing changes.

## Step 4. Gift finder on the home page
In `GIFT_FINDER_LISTS` (src/route-content.mjs), add at the END of the lists, so the four gifts shown first today stay the same:
- `home`: 'crochet-plant-holder', 'mini-flower-pot', 'car-hanging-charm', 'crochet-coaster'
- `baby`: 'baby-mittens'

"A home, under ₹500" then shows those four.

## Step 5. Note card that is already included
The Valentine's Hamper and the Mini Bouquet + Note Card include a card, yet their pages offer one for ₹49.
- Add `NOTE_CARD_INCLUDED_IDS = ['valentines-hamper', 'mini-bouquet-note-card']` next to `NOTE_CARD_PRICE` in src/product-colours.mjs.
- On those two pages, show the line "A handwritten note card is included." in place of the tick box. Do it in both places: `injectProductDetail()` in scripts/generate-route-html.mjs and `renderProductDetailScreen()` in app.js. Every other product keeps the tick box, also after tapping from one product to another.
- `.bc-note-row` sets its own display in styles.css. Check in the browser that the hidden row is really gone.
- Leave the card option in the cart as it is, because a cart can hold other gifts.

## Step 6. Full text after tapping a gift under "Goes well with it"
Today `renderProductDetailScreen()` drops the long text when the visitor moves to another product, and only one sentence is left.
- Show the short description at once, as now. Then `fetch('/products/<id>')`, read `#detail-about-body` out of that page with DOMParser, check that its `data-about-for` is the same id, and put its content in, but only if the visitor is still on that product.
- Keep what was fetched in memory, so going back doesn't fetch it again. If the fetch fails, keep the short description and show no error.

## Step 7. Comma in prices from ₹1,000
Show ₹1,199 and not ₹1199 in: the product page price and the phone order bar (in both app.js and scripts/generate-route-html.mjs), and `buildProductWhatsAppMessage()` in src/product-colours.mjs. Use `toLocaleString('en-IN')`. Prices in JSON-LD, meta tags, the feed and data attributes stay plain numbers.

## Step 8. Cart panel
In the small cart panel (`renderCart()` in app.js):
- "Add a Gift Card" becomes "Add a handwritten note card".
- "Personalise with a hand-calligraphed card on the full cart page." becomes "+₹49. Write your message on the full cart page." Take the 49 from `cartGiftAddons.card.price`.
- Remove the large empty gap above it. It comes from `#sideCart .cart-items-list { min-height: 100% }` in styles.css.

## Step 9. Workshop sign-up button (do this step only if today is 3 January 2027 or earlier)
On /workshops the pale "Sign up free" button is weaker than the green "Ask on WhatsApp" one.
- Add a filled dark button style next to `.bc-btn-light` in styles.css: `.bc-btn.bc-btn-solid`, background #2A1611, text #F7F3EE, and on hover background #4A342E with the same text.
- "Sign up free" gets `bc-btn bc-btn-solid`. "Ask on WhatsApp" loses `bc-btn-wa` on this page only, so it becomes the outline button. Keep its icon, link and message. Change no text.

## What must not change
Prices, product texts, pictures, page addresses, page titles, Google descriptions, JSON-LD, analytics event names, vercel.json and the price guide post. The WhatsApp number never shows as text.

## Tests
- Add to scripts/test-cart.mjs: the same gift in Lavender and then Baby Blue makes 2 lines of 1, the cart message names both colours, and removing one keeps the other. An old saved cart with the note "Colours: Lavender" opens as a Lavender line. The floating button's link on a product page holds each gift's name and colour. The hamper page has no note card tick box, and the rose bouquet page has one. After tapping a card under "Goes well with it", the About text has more than one paragraph. The hamper page shows ₹1,199.
- Add to scripts/test-collections-deeplink.mjs: typing "roses" shows more than one gift, and none of them is hidden by the "show 16 first" rule.
- Run `npm run build` and every test:* script, the three browser ones with `PW_USE_SYSTEM_CHROME=1`.
- Look at a product page, the cart panel, /cart, /collections and the home page at 390px and at 1366px.

## Verify
- [ ] Each step works in the built site
- [ ] All tests pass, old and new
- [ ] Nothing under "What must not change" changed

## Report
The PR link, what now works in one line per step, test results, and anything you decided yourself. Ask Saud to add one gift in two colours on his phone and send it to himself, because no test can see how the message arrives.
