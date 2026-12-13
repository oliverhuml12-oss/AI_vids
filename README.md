# AI_vids — thinkerlab landing page (placeholder name)

Static one-page site (HTML + CSS + JS, no build step). Open `index.html` in a browser, or host it on GitHub Pages / Netlify / Vercel.

## Swap in real content
Everything lives at the top of `script.js`:

- **Hero**: headline (rotating phrase), short info and two CTAs on the left, vertical video reel on the right (phones use layout D: big headline, two crossing ad strips (a smaller, darker one behind) and the button in the first screen, then the info boxes, then the case studies; no big video player and no crossing strips). Copy lives in `index.html` (`.hero-copy`).
- **Hero reel** (vertical videos only): `HERO_VIDEOS` in `script.js` (desktop + phone files with audio, a poster and a small blurred backdrop each). `HERO_START_DESKTOP` / `HERO_START_MOBILE` pick which one plays first; the arrows switch. It autoplays muted (browsers block autoplay with sound) and tries with sound first. Videos play in sequence and loop (each moves on when it ends); the arrows switch manually. The bottom-right button toggles sound, and the visitor's first click, tap or key press anywhere turns sound on. The frame takes each video's shape (`aspect`) and animates between shapes when switching.
- `ADS`: the past ads in the two moving strips. Add a `src` such as `assets/videos/candle.mp4` to each one. Use 3:4 portrait MP4s and keep them short and small (under ~3 MB). They play muted on a loop, and only while they're on screen.

Put the video files in `assets/videos/`. The files there now are placeholder loops made from Unsplash photos (credits in `assets/videos/CREDITS.md`). Replace them with real ads (each ad: a desktop file, a smaller `-m` phone file and a `.jpg` poster). For a 16:9 ad, add `wide: true` to its entry in `ADS` and the tile becomes wide.

## Case files
`CASE_STUDIES` in `script.js` (currently jewellery brand, handbag brand, watchmaker; names are generic on purpose, no client brand names on the site): one entry per campaign (name, film aspect, card loop video, film with sound, poster, tagline, brief, up to 5 stills in `assets/cases/`). On phones the opened film is shown whole (bottom fade); on desktop it fills the left column top to bottom with a black fade on its right. Tapping it toggles sound. Phones: the cards stack as you scroll. Desktop: three staggered posters side by side. Tapping one grows it into a full-screen case (desktop: film fixed on the left, story and stills scrolling on the right). The current briefs, credits and stills are placeholders (stills are frames from the videos), so replace them with real copy and campaign images.

## Look
- Black background with grainy green lights, painted once into a canvas (see `paintLights()` in `script.js` for positions, colours and grain). No live blur or SVG filters, so it scrolls smoothly on phones.
- Glass elements: nav, hero frame, info cards.
- The info section is still placeholder blocks.

## Note
Under EU AI Act Art. 50, an AI presenter needs a visible "AI generated" label from the first frame. Burn it into the presenter videos themselves.
