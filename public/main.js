// Three small things: the phone menu, the pixel pictures, and the board that
// assembles as you scroll. The page still reads fine if this never runs.
{
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const menu = document.querySelector(".menu");
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.open = false; });

    /* ── pixel pictures ── */
    // 8x8 ordered dither: turns smooth shading into a regular dot pattern.
    const bayer = [0];
    for (let n = 1; n < 8; n *= 2) {
        const old = bayer.slice();
        bayer.length = 0;
        for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++)
            bayer.push(4 * old[(y % n) * n + (x % n)] + [0, 2, 3, 1][(y >= n ? 2 : 0) + (x >= n ? 1 : 0)]);
    }
    const tones = [[11, 17, 14], [62, 72, 65], [146, 153, 142], [236, 230, 216]];
    const accents = [[11, 17, 14], [122, 46, 10], [255, 106, 31], [255, 168, 112]];

    const flip = Float32Array.from({ length: 4096 }, Math.random);

    function pixelate(box) {
        let img = box.querySelector("img");
        if (!img) return null;
        const cv = document.createElement("canvas");
        const cx = cv.getContext("2d", { willReadFrequently: true });
        let size, w, h, light, warm, out, next = null, mix = 0, mouse = null;

        // Turn one photo into brightness + "is it orange" for every big pixel.
        function read(img, fx) {
            const light = new Float32Array(w * h), warm = new Uint8Array(w * h);
            const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
            const place = [(w - iw) * fx, (h - ih) / 2, iw, ih];
            // a blurred copy, used to sharpen edges so shapes stay readable
            const sm = document.createElement("canvas");
            sm.width = Math.ceil(w / 16); sm.height = Math.ceil(h / 16);
            sm.getContext("2d").drawImage(img, ...place.map((n) => n / 16));
            cx.drawImage(sm, 0, 0, sm.width * 16, sm.height * 16);
            const soft = cx.getImageData(0, 0, w, h).data;
            cx.clearRect(0, 0, w, h);
            cx.drawImage(img, ...place);
            const d = cx.getImageData(0, 0, w, h).data;
            const grey = (a, i) => (0.35 * a[i] + 0.5 * a[i + 1] + 0.15 * a[i + 2]) / 255;
            for (let i = 0; i < light.length; i++) {
                const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
                const l = grey(d, i * 4), s = grey(soft, i * 4);
                light[i] = Math.pow(Math.max(0, l + 0.7 * (l - s)), 0.7) * 1.1;
                warm[i] = !box.hasAttribute("data-plain") && r > 80 && r > g * 2 && r > b * 1.5 ? 1 : 0;
            }
            return { light, warm };
        }
        function load() {
            size = box.clientWidth < 500 ? 2 : 3;
            w = Math.max(1, Math.round(box.clientWidth / size));
            h = Math.max(1, Math.round(box.clientHeight / size));
            cv.width = w; cv.height = h;
            ({ light, warm } = read(img, +(box.dataset.x || 0.5)));
            next = null; mix = 0;
            out = cx.createImageData(w, h);
        }
        function draw(t) {
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                // a slow band of light crosses the picture
                // while changing, pixels flip one by one, sweeping left to right
                const to = next && mix * 1.5 > x / w + flip[(y & 63) * 64 + (x & 63)] * 0.5 ? next : null;
                let v = (to ? to.light[i] : light[i]) * (1 + 0.22 * Math.sin(x * 0.022 + y * 0.013 - t * 0.9));
                if (mouse) {
                    const q = (x - mouse.x) ** 2 + (y - mouse.y) ** 2;
                    if (q < 2000) v += 0.4 * (1 - q / 2000);
                }
                const th = (bayer[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
                const level = Math.max(0, Math.min(3, Math.floor(v * 3 + th)));
                const c = ((to ? to.warm : warm)[i] ? accents : tones)[level];
                out.data.set([c[0], c[1], c[2], 255], i * 4);
            }
            cx.putImageData(out, 0, 0);
        }
        function start() {
            load(); draw(0); box.append(cv);
            new ResizeObserver(() => { load(); draw(0); }).observe(box);
        }
        if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
        return {
            draw: (t) => { if (out) draw(t); },
            // amount 0 to 1: how far the change to the other photo has got
            change: (other, fx, amount) => {
                if (!out) return;
                if (!next) next = read(other, fx);
                mix = amount;
                if (amount >= 1) { ({ light, warm } = next); next = null; mix = 0; img = other; box.dataset.x = fx; }
            },
            point: (e) => {
                const r = box.getBoundingClientRect();
                mouse = e && { x: (e.clientX - r.left) / size, y: (e.clientY - r.top) / size };
            },
        };
    }

    const hero = document.querySelector(".hero");
    let heroPx = null;
    document.querySelectorAll(".px").forEach((b) => { const p = pixelate(b); if (hero.contains(b)) heroPx = p; });

    /* ── changing photos: add or remove one here. x is the part to keep in
       view when the photo is cropped, 0 = left edge, 1 = right edge ── */
    const HOLD = 5500, CHANGE = 1600;
    const first = hero.querySelector(".px img");
    const slides = [{ img: first, x: 0.72 }];
    if (!still.matches) addEventListener("load", () => {
        for (const [name, x] of [["corydora-pair", 0.5], ["drone-kit", 0.6], ["drone-bench", 0.5]]) {
            const img = new Image();
            img.src = `assets/images/work/${name}.webp`;
            slides.push({ img, x });
        }
    });
    let at = 0, shown = 0;

    const pause = document.querySelector(".pause");
    let playing = !still.matches, seen = true, last = 0;
    const label = () => { pause.textContent = playing ? "Pause motion" : "Play motion"; };
    pause.hidden = false;
    label();
    pause.addEventListener("click", () => { playing = !playing; label(); if (playing) requestAnimationFrame(tick); });
    hero.addEventListener("pointermove", (e) => heroPx.point(e));
    hero.addEventListener("pointerleave", () => heroPx.point(null));
    function tick(ms) {
        if (!playing || !seen) return;
        if (ms - last > 66) {
            // Count only time actually on screen, so a pause holds the photo.
            shown += Math.min(ms - last, 100);
            last = ms;
            const to = slides[(at + 1) % slides.length];
            if (shown > HOLD && to.img.complete && to.img.naturalWidth) {
                const amount = Math.min(1, (shown - HOLD) / CHANGE);
                heroPx.change(to.img, to.x, amount);
                if (amount === 1) { at = (at + 1) % slides.length; shown = 0; }
            }
            heroPx.draw(ms / 1000);
        }
        requestAnimationFrame(tick);
    }
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(tick); }).observe(hero);
    requestAnimationFrame(tick);

    /* ── the board: apart when it enters the screen, together near the top ── */
    const scene = document.querySelector(".scene"), stack = scene.querySelector(".stack");
    let queued = false;
    function assemble() {
        queued = false;
        const r = scene.getBoundingClientRect(), mid = (r.top + r.height / 2) / innerHeight;
        const p = still.matches ? 0 : Math.max(0, Math.min(1, (0.62 - mid) / 0.36));
        stack.style.setProperty("--p", (p * p * (3 - 2 * p)).toFixed(3));
    }
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(assemble); } }, { passive: true });
    addEventListener("resize", assemble);
    assemble();
}
