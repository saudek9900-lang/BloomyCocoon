# P12-1: Admin page, login and the workshop form

- Model: Opus 5, high effort
- In plain words: Saud gets a private page to edit the workshop in a form, check a preview and publish, without Claude Code. Visitors see no change today.
- Run it: after P11-1 is done, and never before 4 January 2027. The workshops page takes sign-ups until Sunday 3 January, so nothing touches it before then. If Saud asks for it earlier, say this once and wait for "start anyway".
- Needs from Saud: "start", then 3 short jobs after the merge (see "Saud's part")
- Already done if: `content/workshop.json` and `admin/package.json` both exist on origin/main
- Branch: `feat/p12-1-admin-workshop`. PR title: "P12-1: Admin page and workshop form"
- Written 30 December 2026 against main at 255bee5. If index.html has changed since, go by what is there now.

## Decisions in force
- Editor: Sveltia CMS, free, only for Saud. It saves to GitHub, so there is no database and no new server.
- The website stays on Vercel. Never move it or change its domain or DNS. A move happens only if Saud asks for it himself or Vercel stops the site, and never inside this task. A spare copy on another host is a separate task.
- The editor is a second, separate Vercel project in this same repository, on its own free vercel.app address. Never put it under www.bloomycocoon.com: that site runs Google, Clarity and Meta scripts, and the login key must not sit beside them.
- Cost: nothing. If any step asks for a card or a paid plan, stop and tell Saud.
- This repository is public, and so are drafts. No key, no password, no customer detail and no Google Meet link in any file, commit or PR.

## Part 1. Workshop facts in one file
Today the date, time, seats and sign-up link are written by hand in index.html (home page sentence and `#screen-workshops`) and in src/route-content.mjs (title and description).

1. Make `content/workshop.json` with exactly these keys, filled from what the site says now:
   - `status`: "open" (people can sign up), "full" (all seats taken) or "none" (no workshop planned)
   - `date`: "YYYY-MM-DD", `time`: "HH:MM" in India time, `seats`: whole number, `signupUrl`: the Google Form link
   - With "none", the other four may be missing. With "full", signupUrl may be missing. Sveltia leaves hidden fields out, so missing and empty must both work.
2. Make one small module, for example src/workshop.mjs, that turns the file into the visible texts: "Sunday 3 January 2027", "5 PM India time (3:30 PM UAE)" and "20 seats". Work out the weekday and the UAE time in code, with the fixed time zones Asia/Kolkata and Asia/Dubai, never the computer's own zone. Escape every value before it goes into HTML.
3. Use it for the lead text and buttons on /workshops, its title and description, and the home page sentence. app.js and scripts/generate-route-html.mjs both read src/route-content.mjs, so the data has to load in Node and in the browser build.
4. What each status shows:
   - open: the page as it was for the 3 January workshop
   - full: same facts, no sign-up button, the line "All seats are taken. Ask us on WhatsApp about the next one.", and the WhatsApp button
   - none: the words P11-1 put on the page. If it has none for this, use "There is no workshop date right now. Ask us on WhatsApp to hear about the next one." The home page sentence drops the date, or goes away if P11-1 removed it.
5. The sentence on the home page must not say "first" any more, because the form is used for later workshops.
6. Keep: /workshops noindex, one H1, no Course or Event data, no fees. The form and the page never say who teaches, the language, who can join or class timings.

## Part 2. A check that runs on every change
The editor skips this Mac, so the tests have to run on Vercel.

1. Add scripts/test-workshop.mjs and `npm run test:workshop`. It fails with a clear sentence for: an unknown status or key, an impossible date or time, seats outside 1 to 100, a sign-up link that isn't https://forms.gle/… or https://docs.google.com/forms/…, and any meet.google.com link. It also checks the texts for all three statuses, the 3:30 PM UAE time, and that `<` in a value can't become HTML.
2. A date that has passed is only a printed warning, never a failure. Otherwise the whole site would stop updating the day after a workshop.
3. Add `npm run build:checked`: the build, then test:workshop, test:jsonld, test:catalog, test:content-safety, test:icons and test:feed. Set it as `buildCommand` in the main vercel.json. Change nothing else in that file. A bad edit then fails its preview, and if it is published anyway, the live site stays on its last good version.
4. Run it once from a clean clone with `npm ci`, because Vercel starts clean too.

## Part 3. The editor, in admin/
1. `admin/package.json` (private, type module) with exact versions of `@sveltia/cms` and `vite`, and its own package-lock.json. 5.27.1 was the newest on 30 December 2026. Take the newest 5.x on the day, never below 0.167.3, and check `npm audit` and the project's release notes for warnings. Nothing loads from unpkg or another CDN.
2. `admin/index.html`: title "BloomyCocoon editor", `noindex, nofollow`, and one module script. No analytics of any kind.
3. `admin/main.js`: `import CMS from '@sveltia/cms'` and `CMS.init({ config })`.
4. `admin/config.js`. This shape passed Sveltia's own config schema for 5.27.1:

```js
const planned = { field: 'status', ne: 'none' };
export default {
  load_config_file: false,
  backend: {
    name: 'github', repo: 'saudek9900-lang/bloomycocoon', branch: 'main',
    auth_methods: ['token'], preview_context: 'bloomy-cocoon',
  },
  publish_mode: 'preview',
  app_title: 'BloomyCocoon editor',
  site_url: 'https://www.bloomycocoon.com',
  media_folder: 'public/images', public_folder: '/images',
  asset_library: { readonly: true },
  editor: { preview: false, assistant: false },
  singletons: [{
    name: 'workshop', label: 'Workshop', file: 'content/workshop.json', format: 'json', preview_path: 'workshops',
    fields: [
      { name: 'status', label: 'What should the page say?', widget: 'select', options: [
        { label: 'Sign-up is open', value: 'open' },
        { label: 'All seats are taken', value: 'full' },
        { label: 'No workshop planned', value: 'none' } ] },
      { name: 'date', label: 'Date', widget: 'datetime', type: 'date', format: 'YYYY-MM-DD', condition: planned },
      { name: 'time', label: 'Start time, India', widget: 'datetime', type: 'time', format: 'HH:mm', condition: planned },
      { name: 'seats', label: 'Seats', widget: 'number', value_type: 'int', min: 1, max: 100, condition: planned },
      { name: 'signupUrl', label: 'Sign-up form link', widget: 'string', type: 'url', condition: { field: 'status', eq: 'open' },
        hint: 'The Google Form link only. Never the Google Meet link, because everything here is public.' },
    ],
  }],
};
```

   Give signupUrl a `pattern` with the same two addresses as the test. The editor gets the workshop form only. No other file, picture upload or setting in this step.
5. `admin/vercel.json`:
   - framework vite, output `dist`
   - `ignoreCommand`: `git diff --quiet HEAD^ HEAD -- .`, so it only builds when admin/ changes
   - headers for every path: X-Robots-Tag noindex, X-Frame-Options DENY, nosniff, Referrer-Policy no-referrer, HSTS, and this policy as the starting point: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data: https://avatars.githubusercontent.com; media-src blob:; frame-src blob:; connect-src 'self' blob: data: https://api.github.com https://www.githubstatus.com; manifest-src blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
   - Never add 'unsafe-eval' or a wildcard. If the editor needs one more address, add that one only and name it in the PR.

## Part 4. Trial on this Mac, before the PR
Do this first with the editor alone. If it fails here, stop and tell Saud before touching the site's pages.
1. Run the built editor locally with those headers and with the backend set to `test-repo` through a local switch that never reaches the real build. Use the installed Google Chrome, as in "Testing" in CLAUDE.md.
2. At phone width 390px and at 1366px: the form opens, the fields hide and show with the status, a wrong link is refused, saving works, and the console shows no blocked address.
3. Take the JSON that Sveltia writes for each status and put it through `npm run test:workshop`. Fix the test or the config until real Sveltia output passes.
4. The real login and the real preview link can only be tested after the merge. Say so in the report.

## Part 5. CLAUDE.md and the other prompts
- Add under "Queue rules": "Pull requests whose branch starts with cms/ are Saud's own drafts from the editor. Never merge, close, change or build on them, and don't count them as a queue task. Sync main before every task, because Saud can publish from the editor at any time."
- Under "Ground rules", the workshop line says that the workshop facts live in content/workshop.json and Saud edits them in the editor.
- In docs/claude/prompts/P12-admin-page.md, mark step 1 done and step 2 "WAITING: full prompt".

## Verify
- [ ] Build main once before the change and keep dist outside the repository. With the file filled from the live facts, the built HTML pages differ only where Part 1 says so, plus built file names. Tell Saud about any other difference.
- [ ] /workshops and the home page look right at 390 and 1366px for all three statuses
- [ ] `npm run build:checked` and every other test:* script pass
- [ ] A test commit with a bad date fails `build:checked`. Remove that commit's change before the PR.
- [ ] `git grep -nE "github_pat_|ghp_|meet\.google\.com"` finds nothing except the test's own rule
- [ ] No change to prices, page addresses, other pages' titles, products or blog posts

Merge by the "Merging" rules.

## Saud's part, after the merge
Give Saud these one at a time, wait for "done" after each, and don't do them for him:
1. **Vercel:** Add New, Project, import `bloomycocoon` again. Name it `bloomycocoon-admin`, set Root Directory to `admin`, press Deploy. The name matters: it must not contain "bloomy-cocoon", because the editor looks for that name to find the website's preview. Then open that project's Settings, Deployment Protection, turn on Vercel Authentication and choose All Deployments. Now only Saud's own Vercel login opens the editor. It is free on this plan.
2. **GitHub key:** open the editor's address, press "Sign In with Token", and follow its link to GitHub. Choose Only select repositories, `bloomycocoon`. Permissions: Contents and Pull requests, both read and write, nothing else. Expiry: 90 days. Copy the key straight into the editor. Never into this chat, a file or a message. If a phone is lost, delete the key in GitHub.
3. **First try, on the phone:** open Workshop, change the seats by one, press Save Draft, wait a few minutes, open the preview link and check the page. Then discard the draft, so nothing goes live.

Then check together:
- The draft made a pull request that changes only content/workshop.json, and it is gone after the discard.
- The editor showed the preview link by itself. If not, look at which names Vercel reports on that commit and correct `preview_context`. Until then Saud can open the preview from the pull request on GitHub.
- The commit status on a normal pull request is still `success` with two Vercel projects. If a skipped admin build shows as anything else, fix that, because the "Merging" rules need `success`.
- Last, tell Saud the exact name of the website's Vercel check, so he can add it as a required check to his GitHub rule for `main`. Only after the try worked. Then a draft with a failed check can't be published.

## If something goes wrong
- Editor broken: the website is not affected. Fix it in admin/ only.
- Wrong workshop facts live: change them in the editor, or revert that one pull request. Vercel can also put back the version just before it.

## Report
The PR link, test results, what the trial on this Mac showed, what still needs Saud, and any page difference.
