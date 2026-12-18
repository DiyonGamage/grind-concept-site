# Grind — Design Notes (3D edition, "The Living Table")

Concept website sample for **Grind** (speciality coffee bar & eatery, Access Towers 2,
Dawson Street, Colombo 02), built with the `refero-design` skill (installed from
`referodesign/refero_skill`).

Refero MCP tools were **not** connected in this environment (`search` for refero tools
returned 0 items), so the skill's offline path was used: bundled craft references +
live research on the brand, with the same reference-lock → decision-ledger → build →
visual-QA workflow.

This file covers the **3D edition**. The paper edition's rationale is kept untouched
at `sites/grind-paper/DESIGN-NOTES.md` as the rollback and as a record of the first
direction.

---

## 1. Brief

The paper edition's brief (kept, still true):

```text
Designing a single-page concept website for Grind (and its two sister houses, Seed Café
and Radicle), for Colombo diners and visitors deciding where to eat and drink today.
Goal: make Grind feel like the established, beloved original it is — and make menu,
hours, location and the no-Wi-Fi policy obvious within seconds.
Tone: crisp, warm, editorial; confident, not cute; a daily paper you'd actually read.
Main objection/risk: "another coffee shop" — overcome with press, review volume, the
2018 origin story and a menu with real prices.
Must remember: "The Daily Grind" — a contemporary coffee-bar broadsheet whose front
page is Grind's nameplate, with the Matcha Report as the inside feature.
Constraints: static HTML/CSS/JS, self-hosted fonts, Pexels placeholder photography,
only verified facts (no invented emails, prices or offerings).
```

The 3D addendum (the user's follow-up request):

```text
"cant u make the site a 3d one and a one thatfeels alive human and like feel of human designed"

In English: rebuild the sample as an immersive 3D site that feels alive, hand-made and
human-designed — not a template, not a tech demo — while keeping the paper's
readability, verified facts and concept-sample disclosure.
```

Constraints carried into the 3D work: no paid services or API keys; Three.js vendored
locally (MIT); Caveat self-hosted (OFL); the existing Pexels stand-ins remain
placeholder stock; the 3D scene may not carry facts that aren't in the verified
sources; no-JS and no-WebGL visitors must still get the full page.

---

## 2. Research summary

- **Styles reviewed:** the paper edition's research still stands (bundled craft
  references for typography, colour, motion, icons, craft-details, copywriting,
  anti-AI-slop, plus live brand research: Grind's Google profile, Condé Nast
  Traveller Middle East Jul 2026, Barista Magazine Dec 2025/Dec 2026, Worldworthy
  100 2026, malanka.org printed-board transcription Jul 2026, spiceup.lk menu page,
  Instagram profiles).
- **What the brand gave the 3D edition:** the room itself — pale sage-green counter,
  oak, terracotta sofa, floor-to-ceiling glass, staff in green tees; a printed board
  with prices; a counter card that says "No laptops during busy hours & no Wi-Fi
  available. Unplug & unwind."; matcha kept chilled, whisked to order with a bamboo
  chasen; "seven exciting matcha blends" (Condé Nast); three houses, three rooms,
  all open at 7 am, only Grind open into the evening.
- **What "human" looked like in reference (editorial craft, not screenshots):**
  still-life tabletop photography with real objects cropped into a column; paper
  ephemera (taped sheets, torn notes, paper tags, press clippings); handwriting in the
  margins; tactile surfaces with seams, grains, fingerprints of making (weave,
  ceramic speckle, brass, wax). The design decision was to build those objects in
  code instead of borrowing more stock photos.
- **What "alive" looked like:** Colombo's real clock driving light and opening
  states, steam that only rises where coffee is actually being served, and pieces you
  can pick up and turn.
- **Screens/patterns reviewed offline:** fixed-canvas "stage" behind scrolling
  editorial content; per-section drop zones; drag-to-spin objects; scroll-driven
  chapters; fallback posters for WebGL; reduced-motion switches.

### Visual direction

- **Primary foundation:** the editorial broadsheet of the paper edition stays
  exactly as it was — Bricolage Grotesque nameplate, folio line, hairline column
  rules, numbered dispatches, dotted-leader price lists, deep-green Matcha Report
  well, milk-white stock.
- **New layer — "The Living Table":** a limed-oak tabletop fills the viewport behind
  the paper. Each chapter's paper sheets sit on it; in a reserved column a 3D still
  life is laid on the table, anchored to that chapter's drop zone.
- **Signature traits of the 3D layer:** matte, tactile materials (limed oak, woven
  placemat, speckled ceramic, walnut, linen, kraft paper, brass, wax); soft
  directional daylight with real shadows and a slow breathing camera; canvas-painted
  copy in the scene (handwritten notes in Caveat, a paper menu, tags, clippings, a
  street map, a wax seal); one piece per chapter, never a grid of icons.
- **Borrowed detail (brand research):** the written artefacts of the counter — the
  printed board, the counter card, the paper tag, the taped press clipping, the folded
  street map — become the 3D objects instead of generic coffee-shop props.
- **Rejected:** default Three.js demo looks (glowing cubes, sci-fi grid, chrome
  orbs), glassmorphism/floating UI cards, neon gradient backdrops, particle clouds,
  drag-to-explore product viewers, external `.glb` models or CDN textures, any 3D
  object that carries information not present in the HTML, 3D that blocks reading.

## 3. Reference lock

```text
Primary reference/direction: contemporary coffee-bar broadsheet on a living tabletop
  ("The Daily Grind" + "The Living Table").
Preserve (paper): milk-white stock + ink type; nameplate masthead with folio line;
  hairline/double rules; full-bleed deep-green Matcha Report well; dotted-leader
  price lists; numbered sections; radius <= 2px on paper; brochure sheets with tape.
Preserve (new): 3D stage is aria-hidden decoration, never the only home of a fact.
New for 3D: limed-oak table (#C8AE8A grain base) under a fixed canvas; one 3D piece per
  chapter anchored to a per-chapter drop zone; seven pieces only; soft daylight,
  ACES tone mapping, PCF soft shadows; palette of materials — ceramic green/speckled
  cream, matcha green, walnut, brass #C89A4E, kraft #B68F63, ink #1C1612, terracotta
  #C25B36/#A1441F, sage linen; handwritten Caveat notes on the table only.
Borrow only: the room's palette and the counter's paper artefacts; the "plates"
  concept is reduced to 3 small editorial photos (cake, latte-art inset, the bar).
Role rules: 3D copy repeats verified facts only (menu board 11 of 24 prices with its
  "24 things" stamp; house tags with hours; verified press quotes; map labels incl.
  Park Street Mews and Gangaramaya; seal text "GRIND · SPECIALITY COFFEE BAR &
  EATERY" / "ACCESS TOWERS 2 · COLOMBO 02 · EST. 2018" / "SINCE 2018").
Media strategy: 3D still lifes and the poster are original code output; the three
  remaining photos are Pexels stand-ins with "Stand-in photograph" captions and the
  footer disclosure; four further Pexels files from the paper edition are retained
  but unused.
Reject: generic Three.js demo aesthetics; glass cards; neon gradients; stock-photo
  hero; motion that ignores prefers-reduced-motion; 3D that hides content without JS
  or WebGL; facts, prices or hours invented for the scene.
Token commitments (paper, unchanged):
  --milk #F5F1E8  --paper #FBF9F4  --ink #1C1612  --ink-soft #5B534B
  --green #1F4A32  --sage #D7E0CB  --leaf #A9C388
  --terracotta #C25B36 (deco/large only)  --terracotta-ink #A1441F (small text/seal)
  --open #236B43
Type: Bricolage Grotesque 200-800 (display, variable width), Archivo 400-800 (body/UI),
  Fraunces 300-700 italic + roman (quotes only), Caveat 400-700 (handwritten notes on
  paper and in the 3D scene). All self-hosted woff2, OFL.
Scene (in code): Three.js r170 (MIT, vendored); WebGL2 renderer antialias, pixel ratio
  <= 2; ACESFilmic, exposure 0.93-1.06 from the time rig; PCFSoftShadowMap; fog #E9DFCE
  (15-34); fov 36/33.5/31.5/30 by aspect; camera base (0, 6.4, 9.8) target (0, 0.45, 0);
  64x64 oak table; 150 dust motes.
```

### Visual target gate

```text
Build target: this reference lock (direct build).
What must not drift: the paper is still the page — every fact, price, link and
  disclosure readable without the scene; the table is one quiet room, not a demo reel;
  pieces are matte, tactile and few; light follows Colombo; steam follows opening
  hours; dropping WebGL loses nothing but the liveliness.
```

---

## 4. Decision ledger

| # | Decision | Source | Source rule / role | Why |
|---|----------|--------|--------------------|-----|
| 1 | Keep the paper edition intact; rebuild the sample as "The Living Table" behind/around the same broadsheet | User follow-up brief + refero workflow | Iteration, not replacement of the brief | Preserves everything already verified while answering the "3D, alive, human" request; `sites/grind-paper/` stays as rollback |
| 2 | Fixed full-viewport WebGL canvas (`.stage-canvas`) behind the page; chapter content sits in front on paper sheets | Stage + scroll-editorial pattern | Scene is one continuous room; the page scrolls over it | A per-section canvas would be seven contexts and seven light rigs; one canvas keeps light, fog and dust continuous and cheap |
| 3 | One 3D still life per chapter, anchored to a per-chapter transparent drop zone (`.stage-grab`, `data-grab` 0–6) | Product pattern | Each chapter "drops" its object on the table under its column | Lets every section feel alive without competing with its text; mobile stacks the stage above the panel |
| 4 | Anchor every piece by its **true projected footprint**: builders measure 8 corners of every mesh's own geometry bbox at build; `anchorAll()` projects them, scales `min(1, maxW/b.w, maxH/b.h)` (clamped >= 0.12), recentres in two passes every frame | Craft fix after phantom box corners | Fit to silhouette, not to an axis-aligned box nobody sees | Prevents pieces clipping the column edge or sitting under the drag hint; handles 320–1440 px and rotated geometry without per-breakpoint magic numbers |
| 5 | Hint-safe fit zone: `zoneTop = top + 6` (narrow +2), `zoneH = height - hintH(38/36) - 16/8`; `maxW = 1.06 w` (`0.94 w` below 980 px); visible only when grab rect > 12 px and within 150 px of viewport | Craft fix + QA | The hint is part of the zone, not an overlay to hide | The "Drag…" hint never covers a piece; off-screen pieces cost nothing |
| 6 | Drag model: pointer events + pointer capture on the drop zone; horizontal drag spins (`dx * 0.0125`, `0.006` reduced), vertical drag tilts only where `tiltAllowed` (`±0.15/0.235` rad, `dy * 0.004`), tilt lifts the piece `|sin(tilt)| * tiltReach`, release leaves clamped inertia (`vel ±0.24`, decay `exp(-6 dt)`) | Motion craft | One gesture, physical consequences, no scroll hijack | Pieces feel picked up rather than rotated by a slider; spin still works on touch; keyboard/scroll navigation untouched |
| 7 | Visit piece is flat (`tiltAllowed: false`, `tiltReach: 0`): only the seal spins and the map pin bobs | Object logic | A folded street map doesn't lift like a cup | Keeps the map legible and the pin as the attention point |
| 8 | Colombo light rig: ten keyframes `RIG_KEYS` at 0, 5, 6.5, 9, 12.5, 15.5, 17.7, 19.2, 21.5, 24 h driving background, fog, hemisphere, key, fill, exposure, environment intensity, dust, night factor; computed from `new Date(now + 330 min)` + UTC getters; refresh every 20 s and on `visibilitychange` | Brand research (Colombo) + "alive" brief | Real local time, no API, no timezone dependency | Dawn, bright noon, golden hour, dusk and night all read; works offline; falls back gracefully if `Intl` is unavailable |
| 9 | Steam is tied to opening states, not decoration: hero cup + V60 steam when Grind is open (7:00–22:00); each house cup steams only while its house is open (Seed 7:00–17:30, Radicle 7:00–18:00); steam hidden at strength <= 0.02 | Brand hours + brief | Scene states repeat verified facts | "Only Grind stays open late" becomes visible: at 19:30 only Grind's steam rises |
| 10 | Three house cups, three tags (name + hours painted on canvas tags), a warm point light `0xFFB168` that comes on with night × open | Brand research | Each house keeps its own identity and hours | One chapter explains the family at a glance without a second page |
| 11 | Paper menu on a walnut board is a **selection**: 11 of the 24 verified prices, stamp "24 things, all day", subtitle "Eleven from the full list of twenty-four." | Copy accuracy constraint | Never imply the board shows everything | Makes the still life legible at texture size while staying honest; full 24 items remain in the HTML menu |
| 12 | "Human" details are physical and editorial: taped paper sheets on the pages, braided woven placemat, coffee-ring stain (hero), stray beans, misplaced ice cube, terracotta pencil, two tape strips per clipping, brass weight, wax seal, and Caveat handwritten notes ("good morning, Colombo.", "whisked after you order.", "ask what's pouring today.", "Union Place, October 2018.", "word travels from Colombo.", "Dawson Street, ground floor.") | Reference craft + brand voice | Handwriting in the margins, not in the headline; notes are editorial, not new facts | Gives the table a person's hand without pretending to be Grind's own copy; keeps the broadsheet typography intact |
| 13 | Procedural textures only: `woodTexture`, `clothTexture`, `wovenTexture`, `ceramicTexture`, `radialTexture`, `steamTexture`, `envTexture`, `paperGrain` in `scene-kit.js`; drinks, notes, menu, seal, map, tags, clippings painted to canvas at runtime with seeded `mulberry` randomness | Constraints: no paid assets, no CDN | Everything original and local; stable grain between loads | No external models, textures or fonts; total site stays under 3 MB; editable copy in plain JS |
| 14 | Three.js r170 vendored (`assets/js/vendor/three.module.min.js` + MIT license); eight ES modules split kit / parts / textures / models a-b-c / scene | Engineering constraint | No build step, no bundler, no import map needed | Runs from any static host; modules load only when the page does; `scene.js` boots only after fonts are ready (2.4 s cap) |
| 15 | Poster fallback `assets/img/table-poster.jpg` under the canvas: always `opacity: 1`; canvas fades in and covers it when WebGL is live; `no-webgl` / `no-js` hides the canvas; `webglcontextlost` adds `no-webgl` | Progressive enhancement | Content and a still table exist before, without, or after WebGL | Also keeps reduced-bandwidth and no-JS visitors whole; swap-in is a fade, not a flash |
| 16 | Poster is generated from the live scene by `tools/make_poster.py` hiding chrome with `visibility: hidden` (never `display: none`, which zeroes grab rects and would hide every piece) | Tooling discovery | Capture the table, not the page | Honest fallback that matches the scene; note added to `CREDITS.md` that it is not a photograph |
| 17 | Press clippings sit clear of the runner: sheets at `y 0.072` (was 0.058), tape at `y 0.016` (was 0.033); runner top at 0.052 | Build bug fix | No coplanar grazing (z-fighting) | Clippings visibly float on the dark cloth with their tape; close-ups stay clean |
| 18 | Menu page curl is animated subtly (`0.46 + sin` on the corner lift); press sheets bob ±0.005 and yaw ±0.016; matcha foam turns slowly; pin bobs | "Alive" brief + motion craft | Tiny idle motion, never enough to distract reading | The table breathes even when untouched; all of it stops under reduced motion |
| 19 | Drag zones sit in flow in their own column; below 980 px the stage column moves above the panel with `height: clamp(300px, 42vh, 390px)`; at <= 476 px `clamp(280px, 40vh, 360px)`; hints at the bottom edge | Responsive QA | One readable column on phones, stage first | Gives the table room on phones without pushing the headline too far down; fixes the 390/320 crowding found in early screenshots |
| 20 | Reduced motion (`prefers-reduced-motion`): camera stops breathing, dust/idle spin/curl/sheet bob/pin bob stop, CSS animations off, inertia off, drag step halved (0.006) and still turns one step at a time | Accessibility | Motion is optional; the table still turns when asked | Keeps the scene usable for motion-sensitive visitors; QA confirms static camera and no coast |
| 21 | No-JS: the page stays readable and the poster shows; `.stage-grab` hidden, all 24 menu items shown, static status text stays | Progressive enhancement | Every fact in HTML | Menu filters, clock and table are enhancements only |
| 22 | Fonts: added Caveat to the self-hosted set (fetched by `tools/fetch_fonts.py`, preloaded, OFL); `scene.js` waits for Caveat, Bricolage, Archivo, Fraunces before painting textures | Typography craft | Handwriting needs a real hand; canvas text needs loaded faces | Notes and board look the same on every OS; no fallback-script lottery |
| 23 | Pexels stand-ins reduced to three editorial uses (story bar plate, carrot cake, latte-art inset); hero/matcha/pour plates replaced by 3D pieces; unused files retained | Asset honesty | Don't keep stock where code now does the job better | Fewer borrowed photos, more original work; `CREDITS.md` says exactly which are used |
| 24 | Copy and disclosure updated: colophon names all four typefaces, says the 3D tabletop is set live from code and is a concept illustration, not Grind's room; footer disclosure "3D scene & placeholder photography set for this sample"; stage hint "A live 3D table · light follows Colombo" and "A tabletop set in code, not a photograph." | Honesty constraint | The 3D scene must be disclosed like the stock photos | Keeps the sales sample truthful: original illustration, unaffiliated, placeholder photos |
| 25 | Dead v1 `.reveal` CSS/JS removed after the first passing QA run; final QA re-run on the shipped script | Code hygiene | No unused selectors shipped | Smaller CSS/JS, no behavioural change; 135/135 re-verified after removal |
| 26 | Boot waits for the first paint (`whenPainted()`: DOMContentLoaded → rAF → `setTimeout 0`) so the poster and "Setting the table…" chip show immediately; fonts start loading in parallel with renderer/environment setup and are awaited only before pieces are built; `await yieldMain()` after renderer creation, after the PMREM environment and between piece builds | Performance fix | First paint is cheap; the loading chip keeps animating while the stage builds in slices | DCL dropped from ~2.75 s to ~0.23 s cold on the test GPU; the remaining long tasks are renderer creation and PMREM setup |
| 27 | `renderer.debug.checkShaderErrors = false` on the production renderer | Performance fix (root cause 1) | Three's default diagnostics call `gl.getProgramInfoLog`/`getShaderInfoLog` on every program's first use, blocking the main thread until the driver finishes linking | Removed 18 synchronous info-log round-trips (~569 ms measured on Intel UHD); QA renders every chapter on SwiftShader, so a broken shader still fails the suite |
| 28 | Each piece is built in its own slice and `renderer.compileAsync(scene, camera)` starts linking immediately (`KHR_parallel_shader_compile` where available), overlapping driver compile with the remaining builds; `linkShadowDepths()` gives alpha-tested / alpha-mapped / displaced casters an explicit `MeshDepthMaterial` and pre-links it in a tiny off-screen target with matching light counts | Performance fix (root cause 2) | Three lazily creates an alpha-tested depth material for piece 3's pressed leaves during the first shadow pass; its first use blocked `getProgramParameter(LINK_STATUS)` for ~216–227 ms | All 16 programs are linked before the first visible frame; scrolling never waits on a lazy program link; falls back with a warning if the depth pre-link fails |
| 29 | Hidden per-piece warm-up (`warmScene()`): each piece alone, tiny (`scale 0.01`) at the table centre under the opaque environment, rendered once while the canvas is still opacity 0, yielding between pieces; then all roots hide, `anchorAll()` and the real first frame run | Performance fix | Uploads vertex buffers and textures off-screen in 7–20 ms slices instead of on a piece's first scroll appearance | Counters measured at 7–20 ms per piece; a one-shot/removed warm-up produced scroll frame gaps up to ~74 ms; with it, a full scroll pass had no long tasks and frame gaps ≤ ~15.5 ms |
| 30 | Settle-in on entering view: `ENTER_MS = 560`, `ENTER_RISE = 0.22`, `ENTER_SCALE = 0.93`, progress on the wall clock (`now - enterT0`, cubic ease-out), skipped under reduced motion; the initial on-load view uses `enterT0 = -1e9` so the canvas fade-in shows pieces already settled | Motion polish | A slow frame must not stretch a transition; the first view is the poster → canvas cross-fade | Chapter entries feel hand-placed, never laggy; `prefers-reduced-motion` snaps straight to the settled pose |
| 31 | Adaptive pixel ratio: start at `min(devicePixelRatio, 2)`; after a 90-frame grace period, average 48 frames and when the mean exceeds 26 ms step `activeDpr` down by 0.25 (never below 1), pausing 48 frames; reset on resize/visibility change | Performance safety net | Weak GPUs trade sharpness for fluidity; QA runs at DPR 1 so it never triggers there | Keeps drag and scroll responsive on low-power machines; a half-second hitch (>250 ms frame) is ignored so tab switches do not downscale |

---

## 5. Asset lock

| Slot | File | Source | Role |
|------|------|--------|------|
| Story plate 05 | `assets/img/room-windows.jpg` | Pexels 16052391 (efnanyll) | Oak espresso bar with tall windows |
| Menu aside plate 04 | `assets/img/carrot-cake.jpg` | Pexels 7451885 | Carrot cake slice on stoneware |
| "First time?" inset | `assets/img/latte-art.jpg` | Pexels 6205784 (Tim Douglas) | Hands holding a latte-art cup |
| Unused, retained | `hero-cafe.jpg`, `matcha-tall.jpg`, `matcha-sun.jpg`, `milk-pour.jpg` | Pexels (see `CREDITS.md`) | Kept from the paper edition, not referenced by the 3D page |
| Fallback poster | `assets/img/table-poster.jpg` | Original code render (`tools/make_poster.py`) | 1440×900 frame of the 3D hero table; **not a photograph** |
| Tabletop pieces | `assets/js/scene-*.js` | Original code | Seven still lifes, painted textures, steam, light rig |
| Fonts | `assets/fonts/*.woff2` | Google Fonts, OFL | Bricolage Grotesque, Archivo, Fraunces (normal + italic), Caveat |
| 3D engine | `assets/js/vendor/three.module.min.js` | Three.js r170, MIT | WebGL renderer/scene graph; license beside it |

All Pexels photos are free for commercial use under the Pexels license (no attribution
required; credited anyway). Every photo caption says "Stand-in photograph"; the footer
states that photography is placeholder and the 3D tabletop is a concept illustration.

---

## 6. Anti-AI-slop check

- No glow, neon, chrome or sci-fi grids; no floating glass UI; no gradient text.
- No rounded card grid (paper radius <= 2 px; the 3D pieces are physical objects, not
  cards); no indigo/violet.
- No generic stock hero; the hero is an original code-built still life, and only three
  small Pexels plates remain, each captioned.
- No invented facts: every price, hour, quote and label painted into the scene is in
  `README.md` → Facts & sources; the menu board states it is 11 of 24; the notes are
  editorial and do not add claims.
- No fake interactivity: dragging turns real geometry with inertia; the hint text
  names what actually happens; the table carries `aria-hidden`.
- No motion by default for those who ask not to have it; no content that depends on
  WebGL, JavaScript or a hover.
- One h1; one deep-green feature well; one seal motif; one table — not seven
  competing scenes.

---

## 7. Visual QA

Final run — 18 Dec 2026, on the shipped code after the loading/performance pass
(see "Loading & performance pass" below). Served locally at
`http://127.0.0.1:4173/` and driven with Playwright + system Chrome (headless,
SwiftShader software WebGL). All scripts ship in `sites/grind/tools/`; raw
results are in `tools/qa-3d-report.json` and `tools/time-mocks-report.json`;
screenshots are in `screenshots/` and `screenshots/qa/`.

### Loading & performance pass (real GPU)

The user reported that the 3D models seemed to lag while loading and
transitioning. Measured on the QA machine's real GPU (Intel UHD Graphics,
Chrome headless `--headless=new --enable-gpu --use-angle=d3d11
--ignore-gpu-blocklist --enable-webgl`, 1440×900 at DPR 1 unless noted, page
served from `http://127.0.0.1:4173/`; cold = first page in a fresh browser,
warm = second page in the same browser):

| Measure | Before (original build) | After (shipped build) |
|---|---|---|
| Cold: DOMContentLoaded | 2.75 s | 0.25 s |
| Cold: `stage-ready` | 2.84 s | 1.31 s (`fullyBuilt` 1.31 s) |
| Warm: DOMContentLoaded | 1.10 s | 0.25 s |
| Warm: `stage-ready` | 1.29 s | 0.72 s (`fullyBuilt` 0.72 s) |
| Warm at DPR 2 (2880×1800 canvas) | — | 0.28 s → 0.80 s |
| Longest main-thread task during load | 2,314 ms cold · 692 ms warm | 288 ms cold (renderer creation; also 123 ms parse, 98 ms PMREM) · 130 ms warm; no task over 0.3 s |
| First `renderer.render` | blocked 1.35 s cold · 0.31 s warm while programs linked | hidden warm-up slices 7–20 ms each (76 ms for all seven); first visible frame negligible |
| Shader programs | 15 after boot; the 16th (alpha-tested shadow depth for piece 3's pressed leaves) linked lazily on its first shadow pass, blocking `LINK_STATUS` for 216–227 ms | 16 linked before the first visible frame; still 16 after scrolling all seven chapters |
| Scroll through all 7 chapters | later pieces hitched on first appearance | 0 long tasks; largest frame gap 15.7 ms; entering pieces eased `enterP` 0.21–0.24 → 1.0 and settled at `y 0.004` |

**Root causes found with WebGL call instrumentation:**

1. **`renderer.debug.checkShaderErrors` is `true` by default in Three.js.** On
   each program's first use Three calls `gl.getProgramInfoLog` (plus both shader
   info logs) to format diagnostics. That call blocks until the driver finishes
   linking, so the warm-up spent ~569 ms across 18 synchronous info-log
   round-trips on the main thread. Fix: `renderer.debug.checkShaderErrors = false`
   on the production renderer. Boot links every program through `compileAsync`
   and QA renders every chapter on SwiftShader, so real shader errors would
   still fail the suite.
2. **A lazily created shadow-depth program.** Three gives an alpha-tested,
   double-sided caster (the pressed leaves on piece 3) a cached
   `MeshDepthMaterial` the first time the shadow pass sees it. Every other
   program linked in the background under `KHR_parallel_shader_compile`, but
   that first use blocked on `getProgramParameter(LINK_STATUS)` for
   216–227 ms. Fix: `linkShadowDepths()` assigns such casters an explicit
   `MeshDepthMaterial` (`RGBADepthPacking`, map/alphaMap/alphaTest/side) and
   links it through `compileAsync` against a 4×4 off-screen target while the
   scene builds.

**What the boot does now** (`assets/js/scene.js`): waits for first paint
(`whenPainted()`) so the poster and loading chip show immediately; starts the
font loads alongside renderer/PMREM setup; yields between setup steps; builds
each of the seven pieces in its own slice and starts `compileAsync` as soon as
the piece is built so driver linking overlaps the remaining builds; runs
`linkShadowDepths()`; waits for all compiles; then `warmScene()` draws each
piece once, tiny and alone at the table centre, in 7–20 ms slices while the
canvas is still transparent, uploading its buffers, textures and texture units.
Only then do `anchorAll()`, the real first frame and the `stage-ready` class
(0.9 s canvas fade-in over the poster) happen. A trial without the hidden
warm-up produced first-scroll frame gaps up to ~74 ms, so the per-piece warm-up
was kept. If the depth pre-link ever fails it logs a warning and continues.

Transitions: pieces settle in on entering view (`ENTER_MS = 560`, rise 0.22,
start scale 0.93, wall-clock progress `now - enterT0`, cubic ease-out; skipped
under reduced motion; the initial on-load view is already settled so only the
canvas fades in over the poster). Slow machines get a smaller drawing buffer:
after a 90-frame grace period, if the 48-frame average frame time exceeds
26 ms, DPR steps down by 0.25 (not below 1), pausing 48 frames between steps;
resize/visibility resets it.

Scroll probe (`grind3d_scroll_probe.py`, real GPU): scrolling to all seven
chapters after load logged zero long tasks and no `update` call over 2 ms; the
only `render` over 4 ms was 4.5 ms on entering `story`; the program count
stayed at 16 from boot through `visit`. The final real-GPU probe run (after the
debug marks were removed from `scene.js`) reproduced these figures: cold
0.25 s / 1.31 s, warm 0.25 s / 0.72 s, zero long tasks during the scroll pass,
largest frame gap 15.7 ms.

Note (QA tooling, not a site bug): under SwiftShader the canvas fade advances
with rendered frames and the first frame after `stage-ready` took ~8 s, so the
first post-optimisation run caught the fade at 0.33 opacity with the old fixed
900 ms sleep. `qa_3d.py`'s `wait_ready` now waits for computed canvas opacity
to reach 1 after `stage-ready`; on the real GPU frames are ~16 ms and the fade
finishes in 0.9 s.

### What was tested and the evidence

| Check | Result |
|---|---|
| Static server | HTTP 200 at `http://127.0.0.1:4173/` |
| Stage API + geometry | `window.__grindStage` present; 7 pieces; every piece has a measured corner cloud: 160 / 504 / 160 / 472 / 176 / 152 / 144 projected points |
| Renderer | WebGL2 live at 1440×900, canvas backing store 1440×900, pixel ratio 1; canvas computed opacity 1 above the poster |
| Fonts | Bricolage Grotesque, Archivo, Caveat and Fraunces all `document.fonts.check(...) === true`, `document.fonts.status === "loaded"` |
| Fallback poster | `table-poster.jpg` loaded at 1440×900, opacity 1 behind the canvas |
| Desktop anchors (1440×900) + scrollspy | All 7 pieces visible and fitted inside their drop zones and clear of the hint: scales hello 0.762, matcha 0.96, menu 0.831, story 0.675, houses 0.727, press 0.953, visit 0.9; scrollspy marks matcha, menu, story, houses, press, visit |
| Mobile anchors (390×844) + scrollspy | All 7 pieces visible and fitted: scales hello 0.81, matcha 0.991, menu 1, story 0.965, houses 0.966, press 1, visit 0.919; scrollspy marks every section |
| Drag / inertia / tilt (hero) | `is-dragging` set on pointerdown; 130 px horizontal drag spins cup (spin 1.625, rot 1.652) and tilts/lifts it (tilt 0.128, y 0.164); class clears on pointerup; inertia coasts (2.391 → 2.633); tilt settles back (0.0082) and piece returns to the table (y 0.0142) |
| Menu filters | All 24 → Coffee 7 → Matcha & hojicha 10 → Kitchen 2 → Bakery 3 → All 24, with live count string and `aria-pressed` each time |
| Jump link + skip link | "Read the Matcha Report" lands `#matcha` at top 90.375 px (= 90 px scroll-padding); skip link targets `#main` |
| Content truth | h1 intact; 24 menu items with verified names/prices (Espresso 850, Flat white 950, Raspberry matcha 1,750, Barramundi bowl 3,100, Carrot cake 1,200, …); call/Instagram/Facebook/directions links only, 0 `mailto:`, 0 forms; 14 `target="_blank"` links all `rel="noopener"`; concept + 3D + placeholder-photo disclosures present; verified press quotes, founder quote, sister-house facts (60 Horton Place, 103 Chatham Street, Elsmere, De Mel) present |
| Map | Iframe title + keyless `output=embed` src; Google Maps frame attached |
| Images | Every `<img>` in use decodes (`naturalWidth > 0`) |
| Time mock 00:30 Colombo | Closed everywhere; status bar "Closed — opens 7:00", pill "Closed", houses "Closed · opens 7:00"; night 1.0, bg `#261f1a` |
| Time mock 19:30 Colombo | Only Grind open ("Open now — until 22:00"); Seed and Radicle "Closed · opens 7:00"; night 0.84, bg `#6a5042` |
| Reduced motion | Media query detected by CSS + scene; camera static at (0, 6.4, 9.8) over 1.1 s; CSS animations `none`; drag of 100 px turns cup exactly 0.6 rad with no coast (`vel 0`, after 0.6) |
| Mobile nav (390, touch) | Opens with `.is-open`, focus on close button, `aria-expanded=true`; Shift+Tab wraps to last link, Tab wraps to close; Escape closes, restores `aria-expanded=false` and focus on `#nav-toggle`; link click closes and lands `#menu` at 89.97 px |
| No horizontal overflow | 1280, 1024, 980, 768, 600, 390, 320 px: `scrollWidth == innerWidth`, zero protruding elements |
| No-JS | `no-js` class kept; canvas `display:none`; poster opacity 1 and decoded; drag zones `display:none`; 24 menu items visible; count "Showing all 24 items"; hero copy intact |
| No-WebGL | `js no-webgl`, no `stage-ready`; canvas `display:none`; poster opacity 1; loading chip opacity 0; drag zones `pointer-events:none`; hero copy intact; no page errors |
| Console / network | Desktop and mobile: 0 page errors, 0 console errors, 0 failed requests, 0 responses >= 400 |
| Final previews | `screenshots/preview-desktop.png` (1440×900) and `screenshots/preview-mobile.png` (390×844) captured at a frozen 09:30 Colombo |

**Summary: 135 checks, 135 pass, 0 fail** (`tools/qa-3d-report.json`).

### Time-of-day checks and captures (`tools/qa_time_mocks.py`)

Each case freezes `Date()` to a UTC instant (= Colombo wall-clock) and reads the
live rig, open states and status text. `scene.js` only ticks a piece's `update()`
while its root is on screen, so — like a visitor — the tool reads the hero cup at
the top of the page, clicks nothing, scrolls the story chapter on screen to read
the V60, then the "Three houses" chapter to read the cups and lights, capturing
the hero and houses views at 1440×900. A steam sprite counts as shown only when it
and every ancestor are visible (hidden puff groups keep their sprites' last
`material.opacity`).

| Case | Colombo | Light: bg, night, env | Open G·S·R | Steam sprites shown: hero / V60 / house cups | House lights | Captures (`.png`) |
|---|---|---|---|---|---|---|
| midnight | 00:30 | `#261f1a`, 1.0, 0.25 | – – – | 0/15 · 0/16 · 0/27 | 0/3 | `qa_time_midnight_hero`, `qa_time_midnight_houses` |
| dawn | 06:45 | `#caa27f`, 0.288, 0.43 | – – – | 0/15 · 0/16 · 0/27 | 0/3 | `qa_time_dawn_hero`, `qa_time_dawn_houses` |
| morning | 07:30 | `#d4b596`, 0.192, 0.46 | G S R | 15/15 · 16/16 · 27/27 | 3/3 | `qa_time_morning_hero`, `qa_time_morning_houses` |
| golden | 17:45 | `#d7aa81`, 0.172, 0.50 | G – R | 15/15 · 16/16 · 18/27 | 2/3 | `qa_time_golden_hero`, `qa_time_golden_houses` |
| dusk | 19:30 | `#6a5042`, 0.843, 0.39 | G – – | 15/15 · 16/16 · 9/27 | 1/3 | `qa_time_dusk_hero`, `qa_time_dusk_houses` |

Six automatic checks per case (30 in all, **5/5 cases pass**; full data in
`tools/time-mocks-report.json`): open state matches the clock; hero steam follows
Grind; V60 steam follows Grind; house cups steam only while their house is open
(9 sprites per cup: 27 / 18 / 9 / 0); the three warm point lights are visible and
lit only on open houses (night > 0.02); and the status pill and house statuses
agree. 0 page errors. `screenshots/preview-dusk-houses.png` is the 19:30
houses capture. A filtered run (`python qa_time_mocks.py dusk`) checks named
cases without overwriting the report.

**Tool correction during QA:** the first version of this tool read
`material.opacity` for every sprite on every piece immediately at scroll 0. That
was wrong twice over: hidden steam groups keep their sprites' last opacity, and
pieces off screen are not ticked until scrolled to — so the first report claimed
identical "steam" at 00:30 and 07:30, while the screenshots at the chapters were
right. The tool now counts only sprites visible through their whole ancestor
chain and reads each piece on screen. The scene code needed no change.

### Findings and resolutions during QA

1. **Press clippings grazed the charcoal runner** (z-fighting at grazing angles).
   Sheets lifted to `y 0.072`, tape lowered to `y 0.016`, runner top at `0.052`.
   Re-verified in the press anchor and close-up screenshots.
2. **Poster generation at first hid every piece.** Applying `display:none` to the
   page chrome also zeroed the drop-zone rectangles, so `anchorAll()` hid all seven
   pieces. Fixed by hiding chrome with `visibility:hidden` only — the canvas then
   shows the anchored hero cup. Documented in `tools/make_poster.py`.
3. **Anchoring by bounding box clipped or crowded the hint.** Pieces are now fitted
   by the projected corners of each mesh's own geometry (not one wrapper bbox), with
   the hint height subtracted from the zone. This produced the desktop/mobile scales
   in the table above (e.g. visit 0.9 on desktop, 0.919 at 390 px).
4. **Phones needed a stage-first layout.** Below 980 px the stage column moves above
   the panel and is height-capped (300–390 px; 280–360 px at <= 476 px) so the hero
   still shows headline and the drag hint; the fit logic then scales pieces to 0.81–
   1.0. 320 px was checked in the tour; 390 px is in the QA report.
5. **Mobile hero `is-open` timing.** The overlay adds `.is-open` on the second
   `requestAnimationFrame` so its transition runs; QA now waits for the class rather
   than a fixed delay.
6. **Dead v1 `.reveal` code** in `main.js` / `styles.css` (left from the paper
   edition; no element uses it) was removed after the first full pass, followed by
   the final full QA run recorded above.
7. **Credits drift.** `assets/img/CREDITS.md` and `README.md` now say exactly which
   three Pexels photos the 3D page uses and that the poster is a code render, not a
   photograph.
8. **Time-mock tool measured hidden sprites.** The first `qa_time_mocks.py` read
   `material.opacity` at scroll 0, so it reported stale values for hidden steam and
   for pieces not yet scrolled on screen. The tool now scrolls to each chapter and
   counts only sprites visible through their ancestor chain; the scene itself needed
   no change (the time-of-day checks were re-run: 5/5 cases, 30/30 state checks).
9. **Canvas fade vs. software frames.** After the loading/performance pass, the
   desktop run read the canvas at opacity 0.33 instead of 1. The poster → canvas
   fade is a 0.9 s CSS transition that advances with rendered frames; a temp
   probe showed the stage becoming ready at 6.76 s under SwiftShader and the
   next frame arriving ~8 s later, while on the real GPU frames are ~16 ms. Not a
   site bug: `qa_3d.py`'s `wait_ready()` now waits for computed canvas opacity
   ≥ 0.999 after `stage-ready` (a state predicate, like its other waits) before
   checking opacity or taking screenshots. The full suite was re-run after the
   tool fix.

### Tooling artifacts (not site bugs)

- **Software WebGL is slow.** Under SwiftShader the stage becomes ready in ~7 s
  and a 1440×900 frame can take seconds, so snapshots taken immediately after a
  programmatic scroll or nav click can read the previous frame. `qa_3d.py` waits
  on the stage frame counter (`wait_frame`), on state predicates, and (via
  `wait_ready`) on the canvas fade reaching computed opacity 1; the time-mock
  tool does the same.
- **Only one WebGL page at a time.** Parallel contexts starve each other under
  SwiftShader, so the QA scripts launch/close browsers between major stages.
- **Shader compile is slow in software.** Navigation waits use
  `domcontentloaded` + a 90 s timeout, then wait for the `stage-ready` class
  (the stage adds it after the first rendered frame). `make_poster.py` and
  `qa_time_mocks.py` follow the same pattern.
- **Canvas fade runs on frame time.** On the real GPU the 0.9 s poster → canvas
  fade finishes in 0.9 s; under SwiftShader the first frame after `stage-ready`
  took ~8 s, so the fixed 900 ms sleep used to catch the fade mid-way. `wait_ready`
  now waits for computed opacity ≥ 0.999 (QA-tool fix only, no site change).
- **Buffered logs.** Python's stdout redirected to a file stays empty until exit;
  judge a background QA run by its completion, not its log size.
- **Console noise.** The only console messages in a full run are Chrome/SwiftShader
  GPU-driver warnings ("GPU stall due to ReadPixels") produced by Playwright
  screenshot capture — not page errors; the report records them separately from
  `error`-level console output (which is zero).
- **Height caps are intentional.** The mobile stage column is short by design; the
  piece scale is the mechanism that fits it.

QA tooling summary: `tools/qa_3d.py` (135 checks, previews, report),
`tools/qa_time_mocks.py` (5 frozen times, 10 captures, report),
`tools/make_poster.py` (poster), `tools/fetch_fonts.py`, `tools/fetch_photos.py`.
Evidence images: `screenshots/qa/qa_desktop_hero.png`, `qa_1440_{hello, matcha,
menu, story, houses, press, visit}.png`, `qa_mobile_hero.png`, `qa_mobile_visit.png`,
`qa_mobile_nav.png`, `qa_reduced_hero.png`, `qa_nojs_1440.png`,
`qa_nowebgl_1440.png`, `qa_time_*.png`.
