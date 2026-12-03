// One converter for every format page (built by scripts/build-pages.mjs).
// The page sets window.CONVERT = { to: 'jpg' | 'png' | 'webp' | 'pdf' | 'compress', quality: true|false }.
// Everything happens in the browser: files never leave the device.
(function () {
    const cfg = window.CONVERT;
    const $ = (id) => document.getElementById(id);
    const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
    const MAX = 25 * 1024 * 1024;
    let files = [];
    let results = [];

    const isHeic = (f) => /\.(heic|heif)$/i.test(f.name) || /image\/hei[cf]/.test(f.type);
    const size = (b) => b < 1024 * 1024 ? (b / 1024).toFixed(0) + ' KB' : (b / 1024 / 1024).toFixed(2) + ' MB';
    const say = (text) => { $('message').textContent = text; $('message').hidden = !text; };

    // What a file turns into: compress keeps JPG as JPG and makes PNG/WebP a WebP (keeps transparency)
    const outFormat = (f) => cfg.to !== 'compress' ? cfg.to : (f.type === 'image/jpeg' ? 'jpg' : 'webp');

    async function loadImage(file) {
        let blob = file;
        if (isHeic(file)) {
            if (typeof heic2any === 'undefined') throw new Error('HEIC reader did not load');
            const out = await heic2any({ blob: file, toType: 'image/png' });
            blob = Array.isArray(out) ? out[0] : out;
        }
        const url = URL.createObjectURL(blob);
        try {
            const img = new Image();
            img.src = url;
            await img.decode();
            return img;
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    function draw(img, format) {
        let w = img.naturalWidth, h = img.naturalHeight;
        const maxW = Number(($('maxWidth') || {}).value || 0);
        if (maxW && w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        // JPG and PDF have no transparency: put a white background behind it
        if (format === 'jpg' || format === 'pdf') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(img, 0, 0, w, h);
        return canvas;
    }

    const quality = () => cfg.quality ? Number($('quality').value) / 100 : 0.92;
    const toBlob = (canvas, format) => new Promise((ok, fail) =>
        canvas.toBlob((b) => b ? ok(b) : fail(new Error('Could not save')), MIME[format], quality()));
    const rename = (name, ext) => name.replace(/\.[^.]+$/, '') + '.' + ext;

    function addFiles(list) {
        say('');
        for (const f of list) {
            if (f.size > MAX) { say(f.name + ' is over 25 MB.'); continue; }
            const ext = '.' + f.name.split('.').pop().toLowerCase();
            if (!cfg.accept.split(',').includes(ext)) { say(f.name + ' is not a ' + cfg.fromLabel + ' file.'); continue; }
            files.push(f);
        }
        showFiles();
    }

    function showFiles() {
        const grid = $('filesGrid');
        grid.innerHTML = '';
        files.forEach((f, i) => {
            const item = document.createElement('div');
            item.className = 'file-item';
            const name = document.createElement('div');
            name.className = 'file-name';
            name.textContent = f.name + ' (' + size(f.size) + ')';
            const remove = document.createElement('button');
            remove.className = 'remove-file-btn';
            remove.textContent = '×';
            remove.setAttribute('aria-label', 'Remove ' + f.name);
            remove.onclick = () => { files.splice(i, 1); showFiles(); };
            item.append(remove, name);
            grid.append(item);
        });
        $('selectedFiles').hidden = !files.length;
        $('conversionOptions').hidden = !files.length;
    }

    async function convert() {
        results.forEach((r) => URL.revokeObjectURL(r.url));
        results = [];
        $('results').hidden = true;
        $('conversionOptions').hidden = true;
        $('progress').hidden = false;
        const canvases = [];
        for (let i = 0; i < files.length; i++) {
            const f = files[i];
            $('progressFill').style.width = (i / files.length * 100) + '%';
            $('progressText').textContent = 'Converting ' + f.name + '…';
            try {
                const img = await loadImage(f);
                if (cfg.to === 'pdf') { canvases.push(draw(img, 'pdf')); continue; }
                const format = outFormat(f);
                const blob = await toBlob(draw(img, format), format);
                results.push({ blob, name: rename(f.name, format), from: f.size, url: URL.createObjectURL(blob) });
            } catch (e) {
                console.error(e);
                say('Could not convert ' + f.name + '. Is it a real ' + cfg.fromLabel + ' file?');
            }
        }
        if (cfg.to === 'pdf' && canvases.length) results.push(makePdf(canvases));
        $('progress').hidden = true;
        $('conversionOptions').hidden = false;
        showResults();
    }

    // One PDF, one page per picture, each page the size of its picture
    function makePdf(canvases) {
        const { jsPDF } = window.jspdf;
        let pdf;
        canvases.forEach((c) => {
            const o = c.width > c.height ? 'landscape' : 'portrait';
            if (!pdf) pdf = new jsPDF({ orientation: o, unit: 'px', format: [c.width, c.height], hotfixes: ['px_scaling'] });
            else pdf.addPage([c.width, c.height], o);
            pdf.addImage(c.toDataURL('image/jpeg', quality()), 'JPEG', 0, 0, c.width, c.height);
        });
        const blob = pdf.output('blob');
        const from = files.reduce((s, f) => s + f.size, 0);
        return { blob, name: files.length === 1 ? rename(files[0].name, 'pdf') : 'images.pdf', from, url: URL.createObjectURL(blob) };
    }

    function showResults() {
        const list = $('resultsList');
        list.innerHTML = '';
        results.forEach((r) => {
            const item = document.createElement('div');
            item.className = 'result-item';
            const info = document.createElement('div');
            info.className = 'result-details';
            const h = document.createElement('h4');
            h.textContent = r.name;
            const p = document.createElement('p');
            const saved = Math.round((1 - r.blob.size / r.from) * 100);
            p.textContent = size(r.from) + ' → ' + size(r.blob.size) + (cfg.to === 'compress' ? (saved > 0 ? ' (' + saved + '% smaller)' : ' (already small)') : '');
            info.append(h, p);
            const a = document.createElement('a');
            a.className = 'download-btn';
            a.href = r.url;
            a.download = r.name;
            a.textContent = 'Download';
            item.append(info, a);
            list.append(item);
        });
        $('results').hidden = !results.length;
        $('downloadAllBtn').hidden = results.length < 2;
    }

    async function downloadZip() {
        const zip = new JSZip();
        results.forEach((r) => zip.file(r.name, r.blob));
        const blob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'converted-images.zip';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const input = $('fileInput'), area = $('uploadArea');
        $('uploadBtn').onclick = (e) => { e.stopPropagation(); input.click(); };
        area.onclick = () => input.click();
        input.onchange = () => { addFiles(input.files); input.value = ''; };
        area.ondragover = (e) => { e.preventDefault(); area.classList.add('drag-over'); };
        area.ondragleave = () => area.classList.remove('drag-over');
        area.ondrop = (e) => { e.preventDefault(); area.classList.remove('drag-over'); addFiles(e.dataTransfer.files); };
        $('convertBtn').onclick = convert;
        $('downloadAllBtn').onclick = downloadZip;
        if (cfg.quality) $('quality').oninput = (e) => { $('qualityValue').textContent = e.target.value + '%'; };
    });
})();
