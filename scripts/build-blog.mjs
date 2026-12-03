// Builds the blog: every article in blog/posts/*.html becomes /blog/<file name>/, plus the blog home (/blog/) and the
// sitemap entries. Run from the site folder:  node scripts/build-blog.mjs
//
// An article file is the article's HTML (starting with its <h1>), with a few settings at the top:
//   <!--
//   date: 2026-12-03
//   tool: /heic-to-jpg/ | Convert HEIC to JPG
//   -->
// The description Google shows is the article's first paragraph (or add  description: ...  in the settings).
// Pictures: put them in blog/img/ and use src="/blog/img/<name>".
//
// The page around the article (header, footer, cookie banner, Analytics) is copied from TEMPLATE, so it always
// matches the site. Only the settings below differ between the three sites.
import fs from 'node:fs';
import path from 'node:path';

// ---- Site settings ----
const SITE = 'https://jpg2png.net';
const NAME = 'JPG2PNG';
const ROOT = '.';                                  // the folder the website is served from
const POSTS = 'blog/posts';                        // where the article files are (kept out of the live site by .assetsignore)
const TEMPLATE = 'png-to-jpg/index.html';          // a page whose header, footer and scripts the blog reuses
const DROP_SCRIPTS = [/jszip/, /window\.CONVERT/, /\/js\/convert\.js/];  // scripts that page needs but the blog doesn't
const ACCENT = '#007bff';
const TOP = '<a href="/"><img src="/images/logo.svg" alt="JPG2PNG home" class="hero-logo small" style="display:block;margin:1rem auto 0"></a>';  // shown above each blog page ('' for none)
// -----------------------

const OUT = path.join(ROOT, 'blog');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…');
const niceDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function readPost(file) {
  const raw = fs.readFileSync(path.join(POSTS, file), 'utf8');
  const meta = {};
  const head = raw.match(/^\s*<!--([\s\S]*?)-->/);
  if (head) for (const line of head[1].split('\n')) {
    const m = line.match(/^\s*([a-z]+):\s*(.+?)\s*$/);
    if (m) meta[m[1]] = m[2];
  }
  let body = head ? raw.slice(head[0].length).trim() : raw.trim();
  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  if (!h1) throw new Error(`${file}: no <h1> title`);
  const firstText = [...body.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).find((t) => t.length > 40) || '';
  const img = body.match(/<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"/);
  // Later pictures load only when scrolled to
  let n = 0;
  body = body.replace(/<img /g, () => (n++ ? '<img loading="lazy" ' : '<img '));
  // Wide tables scroll inside their own box on phones
  body = body.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
  const [toolUrl, toolLabel] = (meta.tool || '').split('|').map((s) => s.trim());
  return {
    slug: file.replace(/\.html$/, ''),
    title: text(h1[1]),
    date: meta.date || new Date().toISOString().slice(0, 10),
    description: meta.description || cut(firstText, 158),
    image: img ? img[1] : null,
    imageAlt: img ? img[2] : '',
    tool: toolUrl ? { url: toolUrl, label: toolLabel || 'Try the free tool' } : null,
    body,
  };
}

// The template page with our own title, description, structured data and main content
function wrap({ title, description, url, ld, main, type = 'article' }) {
  let html = fs.readFileSync(path.join(ROOT, TEMPLATE), 'utf8');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)} | ${NAME}</title>`);
  html = html.replace(/\s*<meta (name|property)="(description|keywords|og:[a-z:]+|twitter:[a-z:]+)"[^>]*>/g, '');
  html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '');
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  for (const re of DROP_SCRIPTS) html = html.replace(new RegExp(`\\s*<script[^>]*>(?:(?!<\\/script>)[\\s\\S])*?<\\/script>`, 'g'), (s) => (re.test(s) ? '' : s));
  // Paths from the site's root, since the blog sits two folders deep
  html = html.replace(/(href|src)="(?:\.\.\/)+/g, '$1="/').replace(/(href|src)="\.\/"/g, '$1="/"')
    .replace(/(href|src)="(?!\/|https?:|#|mailto:|data:)([^"]+)"/g, '$1="/$2"');
  const head = `
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${type}">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:site_name" content="${NAME}">
    <script type="application/ld+json">${JSON.stringify(ld)}</script>
    <style>${CSS}</style>
</head>`;
  html = html.replace(/\s*<\/head>/, head);
  return html.replace(/(<main[^>]*>)[\s\S]*<\/main>/, () => `${html.match(/<main[^>]*>/)[0]}\n${TOP}\n${main}\n    </main>`);
}

const CSS = `
.blog-wrap{max-width:760px;margin:0 auto;padding:1rem 16px 2rem;line-height:1.7;box-sizing:border-box}
.blog-wrap h1{font-size:2rem;line-height:1.25;margin:.5rem 0 1rem;text-wrap:balance}
.blog-wrap h2{font-size:1.4rem;margin:2rem 0 .75rem;line-height:1.3}
.blog-wrap h3{font-size:1.1rem;margin:1.5rem 0 .5rem}
.blog-wrap p,.blog-wrap ul,.blog-wrap ol{margin:0 0 1rem}
.blog-wrap ul,.blog-wrap ol{padding-left:1.4rem}
.blog-wrap li{margin-bottom:.35rem}
.blog-wrap img{max-width:100%;height:auto;border-radius:8px;display:block;margin:1rem auto}
.blog-wrap a{color:${ACCENT}}
.blog-wrap code{font-size:.9em;padding:.1em .35em;border-radius:4px;background:rgba(127,127,127,.15);word-break:break-word}
.blog-wrap .table-wrap{overflow-x:auto;margin:0 0 1.25rem}
.blog-wrap table{border-collapse:collapse;width:100%;min-width:420px}
.blog-wrap th,.blog-wrap td{border:1px solid rgba(127,127,127,.35);padding:.5rem .75rem;text-align:left;vertical-align:top}
.blog-wrap th[align=right],.blog-wrap td[align=right]{text-align:right}
.blog-crumb,.blog-date{font-size:.9rem;opacity:.75}
.blog-crumb a{color:inherit}
.blog-cta{margin:2rem 0;padding:1.25rem;border:2px solid ${ACCENT};border-radius:10px;text-align:center}
.blog-cta a{display:inline-block;margin-top:.5rem;padding:.6rem 1.2rem;border-radius:6px;background:${ACCENT};color:#fff;text-decoration:none;font-weight:700}
.blog-list{list-style:none;padding:0;margin:0;display:grid;gap:1.25rem}
.blog-list li{padding:1rem;border:1px solid rgba(127,127,127,.3);border-radius:10px}
.blog-list h2{margin:.25rem 0 .5rem;font-size:1.25rem}
.blog-list p{margin:0}
.blog-list img{margin:0 0 .75rem;aspect-ratio:16/9;object-fit:cover;width:100%}
@media (max-width:600px){.blog-wrap h1{font-size:1.5rem}.blog-wrap h2{font-size:1.25rem}}
`;

const files = fs.existsSync(POSTS) ? fs.readdirSync(POSTS).filter((f) => f.endsWith('.html')) : [];
const posts = files.map(readPost).sort((a, b) => b.date.localeCompare(a.date));
const crumb = (extra) => `<nav class="blog-crumb"><a href="/">${NAME}</a> › <a href="/blog/">Blog</a>${extra ? ' › ' + extra : ''}</nav>`;

for (const p of posts) {
  const url = `${SITE}/blog/${p.slug}/`;
  const others = posts.filter((o) => o !== p).slice(0, 5);
  const main = `        <article class="blog-wrap">
            ${crumb('')}
            <p class="blog-date">${niceDate(p.date)}</p>
${p.body}
${p.tool ? `            <div class="blog-cta"><strong>Free, private and right in your browser</strong><br><a href="${p.tool.url}">${esc(p.tool.label)}</a></div>` : ''}
${others.length ? `            <h2>More articles</h2>\n            <ul>${others.map((o) => `<li><a href="/blog/${o.slug}/">${esc(o.title)}</a></li>`).join('')}</ul>` : ''}
            <p><a href="/blog/">← All articles</a></p>
        </article>`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description,
    datePublished: p.date, dateModified: p.date, url, mainEntityOfPage: url,
    ...(p.image ? { image: p.image.startsWith('http') ? p.image : SITE + p.image } : {}),
    author: { '@type': 'Organization', name: NAME, url: SITE + '/' }, publisher: { '@type': 'Organization', name: NAME, url: SITE + '/' },
  };
  fs.mkdirSync(path.join(OUT, p.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, p.slug, 'index.html'), wrap({ title: p.title, description: p.description, url, ld, main }));
}

// Blog home
const listing = posts.map((p) => `                <li>
                    ${p.image ? `<a href="/blog/${p.slug}/"><img src="${p.image}" alt="${esc(p.imageAlt)}" loading="lazy"></a>` : ''}
                    <p class="blog-date">${niceDate(p.date)}</p>
                    <h2><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2>
                    <p>${esc(p.description)}</p>
                </li>`).join('\n');
fs.writeFileSync(path.join(OUT, 'index.html'), wrap({
  title: `${NAME} Blog`, type: 'website',
  description: `Guides and tips from ${NAME}.`,
  url: `${SITE}/blog/`,
  ld: { '@context': 'https://schema.org', '@type': 'Blog', name: `${NAME} Blog`, url: `${SITE}/blog/` },
  main: `        <section class="blog-wrap">
            ${crumb('')}
            <h1>${NAME} Blog</h1>
            <ul class="blog-list">
${listing || '                <li>No articles yet.</li>'}
            </ul>
        </section>`,
}).replace(`<a href="/blog/">Blog</a></nav>`, 'Blog</nav>'));

// Sitemap: the blog's entries live between two markers, so other builders can leave them alone
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const S = '<!-- blog:start -->', E = '<!-- blog:end -->';
const block = `${S}\n    <url><loc>${SITE}/blog/</loc><lastmod>${posts[0]?.date || new Date().toISOString().slice(0, 10)}</lastmod><priority>0.6</priority></url>\n${posts.map((p) => `    <url><loc>${SITE}/blog/${p.slug}/</loc><lastmod>${p.date}</lastmod><priority>0.7</priority></url>`).join('\n')}\n    ${E}`;
sm = sm.includes(S) ? sm.slice(0, sm.indexOf(S)) + block + sm.slice(sm.indexOf(E) + E.length) : sm.replace('</urlset>', `    ${block}\n</urlset>`);
fs.writeFileSync(smPath, sm);
console.log(`Blog: ${posts.length} article(s), blog home and sitemap updated`);
