// P12-1 guard: keeps content/workshop.json safe to edit in the editor (admin/, Sveltia CMS).
// Saud publishes from his phone, so this Mac is not in the way any more: this test runs on Vercel
// as part of `npm run build:checked`, which is the site's build command. A bad edit therefore
// fails its own preview, and if it is published anyway the live site stays on its last good build.
//
// Run on its own with: npm run test:workshop
//
// A date that has already passed is a printed warning, never a failure. Otherwise the whole site
// would stop building the day after a workshop.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  SIGNUP_URL_PATTERN,
  validateWorkshop,
  getWorkshopTexts,
  getWorkshopHeroHtml,
  getWorkshopCtaHtml,
  getWorkshopHomeHtml,
  getWorkshopRouteMeta,
  WORKSHOP_STATUSES,
} from '../src/workshop.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WORKSHOP_PATH = path.join(ROOT, 'content/workshop.json');

let failures = 0;
let checks = 0;

function fail(message) {
  failures += 1;
  console.error(`  FAIL  ${message}`);
}

function pass(message) {
  checks += 1;
  console.log(`  ok    ${message}`);
}

function check(condition, message) {
  if (condition) pass(message);
  else fail(message);
}

// Expects validateWorkshop to report at least one error for this file, and says what it was about.
function expectRejected(label, data) {
  const { errors } = validateWorkshop(data, { now: Date.UTC(2026, 11, 1) });
  if (errors.length > 0) pass(`rejected: ${label} - "${errors[0]}"`);
  else fail(`${label} was accepted, but it should have been refused`);
}

function expectAccepted(label, data) {
  const { errors } = validateWorkshop(data, { now: Date.UTC(2026, 11, 1) });
  if (errors.length === 0) pass(`accepted: ${label}`);
  else fail(`${label} was refused: ${errors.join(' | ')}`);
}

console.log('content/workshop.json');

// 1. The real file, as it stands right now.
let real;
try {
  real = JSON.parse(readFileSync(WORKSHOP_PATH, 'utf8'));
  pass('content/workshop.json is valid JSON');
} catch (error) {
  fail(`content/workshop.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

const realResult = validateWorkshop(real);
if (realResult.errors.length === 0) {
  pass(`the live file passes (status "${real.status}")`);
} else {
  for (const error of realResult.errors) fail(error);
}
// A past date only prints. Everything still builds the day after a workshop.
for (const warning of realResult.warnings) console.log(`  note  ${warning}`);

// 2. What each status is allowed to leave out.
console.log('\nwhat each status needs');
const openFile = { status: 'open', date: '2027-01-03', time: '17:00', seats: 20, signupUrl: 'https://forms.gle/FQARRDdwRu4AGe12A' };
const fullFile = { status: 'full', date: '2027-01-03', time: '17:00', seats: 20 };
const noneFile = { status: 'none' };

expectAccepted('status open with all five keys', openFile);
expectAccepted('status full without a sign-up link', fullFile);
expectAccepted('status none on its own', noneFile);
expectAccepted('status none with the other keys left out', { status: 'none' });
// Sveltia leaves hidden fields out; a field cleared by hand can arrive as "". Both must behave alike.
expectAccepted('status none with empty leftovers', { status: 'none', date: '', time: '', signupUrl: '' });
expectAccepted('a docs.google.com form link', { ...openFile, signupUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSc/viewform' });
expectRejected('status open with no sign-up link', { status: 'open', date: '2027-01-03', time: '17:00', seats: 20 });
expectRejected('status open with an empty sign-up link', { ...openFile, signupUrl: '' });
expectRejected('status full with no date', { status: 'full', time: '17:00', seats: 20 });
expectRejected('status full with no seats', { status: 'full', date: '2027-01-03', time: '17:00' });

// 3. Values that must be refused.
console.log('\nvalues that must be refused');
expectRejected('an unknown status', { ...openFile, status: 'maybe' });
expectRejected('a missing status', { date: '2027-01-03', time: '17:00', seats: 20 });
expectRejected('an unknown key', { ...openFile, teacher: 'someone' });
expectRejected('a date that is not a date', { ...openFile, date: 'next Sunday' });
expectRejected('a date in the wrong order', { ...openFile, date: '03-01-2027' });
expectRejected('31 February', { ...openFile, date: '2027-02-31' });
expectRejected('month 13', { ...openFile, date: '2027-13-01' });
expectRejected('a time that is not a time', { ...openFile, time: '5 PM' });
expectRejected('hour 25', { ...openFile, time: '25:00' });
expectRejected('minute 70', { ...openFile, time: '17:70' });
expectRejected('0 seats', { ...openFile, seats: 0 });
expectRejected('101 seats', { ...openFile, seats: 101 });
expectRejected('half a seat', { ...openFile, seats: 20.5 });
expectRejected('seats as text', { ...openFile, seats: '20' });
expectRejected('a sign-up link on another site', { ...openFile, signupUrl: 'https://example.com/form' });
expectRejected('a sign-up link with no https', { ...openFile, signupUrl: 'http://forms.gle/FQARRDdwRu4AGe12A' });
expectRejected('a look-alike form address', { ...openFile, signupUrl: 'https://forms.gle.example.com/x' });
// The repository and its drafts are public, so the joining link must never be in any file here.
expectRejected('a Google Meet link in the sign-up field', { ...openFile, signupUrl: 'https://meet.google.com/abc-defg-hij' });
expectRejected('a Google Meet link hidden in the date', { ...openFile, date: 'https://meet.google.com/abc-defg-hij' });
expectRejected('a file that is not an object', ['open']);

// 4. The texts for all three statuses.
console.log('\nthe texts each status shows');
const openTexts = getWorkshopTexts(openFile);
check(openTexts.dateText === 'Sunday 3 January 2027', `open prints the weekday and year: "${openTexts.dateText}"`);
check(openTexts.dateTextShort === 'Sunday 3 January', `the home page gets the shorter date: "${openTexts.dateTextShort}"`);
// 5 PM in India is 3:30 PM in the UAE. Worked out from Asia/Kolkata and Asia/Dubai, not this computer.
check(openTexts.timeText === '5 PM India time (3:30 PM UAE)', `open prints both times: "${openTexts.timeText}"`);
check(openTexts.seatsText === '20 seats', `open prints the seats: "${openTexts.seatsText}"`);

const halfPast = getWorkshopTexts({ ...openFile, time: '17:30' });
check(halfPast.timeText === '5:30 PM India time (4 PM UAE)', `a half-past time prints its minutes: "${halfPast.timeText}"`);
const morning = getWorkshopTexts({ ...openFile, time: '09:00' });
check(morning.timeText === '9 AM India time (7:30 AM UAE)', `a morning time prints AM: "${morning.timeText}"`);

const openHero = getWorkshopHeroHtml(openFile);
const openCta = getWorkshopCtaHtml(openFile);
check(openHero.includes('Sunday 3 January 2027') && openHero.includes('3:30 PM UAE') && openHero.includes('20 seats'),
  'open: the lead paragraph carries the date, both times and the seats');
check(openCta.includes('https://forms.gle/FQARRDdwRu4AGe12A') && openCta.includes('Sign up free'),
  'open: the sign-up button is there');
check(openCta.includes('wa.me/919061174579'), 'open: the WhatsApp button is there');
check(getWorkshopHomeHtml(openFile).includes('Sunday 3 January'), 'open: the home page sentence names the date');
check(!getWorkshopHomeHtml(openFile).includes('first'), 'the home page sentence no longer says "first"');

const fullHero = getWorkshopHeroHtml(fullFile);
const fullCta = getWorkshopCtaHtml(fullFile);
check(fullHero.includes('Sunday 3 January 2027') && fullHero.includes('20 seats'), 'full: the same facts stay on the page');
check(fullCta.includes('All seats are taken. Ask us on WhatsApp about the next one.'), 'full: the all-seats-taken line is shown');
check(!fullCta.includes('Sign up free') && !fullCta.includes('forms.gle'), 'full: there is no sign-up button');
check(fullCta.includes('wa.me/919061174579'), 'full: the WhatsApp button is there');

const noneHero = getWorkshopHeroHtml(noneFile);
const noneCta = getWorkshopCtaHtml(noneFile);
check(noneHero.includes('There is no workshop date right now.'), 'none: the page says there is no date');
check(!noneHero.includes('2027') && !noneCta.includes('forms.gle'), 'none: no date and no sign-up button');
check(noneCta.includes('wa.me/919061174579'), 'none: the WhatsApp button is there');
// The lead paragraph already carries the line; printing it twice on one page reads badly.
check(!noneCta.includes('There is no workshop date right now.'), 'none: the line is not repeated lower down the page');
check(getWorkshopHomeHtml(noneFile) === '', 'none: the home page sentence goes away');

// 5. Titles and descriptions.
console.log('\nthe /workshops title and description');
const openMeta = getWorkshopRouteMeta(openFile);
check(openMeta.title === 'Free Online Crochet Workshop, 3 January | BloomyCocoon', `open title: "${openMeta.title}"`);
check(openMeta.description.includes('Sunday 3 January at 5 PM India time'), `open description names the date and time`);
const noneMeta = getWorkshopRouteMeta(noneFile);
check(!/\d/.test(noneMeta.title), `none title carries no date: "${noneMeta.title}"`);
for (const status of WORKSHOP_STATUSES) {
  const meta = getWorkshopRouteMeta(status === 'none' ? noneFile : { ...openFile, status });
  check(meta.title.endsWith('| BloomyCocoon') && meta.title.length <= 65, `${status}: the title keeps its shape and length (${meta.title.length} characters)`);
  check(meta.description.length >= 70 && meta.description.length <= 170, `${status}: the description length is sensible (${meta.description.length} characters)`);
}

// 6. Nothing from the file can turn into HTML.
console.log('\nnothing in the file can become HTML');
const hostile = '"><script>alert(1)</script>';
const hostileHero = getWorkshopHeroHtml({ status: 'full', date: '2027-01-03', time: '17:00', seats: hostile });
check(!hostileHero.includes('<script>'), 'a < in the seats value cannot open a tag');
check(hostileHero.includes('&lt;script&gt;'), 'a < in the seats value is escaped');
const hostileCta = getWorkshopCtaHtml({ status: 'open', date: '2027-01-03', time: '17:00', seats: 20, signupUrl: `https://forms.gle/x${hostile}` });
check(!hostileCta.includes('<script>'), 'a < in the sign-up link cannot open a tag');
check(hostileCta.includes('&quot;&gt;&lt;script&gt;'), 'a quote in the sign-up link is escaped, so it cannot break out of href');
const hostileHref = /href="(https:\/\/forms\.gle\/[^"]*)"/.exec(hostileCta);
check(hostileHref !== null && !/[<>]/.test(hostileHref[1]), 'the sign-up href holds no raw < or >');
// The same value is also refused outright, so this escaping is only the second line of defence.
expectRejected('a sign-up link with a tag in it', { status: 'open', date: '2027-01-03', time: '17:00', seats: 20, signupUrl: `https://forms.gle/x${hostile}` });

// 7. The editor refuses the same sign-up links as this test does.
console.log('\nthe editor and this test agree');
const ADMIN_CONFIG_PATH = path.join(ROOT, 'admin/config.js');
let adminConfigSource = '';
try {
  adminConfigSource = readFileSync(ADMIN_CONFIG_PATH, 'utf8');
  pass('admin/config.js is there');
} catch {
  fail('admin/config.js is missing, so the editor has no sign-up rule');
}
if (adminConfigSource) {
  // The pattern is written out in both places; this keeps the two from drifting apart.
  check(adminConfigSource.includes(SIGNUP_URL_PATTERN.replace(/\\/g, '\\\\')),
    'admin/config.js uses the same sign-up link rule as src/workshop.mjs');
  check(!/meet\.google\.com\/[a-z]/i.test(adminConfigSource),
    'admin/config.js holds no Google Meet link');
}

// 8. A date that has passed warns, and never fails.
console.log('\na date that has passed');
const past = validateWorkshop({ ...openFile, date: '2020-01-05' }, { now: Date.UTC(2026, 11, 1) });
check(past.errors.length === 0, 'a past date is not a failure');
check(past.warnings.some((w) => w.includes('has already passed')), 'a past date prints a warning');

console.log(`\n${checks} checks passed, ${failures} failed`);
if (failures > 0) {
  console.error('\ncontent/workshop.json is not safe to publish. Fix the lines marked FAIL above.');
  process.exit(1);
}
