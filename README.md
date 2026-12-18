# Grind — concept website sample

**"The Daily Grind"** — a single-page, editorial-broadsheet website for **Grind**
(speciality coffee bar & eatery, Access Towers 2, Dawson Street, Colombo 02), with a
section for its sister houses **Seed Café** and **Radicle**.

This is the **3D edition — "The Living Table"**. The paper is still the page: the same
broadsheet, the same menu, the same facts. But the hero and every chapter now carry a
small tabletop still life built in code — a cup of coffee, a glass of matcha, the
menu board, a V60, three house cups, three press clippings, a folded map — laid on a
limed-oak table that is lit by the real Colombo clock. You can drag each piece; the
steam follows opening hours.

> **Concept website sample** — not affiliated with or authorised by Grind. It was
> built as a sales sample for lead #1 of the Sri Lanka web-leads list. All business
> facts, prices, quotes and press mentions were checked against public sources in
> December 2026 (see [Facts & sources](#facts--sources)); the 3D scene is an original
> concept illustration, not Grind's room; all photographs are **placeholder stock**
> from Pexels, not Grind's premises or menu. The disclosure is in the footer and in
> every plate caption — **do not remove it until the site is replaced by an official,
> commissioned site with Grind's own facts and photography.**

| | |
|---|---|
| Live demo (GitHub Pages) | <https://diyongamage.github.io/grind-concept-site/> · repo [`DiyonGamage/grind-concept-site`](https://github.com/DiyonGamage/grind-concept-site) |
| Preview (desktop, 09:30 Colombo) | `screenshots/preview-desktop.png` (1440×900) |
| Preview (mobile, 09:30 Colombo) | `screenshots/preview-mobile.png` (390×844) |
| Preview (dusk, 19:30 Colombo) | `screenshots/preview-dusk-houses.png` (1440×900) |
| Design rationale | `DESIGN-NOTES.md` (brief, reference lock, decision ledger, QA log) |
| Photo credits / replacement | `assets/img/CREDITS.md` |
| QA report | `tools/qa-3d-report.json` · `tools/time-mocks-report.json` |
| Paper edition (rollback) | `sites/grind-paper/` in the local workspace — untouched, fully working (not part of this repo) |

---

## 1. Run it locally

From the workspace root:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory "sites/grind"
```

Then open <http://127.0.0.1:4173/>. (Any static server works; the site needs no
build step, no package install and makes no third-party requests except the Google
Maps embed. Fonts and Three.js are self-hosted.) From this folder itself — or
from the repo root on GitHub — run `python -m http.server 4173 --bind 127.0.0.1`
instead and open the same URL.

It is plain HTML + CSS + JavaScript, with ES modules for the 3D scene:

- No framework, no build, no analytics, no cookies, no backend.
- **WebGL** draws the live table. Without WebGL — or with JavaScript off — the
  page falls back to `assets/img/table-poster.jpg`, a rendered frame of the same
  table, and all content stays readable. The drag zones become inert.
- Works with JavaScript disabled: all 24 menu items, prices, hours, address and
  copy remain visible; the filter chips, live clock and 3D table are static.
- `prefers-reduced-motion` stops the camera drift, steam, dust, idle turns and
  inertia; dragging still turns a piece, one step at a time.
- Fonts are self-hosted in `assets/fonts/` (SIL Open Font License): Bricolage
  Grotesque (display), Archivo (body/UI), Fraunces (quotes) and Caveat
  (handwritten margin notes).
- Three.js r170 is vendored in `assets/js/vendor/` (MIT).

---

## 2. What the 3D edition adds

- **One continuous table.** A fixed, full-viewport WebGL canvas sits behind the
  paper. Each chapter has an invisible drop zone; the piece is projected onto the
  tabletop under that zone, fitted to its true silhouette (not a bounding box), so
  it never collides with the drag hint or the text.
- **Seven pieces, one per chapter.** Cup, matcha glass, menu board, V60, three
  house cups, press clippings, folded map — all modelled from primitives and
  canvas-painted textures. No external 3D models, no image textures.
- **Colombo light.** A ten-key light rig follows Colombo wall-clock time: dawn,
  midday, golden hour, dusk and night, with exposure, fog, environment intensity
  and dust changing with it. The scene refreshes every 20 seconds and when the tab
  becomes visible again.
- **Opening hours you can see.** Steam rises from the hero cup and the V60 while
  Grind is open; each of the three house cups steams only while *that* house is
  open; the cups get a warm point light at night. The status text is still the
  source of truth.
- **Hands.** Drag a piece to spin it; drag vertically to tilt and lift it (except
  the flat map); release to let inertia coast. The cursor hint appears on hover.
- **A human table.** Limed oak, braided placemat, linen, walnut, ceramic, brass,
  kraft paper, wax, pencil shavings, stray beans, a coffee ring, tape, curled
  paper — plus handwritten Caveat notes on every piece. Textures are painted at
  runtime, seeded so the grain and stains are stable between loads.
- **Built once, then just turns.** The poster and "Setting the table…" chip paint
  first; the scene then builds in slices, starting each piece's shader link as
  soon as the piece exists (`KHR_parallel_shader_compile`), pre-linking the
  alpha-tested shadow-depth variant the pressed leaves need, and drawing every
  piece once off-screen to upload its buffers and textures before the canvas
  fades in over the poster. A visitor's first scroll through a chapter therefore
  never waits on a shader compile or texture upload. On the QA machine's Intel
  UHD GPU (headless Chrome, 1440×900) the stage reports ready in about 1.3 s
  cold and 0.8 s warm, down from 2.8 s and 1.3 s with a 2.3 s main-thread stall;
  scrolling all seven chapters produces no long tasks (details in
  `DESIGN-NOTES.md` §7). Entering a chapter settles its piece in over 0.56 s
  (skipped under reduced motion), and slow machines step the pixel ratio down
  in 0.25 notches instead of dropping frames.
- **Readable first.** The table is `aria-hidden`, never carries information, and
  pauses when reduced motion is requested. Every fact, price and link lives in
  the HTML.

The paper edition is kept at `sites/grind-paper/` as a rollback and as a record of
the first direction; nothing in it was modified for this edition.

---

## 3. File map

```text
sites/grind/
├─ index.html                  the whole page (semantic sections, SVG sprite, stage)
├─ README.md                   this file
├─ DESIGN-NOTES.md             brief, research, reference lock, decision ledger, QA log
├─ .nojekyll                   serve files as-is on GitHub Pages (no Jekyll build)
├─ .gitignore                  local Python/OS junk
├─ screenshots/
│  ├─ preview-desktop.png      09:30 Colombo, 1440×900
│  ├─ preview-mobile.png       09:30 Colombo, 390×844
│  ├─ preview-dusk-houses.png  19:30 Colombo, three houses, 1440×900
│  └─ qa/                      QA captures incl. qa_time_* (five times of day)
├─ assets/
│  ├─ favicon.svg              rotating-seal mark as favicon
│  ├─ css/
│  │  ├─ fonts.css             @font-face declarations (self-hosted woff2)
│  │  └─ styles.css            tokens, layout, stage, fallbacks, responsive rules
│  ├─ fonts/                   Bricolage, Archivo, Fraunces, Caveat woff2 files
│  ├─ js/
│  │  ├─ main.js               clock/status, menu filter, mobile nav, scrollspy
│  │  ├─ scene.js              renderer, light rig, anchoring, drag, loop, fallbacks
│  │  ├─ scene-kit.js          THREE re-export, geometry + material helpers, textures
│  │  ├─ scene-parts.js        cup, saucer, bean, glass, steam, blob shadow
│  │  ├─ scene-drinks-textures.js  notes, drink tops, menu paper, tin band, tags, clippings
│  │  ├─ scene-paper-textures.js   street map, wax seal, coffee ring, spent grounds
│  │  ├─ scene-models-a.js     00 hero cup · 01 matcha · 02 menu
│  │  ├─ scene-models-b.js     03 V60 story · 04 three houses
│  │  ├─ scene-models-c.js     05 press clippings · 06 visit map
│  │  └─ vendor/               three.module.min.js (r170) + THREE-LICENSE.txt
│  └─ img/
│     ├─ CREDITS.md            Pexels IDs, photographers, license, replacement guide
│     ├─ table-poster.jpg      fallback poster — a rendered frame, not a photograph
│     ├─ room-windows.jpg      story plate 05
│     ├─ carrot-cake.jpg       menu aside plate 04
│     ├─ latte-art.jpg         "First time?" inset
│     └─ (hero-cafe, matcha-tall, matcha-sun, milk-pour — retained from the paper
│         edition, not referenced by this page)
└─ tools/
   ├─ fetch_fonts.py           re-downloads the woff2 files
   ├─ fetch_photos.py          re-downloads the Pexels stand-ins
   ├─ qa_3d.py                 full QA run (135 checks + previews + report)
   ├─ qa_time_mocks.py         five frozen Colombo times, screenshots + report
   ├─ make_poster.py           re-renders assets/img/table-poster.jpg
   ├─ qa-3d-report.json        last full QA result
   └─ time-mocks-report.json   last time-of-day result
```

Page structure (all in `index.html`, in order):

1. Utility bar — edition line, address, live Colombo clock, open/closed status
2. Sticky masthead — wordmark, section nav, status pill, "Find us"
3. Hero — "Ground fresh since 2018.", colophon stats (4.8★ Google, 23.7K IG,
   Worldworthy 100), hero stage + drop zone
4. Dispatch index — the four inside "dispatches"
5. `01 The Matcha Report` — deep-green feature well, 8 pours + 2 classics
6. `02 Today's Menu` — 24 priced items with filter chips, kitchen/bakery notes,
   carrot-cake plate + "First time?" inset
7. `03 The Long Read` — story, founder pull-quote, timeline, "How we pour"
8. `04 Three Houses` — Grind, Seed Café, Radicle with live statuses
9. `05 The Clippings` — 4.8 / 3,317 reviews, three quoted press clippings,
   Worldworthy 100
10. `06 Visit` — address, hours, phone, socials, house rules, Google Map, buttons
11. Footer — giant GRIND wordmark, link columns, colophon, **concept-sample
    disclosure**, back to top

### The seven tabletop pieces

| Chapter | Piece on the table | What moves | Drag hint | Module |
|---|---|---|---|---|
| 00 Hello | Green cup of latte on a woven placemat, brass spoon, five beans, coffee ring, note "good morning, Colombo." | steam while Grind is open; idle turn; drag to spin; vertical drag tilts and lifts | "Drag the cup — it turns" | `scene-models-a.js` |
| 01 Matcha | Layered iced matcha in a glass, matcha tin with brass lid, bamboo chasen, stray ice cube, note "whisked after you order." | foam surface turns slowly; drag to spin/tilt | "Drag to turn the glass" | `scene-models-a.js` |
| 02 Menu | Walnut board, curled paper menu (11 of the 24 items), brass clip, terracotta pencil, beans, note "ask what's pouring today." | the page curl breathes; drag to spin/tilt | "Drag to straighten the page" | `scene-models-a.js` |
| 03 Story | Glass coffee server under a cream V60, spent grounds, coffee sprig, note "Union Place, October 2018." | steam while Grind is open; drag to spin/tilt | "Drag to turn the dripper" | `scene-models-b.js` |
| 04 Three Houses | Three cups on a striped runner with paper tags (name + hours), three beans | each cup steams only while its house is open; warm night light; drag to spin/tilt | "Drag to turn the three cups" | `scene-models-b.js` |
| 05 Press | Three curved press sheets on a charcoal runner, two tape strips each, brass weight, note "word travels from Colombo." | sheets bob and sway; drag to spin/tilt | "Drag to shuffle the clippings" | `scene-models-c.js` |
| 06 Visit | Kraft card with a hand-drawn street map, terracotta wax seal, bobbing map pin, note "Dawson Street, ground floor." | pin bobs; seal spins on drag; no tilt (flat map) | "Drag to turn the seal" | `scene-models-c.js` |

The menu board reproduces 11 verified prices from the full 24-item list; its stamp
says "24 things, all day" and the subtitle says "Eleven from the full list of
twenty-four." The three house tags carry the verified hours (7:00–22:00,
7:00–17:30, 7:00–18:00). The clippings carry the two verified press quotes.

---

## 4. Deploying it (free options)

The folder is fully static, so any static host works.

| Option | How |
|---|---|
| **Netlify Drop** (fastest demo URL) | Go to <https://app.netlify.com/drop>, drag the `sites/grind` folder onto the page. You get a free `*.netlify.app` URL in seconds; rename the site in Site settings. |
| **Cloudflare Pages** | Dashboard → Workers & Pages → Create → Pages → Upload assets → upload `sites/grind`. |
| **GitHub Pages** | **Live at <https://diyongamage.github.io/grind-concept-site/>** — the contents of this folder at the root of [`DiyonGamage/grind-concept-site`](https://github.com/DiyonGamage/grind-concept-site) (`main` branch, Pages from `/`, `.nojekyll` included so files are served as-is). To update, commit and push to `main`; Pages redeploys automatically. |
| **Any cPanel / shared hosting** | Upload the contents of `sites/grind/` into `public_html/` (or a subfolder) with FTP/File Manager. |
| **Preview on your machine only** | `python -m http.server 4173 --bind 127.0.0.1 --directory "sites/grind"` (see §1). |

Notes for going live with a real client:

- The concept disclosure (footer + plate captions) must stay until Grind
  commissions the site and supplies their own verified facts and photos.
- The live table needs WebGL. Visitors without it see the poster; nothing is
  lost. The renderer caps the pixel ratio at 2× and steps it down in 0.25
  notches when frames run persistently slow, so low-power phones stay
  responsive; the scene keeps stills readable and animation optional.
- The Google Maps iframe is keyless (`google.com/maps?...&output=embed`) — it
  works as-is, but for a high-traffic production site consider replacing it with
  a formal Google Maps Embed API key or a static map image linking to Maps.
- There is no contact form and no email address on the page (none could be
  verified). Calls (`tel:`), Instagram, Facebook and Google Maps directions are
  the actions. Add a form/email only after Grind confirms them.

---

## 5. How to change things

Open `index.html` in an editor; everything is labelled with comments. The 3D copy
lives in `assets/js/scene-*.js`; it is painted into canvas textures at load.

### Swap the placeholder photos for real ones

Three Pexels stand-ins are used: `room-windows.jpg` (story plate 05),
`carrot-cake.jpg` (menu plate 04) and `latte-art.jpg` (the "First time?" inset).
Replace the file in `assets/img/` keeping the same filename (or update the `src` in
`index.html`), then:

- Update the `width`/`height` attributes on that `<img>` tag.
- In the matching `<figcaption>`, remove "Stand-in photograph — " and write a real
  caption.
- In the footer colophon (`<p class="footer-colophon">`), remove "Placeholder
  photographs via Pexels."
- Update `assets/img/CREDITS.md` (or remove Pexels credits once no Pexels photos
  remain). The four unused files are kept from the paper edition; delete them if
  they are not needed.

### Change menu items or prices

The HTML menu is the source of truth for visitors and for the filter counts. Each
item is:

```html
<li class="menu-item" data-cat="coffee">
  <div class="menu-item-head">
    <h3 class="menu-name">Flat white</h3>
    <span class="leader" aria-hidden="true"></span>
    <span class="menu-price">950</span>
  </div>
  <p class="menu-desc">Espresso with steamed milk and a thin layer of microfoam.</p>
</li>
```

- `data-cat` must be one of `coffee`, `matcha`, `tea`, `kitchen`, `bakery`
  (matching the filter chips' `data-filter`). The chip counts and the
  "Showing …" line are computed by JS from the list.
- Update the static "24 items · Prices in Sri Lankan rupees" line and the
  "Twenty-four things with prices…" intro if the item count changes; the no-JS
  chip counts also need editing.
- **The 3D menu board is painted separately.** In
  `assets/js/scene-drinks-textures.js`, `menuTexture()` has an 11-row `rows`
  array, the "Eleven from the full list of twenty-four." subtitle, the
  "24 things, all day" stamp and the footer line "Prices in LKR · Open daily
  7:00 — 22:00". Keep those numbers and prices consistent with the HTML. The
  board shows a selection, not all 24 items, by design.
- The matcha feature well has its own price list; update it too.

### Change hours / open-status behaviour

- Status nodes use `data-open="7"`, `data-close="22"`,
  `data-open-label="7:00"`, `data-close-label="22:00"` (decimal 24 h, evaluated
  in `Asia/Colombo` by `assets/js/main.js`).
- Update every copy: utility bar (`data-status-bar`), masthead pill
  (`data-status-pill`), each house (`data-status-house`), the Visit line and the
  static fallback text ("Open daily 7:00 — 22:00").
- **The 3D scene has its own copy of the hours.** In `assets/js/scene.js`,
  `refreshTimeRig()` sets `state.grindOpen` / `seedOpen` / `radicleOpen` from
  decimal hours; change those thresholds to match. The paper tags in
  `assets/js/scene-models-b.js` and the menu-board footer in
  `scene-drinks-textures.js` also carry the hours as painted text.
- The light rig is keyed to Colombo time, not to opening hours. If you shift the
  hours substantially, adjust `RIG_KEYS` (dawn/dusk keys) or accept that the
  light still follows the sun.

### Change the 3D copy (notes, tags, clippings, map, seal)

- **Handwritten notes** — each is a `noteTexture([...])` call in the model file:
  hero, matcha, menu in `scene-models-a.js`; story in `scene-models-b.js`;
  press and visit in `scene-models-c.js`. Keep the lines short (they are set in
  Caveat on a small scrap).
- **Menu board** — `menuTexture()` in `scene-drinks-textures.js`.
- **Matcha tin band** — `labelTexture()` in `scene-drinks-textures.js`.
- **House tags** — `tagTexture({ name, hours })` calls in `scene-models-b.js`.
- **Press clippings** — `clippingTexture({ index, kicker, quote, name, outlet })`
  calls in `scene-models-c.js`. Only the verified quotes are used.
- **Street map** — `mapTexture()` in `scene-paper-textures.js` (labels such as
  "ACCESS TOWERS 2", "Park Street Mews", "Gangaramaya").
- **Wax seal** — `sealTexture()` in `scene-paper-textures.js` (arc text and
  "SINCE 2018").

After changing painted copy, reload with a hard refresh; textures are generated
at runtime, so there is no asset to rebuild. Run `tools/qa_time_mocks.py` if the
change affects the light or opening states.

### Change the light, camera or table

- `RIG_KEYS` in `assets/js/scene.js` — ten keyframes of background, hemisphere,
  key light, fill, exposure, environment intensity, dust and night factor.
- `CAM_BASE` / `CAM_TARGET` and the fov table in `resize()` — camera framing.
- `woodTexture()` in `scene-kit.js` — table colour and grain; `scene.js` repeats
  it 5×5 over a 64×64 plane.
- Stage drop zones are CSS: `.stage-grab` and `.stage-col` in
  `assets/css/styles.css` (desktop sticky position; below 980 px the stage sits
  above the panel with a clamped height). Pieces are fitted to the zone
  automatically, so most layout changes need no JS change.

### Regenerate the fallback poster

After changing the hero piece, lighting or table:

```powershell
python sites/grind/tools/make_poster.py
```

It loads the page in Chrome, hides the page chrome with `visibility:hidden`
(never `display:none` — that would zero the drop zones), waits for the canvas,
and writes `assets/img/table-poster.jpg` at 1440×900.

### Run the QA suite

With the static server running on port 4173:

```powershell
# from the workspace root
python sites/grind/tools/qa_3d.py
python sites/grind/tools/qa_time_mocks.py
# or from this folder / the repo root
python tools/qa_3d.py
python tools/qa_time_mocks.py
```

`qa_3d.py` writes `screenshots/qa/*`, the two previews and
`tools/qa-3d-report.json` (135 checks). `qa_time_mocks.py` writes the five
`qa_time_*` pairs and `tools/time-mocks-report.json`. On a machine without a GPU
the two scripts take about 6–7 minutes in all (software WebGL is slow; a frame
can take seconds); run only one WebGL page at a time.

### Remove the concept disclosure for an official site

Search `index.html` for "Concept website sample" and "placeholder" and update the
footer disclosure and colophon once the site is owned/approved by Grind and uses
their real photos and facts. Do not remove it while this remains an unaffiliated
sales sample.

---

## Facts & sources

All facts and quotes in the sample come from public sources, checked December
2026:

- **Address, phone, hours (daily 7:00–22:00), Google rating 4.8 / 3,317
  reviews, no-Wi-Fi / no-laptops-during-busy-hours house rules** — Grind's Google
  Business profile (Nov 2026 snapshot).
- **Founders Nishendri Wariyapola & Mahesh Alkegama; quote "We started the cafés
  because there was no good place to drink coffee"; Union Place 2018 → Access
  Towers 2 (2023); head barista Nuwan Samaravickrama** — Barista Magazine,
  Tanya Nanetti, 17 Dec 2026 and Dec 2025 feature.
- **Ceremonial matcha / hojicha whisked to order from Japanese lots
  (Mie, Shizuoka, Kyoto); Matcha Report pours; "seven exciting matcha blends"**
  — Condé Nast Traveller Middle East, Lydia Swinscoe, July 2026; Grind menu
  board.
- **Menu items and LKR prices (24 priced items, July 2026 printed board)** —
  Grind's printed menu board as transcribed by malanka.org (Jul 2026) and
  spiceup.lk menu page (Sep–Oct 2025), cross-checked.
- **Seed Café — opened Oct 2019, 60 Horton Place (1931 Elsmere House, 7:00–17:30,
  temporarily behind the building as of Aug 2026); Radicle — 2025, 103 Chatham
  Street (1921 De Mel Building, coffee bar + gallery, 7:00–18:00)** — Grind/
  Seed/Radicle Google and Instagram profiles, press coverage 2025–2026.
- **Worldworthy 100 Coffee Houses 2026** — Worldworthy list (2026).
- **Instagram @thegrindlk 23.7K followers; @seedcafesl; @radiclespecialtycoffee** —
  Instagram profiles, Dec 2026.
- **Press quotes used on the table and in the clippings** — Condé Nast Traveller
  Middle East, Lydia Swinscoe, July 2026; Barista Magazine, Tanya Nanetti,
  17 Dec 2026.

The 3D scene invents no business facts: its painted notes, tags and board repeat
only the verified facts above. If you publish an official version, re-check these
with the business first.

---

## Credits & licenses

- **Design & build:** concept sample created with the `refero-design` workflow
  (see `DESIGN-NOTES.md`). Original code, layout and 3D scene.
- **3D:** all seven tabletop pieces, the table, the light rig, the steam and the
  canvas-painted textures are original code in `assets/js/scene-*.js`. Three.js
  r170 is vendored under the MIT license (`assets/js/vendor/THREE-LICENSE.txt`).
- **Photography:** three placeholder stock photos from Pexels, free for commercial
  use, no attribution required — credited in `assets/img/CREDITS.md`. Not Grind's
  premises, staff, food or drinks.
- **Fallback poster:** `assets/img/table-poster.jpg` is a rendered frame of the
  code-built table, original to this sample — not a photograph.
- **Fonts:** Bricolage Grotesque, Archivo, Fraunces and Caveat under the SIL Open
  Font License; self-hosted in `assets/fonts/` (sources in `tools/fetch_fonts.py`).
- **Brand names and trademarks** (Grind, Seed Café, Radicle, Instagram, Facebook,
  Google Maps, Pexels) belong to their respective owners. This is an unaffiliated
  concept sample.

## QA status

Final runs on 18 Dec 2026, on the shipped code after the loading/performance
pass — root causes, fixes and measurements are in `DESIGN-NOTES.md` §7:

- **`tools/qa_3d.py` — 135 / 135 checks pass**, 0 page errors, 0 console errors,
  0 failed requests (`tools/qa-3d-report.json`). Covers desktop 1440, mobile 390,
  widths 1280 / 1024 / 980 / 768 / 600 / 390 / 320, all seven anchors (fitted to
  each piece's projected silhouette, clear of the drag hint), drag / inertia /
  tilt, menu filters (24 → 7 / 10 / 2 / 3 / 24), jump links, scrollspy,
  mobile-nav focus trap, reduced motion, no-JS, no-WebGL, content truth, map
  embed, previews.
- **`tools/qa_time_mocks.py` — 5 / 5 time-of-day cases, 30 / 30 state checks**,
  0 errors (`tools/time-mocks-report.json`). At 00:30 and 06:45 nothing is open
  and no steam shows; at 07:30 all three houses steam (27/27 cup sprites, 3/3
  warm lights); at 17:45 Grind + Radicle steam (18/27, 2/3); at 19:30 only Grind
  steams (9/27, 1/3). Status text agrees in every case.

**Loading & transitions** (real GPU, Intel UHD Graphics, headless Chrome,
1440×900, DPR 1): cold `stage-ready` 1.31 s (was 2.84 s), warm 0.72 s (was
1.29 s); DOMContentLoaded 0.25 s cold / 0.25 s warm (was 2.75 s / 1.10 s); the
2,314 ms cold / 692 ms warm long task is gone (largest remaining task 288 ms,
renderer creation); all 16 shader programs link before the first visible frame;
scrolling all seven chapters logs 0 long tasks with frame gaps ≤ 15.7 ms; pieces
settle in over 0.56 s on entry (`enterP` 0.21–0.24 → 1, `y` → 0.004).

Evidence: `screenshots/preview-desktop.png`, `screenshots/preview-mobile.png`,
`screenshots/preview-dusk-houses.png`, `screenshots/qa/` (including
`qa_time_*.png`) and the two JSON reports. Tooling notes and the full QA log are
in `DESIGN-NOTES.md` §7.
