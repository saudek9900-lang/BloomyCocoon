// The colour choices on a product page and the WhatsApp message they build.
// One source for the build (scripts/generate-route-html.mjs) and for app.js, so the static
// page and the same page reached by tapping a card show and send the same text.
// The six named colours are the ones on the custom order form (index.html,
// #custom-color-swatches); "As in the photo" is the choice every product starts on.

export const PHOTO_COLOUR = 'As in the photo';
export const NOTE_CARD_PRICE = 49;

// These two already come with a handwritten card, so their pages say so instead of
// offering one for ₹49. The cart still offers it, because a cart can hold other gifts.
export const NOTE_CARD_INCLUDED_IDS = ['valentines-hamper', 'mini-bouquet-note-card', 'anniversary-gift-box', 'birthday-mini-gift-box'];

// The two products whose page shows a box for the name (#detail-name-row). One visitor added
// Custom Name Decor to the cart and then tapped the "Name Custom" label six times, because
// there was nowhere to type it. Every other product page keeps the box hidden.
export const NAME_BOX_IDS = ['custom-name-decor', 'baby-name-garland'];
export const NAME_BOX_MAX_LENGTH = 30;

// `swatch` is the CSS background of the circle. "As in the photo" has none: it shows the
// product's own small picture instead.
export const PRODUCT_COLOURS = [
  { name: PHOTO_COLOUR, swatch: '' },
  { name: 'Blush Pink', swatch: '#EBC0C0' },
  { name: 'Sage Green', swatch: '#A8B5A2' },
  { name: 'Baby Blue', swatch: '#BCD3E4' },
  { name: 'Lavender', swatch: '#C6B6DA' },
  { name: 'Buttercup Yellow', swatch: '#F2D67C' },
  { name: 'Custom Mix', swatch: 'conic-gradient(#EBC0C0,#F2D67C,#A8B5A2,#BCD3E4,#C6B6DA,#EBC0C0)' },
];

// The line under the circles (#detail-colour-hint). Tapping a circle never changes the
// photo, and recordings showed about half of all taps on a phone product page land on these
// circles, so the line says in words what the choice does.
export const CUSTOM_MIX_COLOUR = 'Custom Mix';
export const COLOUR_HINT_PHOTO = 'Pick a colour and we make yours in it. The photo stays the same.';
export const COLOUR_HINT_CUSTOM_MIX = 'Tell us your colours on WhatsApp. You see a photo before you pay the balance.';

export function getColourHint(colour = PHOTO_COLOUR) {
  if (!colour || colour === PHOTO_COLOUR) return COLOUR_HINT_PHOTO;
  if (colour === CUSTOM_MIX_COLOUR) return COLOUR_HINT_CUSTOM_MIX;
  return `We'll make yours in ${colour}. You see a photo of it before you pay the balance.`;
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// The seven round choices. `photoImage` is the product's own small picture.
export function getColourSwatchesHtml(photoImage, selected = PHOTO_COLOUR) {
  return PRODUCT_COLOURS.map(({ name, swatch }) => {
    const isSelected = name === selected;
    const style = swatch
      ? ` style="background:${swatch}"`
      : (photoImage ? ` style="background-image:url(&quot;${escapeAttr(photoImage)}&quot;)"` : '');
    const photoClass = swatch ? '' : ' bc-colour-photo';
    return `<button type="button" class="bc-colour${photoClass}" data-colour="${escapeAttr(name)}" aria-pressed="${isSelected}" aria-label="${escapeAttr(name)}" title="${escapeAttr(name)}"${style}></button>`;
  }).join('');
}

// The exact text both order buttons send, and the text shown in the preview bubble.
export function buildProductWhatsAppMessage({ name, price, colour = PHOTO_COLOUR, noteCard = false, customName = '' }) {
  const lines = [
    `Hi BloomyCocoon, I would like to order the ${name} (Starting from ₹${Number(price).toLocaleString('en-IN')}).`,
    `Colours: ${colour}`,
  ];
  // An empty box sends exactly the message it sent before the box existed.
  const typedName = String(customName || '').trim();
  if (typedName) lines.push(`Name: ${typedName}`);
  if (noteCard) lines.push(`Please add a handwritten note card (+₹${NOTE_CARD_PRICE}).`);
  lines.push('What is the final price with delivery?');
  return lines.join('\n');
}

export function buildProductWhatsAppUrl(options) {
  return `https://wa.me/919061174579?text=${encodeURIComponent(buildProductWhatsAppMessage(options))}`;
}
