// Builds one page per format (/heic-to-jpg/, /jpg-to-pdf/, …), the "More converters" links on the home page
// and the sitemap. Run: node scripts/build-pages.mjs
// The converter itself is js/convert.js; the cookie banner is copied from index.html so it stays the same.
import fs from 'node:fs';

const SITE = 'https://jpg2png.net';
const TODAY = new Date().toISOString().slice(0, 10);
const HEIC = '<script src="https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js"></script>';
const PDF = '<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>';

const PAGES = [
  {
    slug: 'png-to-jpg', h1: 'PNG to JPG Converter', name: 'PNG to JPG', from: 'PNG', accept: '.png', to: 'jpg', quality: true,
    title: 'PNG to JPG Converter – Convert PNG to JPEG Free Online',
    intro: 'Turn PNG images into smaller JPG files. Transparent areas become white. Choose the quality, convert many at once and download them as a ZIP.',
    faq: [
      ['Why convert PNG to JPG?', 'JPG files are usually much smaller than PNG for photos, so they upload, email and load faster.'],
      ['What happens to transparency?', 'JPG has no transparency, so transparent parts are filled with white.'],
      ['Which quality should I pick?', '80–90% looks the same as the original for most photos and saves a lot of space.'],
    ],
  },
  {
    slug: 'heic-to-jpg', h1: 'HEIC to JPG Converter', name: 'HEIC to JPG', from: 'HEIC', accept: '.heic,.heif', to: 'jpg', quality: true, lib: HEIC,
    title: 'HEIC to JPG Converter – Convert iPhone Photos to JPG Free',
    intro: 'iPhone photos are saved as HEIC, which many websites and Windows apps can’t open. Convert them to JPG right in your browser: nothing is uploaded.',
    faq: [
      ['What is a HEIC file?', 'HEIC (High Efficiency Image Container) is the photo format iPhones and iPads use by default. It is small but not supported everywhere.'],
      ['Are my photos uploaded?', 'No. The conversion runs on your device, in your browser. Your photos never leave it.'],
      ['How do I stop my iPhone saving HEIC?', 'Settings → Camera → Formats → Most Compatible. New photos are then saved as JPG.'],
    ],
  },
  {
    slug: 'heic-to-png', h1: 'HEIC to PNG Converter', name: 'HEIC to PNG', from: 'HEIC', accept: '.heic,.heif', to: 'png', lib: HEIC,
    title: 'HEIC to PNG Converter – Convert iPhone Photos to PNG Free',
    intro: 'Convert iPhone HEIC photos to lossless PNG images. Everything runs in your browser, so your photos stay private.',
    faq: [
      ['HEIC to PNG or HEIC to JPG?', 'PNG keeps every pixel exactly but is larger. JPG is smaller and fine for sharing. For editing, choose PNG.'],
      ['Are my photos uploaded?', 'No. The conversion runs on your device; nothing is sent to a server.'],
      ['Can I convert many at once?', 'Yes. Add as many photos as you like and download them all as one ZIP.'],
    ],
  },
  {
    slug: 'webp-to-jpg', h1: 'WebP to JPG Converter', name: 'WebP to JPG', from: 'WebP', accept: '.webp', to: 'jpg', quality: true,
    title: 'WebP to JPG Converter – Convert WebP Images to JPG Free',
    intro: 'Saved an image from a website and got a .webp file? Convert it to JPG so it opens everywhere.',
    faq: [
      ['What is WebP?', 'WebP is an image format by Google that websites use because it is small. Some apps and older programs can’t open it.'],
      ['Will I lose quality?', 'At 90% quality the JPG looks the same as the WebP for almost every picture.'],
      ['What happens to transparency?', 'JPG has no transparency, so transparent parts become white. Use WebP to PNG to keep them.'],
    ],
  },
  {
    slug: 'webp-to-png', h1: 'WebP to PNG Converter', name: 'WebP to PNG', from: 'WebP', accept: '.webp', to: 'png',
    title: 'WebP to PNG Converter – Convert WebP to PNG Free Online',
    intro: 'Convert WebP images to PNG and keep transparent backgrounds. Free, private and works on any device.',
    faq: [
      ['Does it keep transparency?', 'Yes. PNG supports transparency, so transparent parts of the WebP stay transparent.'],
      ['Is it free?', 'Yes, with no sign-up and no limit on the number of images.'],
      ['Are my images uploaded?', 'No. Everything happens in your browser.'],
    ],
  },
  {
    slug: 'jpg-to-webp', h1: 'JPG to WebP Converter', name: 'JPG to WebP', from: 'JPG', accept: '.jpg,.jpeg', to: 'webp', quality: true,
    title: 'JPG to WebP Converter – Make Images Smaller for Your Website',
    intro: 'WebP images are usually 25–35% smaller than JPG at the same quality, so your website loads faster. Convert in bulk, free.',
    faq: [
      ['Why use WebP on a website?', 'Smaller images load faster, which helps visitors and search rankings. All modern browsers support WebP.'],
      ['Which quality should I use?', '75–85% is a good balance for websites.'],
      ['Can I convert many at once?', 'Yes, and download them all as a ZIP.'],
    ],
  },
  {
    slug: 'png-to-webp', h1: 'PNG to WebP Converter', name: 'PNG to WebP', from: 'PNG', accept: '.png', to: 'webp', quality: true,
    title: 'PNG to WebP Converter – Smaller Images, Same Transparency',
    intro: 'Convert PNG to WebP to make images much smaller while keeping transparent backgrounds. Great for logos and website graphics.',
    faq: [
      ['Does WebP keep transparency?', 'Yes. Transparent parts of your PNG stay transparent.'],
      ['How much smaller will it be?', 'Often 50% or more for photos and screenshots; it depends on the picture.'],
      ['Are my images uploaded?', 'No. The conversion runs in your browser.'],
    ],
  },
  {
    slug: 'jpg-to-pdf', h1: 'JPG to PDF Converter', name: 'JPG to PDF', from: 'JPG or PNG', accept: '.jpg,.jpeg,.png', to: 'pdf', lib: PDF,
    title: 'JPG to PDF Converter – Combine Images into One PDF Free',
    intro: 'Put one or many JPG or PNG images into a single PDF, one picture per page, in the order you add them. Great for receipts, scans and forms.',
    faq: [
      ['Can I put several images in one PDF?', 'Yes. Every image becomes its own page, in the order you added them.'],
      ['Does it work with PNG too?', 'Yes, JPG, JPEG and PNG all work.'],
      ['Are my files uploaded?', 'No. The PDF is made in your browser, so private documents stay on your device.'],
    ],
  },
  {
    slug: 'compress-image', h1: 'Image Compressor', name: 'Compress images', from: 'JPG, PNG or WebP', accept: '.jpg,.jpeg,.png,.webp', to: 'compress', quality: true, resize: true,
    title: 'Compress Images Online – Reduce JPG, PNG and WebP File Size Free',
    intro: 'Make photos smaller for email, websites and uploads. Pick the quality and an optional maximum width, and see how much you saved.',
    faq: [
      ['How does it make images smaller?', 'It saves the picture again at the quality you choose, and can shrink very large pictures to a maximum width.'],
      ['What format do I get?', 'JPG stays JPG. PNG and WebP become WebP, which keeps transparency and is much smaller.'],
      ['Are my images uploaded?', 'No. Compression runs in your browser; nothing leaves your device.'],
    ],
  },
];

const home = fs.readFileSync('index.html', 'utf8');
const cookieBlock = home.slice(home.indexOf('<!-- Cookie Consent Banner -->'), home.indexOf('<main>'))
  .replaceAll('href="privacy-policy.html"', 'href="/privacy-policy.html"');

// Links to the sister sites (also in the home page footer)
const SISTERS = '<p class="sister-sites">More free tools: <a href="https://whatsmytools.org/">WhatsMyTools</a> · <a href="https://unit-converters.org/">Unit converters</a></p>';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const others = (slug) => [{ slug: '', name: 'JPG to PNG' }, ...PAGES].filter((p) => p.slug !== slug);
const links = (list) => list.map((p) => `<a href="/${p.slug ? p.slug + '/' : ''}">${p.name}</a>`).join('\n                ');

function page(p) {
  const url = `${SITE}/${p.slug}/`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.h1, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web Browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'JPG2PNG.net', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: p.h1, item: url }] },
  ];
  const outLabel = p.to === 'compress' ? 'smaller images' : p.to.toUpperCase();
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(p.title)} | JPG2PNG.net</title>
    <meta name="description" content="${esc(p.intro)}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(p.intro)}">
    <meta property="og:site_name" content="JPG2PNG.net">
    <meta name="theme-color" content="#007bff">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/css/styles.css">
    ${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n    ')}
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
    ${p.lib || ''}
    <script>window.CONVERT = ${JSON.stringify({ to: p.to, accept: p.accept, fromLabel: p.from, quality: !!p.quality })};</script>
</head>
<body>
    ${cookieBlock.trim()}
    <main>
        <section class="hero page-hero">
            <a href="/"><img src="/images/logo.svg" alt="JPG2PNG home" class="hero-logo small"></a>
            <nav class="breadcrumb"><a href="/">JPG2PNG</a> › ${p.h1}</nav>
            <h1>${p.h1}</h1>
            <p>${p.intro}</p>
        </section>

        <section class="converter">
            <div class="upload-area" id="uploadArea">
                <div class="upload-icon">📁</div>
                <h2>Upload ${p.from} files</h2>
                <p>Drag and drop your files here, or click to choose them</p>
                <button class="upload-btn" id="uploadBtn">Choose files</button>
                <input type="file" id="fileInput" accept="${p.accept}" multiple hidden>
                <div class="file-info"><small>${p.accept.replaceAll(',', ', ')} • up to 25 MB each • stays on your device</small></div>
            </div>
            <p class="convert-message" id="message" hidden></p>

            <div class="selected-files" id="selectedFiles" hidden>
                <h3>Selected files</h3>
                <div class="files-grid" id="filesGrid"></div>
            </div>

            <div class="conversion-options" id="conversionOptions" hidden>
${p.quality ? `                <div class="quality-selector">
                    <label for="quality">Quality:</label>
                    <input type="range" id="quality" min="10" max="100" value="${p.to === 'compress' ? 70 : 90}">
                    <span id="qualityValue">${p.to === 'compress' ? 70 : 90}%</span>
                </div>
` : ''}${p.resize ? `                <div class="quality-selector">
                    <label for="maxWidth">Max width:</label>
                    <select id="maxWidth"><option value="0">Keep size</option><option value="2560">2560 px</option><option value="1920">1920 px</option><option value="1280">1280 px</option><option value="800">800 px</option></select>
                </div>
` : ''}                <button class="convert-btn" id="convertBtn">${p.to === 'pdf' ? 'Make PDF' : p.to === 'compress' ? 'Compress' : 'Convert to ' + outLabel}</button>
            </div>

            <div class="progress" id="progress" hidden>
                <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
                <p id="progressText">Converting…</p>
            </div>

            <div class="results" id="results" hidden>
                <h3>Done</h3>
                <div class="results-list" id="resultsList"></div>
                <button class="download-all-btn" id="downloadAllBtn" hidden>Download all as ZIP</button>
                <p class="clipzy-tip">Selling something? Turn your product photos into a video ad in minutes with <a href="https://clipzylabs.com/?utm_source=jpg2png&amp;utm_medium=referral&amp;utm_campaign=${p.slug}" target="_blank" rel="noopener">Clipzy</a>.</p>
            </div>
        </section>

        <section class="about">
            <h2>How to use the ${p.h1.replace(' Converter', ' converter')}</h2>
            <ol class="steps">
                <li>Choose or drop your ${p.from} files above.</li>
                <li>${p.quality ? 'Pick the quality, then click' : 'Click'} <strong>${p.to === 'pdf' ? 'Make PDF' : p.to === 'compress' ? 'Compress' : 'Convert to ' + outLabel}</strong>.</li>
                <li>Download each file, or all of them as a ZIP.</li>
            </ol>
            <h2>Questions</h2>
${p.faq.map(([q, a]) => `            <h3>${q}</h3>\n            <p>${a}</p>`).join('\n')}
        </section>

        <section class="about more-converters">
            <h2>More free converters</h2>
            <div class="pair-links">
                ${links(others(p.slug))}
            </div>
        </section>
    </main>

    <footer>
        <div class="footer-content">
            <p>&copy; 2026 JPG2PNG. Free online image converter.</p>
            <div class="footer-links">
                <a href="/blog/">Blog</a>
                <a href="/privacy-policy.html">Privacy Policy</a>
                <a href="/terms-of-service.html">Terms of Service</a>
            </div>
            ${SISTERS}
        </div>
    </footer>

    <script src="/js/convert.js"></script>
    <script src="/js/cookies.js"></script>
</body>
</html>
`;
}

for (const p of PAGES) {
  fs.mkdirSync(p.slug, { recursive: true });
  fs.writeFileSync(`${p.slug}/index.html`, page(p));
}

// Home page: links to every format page, after the converter
const START = '<!-- more-converters:start -->', END = '<!-- more-converters:end -->';
const block = `${START}
        <section class="about more-converters">
            <h2>More free image converters</h2>
            <div class="pair-links">
                ${links(PAGES)}
            </div>
        </section>
        ${END}`;
let index = home;
if (index.includes(START)) index = index.slice(0, index.indexOf(START)) + block + index.slice(index.indexOf(END) + END.length);
else index = index.replace('        <section class="features">', `        ${block}\n\n        <section class="features">`);
fs.writeFileSync('index.html', index);

// Sitemap
const urls = [['/', '1.0'], ...PAGES.map((p) => [`/${p.slug}/`, '0.9']), ['/privacy-policy.html', '0.3'], ['/terms-of-service.html', '0.3']];
// Keep the blog's entries (scripts/build-blog.mjs writes them between two markers)
const oldSitemap = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
const blogEntries = oldSitemap.includes('<!-- blog:start -->') ? '    ' + oldSitemap.slice(oldSitemap.indexOf('<!-- blog:start -->'), oldSitemap.indexOf('<!-- blog:end -->') + 17) + '\n' : '';
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr]) => `    <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority></url>`).join('\n')}
${blogEntries}</urlset>
`);
console.log(`Built ${PAGES.length} pages, home links and sitemap (${urls.length} URLs)`);
