// Single source of truth for the workshop facts shown on /workshops and the home page.
// The facts live in content/workshop.json, which Saud edits in the editor (admin/, Sveltia CMS).
// Used at build time (scripts/generate-route-html.mjs, src/route-content.mjs) and at runtime
// (app.js), so the date, time, seats and sign-up link never drift between the two.
//
// Every visible text here is worked out from the file in code. Weekday and UAE time use the fixed
// zones Asia/Kolkata and Asia/Dubai, never the computer's own zone, so a build on any machine or
// on Vercel prints the same words. Every value is escaped before it goes into HTML.
//
// scripts/test-workshop.mjs (npm run test:workshop) checks this module, and runs as part of
// npm run build:checked, which is Vercel's build command. A bad edit fails its own preview.

import workshopData from '../content/workshop.json' with { type: 'json' };

export const WORKSHOP = workshopData;

export const WORKSHOP_STATUSES = ['open', 'full', 'none'];
export const WORKSHOP_KEYS = ['status', 'date', 'time', 'seats', 'signupUrl'];

export const INDIA_TIME_ZONE = 'Asia/Kolkata';
export const UAE_TIME_ZONE = 'Asia/Dubai';

// The only two addresses a Google Form link can start with. scripts/test-workshop.mjs uses the
// same two, and admin/config.js gives the sign-up field a pattern built from them.
export const SIGNUP_URL_PATTERN = '^https://(forms\\.gle/|docs\\.google\\.com/forms/)[^\\s<>"]+$';

const SIGNUP_URL_RE = new RegExp(SIGNUP_URL_PATTERN);
// Nothing in this repository may carry the joining link: the repository and its drafts are public.
const MEET_LINK_RE = /meet\.google\.com/i;

const WHATSAPP_URL = 'https://wa.me/919061174579';
const WHATSAPP_WORKSHOP_MESSAGE = 'Hi BloomyCocoon, I have a question about the free crochet workshop.';

const FULL_LINE = 'All seats are taken. Ask us on WhatsApp about the next one.';
// P11-1 may give /workshops its own wording for "no workshop planned". Until it does, this is the line.
const NONE_LINE = 'There is no workshop date right now. Ask us on WhatsApp to hear about the next one.';

function escapeText(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Treat a missing key and an empty value the same way: Sveltia leaves hidden fields out of the
// file entirely, but a field that was cleared by hand can arrive as "".
function isBlank(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

// --- time zones -------------------------------------------------------------------------------

// What a zone's clock reads at a given instant, as plain numbers.
function zonedParts(utcMs, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const got = {};
  for (const part of parts) if (part.type !== 'literal') got[part.type] = Number(part.value);
  // en-US hour12:false can print hour 24 for midnight.
  if (got.hour === 24) got.hour = 0;
  return got;
}

function zoneOffsetMs(utcMs, timeZone) {
  const p = zonedParts(utcMs, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - utcMs;
}

// A wall-clock date and time in `timeZone`, turned into the instant it names.
// Two passes settle the offset, which is all a fixed-offset zone ever needs.
function zonedWallClockToUtc(year, month, day, hour, minute, timeZone) {
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  let utcMs = naive;
  for (let i = 0; i < 2; i += 1) utcMs = naive - zoneOffsetMs(utcMs, timeZone);
  return utcMs;
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function weekdayName(utcMs, timeZone) {
  const name = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long' })
    .formatToParts(new Date(utcMs)).find((p) => p.type === 'weekday');
  return name ? name.value : WEEKDAY_NAMES[new Date(utcMs).getUTCDay()];
}

// "5 PM", "3:30 PM" - the :00 is dropped, as the site has always written it.
function clockText(utcMs, timeZone) {
  const { hour, minute } = zonedParts(utcMs, timeZone);
  const suffix = hour < 12 ? 'AM' : 'PM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return minute === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

// --- reading the file -------------------------------------------------------------------------

function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!match) return null;
  const [, y, mo, d] = match.map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  // Rejects 31 February and friends.
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1 || probe.getUTCDate() !== d) return null;
  return { year: y, month: mo, day: d };
}

function parseTime(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(value));
  if (!match) return null;
  const [, h, mi] = match.map(Number);
  if (h > 23 || mi > 59) return null;
  return { hour: h, minute: mi };
}

/**
 * Check one workshop file. Returns { errors, warnings }: errors stop the build, warnings only print.
 * A date that has already passed is a warning on purpose - otherwise the whole site would stop
 * building the day after a workshop.
 */
export function validateWorkshop(data, { now = Date.now() } = {}) {
  const errors = [];
  const warnings = [];

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return { errors: ['content/workshop.json must hold one object, for example { "status": "none" }.'], warnings };
  }

  for (const key of Object.keys(data)) {
    if (!WORKSHOP_KEYS.includes(key)) {
      errors.push(`Unknown key "${key}" in content/workshop.json. Allowed keys: ${WORKSHOP_KEYS.join(', ')}.`);
    }
  }

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' && MEET_LINK_RE.test(value)) {
      errors.push(`"${key}" holds a meet.google.com link. This repository is public, so the joining link must never be in it - send it on WhatsApp instead.`);
    }
  }

  const { status } = data;
  if (!WORKSHOP_STATUSES.includes(status)) {
    errors.push(`"status" must be one of ${WORKSHOP_STATUSES.map((s) => `"${s}"`).join(', ')}, not ${JSON.stringify(status)}.`);
    return { errors, warnings };
  }

  if (status === 'none') return { errors, warnings };

  const date = parseDate(data.date);
  if (isBlank(data.date)) errors.push(`"date" is needed when status is "${status}". Write it as YYYY-MM-DD.`);
  else if (!date) errors.push(`"date" is not a real date: ${JSON.stringify(data.date)}. Write it as YYYY-MM-DD, for example "2027-01-03".`);

  const time = parseTime(data.time);
  if (isBlank(data.time)) errors.push(`"time" is needed when status is "${status}". Write it as HH:MM in India time.`);
  else if (!time) errors.push(`"time" is not a real time: ${JSON.stringify(data.time)}. Write it as HH:MM in India time, for example "17:00".`);

  if (isBlank(data.seats)) {
    errors.push(`"seats" is needed when status is "${status}".`);
  } else if (!Number.isInteger(data.seats)) {
    errors.push(`"seats" must be a whole number, not ${JSON.stringify(data.seats)}.`);
  } else if (data.seats < 1 || data.seats > 100) {
    errors.push(`"seats" must be between 1 and 100, not ${data.seats}.`);
  }

  if (status === 'open') {
    if (isBlank(data.signupUrl)) {
      errors.push('"signupUrl" is needed when status is "open". Use the Google Form link.');
    } else if (!SIGNUP_URL_RE.test(String(data.signupUrl))) {
      errors.push(`"signupUrl" must start with https://forms.gle/ or https://docs.google.com/forms/, not ${JSON.stringify(data.signupUrl)}.`);
    }
  } else if (!isBlank(data.signupUrl) && !SIGNUP_URL_RE.test(String(data.signupUrl))) {
    errors.push(`"signupUrl" must start with https://forms.gle/ or https://docs.google.com/forms/, not ${JSON.stringify(data.signupUrl)}.`);
  }

  if (date && time && errors.length === 0) {
    const startsAt = zonedWallClockToUtc(date.year, date.month, date.day, time.hour, time.minute, INDIA_TIME_ZONE);
    if (startsAt < now) {
      warnings.push(`The workshop date ${data.date} has already passed. Set status to "none" or pick the next date in the editor.`);
    }
  }

  return { errors, warnings };
}

/**
 * The visible texts for one workshop file. Call validateWorkshop first: this trusts what it gets.
 */
export function getWorkshopTexts(data = WORKSHOP) {
  const status = data && WORKSHOP_STATUSES.includes(data.status) ? data.status : 'none';
  if (status === 'none') {
    return { status, dateText: '', dateTextShort: '', timeText: '', seatsText: '', signupUrl: '' };
  }

  const date = parseDate(data.date);
  const time = parseTime(data.time);
  if (!date || !time) {
    return { status, dateText: '', dateTextShort: '', timeText: '', seatsText: '', signupUrl: '' };
  }

  const startsAt = zonedWallClockToUtc(date.year, date.month, date.day, time.hour, time.minute, INDIA_TIME_ZONE);
  const weekday = weekdayName(startsAt, INDIA_TIME_ZONE);
  const indiaParts = zonedParts(startsAt, INDIA_TIME_ZONE);
  const dayMonth = `${indiaParts.day} ${MONTH_NAMES[indiaParts.month - 1]}`;

  return {
    status,
    // "Sunday 3 January 2027" for the page, "Sunday 3 January" for the shorter home-page sentence.
    dateText: `${weekday} ${dayMonth} ${indiaParts.year}`,
    dateTextShort: `${weekday} ${dayMonth}`,
    dayMonth,
    // "5 PM India time (3:30 PM UAE)"
    timeText: `${clockText(startsAt, INDIA_TIME_ZONE)} India time (${clockText(startsAt, UAE_TIME_ZONE)} UAE)`,
    indiaTimeText: clockText(startsAt, INDIA_TIME_ZONE),
    seatsText: `${data.seats} seats`,
    signupUrl: isBlank(data.signupUrl) ? '' : String(data.signupUrl),
  };
}

// --- the HTML the pages show --------------------------------------------------------------------

const whatsAppButtonHtml = `<a class="bc-btn" href="${WHATSAPP_URL}" target="_blank" rel="noopener" data-whatsapp-message="${escapeText(WHATSAPP_WORKSHOP_MESSAGE)}">
                            <svg class="bc-ico bc-ico-20" aria-hidden="true" focusable="false"><use href="#i-bc_whatsapp"/></svg>
                            Ask on WhatsApp
                        </a>`;

/** The lead paragraph under the /workshops H1. */
export function getWorkshopHeroHtml(data = WORKSHOP) {
  const t = getWorkshopTexts(data);
  if (t.status === 'none' || !t.dateText) {
    return `<p class="bc-lead" style="margin-top: 16px">${escapeText(NONE_LINE)}</p>`;
  }
  return `<p class="bc-lead" style="margin-top: 16px">Join us live on Google Meet on ${escapeText(t.dateText)} at ${escapeText(t.timeText)}. Learn the tools and your first basic stitches. No experience needed. There are ${escapeText(t.seatsText)}.</p>`;
}

/** The line and the buttons in the middle of /workshops. */
export function getWorkshopCtaHtml(data = WORKSHOP) {
  const t = getWorkshopTexts(data);

  if (t.status === 'open' && t.signupUrl) {
    return `<p class="bc-lead" style="max-width: 42em; margin: 0 auto 22px">Sign up with the short form, and we'll send your joining link on WhatsApp.</p>
                    <div class="bc-row" style="justify-content: center; flex-wrap: wrap">
                        <a class="bc-btn bc-btn-solid" href="${escapeText(t.signupUrl)}" target="_blank" rel="noopener">Sign up free</a>
                        ${whatsAppButtonHtml}
                    </div>`;
  }

  // With no workshop planned the lead paragraph already says so, so this block is only the button.
  const line = t.status === 'full' ? `<p class="bc-lead" style="max-width: 42em; margin: 0 auto 22px">${escapeText(FULL_LINE)}</p>
                    ` : '';
  return `${line}<div class="bc-row" style="justify-content: center; flex-wrap: wrap">
                        ${whatsAppButtonHtml}
                    </div>`;
}

/**
 * The workshop clause inside the home-page paragraph. With no workshop planned the clause goes
 * away, which is one of the two things P12-1 allows for that status.
 */
export function getWorkshopHomeHtml(data = WORKSHOP) {
  const t = getWorkshopTexts(data);
  if (t.status === 'none' || !t.dateTextShort) return '';
  return ` Our free online <a href="/workshops">crochet workshop</a> is on ${escapeText(t.dateTextShort)}.`;
}

/** The /workshops title and description. */
export function getWorkshopRouteMeta(data = WORKSHOP) {
  const t = getWorkshopTexts(data);
  if (t.status === 'none' || !t.dayMonth) {
    return {
      title: 'Free Online Crochet Workshop | BloomyCocoon',
      description: "BloomyCocoon's free online crochet workshop for beginners. Ask us on WhatsApp to hear about the next date.",
    };
  }
  return {
    title: `Free Online Crochet Workshop, ${t.dayMonth} | BloomyCocoon`,
    description: `Join BloomyCocoon's free online crochet workshop on ${t.dateTextShort} at ${t.indiaTimeText} India time. Learn the tools and your first stitches.`,
  };
}

// Build time: fill the placeholders in an HTML string.
export function fillWorkshopPlaceholders(html, data = WORKSHOP) {
  return html
    .replace(/<div data-workshop-hero><\/div>/g, () => `<div data-workshop-hero>${getWorkshopHeroHtml(data)}</div>`)
    .replace(/<div data-workshop-cta><\/div>/g, () => `<div data-workshop-cta>${getWorkshopCtaHtml(data)}</div>`)
    .replace(/<span data-workshop-home><\/span>/g, () => `<span data-workshop-home>${getWorkshopHomeHtml(data)}</span>`);
}

// Run time: fill any placeholder that the build left empty (for example the unbuilt dev app).
export function hydrateWorkshopPlaceholders(root = document) {
  root.querySelectorAll('[data-workshop-hero]').forEach((el) => {
    if (el.children.length === 0) el.innerHTML = getWorkshopHeroHtml();
  });
  root.querySelectorAll('[data-workshop-cta]').forEach((el) => {
    if (el.children.length === 0) el.innerHTML = getWorkshopCtaHtml();
  });
  root.querySelectorAll('[data-workshop-home]').forEach((el) => {
    if (el.innerHTML.trim() === '') el.innerHTML = getWorkshopHomeHtml();
  });
}
