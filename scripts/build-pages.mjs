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

// Longer guides and extra questions for the most-searched pages (SEO step B, 17 Dec 2026).
// The guide goes between "How to use" and "Questions"; extra questions are added to the FAQ (and its structured data).
const EXTRA = {
  'heic-to-jpg': {
    guide: `
            <h2>Why can't I open HEIC photos?</h2>
            <p>Since iOS 11, iPhones save photos as HEIC to save space: about half the size of a JPG at the same quality. Macs and iPhones open them without trouble, but many Windows PCs, older Android phones, websites and online forms don't. Converting to JPG gives you a file that opens everywhere.</p>
            <h2>Convert HEIC to JPG on Windows, Mac or phone</h2>
            <ul>
                <li><strong>Any device:</strong> use the converter above. It works in Chrome, Edge, Firefox and Safari, on computers and phones, with no app to install.</li>
                <li><strong>Mac:</strong> you can also open the photo in Preview and choose File → Export → JPEG.</li>
                <li><strong>iPhone:</strong> photos you share by email or AirDrop to a non-Apple device are often converted automatically. To stop new photos being saved as HEIC, see the questions below.</li>
            </ul>
            <h2>Tips for the best result</h2>
            <ul>
                <li>Use 90% quality to keep photos looking the same as the original; 80% is fine for sharing and saves more space.</li>
                <li>The JPG will be larger than the HEIC. That's normal: HEIC is simply more efficient.</li>
                <li>Converting also removes hidden details such as the GPS location, which is handy before posting photos online.</li>
            </ul>
            <p>More detail: <a href="/blog/heic-vs-jpg/">HEIC vs JPG: which should you use?</a></p>`,
    faq: [
      ['Why is the JPG bigger than the HEIC file?', 'HEIC compresses photos about twice as well as JPG, so the same photo takes more space as a JPG. Lower the quality slightly if size matters.'],
      ['Can I convert HEIC to JPG on Windows without an app?', 'Yes. Open this page in your browser, add the photos and download the JPGs. Nothing needs installing.'],
    ],
  },
  'jpg-to-pdf': {
    guide: `
            <h2>When to turn images into a PDF</h2>
            <p>Many forms, employers and offices ask for one PDF rather than a pile of photos: receipts for expenses, scanned ID or proof of address, signed pages, homework or a portfolio. A PDF keeps the pages in order and opens the same on every device.</p>
            <h2>How to get a neat PDF</h2>
            <ul>
                <li><strong>Order:</strong> add the images in the order you want the pages. Each image becomes one page.</li>
                <li><strong>Page size:</strong> every page is the size of its picture, so nothing is cropped or stretched.</li>
                <li><strong>Photos of documents:</strong> take them flat, in good light, and crop the edges on your phone first for a cleaner result.</li>
                <li><strong>File size:</strong> if the PDF is too big to email or upload, shrink the photos with the <a href="/compress-image/">image compressor</a> first, then make the PDF.</li>
            </ul>
            <h2>Private by design</h2>
            <p>ID documents, bank statements and medical letters shouldn't be uploaded to random websites. This tool builds the PDF in your browser, so your files never leave your device.</p>`,
    faq: [
      ['How do I combine several JPGs into one PDF?', 'Add all the images at once (or one after another), then click Make PDF. You get one PDF with a page for each image.'],
      ['How can I make the PDF smaller?', 'Compress the images first with the image compressor, using a maximum width of 1920 or 1280 px, then turn them into a PDF.'],
    ],
  },
  'png-to-jpg': {
    guide: `
            <h2>PNG or JPG: which do you need?</h2>
            <p>PNG keeps every pixel exactly and supports transparency, which makes it ideal for logos, screenshots and graphics. JPG is made for photos and is usually several times smaller. If a website says your image is too large, or a photo saved as PNG is taking up lots of space, converting to JPG is the quickest fix.</p>
            <h2>What changes when you convert</h2>
            <ul>
                <li><strong>Size:</strong> photos often shrink by 70–90%. Screenshots with lots of text shrink less, and may look slightly softer.</li>
                <li><strong>Transparency:</strong> transparent areas become white, because JPG can't store transparency. Keep logos as PNG, or use <a href="/png-to-webp/">PNG to WebP</a> for small files with transparency.</li>
                <li><strong>Quality:</strong> 90% looks identical for almost every photo; 75–80% is a good choice for websites.</li>
            </ul>
            <p>More detail: <a href="/blog/png-vs-jpg/">PNG vs JPG: what's the difference?</a></p>`,
    faq: [
      ['Does converting PNG to JPG lose quality?', 'A little, but at 85–90% quality the difference is invisible for photos. Sharp text and line art show it more, so keep those as PNG.'],
      ['How do I convert PNG to JPG on a phone?', 'Open this page on your phone, choose the images from your gallery, convert and download. It works on iPhone and Android.'],
    ],
  },
  'webp-to-png': {
    guide: `
            <h2>Why convert WebP to PNG?</h2>
            <p>Websites use WebP because it's small, so images you save from the web often end up as .webp files. Some programs, older photo editors and upload forms don't accept them. PNG opens everywhere and, unlike JPG, keeps transparent backgrounds, so it's the best choice for logos, icons, stickers and anything you want to edit.</p>
            <h2>WebP to PNG or WebP to JPG?</h2>
            <ul>
                <li><strong>PNG:</strong> keeps transparency and every pixel. Files are bigger. Best for graphics and editing.</li>
                <li><strong>JPG:</strong> much smaller, no transparency. Best for photos you just want to share. Use the <a href="/webp-to-jpg/">WebP to JPG converter</a>.</li>
            </ul>
            <h2>Tips</h2>
            <ul>
                <li>Expect the PNG to be larger than the WebP, often several times. That's normal.</li>
                <li>Only convert images you have the right to use. Saving an image from a website doesn't give you permission to reuse it.</li>
            </ul>
            <p>More detail: <a href="/blog/what-is-a-webp-file/">What is a WebP file, and how do you open it?</a></p>`,
    faq: [
      ['Why does my image save as WebP?', 'The website served it in WebP to load faster. Your browser saves it in the format it received.'],
      ['Why is the PNG so much bigger?', 'PNG stores every pixel without lossy compression, while WebP is designed to be small. The picture looks the same.'],
    ],
  },
  'compress-image': {
    guide: `
            <h2>How much can you shrink an image?</h2>
            <p>A photo straight from a phone is often 3–6 MB. With quality around 70% and a maximum width of 1920 px, it typically drops to a few hundred KB and still looks sharp on screen. Most of the saving comes from the size: few screens need more than 1920 px across.</p>
            <h2>Good settings for common jobs</h2>
            <ul>
                <li><strong>Email and messaging:</strong> 1280 px wide, quality 70%.</li>
                <li><strong>Websites and blogs:</strong> 1920 px for full-width pictures, 1280 px or less for images in text, quality 70–80%.</li>
                <li><strong>Online forms with a size limit</strong> (often 1–2 MB): 1920 px, quality 70%. If it's still too big, try 1280 px.</li>
                <li><strong>Printing:</strong> keep the original size and use 90% quality, or don't compress at all.</li>
            </ul>
            <h2>What happens to the format</h2>
            <p>JPG files stay JPG. PNG and WebP files are saved as WebP, which keeps transparency and is far smaller than PNG. If you need a JPG, use <a href="/png-to-jpg/">PNG to JPG</a> instead.</p>
            <p>More detail: <a href="/blog/reduce-image-file-size/">How to reduce image file size without losing quality</a></p>`,
    faq: [
      ['How do I reduce an image to under 1 MB?', 'Choose a maximum width of 1920 px and 70% quality. For most photos that gives a file well under 1 MB.'],
      ['Does compressing remove location data?', 'Yes. The image is redrawn and saved again, so hidden details like GPS location and camera info are not kept.'],
    ],
  },
};
for (const p of PAGES) if (EXTRA[p.slug]) { p.guide = EXTRA[p.slug].guide; p.faq = [...p.faq, ...EXTRA[p.slug].faq]; }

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
            </ol>${p.guide || ''}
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
