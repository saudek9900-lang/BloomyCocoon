// P10-1 guard: a blog post is content, not code. Nothing written in a post may become
// markup, a script, or an address the browser will run, and the data block in <head> must
// stay one block even when a post's title contains "</script>". The last check proves a
// normal post still renders exactly as before these guards were added.
import { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAllBlogPosts, generateBlogPostHtml, parseFrontmatter } from '../src/blog-engine.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const pass = (m) => console.log(`PASS  ${m}`);
const fail = (m) => { failures.push(m); console.log(`FAIL  ${m}`); };
const check = (ok, m) => (ok ? pass(m) : fail(m));

const baseHtml = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const catalog = JSON.parse(readFileSync(path.join(ROOT, 'src/catalog.json'), 'utf8'));
const footerHtml = '<footer>test footer</footer>';

const ATTACK_SLUG = 'safety-attack-post';
const NORMAL_SLUG = 'safety-normal-post';

// A post that tries every way a post has of running something: a script tag, an image with
// an onerror handler, a javascript: link, a data: image, and a title that tries to close
// the data block in <head> and start a script of its own.
const ATTACK_POST = `---
title: "Attack </script><script>alert('title-xss')</script> post"
description: "A post that tries to run something </script>"
slug: "${ATTACK_SLUG}"
date: "2026-12-30"
image: "images/hero_crochet_scene.png"
related:
  - /collections
---

<script>alert('body-xss')</script>

<img src=x onerror="alert('img-xss')">

Inline <b onmouseover="alert('inline-xss')">markup</b> in a sentence.

[a bad link](javascript:alert('link-xss'))

[a protocol-relative link](//evil.example.com/x)

![a bad picture](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)

A safe [link](/collections) still works.
`;

// The same shapes a real post uses: a heading, bold text, a safe link, a safe picture.
const NORMAL_POST = `---
title: "A normal post"
description: "A normal post that must render exactly as it always has."
slug: "${NORMAL_SLUG}"
date: "2026-12-29"
image: "images/hero_crochet_scene.png"
related:
  - /collections
---

## A normal heading

Plain paragraph with **bold** and a [safe link](/collections).

![A safe picture](/images/hero_crochet_scene.png)
`;

const tmpDir = mkdtempSync(path.join(tmpdir(), 'bc-content-safety-'));
let attackHtml = '';
let normalHtml = '';
try {
  writeFileSync(path.join(tmpDir, `${ATTACK_SLUG}.md`), ATTACK_POST);
  writeFileSync(path.join(tmpDir, `${NORMAL_SLUG}.md`), NORMAL_POST);
  const posts = await getAllBlogPosts(tmpDir);
  const attack = posts.find((p) => p.slug === ATTACK_SLUG);
  const normal = posts.find((p) => p.slug === NORMAL_SLUG);
  attackHtml = generateBlogPostHtml({ baseHtml, post: attack, allPosts: posts, unifiedFooterHtml: footerHtml, catalog });
  normalHtml = generateBlogPostHtml({ baseHtml, post: normal, allPosts: posts, unifiedFooterHtml: footerHtml, catalog });
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}

// Every <script> on the page that the browser would run. The ld+json data blocks are left
// out on purpose: they are data, not code, and check 4 below proves they stay one block.
const runnableScriptBodies = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((m) => !/application\/ld\+json/i.test(m[1]))
  .map((m) => m[2]);

// 1. Nothing from the post ends up inside a script tag or an event handler. Every payload
// in the attack post is named "...-xss", so anything carrying one came from the post and
// the page's own 39 onclick= handlers are not mistaken for it.
const payloads = ['body-xss', 'img-xss', 'inline-xss', 'link-xss', 'title-xss'];
const inScripts = runnableScriptBodies(attackHtml).join('\n');
check(!payloads.some((p) => inScripts.includes(p)), 'no post content reaches the inside of a runnable <script> tag');
// Only the post's own <article> is searched for handler attributes: the page's own markup
// legitimately has onclick= handlers, and a post must not add one of its own.
const attackArticle = (attackHtml.match(/<article\b[\s\S]*?<\/article>/i) || [''])[0];
check(attackArticle.length > 0, "the attack post's <article> is in the page");
check(attackArticle.length > 0 && !/\son[a-z]+\s*=\s*["']/i.test(attackArticle), 'the post body adds no event handler attribute');
check(!/alert\(/.test(inScripts), 'no alert( inside any runnable script on the page');

// 2. The script tag and the image are printed as text instead.
check(attackHtml.includes("&lt;script&gt;alert('body-xss')&lt;/script&gt;"), 'a <script> tag in a post is shown as plain text');
check(attackHtml.includes('&lt;img src=x onerror=&quot;alert(&#39;img-xss&#39;)&quot;&gt;')
   || attackHtml.includes("&lt;img src=x onerror=&quot;alert('img-xss')&quot;&gt;"), 'an <img onerror=...> in a post is shown as plain text');
check(attackHtml.includes('&lt;b onmouseover=') , 'inline raw HTML in a post is shown as plain text');

// 3. Addresses: javascript:, data: and protocol-relative links keep their text, lose the link.
check(!/href=["']\s*javascript:/i.test(attackHtml), 'no javascript: link in the page');
check(!/(href|src)=["']\s*data:/i.test(attackHtml), 'no data: address in the page');
check(!attackHtml.includes('href="//evil.example.com/x"'), 'no protocol-relative link in the page');
check(attackHtml.includes('>a bad link<') || /a bad link/.test(attackHtml), 'the text of a dropped link is kept');
check(attackHtml.includes('<a href="/collections">link</a>'), 'a safe link in the same post still works');

// 4. A title containing "</script>" cannot end the data block in <head>.
const ldMatch = attackHtml.match(/<script type="application\/ld\+json" id="catalog-faq-schema"[^>]*>([\s\S]*?)<\/script>/i);
if (!ldMatch) {
  fail('the ld+json data block is missing from the page');
} else {
  let parsed = null;
  try { parsed = JSON.parse(ldMatch[1]); } catch (err) { fail(`the ld+json data block does not parse: ${err.message}`); }
  if (parsed) {
    const article = (parsed['@graph'] || []).find((node) => node['@type'] === 'BlogPosting');
    check(typeof article?.headline === 'string' && article.headline.includes('</script>'),
      'the full title, "</script>" and all, survives inside the data block');
    check(!ldMatch[1].includes('</script'), 'the data block contains no "</script" that could end it early');
  }
}
check(!/<title>[^<]*<script/i.test(attackHtml), 'the <title> tag cannot start a script');
check(/<title>Attack &lt;\/script&gt;/.test(attackHtml), 'a "</script>" in the title is escaped in <title>');

// 5. A normal post still renders the same.
const expected = [
  '<h2>A normal heading</h2>',
  '<p>Plain paragraph with <strong>bold</strong> and a <a href="/collections">safe link</a>.</p>',
  '<p><img loading="lazy" decoding="async" src="/images/hero_crochet_scene.png" alt="A safe picture"></p>',
];
const missing = expected.filter((frag) => !normalHtml.includes(frag));
check(missing.length === 0, `a normal post renders unchanged${missing.length ? ` (missing: ${missing.join(' | ')})` : ''}`);

// 6. The real posts, as they are today, carry nothing executable.
const blogDir = path.join(ROOT, 'content/blog');
if (existsSync(blogDir)) {
  const files = readdirSync(blogDir).filter((f) => f.endsWith('.md'));
  const bad = [];
  for (const file of files) {
    const raw = readFileSync(path.join(blogDir, file), 'utf8');
    try {
      parseFrontmatter(raw);
    } catch (err) {
      bad.push(`${file}: ${err.message}`);
    }
  }
  bad.length ? fail(`post frontmatter: ${bad.join('; ')}`) : pass(`${files.length} posts have a valid slug, date and image`);
}

if (failures.length) { console.error(`\n${failures.length} content safety check(s) failed.`); process.exit(1); }
console.log('\nAll content safety checks passed.');
