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
    .replace(/['’]/g, '')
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
