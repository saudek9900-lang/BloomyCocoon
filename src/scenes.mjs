// Scene pictures: the gift photos with a transparent background that the approved redesign
// (design-pack/README.md, 23 Dec 2026) puts at the top of a page and inside colour blocks.
// Files live in public/images/scene/ as <name>.webp plus the smaller widths listed here.
//
// One list, one place: new versions of these files may land later under the same names with
// other pixel sizes, so only SCENES below has to change when that happens. Nothing else in the
// codebase should type a scene file name, width or height by hand.
//
// Used at build time (scripts/generate-route-html.mjs, src/route-content.mjs) and at run time
// (app.js), so a page opened directly and the same page reached by tapping a link match.

export const SCENES = {
  'baby-booties': { width: 936, height: 743, widths: [320, 480, 640], alt: 'Pair of cream crochet baby booties with sage green ties' },
  'bow-clip': { width: 503, height: 410, widths: [320, 480], alt: 'Pink crochet bow clip' },
  'bunny-plushie': { width: 566, height: 659, widths: [320, 480], alt: 'White crochet bunny' },
  'couple-keychain': { width: 806, height: 518, widths: [320, 480, 640], alt: 'Two crochet letter keychains, A and R, each with a small heart' },
  'door-hanging': { width: 238, height: 939, widths: [], alt: 'Crochet door hanging with pink and cream flowers and tassels' },
  'duck-keychain': { width: 319, height: 582, widths: [], alt: 'Yellow crochet duck keychain' },
  'gift-box': { width: 1200, height: 1120, widths: [320, 480, 640], alt: 'Gift box with a crochet rose, a flower bouquet and two heart keychains' },
  'gift-hamper': { width: 980, height: 864, widths: [320, 480, 640], alt: 'Gift hamper with a crochet flower bouquet, a bear, a letter keychain and small pouches' },
  'name-hanging': { width: 815, height: 726, widths: [320, 480, 640], alt: 'Crochet name hanging that spells RIA, with flowers' },
  'newborn-hamper': { width: 1200, height: 1056, widths: [320, 480, 640], alt: 'Newborn gift hamper with a crochet cap, booties and bunny' },
  'octopus-plushie': { width: 681, height: 518, widths: [320, 480, 640], alt: 'Lilac crochet octopus plushie' },
  'pocket-plushies': { width: 650, height: 474, widths: [320, 480, 640], alt: 'Six small crochet animal plushies' },
  'premium-bouquet': { width: 789, height: 888, widths: [320, 480, 640], alt: 'Crochet bouquet of pink and cream roses wrapped in kraft paper' },
  'single-rose': { width: 595, height: 477, widths: [320, 480], alt: 'Single red crochet rose' },
  'tulip-bouquet': { width: 1080, height: 1180, widths: [320, 480, 640], alt: 'Bouquet of crochet tulips in yellow, peach and lilac, wrapped in cream paper' },
};

export const SCENE_NAMES = Object.keys(SCENES);

export function hasScene(name) {
  return Object.hasOwn(SCENES, name);
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function getSceneSrcset(name) {
  const scene = SCENES[name];
  const base = `/images/scene/${name}`;
  const parts = scene.widths.map((w) => `${base}-${w}.webp ${w}w`);
  parts.push(`${base}.webp ${scene.width}w`);
  return parts.join(', ');
}

// The <img> for one scene picture.
//  - sizes:      the CSS `sizes` attribute. Give the real rendered width wherever you can.
//  - alt:        override the default. Pass '' when the picture repeats nearby text (decorative).
//  - eager:      true only for the one picture at the top of a page; everything else lazy-loads.
//  - className / style: layout, set by the page that uses the picture.
export function getSceneImgHtml(name, { sizes = '100vw', alt, eager = false, className = '', style = '' } = {}) {
  if (!hasScene(name)) throw new Error(`Unknown scene picture: ${name}`);
  const scene = SCENES[name];
  const altText = alt === undefined ? scene.alt : alt;
  const attrs = [
    `src="/images/scene/${name}.webp"`,
    `srcset="${escapeAttr(getSceneSrcset(name))}"`,
    `sizes="${escapeAttr(sizes)}"`,
    `width="${scene.width}"`,
    `height="${scene.height}"`,
    `alt="${escapeAttr(altText)}"`,
    eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"',
    className ? `class="${escapeAttr(className)}"` : '',
    style ? `style="${escapeAttr(style)}"` : '',
  ].filter(Boolean);
  return `<img ${attrs.join(' ')}>`;
}
