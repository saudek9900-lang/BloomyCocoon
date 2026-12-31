// What the editor is allowed to change. In this step that is the workshop, and nothing else.
//
// Notes that matter:
// - The editor saves to GitHub as a draft pull request (publish_mode: 'preview'), so nothing goes
//   live until Saud publishes it, and every change runs the site's checks on Vercel first.
// - preview_context is the name Vercel reports for the WEBSITE's check on a commit. The editor's
//   own Vercel project must NOT contain that name, or it would link to itself.
// - Nothing in this repository may ever hold the Google Meet joining link: the repository and its
//   draft pull requests are public. The sign-up field takes a Google Form link only, and
//   scripts/test-workshop.mjs refuses anything else.

// The same two addresses as SIGNUP_URL_PATTERN in src/workshop.mjs and scripts/test-workshop.mjs.
// test:workshop checks that this line and that one still say the same thing.
const SIGNUP_URL_PATTERN = '^https://(forms\\.gle/|docs\\.google\\.com/forms/)[^\\s<>"]+$';

// Only shown when a workshop is actually planned.
const planned = { field: 'status', ne: 'none' };

// Local trial only (Part 4 of the P12-1 prompt): `VITE_TEST_BACKEND=1 npm run build` points the
// editor at Sveltia's own test repository, so the trial never touches the real one. The variable
// is not set on Vercel, so Vite drops this branch from the real build entirely.
const backend = import.meta.env.VITE_TEST_BACKEND === '1'
  ? { name: 'test-repo' }
  : {
    name: 'github',
    repo: 'saudek9900-lang/bloomycocoon',
    branch: 'main',
    auth_methods: ['token'],
    preview_context: 'bloomy-cocoon',
  };

export default {
  load_config_file: false,
  backend,
  publish_mode: 'preview',
  app_title: 'BloomyCocoon editor',
  site_url: 'https://www.bloomycocoon.com',
  media_folder: 'public/images',
  public_folder: '/images',
  asset_library: { readonly: true },
  editor: { preview: false, assistant: false },
  singletons: [{
    name: 'workshop',
    label: 'Workshop',
    file: 'content/workshop.json',
    format: 'json',
    preview_path: 'workshops',
    fields: [
      {
        name: 'status',
        label: 'What should the page say?',
        widget: 'select',
        options: [
          { label: 'Sign-up is open', value: 'open' },
          { label: 'All seats are taken', value: 'full' },
          { label: 'No workshop planned', value: 'none' },
        ],
      },
      {
        name: 'date', label: 'Date', widget: 'datetime', type: 'date', format: 'YYYY-MM-DD', condition: planned,
      },
      {
        name: 'time', label: 'Start time, India', widget: 'datetime', type: 'time', format: 'HH:mm', condition: planned,
      },
      {
        name: 'seats', label: 'Seats', widget: 'number', value_type: 'int', min: 1, max: 100, condition: planned,
      },
      {
        name: 'signupUrl',
        label: 'Sign-up form link',
        widget: 'string',
        type: 'url',
        condition: { field: 'status', eq: 'open' },
        pattern: [SIGNUP_URL_PATTERN, 'Use the Google Form link only: it has to start with https://forms.gle/ or https://docs.google.com/forms/'],
        hint: 'The Google Form link only. Never the Google Meet link, because everything here is public.',
      },
    ],
  }],
};
