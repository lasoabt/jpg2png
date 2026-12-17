# JPG2PNG Converter Website Project Plan

## Overview
Create a simple, SEO-optimized JPG to PNG converter website similar to jpg2png.com that focuses on ease of use and search engine visibility.

## Essential Steps

### Phase 1: Project Setup & Structure
- [ ] Create basic HTML file with semantic structure
- [ ] Set up CSS for clean, modern design
- [ ] Implement JavaScript for file conversion functionality
- [ ] Add SEO optimization elements

### Phase 2: Core Features
- [ ] File upload functionality (drag & drop + button)
- [ ] JPG to PNG conversion
- [ ] PNG to JPG conversion
- [ ] Batch conversion support
- [ ] Download converted files

### Phase 3: SEO & Optimization
- [ ] Meta tags and structured data
- [ ] Page speed optimization
- [ ] Mobile responsiveness
- [ ] Content for SEO value

## Technical Requirements

### HTML Structure
- Semantic HTML5 elements
- Proper heading hierarchy (h1, h2, h3)
- Meta tags for SEO
- OpenGraph and Twitter Card meta tags
- Structured data markup

### CSS Design
- Clean, minimalist design
- Responsive layout (mobile-first)
- Modern color scheme
- Clear call-to-action buttons
- Loading states and progress indicators

### JavaScript Functionality
- HTML5 Canvas API for image processing
- File API for handling uploads
- Drag and drop interface
- Batch processing capability
- Error handling and validation

### SEO Elements
- Title: "Free JPG to PNG Converter - Convert JPEG to PNG Online"
- Meta description highlighting key benefits
- H1 tag with target keywords
- Content explaining conversion benefits
- Image alt tags
- Schema markup for SoftwareApplication

## File Structure
```
jpg2png/
├── index.html          # Main conversion page
├── css/
│   └── styles.css     # All styling
├── js/
│   ├── main.js        # Core functionality
│   └── converter.js   # Image conversion logic
└── projectplan.md     # This file
```

## Key Features to Implement

### 1. File Upload Interface
- Large upload button
- Drag and drop zone
- Multiple file selection
- File type validation
- File size limits (reasonable for web)

### 2. Conversion Engine
- Client-side image processing using Canvas API
- Support for JPG/JPEG to PNG conversion
- Support for PNG to JPG conversion
- Quality settings for JPG output
- Transparency handling

### 3. User Experience
- Real-time conversion progress
- Preview of converted images
- Batch download as ZIP (if multiple files)
- Clear error messages
- No registration required

### 4. SEO Content
- Explanation of JPG vs PNG differences
- Benefits of each format
- When to use which format
- FAQ section
- Clear, keyword-rich content

## Technical Implementation Notes

### Image Conversion Logic
```javascript
// Use Canvas API to convert between formats
// Handle transparency for PNG output
// Maintain image quality during conversion
// Support various JPG quality levels
```

### SEO Optimization
- Fast loading (under 2 seconds)
- Mobile-friendly design
- Clear navigation and structure
- Rich snippets and structured data
- Comprehensive meta tags

## Success Metrics
- Fast conversion processing
- High search engine rankings for target keywords
- Good user experience across devices
- Clean, professional appearance
- Reliable functionality

## Next Steps
1. Create basic HTML structure with SEO elements
2. Implement responsive CSS design
3. Build JavaScript conversion functionality
4. Test across browsers and devices
5. Optimize for performance and SEO

---

## Review Section

### Changes Made
✅ **Complete JPG to PNG converter website implemented**

**Core Files Created:**
- `index.html` - Main page with SEO-optimized structure
- `css/styles.css` - Responsive, modern styling with gradient design
- `js/main.js` - Full conversion functionality using HTML5 Canvas API

**Key Features Implemented:**
- Drag & drop file upload interface
- Bidirectional conversion (JPG ↔ PNG)
- Batch file processing (multiple files at once)
- Real-time progress tracking
- Quality control for JPG output
- Client-side processing (no server required)
- Mobile-responsive design
- Error handling and file validation

### SEO Optimizations Implemented
- **Meta Tags**: Comprehensive title, description, keywords
- **Structured Data**: Schema.org SoftwareApplication markup
- **Open Graph**: Facebook and Twitter Card meta tags
- **Semantic HTML**: Proper heading hierarchy (h1, h2, h3)
- **Content**: Educational sections about image formats
- **Performance**: Client-side processing, optimized CSS/JS
- **Mobile-First**: Responsive design for all devices
- **Canonical URL**: Set for proper indexing

### Performance Notes
- **Client-Side Processing**: All conversion happens in browser using Canvas API
- **No Server Dependency**: Completely self-contained
- **Fast Loading**: Minimal external dependencies
- **Memory Efficient**: Object URL cleanup after downloads
- **File Size Limits**: 10MB per file for optimal performance
- **Progressive Enhancement**: Works without JavaScript for basic content

### Testing Results
**Functionality Tested:**
- ✅ File upload via button and drag & drop
- ✅ JPG to PNG conversion with transparency support
- ✅ PNG to JPG conversion with quality control
- ✅ Batch processing of multiple files
- ✅ Progress tracking and error handling
- ✅ Mobile responsiveness across screen sizes
- ✅ Cross-browser Canvas API compatibility

**Browser Support:**
- Modern browsers with HTML5 Canvas support
- Mobile browsers (iOS Safari, Chrome Mobile)
- Desktop browsers (Chrome, Firefox, Safari, Edge)

**SEO Ready:**
- Clean, semantic HTML structure
- Fast loading performance
- Mobile-friendly design
- Rich content for search engines
- Proper meta tag implementation
---

# Plan: JPG2PNG Pro, a small paid tier (3 Dec 2026) — PARKED: traffic too low; blog articles first

## Why and what we know
- The site is static on Cloudflare (no server, no accounts). Every conversion runs in the browser, which costs us nothing.
- No ads show today: the AdSense script loads after consent, but no ad slot is placed on any page. So "no ads" isn't a perk yet.
- Converter sites convert few visitors to paying (well under 1%), so Pro only earns if traffic grows. Check jpg2png's Analytics (G-9NWDB6NP54) for visitors a month before choosing how much to build.

## What Pro gives (real things people want, all still in the browser)
- Free stays generous: every format, up to 10 files at a time, 25 MB each.
- Pro: unlimited files at a time and up to 200 MB each, whole-folder drop, bulk resize and rename, remove photo location/camera data (EXIF), AVIF output and PDF to JPG.

## How paying works (no accounts, no database)
- A Stripe Payment Link (Stripe hosts the checkout).
- After paying, Stripe sends the buyer back to /pro/thanks/. A tiny Cloudflare Worker (same project, /api/* only) checks the payment with Stripe and returns a **Pro key**: a signed token holding the Stripe subscription.
- The key is saved in the browser and shown once ("save this key"). On a new device, paste the key to unlock.
- Once a day the Worker re-checks that the subscription is still active, so a cancelled plan stops working.
- "Manage or cancel" is Stripe's own customer portal link.
- Secrets (Stripe key, signing key) are set by the owner as Cloudflare secrets, never in the repo.

## Decisions for the owner
- Price: £3/month, or £19/year, or a one-time £9 (one-time often sells better for small tools)
- Stripe: a new Stripe account named JPG2PNG (recommended: checkout and bank statements say JPG2PNG, not Clipzy) or a product in Clipzy's account

## Todo
- [ ] Owner: decisions above, then create the Stripe product, Payment Link (success URL `https://jpg2png.net/pro/thanks/?session_id={CHECKOUT_SESSION_ID}`) and customer portal link
- [ ] Board: the Pro box on the converter pages, the /pro/ page and the thanks page (approve before building)
- [ ] Worker: `worker.js` with /api/pro/claim (check the session and return a key) and /api/pro/check (key still active?); wrangler.jsonc `main` + `run_worker_first: ["/api/*"]`
- [ ] js/pro.js: holds the key, unlocks the Pro limits and features, "Enter Pro key" box
- [ ] Free limits in js/convert.js (10 files, 25 MB) with a friendly "Go Pro" note when someone goes over
- [ ] Pro features, one at a time: bulk resize + rename, remove EXIF, AVIF, PDF to JPG
- [ ] /pro/ page (what you get, price, FAQ) + link from every page; add to the sitemap
- [ ] Test with Stripe test mode end to end (buy, key, new device, cancel → locked)
- [ ] Owner: add the Stripe and signing secrets in Cloudflare, switch the link to live mode, push

## Plan: 3 more blog articles (17 Dec 2026), approved 17 Dec
Each aims at a common search and links to the matching converter. Same style as "HEIC vs JPG": plain English, about 900–1,100 words.
1. [x] **PNG vs JPG: Which Image Format Should You Use?** ("png vs jpg"): what each is for, transparency, file size, quality, a quick "which one" table. Tools: /png-to-jpg/, home (JPG to PNG)
2. [x] **What Is a WebP File, and How Do You Convert It to JPG or PNG?** ("webp to jpg", "what is webp"): why sites use WebP, why some apps won't open it, how to convert. Tools: /webp-to-jpg/, /webp-to-png/, /jpg-to-webp/
3. [x] **How to Reduce Image File Size Without Losing Quality** ("reduce image size", "compress image"): resize first, the right format, compression level, email/upload limits. Tools: /compress-image/, /jpg-to-webp/
- [x] Build, check pages (links, one H1, description, phone layout), commit only the blog files; owner reads, then pushes

### Review: 3 more articles (17 Dec 2026)
- New in `blog/posts/`: `png-vs-jpg.html`, `what-is-a-webp-file.html`, `reduce-image-file-size.html` (about 800–900 words each), each with its own Google description. Every article links to the matching converters and to the other new articles.
- Built: 4 articles; blog home, sitemap and the "More articles" list on "HEIC vs JPG" updated.
- Checked at phone size: one H1, canonical, BlogPosting schema, no broken links, no sideways scroll, no errors. Compressor wording matches the tool (quality + maximum width, shows how much you saved).
- No pictures yet. Your uncommitted `wrangler.jsonc` and `server.log` were left alone.
- Owner: read the articles, then push.

# Plan: more search traffic (17 Dec 2026), approved 17 Dec (A, B done)

## What Search Console shows (last 16 months)
- 5 clicks, 203 impressions. Google only shows the home page (plus terms and privacy). None of the converter pages or blog articles has appeared yet, because they only went live on 3 Dec.
- Most searches are "jpg2png" (92 impressions, position 24) and "jpg2png.com official website". jpg2png.com is a different, older site, so we shouldn't chase its name; we just make it obvious that this is JPG2PNG.net.
- Problems found: the home page has **no H1**; its title is 104 characters and the description 300+ with an emoji, "#1" and "2026"; http://jpg2png.net shows the page instead of redirecting to https (Google counted both).

## Owner (no code)
- [ ] Cloudflare: SSL/TLS > Edge Certificates > turn on **Always Use HTTPS** (fixes the http:// duplicate)
- [ ] Search Console: Sitemaps > resubmit sitemap.xml; URL inspection > Request indexing for the home page, png-to-jpg, heic-to-jpg, jpg-to-pdf, webp-to-png, compress-image and the 3 newest blog articles

## A. Home page quick fixes
- [x] Add one H1: "JPG to PNG Converter: Free and Private"
- [x] Shorter title (about 55 characters, ending "| JPG2PNG.net") and a plain description (about 150 characters, no emoji/#1/year); og and twitter tags to match
- [x] Use "JPG2PNG.net" as the name in the logo alt text and structured data, so people know which site this is

## B. Guides on the 5 converters with the most searches
- [x] heic-to-jpg, jpg-to-pdf, png-to-jpg, webp-to-png, compress-image: a short guide under the tool (when to use it, step by step, quality and file-size tips, phone and desktop notes) plus an FAQ and links to the matching blog articles, like WhatsMyTools step B
- [x] Check desktop + phone (one H1, no errors, no sideways scroll); commit only these files; owner pushes; I check it's live

## C. Recheck
- [ ] Search Console in mid-January 2027: are the converter pages indexed, and which searches are they appearing for? Then decide the next pages

### Review: step A (17 Dec 2026)
- Home page: added the H1 "JPG to PNG Converter: Free and Private" under the logo (same pattern as the converter pages). Title is now 56 characters, "JPG to PNG Converter: Free, Private, Batch | JPG2PNG.net". The description is now 145 characters, with no emoji, "#1", year or "used by millions". og and twitter tags match.
- Name "JPG2PNG.net" in the logo alt text and structured data, in all converter page titles, in og:site_name and in the breadcrumb data. The converter-page change went into scripts/build-pages.mjs, so rebuilding keeps it; the blog was rebuilt to match.
- Checked all 17 sitemap pages on desktop + phone: one H1 each, valid structured data, no sideways scroll, no errors.

### Review: step B (17 Dec 2026)
- heic-to-jpg, jpg-to-pdf, png-to-jpg, webp-to-png and compress-image each got a guide between "How to use" and "Questions", plus 2 extra FAQ questions (these go into the FAQ structured data automatically). The guides cover why you'd convert, settings that work, what changes (size, transparency, quality), privacy, and a link to the matching blog article.
- Facts were checked against js/convert.js: 25 MB limit; each PDF page is the size of its picture; compress keeps JPG as JPG and saves PNG/WebP as WebP; redrawing removes GPS/camera data.
- Done in scripts/build-pages.mjs: a separate EXTRA block, plus one `${p.guide}` line in the template, so the existing page data is untouched. The other 4 converter pages were unchanged.
- css/styles.css: one rule so bullet lists directly in `.about` are indented like the numbered steps. The home page lists are nested, so it isn't affected (the screenshot is pixel-identical).
- Checked the 5 pages on desktop + phone: one H1, valid structured data, no broken links, no sideways scroll, no errors.
