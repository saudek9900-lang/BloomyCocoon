// The "How big is it?" drawing: the gift next to a 15 cm phone, to scale.
// One function for both renderers, so a product page opened directly and the same page
// reached by tapping a card draw exactly the same picture (scripts/generate-route-html.mjs
// and app.js). Sizes come from src/catalog.json; nothing here is typed by hand.

const VIEW_W = 330;
const VIEW_H = 190;
const GROUND_Y = 170;
const PHONE_H_CM = 15;
const PHONE_W_CM = 7.5;
// One character of a 13px semi-bold label, near enough to keep labels from touching.
const CHAR_W = 7.8;
// Space between the gift, the height line and the phone.
const GAP = 20;

// The drawn wrapped-bouquet outline, in a 90 x 140 box with its top-left corner at 0,0.
// It is stretched to the real width and height of each bouquet.
const BOUQUET_BOX_W = 90;
const BOUQUET_BOX_H = 140;
const BOUQUET_PATH = 'M26 140L0 48C-8 10 24 0 45 0S98 10 90 48L64 140Z';
const BOUQUET_TIE = 'M22 112q23 12 46 0';

const SHAPE_FILL = '#D9B8B0';
const INK = '#2A1611';
const PHONE_FILL = '#F7F3EE';

const num = (n) => String(Math.round(n * 100) / 100);
const textWidth = (text) => text.length * CHAR_W;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Returns null when a product has no usable size, so the caller can hide the section.
export function getSizeDiagramSvg(product) {
  const size = product?.size;
  if (!size || typeof size.h !== 'number' || typeof size.w !== 'number') return null;
  const h = size.h;
  const w = size.w;
  if (!(h > 0) || !(w > 0)) return null;

  const scale = Math.min(140 / Math.max(h, PHONE_H_CM), 150 / w);
  const objW = w * scale;
  const objH = h * scale;
  const phoneW = PHONE_W_CM * scale;
  const phoneH = PHONE_H_CM * scale;

  const heightLabel = `${h} cm`;
  const widthLabel = `${w} cm`;
  const phoneLabelW = Math.max(textWidth('phone'), textWidth(`${PHONE_H_CM} cm`));
  const heightTextW = textWidth(heightLabel);

  // Left to right: the gift, the height line with its label, the phone, the phone label.
  // A short, wide gift makes both the gift and the phone wide, and then the phone label no
  // longer fits beside the phone: it goes on one line under it instead, still "phone 15 cm".
  const rowW = objW + GAP + 10 + heightTextW + GAP + phoneW;
  const labelBesideFits = rowW + 7 + phoneLabelW <= VIEW_W - 12;
  const contentW = labelBesideFits ? rowW + 7 + phoneLabelW : rowW;
  const objLeft = Math.max(6, (VIEW_W - contentW) / 2);
  const objTop = GROUND_Y - objH;
  const lineX = objLeft + objW + GAP;
  const heightTextX = lineX + 10;
  const phoneX = heightTextX + heightTextW + GAP;
  const phoneTop = GROUND_Y - phoneH;

  const widthLabelY = clamp(objTop - 10, 14, GROUND_Y - 6);
  const heightLabelY = clamp(GROUND_Y - objH / 2 + 4.5, 14, GROUND_Y - 4);

  const phoneLabel = labelBesideFits
    ? (() => {
      const x = num(phoneX + phoneW + 7);
      // Both lines stay above the ground line, even when the phone is only a few pixels tall.
      const y1 = clamp(GROUND_Y - phoneH / 2 - 4, 14, GROUND_Y - 20);
      return `<text x="${x}" y="${num(y1)}">phone</text><text x="${x}" y="${num(y1 + 17)}">${PHONE_H_CM} cm</text>`;
    })()
    : `<text x="${num(clamp(phoneX + phoneW / 2, textWidth(`phone ${PHONE_H_CM} cm`) / 2, VIEW_W - textWidth(`phone ${PHONE_H_CM} cm`) / 2))}" y="${VIEW_H - 6}" text-anchor="middle">phone ${PHONE_H_CM} cm</text>`;

  const shape = product.category === 'bouquets'
    ? `<g transform="translate(${num(objLeft)} ${num(objTop)}) scale(${num(objW / BOUQUET_BOX_W)} ${num(objH / BOUQUET_BOX_H)})"><path d="${BOUQUET_PATH}" fill="${SHAPE_FILL}"/><path d="${BOUQUET_TIE}" stroke="${INK}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/></g>`
    : `<rect x="${num(objLeft)}" y="${num(objTop)}" width="${num(objW)}" height="${num(objH)}" rx="${num(Math.min(10, objW / 5, objH / 5))}" fill="${SHAPE_FILL}"/>`;

  const about = size.varies ? 'about ' : '';
  const label = `${product.name} is ${about}${h} x ${w} cm, shown next to a ${PHONE_H_CM} cm phone`;

  return `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="${escapeAttr(label)}" class="bc-size-svg" fill="${INK}">`
    + `<path d="M0 ${GROUND_Y}H${VIEW_W}" stroke="${INK}" stroke-width="2"/>`
    + shape
    + `<path d="M${num(lineX)} ${num(objTop)}V${GROUND_Y}M${num(lineX - 5)} ${num(objTop)}h10M${num(lineX - 5)} ${GROUND_Y}h10" stroke="${INK}" stroke-width="1.5"/>`
    + `<text x="${num(heightTextX)}" y="${num(heightLabelY)}">${escapeAttr(heightLabel)}</text>`
    + `<text x="${num(objLeft + objW / 2)}" y="${num(widthLabelY)}" text-anchor="middle">${escapeAttr(widthLabel)}</text>`
    + `<rect x="${num(phoneX)}" y="${num(phoneTop)}" width="${num(phoneW)}" height="${num(phoneH)}" rx="${num(Math.min(6, phoneW / 4))}" fill="${PHONE_FILL}" stroke="${INK}" stroke-width="2"/>`
    + phoneLabel
    + '</svg>';
}
