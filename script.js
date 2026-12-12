/* =========================================================
   CONFIG — swap in real files when they're ready
   ========================================================= */

// Hero reel (vertical videos only). Plays in this order and loops; each video moves on to the
// next when it ends. The arrows still go back and forth.
//   src / srcMobile – files WITH audio (desktop / phone)
//   aspect          – width / height of the video; the frame animates to this shape
//   poster          – first frame; backdrop – small blurred image (fallback fill while resizing)
const HERO_VIDEOS = [
  { label: "Cascalia – watches", aspect: 9 / 16, src: "assets/videos/hero-cascalia.mp4", srcMobile: "assets/videos/hero-cascalia-m.mp4",
    poster: "assets/videos/hero-cascalia.jpg",  backdrop: "assets/videos/hero-cascalia-blur.jpg" },
  { label: "Pedl – courier app", aspect: 3 / 4, src: "assets/videos/hero-pedl.mp4", srcMobile: "assets/videos/hero-pedl-m.mp4",
    poster: "assets/videos/hero-pedl.jpg",      backdrop: "assets/videos/hero-pedl-blur.jpg" },
  { label: "Driving school",   aspect: 3 / 4,  src: "assets/videos/hero-autoskola.mp4", srcMobile: "assets/videos/hero-autoskola-m.mp4",
    poster: "assets/videos/hero-autoskola.jpg", backdrop: "assets/videos/hero-autoskola-blur.jpg" },
];
// Which one plays first (index in HERO_VIDEOS)
const HERO_START_DESKTOP = 0; // Cascalia
const HERO_START_MOBILE = 0;  // Cascalia

// Past ads shown in the moving strips (3:4 portrait, short muted loops).
//   src       – desktop file (480×640)
//   srcMobile – smaller file for phones (360×480); falls back to src
//   poster    – still frame shown until the video starts
//   wide      – true for 16:9 ads: tile keeps the same height, gets wider
// Current files are PLACEHOLDER loops made from Unsplash photos (see assets/videos/CREDITS.md).
const clip = (n) => ({ src: `assets/videos/ad-${n}.mp4`, srcMobile: `assets/videos/ad-${n}-m.mp4`, poster: `assets/videos/ad-${n}.jpg` });
// v = version tag; bump it when you replace a file with the same name (busts browser caches)
const real = (name, v) => { const q = v ? `?v=${v}` : ""; return { src: `assets/videos/${name}.mp4${q}`, srcMobile: `assets/videos/${name}-m.mp4${q}`, poster: `assets/videos/${name}.jpg${q}` }; };
const ADS = [
  { label: "Cascalia – watches",  ...real("cascalia") },  // real ad (9:16, cropped to the tile shape)
  { label: "Candle – Wood Cabin", ...real("candle-1") },  // real ad
  { label: "Driving school", ...real("autoskola") },       // real ad
  { label: "Coffee roaster", ...clip("02") },
  { label: "Pivo Dva – beer", ...real("pivo", 3), wide: true }, // real ad, 16:9 → wide tile
  { label: "Pedl – courier app", ...real("pedl") },       // real ad
  { label: "Cozy morning",   ...clip("06") },
  { label: "Candle – scents",    ...real("candle-2") },  // real ad
  { label: "Pet shop",       ...clip("07") },
  { label: "Pet food",       ...clip("08") },
  { label: "Bar",            ...clip("09") },
  { label: "Concert",        ...clip("10") },
];

/* ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmall = window.matchMedia("(max-width: 820px)").matches;
// "lite" = phones/tablets: set by the inline script in <head>
const isLite = document.documentElement.classList.contains("lite");
// phone layout (D): big headline + one strip in the first screen, video player after the info boxes
const phoneLayout = window.matchMedia("(max-width: 820px)").matches;
if (phoneLayout) {
  const slot = document.getElementById("reel");
  const frameEl = document.getElementById("heroVideo");
  if (slot && frameEl) slot.appendChild(frameEl);
  const work = document.querySelector('.hero-cta a[href="#work"]');
  if (work) work.setAttribute("href", "#reel");
}

// Older Safari (< 14) only has addListener on media queries
const onMedia = (mq, fn) => (mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn));

/* ---------- Grainy lights ----------
   Painted ONCE into a single canvas (radial gradients + baked-in grain),
   then it's just a static image while you scroll. Repainted only when the
   page width changes (rotation, resize). */
const page = document.querySelector(".page");
const lightsCanvas = document.querySelector(".lights");

function paintLights() {
  const W = page.clientWidth;
  const H = page.scrollHeight;
  // keep the canvas well under mobile GPU/canvas limits (iOS: ~16.7M px)
  const maxPx = isSmall ? 3e6 : 8e6;
  const scale = Math.min(1, Math.sqrt(maxPx / (W * H)));
  const cw = Math.round(W * scale), ch = Math.round(H * scale);
  lightsCanvas.width = cw;
  lightsCanvas.height = ch;
  lightsCanvas.style.height = H + "px";
  const ctx = lightsCanvas.getContext("2d");
  ctx.clearRect(0, 0, cw, ch);
  ctx.globalCompositeOperation = "lighter";

  const top = (id) => { const el = document.getElementById(id); return el ? el.offsetTop : 0; };
  const height = (id) => { const el = document.getElementById(id); return el ? el.offsetHeight : 0; };
  const R = Math.min(Math.max(W * 0.42, 300), 620);
  const lights = [
    // [x, y, radius, rgb, strength]
    [W * 0.06, top("top") + 40,                        R * 1.05, [31, 224, 122], 0.42],
    [W * 0.98, top("top") + height("top") * 0.62,      R,        [168, 255, 62], 0.2],
    [W * 0.86, top(phoneLayout ? "reel" : "work") + height(phoneLayout ? "reel" : "work") * 0.35, R * 0.9,  [31, 224, 122], 0.32],
    [W * 0.14, top(phoneLayout ? "reel" : "work") + height(phoneLayout ? "reel" : "work") * 0.95, R * 0.85, [11, 143, 85],  0.5],
    [W * 0.5,  top("contact") - 180,                   R * 0.8,  [31, 224, 122], 0.18],
    [W * 0.55, top("contact") + height("contact") * 0.4, R * 1.1, [31, 224, 122], 0.2],
  ];
  for (const [x, y, r, [cr, cg, cb], a] of lights) {
    const g = ctx.createRadialGradient(x * scale, y * scale, 0, x * scale, y * scale, r * scale);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`);
    g.addColorStop(0.35, `rgba(${cr},${cg},${cb},${a * 0.55})`);
    g.addColorStop(0.7, `rgba(${cr},${cg},${cb},${a * 0.15})`);
    g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
  }

  // bake in a subtle grain: scatter each pixel's brightness a little
  // (gentler on phones, where one canvas pixel covers 2-3 screen pixels)
  const amount = isSmall ? 0.22 : 0.32;
  const img = ctx.getImageData(0, 0, cw, ch);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const n = 1 - amount + Math.random() * amount * 2;
    d[i + 3] = Math.min(255, d[i + 3] * n);
  }
  ctx.putImageData(img, 0, 0);
}

let lastW = 0, lastH = 0, paintTimer;
function schedulePaint() {
  clearTimeout(paintTimer);
  paintTimer = setTimeout(() => {
    const W = page.clientWidth, H = page.scrollHeight;
    // ignore the small height changes from mobile URL bars appearing/disappearing
    if (W === lastW && Math.abs(H - lastH) < 150) return;
    lastW = W; lastH = H;
    paintLights();
  }, 150);
}

// ---------- Hero video reel ----------
// Autoplays on load. We try WITH sound first; browsers usually block that until the
// visitor interacts, so it falls back to muted. The bottom-right button toggles sound,
// and the visitor's first click/tap/key anywhere turns sound on (unless they muted it).
// Videos play in sequence (next one starts when the current one ends) and loop;
// arrows switch manually. The sound setting carries over.
(function hero() {
  const v = document.getElementById("heroPlayer");
  const btn = document.getElementById("soundBtn");
  const backdrop = document.getElementById("heroBackdrop");
  const prev = document.getElementById("heroPrev");
  const next = document.getElementById("heroNext");
  if (!v || !btn || !HERO_VIDEOS.length) return;
  const phone = window.matchMedia("(max-width: 820px)").matches;
  let idx = Math.min(phone ? HERO_START_MOBILE : HERO_START_DESKTOP, HERO_VIDEOS.length - 1);
  let userMuted = false, wantSound = false, inView = true;

  const frame = document.getElementById("heroVideo");
  const heroSec = document.getElementById("top");
  let aspect = HERO_VIDEOS[idx].aspect || 3 / 4;

  // Size the frame to the video's shape, as big as fits (max 1120px wide, within the first screen).
  // Width/height are px values so the change animates smoothly in every browser.
  function fit(animate) {
    const vh = window.innerHeight;
    let h;
    if (phone) {
      // its own section: full column width, but never taller than ~85% of the screen
      const maxW = frame.parentElement.clientWidth;
      h = Math.min(maxW / aspect, vh * 0.85, 700);
    } else {
      const cs = getComputedStyle(heroSec);
      const pad = parseFloat(cs.paddingTop);
      h = Math.min(720, vh - pad - 64);
      // leave the text column at least ~45% of the row
      const maxW = heroSec.clientWidth * 0.5;
      h = Math.min(h, maxW / aspect);
    }
    const w = h * aspect;
    if (!animate) frame.classList.add("no-anim");
    frame.style.width = Math.round(w) + "px";
    frame.style.height = Math.round(h) + "px";
    if (!animate) { frame.offsetWidth; frame.classList.remove("no-anim"); }
  }
  fit(false);
  let fitTimer;
  window.addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fit(false), 100); });

  const render = () => {
    const on = !v.muted && !v.paused;
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Mute" : "Turn sound on");
  };
  const playMuted = () => { v.muted = true; wantSound = false; const p = v.play(); if (p) p.catch(() => {}); render(); };
  const playWithSound = () => {
    v.muted = false; wantSound = true;
    const p = v.play();
    if (p) p.then(render).catch(playMuted); else render();
  };
  const start = () => (wantSound ? playWithSound() : playMuted());

  function load(i, animate) {
    idx = (i + HERO_VIDEOS.length) % HERO_VIDEOS.length;
    const item = HERO_VIDEOS[idx];
    if (item.aspect && item.aspect !== aspect) { aspect = item.aspect; fit(animate); }
    const swap = () => {
      v.poster = item.poster || "";
      v.src = (phone && item.srcMobile) || item.src;
      backdrop.src = item.backdrop || item.poster || "";
      v.setAttribute("aria-label", item.label || "Featured ad");
      if (inView && !reduceMotion) start();
      const show = () => { v.classList.remove("is-switching"); v.removeEventListener("loadeddata", show); };
      v.addEventListener("loadeddata", show);
      setTimeout(show, 600); // never stay hidden
    };
    if (animate) { v.classList.add("is-switching"); setTimeout(swap, 180); } else swap();
  }

  if (HERO_VIDEOS.length < 2) { prev.hidden = true; next.hidden = true; v.loop = true; }
  else {
    v.loop = false;
    v.addEventListener("ended", () => load(idx + 1, true));   // auto-advance
  }
  prev.addEventListener("click", (e) => { e.stopPropagation(); load(idx - 1, true); });
  next.addEventListener("click", (e) => { e.stopPropagation(); load(idx + 1, true); });

  wantSound = true;              // first attempt: with sound (falls back to muted)
  load(idx, false);

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (v.muted || v.paused) { userMuted = false; playWithSound(); }
    else { userMuted = true; wantSound = false; v.muted = true; render(); }
  });
  v.addEventListener("click", (e) => { e.stopPropagation(); btn.click(); });
  ["volumechange", "play", "pause"].forEach((ev) => v.addEventListener(ev, render));
  v.addEventListener("loadedmetadata", () => {
    if (!HERO_VIDEOS[idx].aspect && v.videoWidth) { aspect = v.videoWidth / v.videoHeight; fit(true); }
  });

  // first interaction anywhere on the page → sound on
  const firstGesture = () => {
    ["click", "touchend", "keydown"].forEach((ev) => document.removeEventListener(ev, firstGesture, true));
    if (!userMuted && v.muted) playWithSound();
  };
  ["click", "touchend", "keydown"].forEach((ev) => document.addEventListener(ev, firstGesture, true));

  // pause while the hero is scrolled out of view
  if ("IntersectionObserver" in window) {
    let wasPlaying = true;
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (!inView) { wasPlaying = !v.paused; v.pause(); }
      else if (wasPlaying && !reduceMotion) { const p = v.play(); if (p) p.catch(playMuted); }
    }, { threshold: 0.2 }).observe(v);
  }
})();

// ---------- Rotating phrase in the statement ----------
(function rotator() {
  const box = document.querySelector(".rotator");
  if (!box) return;
  const phrases = box.dataset.phrases.split("|");
  box.textContent = "";
  // build every phrase (all stacked in one grid cell → width of the widest, nothing shifts)
  const els = phrases.map((text, k) => {
    const ph = document.createElement("span");
    ph.className = "phrase" + (k === 0 ? " is-in" : "");
    [...text].forEach((c, i) => {
      const ch = document.createElement("span");
      ch.className = "ch";
      ch.style.setProperty("--i", i);
      ch.textContent = c === " " ? " " : c;
      ph.appendChild(ch);
    });
    box.appendChild(ph);
    return ph;
  });
  let cur = 0, timer = null;
  // cell width follows the current phrase, so the centred line re-centres smoothly
  const fit = () => { box.style.width = els[cur].getBoundingClientRect().width + "px"; };
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("resize", fit);
  if (reduceMotion || els.length < 2) return;
  const next = () => {
    const out = els[cur];
    cur = (cur + 1) % els.length;
    const inn = els[cur];
    fit();
    out.classList.remove("is-in"); out.classList.add("is-out");
    setTimeout(() => out.classList.remove("is-out"), 750);   // reset below, while invisible
    setTimeout(() => inn.classList.add("is-in"), 135);
  };
  const start = () => { if (!timer) timer = setInterval(next, 2500); };
  const stop = () => { clearInterval(timer); timer = null; };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(box);
  } else start();
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : null));
})();

// ---------- Build strips ----------
// phones: only the hero strip; desktop/tablet: the two crossing strips
const tracks = [...document.querySelectorAll(phoneLayout ? ".hero-strip .track" : ".work .track")];
const work = document.getElementById("work");

function makeTile(ad, { video, mobile }) {
  const el = document.createElement("div");
  el.className = ad.wide ? "ad wide" : "ad";
  if (video && ad.src) {
    const vid = document.createElement("video");
    // iOS needs these as attributes, set before src, for silent inline playback
    vid.setAttribute("muted", ""); vid.muted = true;
    vid.setAttribute("playsinline", ""); vid.playsInline = true;
    vid.loop = true;
    vid.preload = "none";
    vid.disablePictureInPicture = true;
    if (ad.poster) vid.poster = ad.poster;
    vid.dataset.src = (mobile && ad.srcMobile) || ad.src; // loaded only when on screen
    vid.setAttribute("aria-label", `${ad.label} ad`);
    el.appendChild(vid);
  } else {
    const img = document.createElement("img");
    img.src = ad.poster || "";
    img.alt = `${ad.label} ad`;
    img.width = 360; img.height = 480;
    img.loading = "lazy";
    img.decoding = "async";
    el.appendChild(img);
  }
  return el;
}

if (phoneLayout) {
  /* PHONE HERO STRIP: one row, self-running CSS loop, every ad once (duplicated for a seamless loop) */
  tracks.forEach((t) => {
    const frag = document.createDocumentFragment();
    [0, 1].forEach(() => ADS.forEach((ad) => frag.appendChild(makeTile(ad, { video: true, mobile: true }))));
    t.appendChild(frag);
  });
  const hs = document.querySelector(".hero-strip");
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => hs.classList.toggle("in-view", e.isIntersecting)).observe(hs);
  else hs.classList.add("in-view");
} else if (isLite) {
  /* TOUCH TABLETS: compromise for smoothness
     - strips loop on their own with a CSS animation (runs on the GPU compositor,
       no JavaScript per frame, no scroll handler at all)
     - 6 tiles per strip (different ads on each), duplicated once for a seamless loop
     - small mobile video files, loaded/played only while on screen */
  tracks.forEach((t) => {
    const front = t.dataset.dir === "1";
    const set = front ? ADS.slice(0, 6) : ADS.slice(6, 12);
    const frag = document.createDocumentFragment();
    [0, 1].forEach(() => set.forEach((ad) => frag.appendChild(makeTile(ad, { video: true, mobile: true }))));
    t.appendChild(frag);
  });
} else {
  /* DESKTOP: scroll-driven strips, video in both (back strip starts halfway through the list) */
  tracks.forEach((t) => {
    const front = t.dataset.dir === "1";
    const list = front ? ADS : ADS.slice(6).concat(ADS.slice(0, 6));
    const frag = document.createDocumentFragment();
    for (let r = 0; r < 3; r++) list.forEach((ad) => frag.appendChild(makeTile(ad, { video: true, mobile: false })));
    t.appendChild(frag);
  });
}

// Load + play each ad video only while it's on screen; pause (and keep it light) otherwise
const videos = [...document.querySelectorAll(".ad video")];
if ("IntersectionObserver" in window) {
  const vio = new IntersectionObserver((entries) => {
    entries.forEach(({ target: vid, isIntersecting }) => {
      if (isIntersecting) {
        if (!vid.src) vid.src = vid.dataset.src;
        const p = vid.play(); if (p) p.catch(() => {});
      } else if (!vid.paused) vid.pause();
    });
  }, { threshold: 0.05 });
  videos.forEach((vid) => vio.observe(vid));
} else {
  videos.forEach((vid) => { vid.src = vid.dataset.src; vid.autoplay = true; });
}

// Strips section in view? (pauses the phone animation when off screen)
let workVisible = true, ticking = false;
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => {
    workVisible = e.isIntersecting;
    work.classList.toggle("in-view", workVisible);
    if (workVisible && !isLite && !phoneLayout) onScroll();
  }, { rootMargin: "100px 0px" }).observe(work);
} else work.classList.add("in-view");

// ---------- Scroll-driven movement (desktop only) ----------
// Front strip moves left→right, back strip right→left (slower), as you scroll.
// Measurements are cached; each frame only sets a transform (no layout reads).
let workTop = 0, workH = 0, vh = 0, trackW = [];

function measure() {
  vh = window.innerHeight;
  workTop = work.getBoundingClientRect().top + window.scrollY;
  workH = work.offsetHeight;
  trackW = tracks.map((t) => t.scrollWidth);
}

function update() {
  ticking = false;
  const rectTop = workTop - window.scrollY;
  const p = Math.min(Math.max((vh - rectTop) / (vh + workH), 0), 1);
  tracks.forEach((t, i) => {
    const dir = +t.dataset.dir;
    const speed = +t.dataset.speed;
    const w = trackW[i];
    const x = -w * 0.25 + dir * (p - 0.5) * w * 0.66 * speed;
    t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  });
}

function onScroll() {
  if (workVisible && !ticking) { ticking = true; requestAnimationFrame(update); }
}

function onResize() { if (!isLite && !phoneLayout) { measure(); update(); } schedulePaint(); }

if (!isLite && !phoneLayout) {
  measure();
  update();
  if (!reduceMotion) window.addEventListener("scroll", onScroll, { passive: true });
}
window.addEventListener("resize", onResize);
window.addEventListener("orientationchange", onResize);
// paint lights after fonts/layout settle so section positions are right
const settle = () => { if (!isLite && !phoneLayout) { measure(); update(); } schedulePaint(); };
if (document.readyState === "complete") schedulePaint();
else window.addEventListener("load", settle);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
schedulePaint();
