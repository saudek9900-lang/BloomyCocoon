/**
 * Writes the JSON for a <script type="application/ld+json"> data block.
 *
 * A "</script>" inside the JSON would end the page's script tag early and let the rest of
 * the value become page markup, so every "<" is written as its \u003c escape. To anything
 * that reads JSON, including Google and npm run test:jsonld, the value is unchanged; it
 * simply can no longer close the tag. Used by src/blog-engine.mjs and, twice, by
 * scripts/generate-route-html.mjs.
 */
export function stringifyJsonLd(data, indent = 2) {
  return JSON.stringify(data, null, indent).replace(/</g, '\\u003c');
}
