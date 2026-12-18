"""Full QA for the Grind 3D concept site (sites/grind).

Covers: load + console + assets, fonts, WebGL stage, seven chapter anchors and
hint-safe fitting, drag/inertia/tilt, menu filters, jump links, scrollspy,
mobile nav focus trap, reduced motion, Colombo time mocks, no-JS and no-WebGL
fallbacks, width overflow, content truth checks, map embed, and final previews.

Run from the workspace root with a static server on http://127.0.0.1:4173/
serving sites/grind, e.g.:

    python -m http.server 4173 --directory sites/grind
    python sites/grind/tools/qa_3d.py

Writes screenshots to sites/grind/screenshots/ (previews, qa/) and a JSON
report to sites/grind/tools/qa-3d-report.json. Without a GPU the run takes
about 10-11 minutes (software WebGL renders at about 1 fps).
The time-of-day screenshots (qa_time_*.png) are made by tools/qa_time_mocks.py.
"""
import json
import tempfile
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4173/"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
SITE = Path(__file__).resolve().parent.parent
SHOTS = SITE / "screenshots"
QA_DIR = SHOTS / "qa"
TMP = Path(tempfile.gettempdir()) / "grind3d_qa"
for d in (SHOTS, QA_DIR, TMP):
    d.mkdir(parents=True, exist_ok=True)

SECTIONS = ["hello", "matcha", "menu", "story", "houses", "press", "visit"]
NAV_SECTIONS = SECTIONS[1:]

MOCK_JS = """
(() => {
  const FIXED = new Date(%s).getTime();
  const RealDate = Date;
  class MockDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(FIXED); else super(...a); }
    static now() { return FIXED; }
  }
  window.Date = MockDate;
})();
"""

NO_WEBGL_JS = """
(() => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(type, ...args) {
    if (/webgl/i.test(String(type))) return null;
    return orig.call(this, type, ...args);
  };
})();
"""


class QA:
    def __init__(self):
        self.results = []

    def check(self, name, ok, detail=None):
        self.results.append({"check": name, "ok": bool(ok), "detail": detail})
        print(("PASS " if ok else "FAIL ") + name + ("" if detail is None else "  " + json.dumps(detail, ensure_ascii=False)[:240]))
        return ok

    @property
    def failures(self):
        return [r for r in self.results if not r["ok"]]


def attach_logging(page, bucket):
    page.on("console", lambda m: bucket["console"].append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: bucket["pageerrors"].append(str(e)))
    page.on("requestfailed", lambda r: bucket["failed"].append(f"{r.url} :: {r.failure}"))
    page.on("response", lambda r: bucket["responses"].append({"url": r.url, "status": r.status}) if r.status >= 400 else None)


def wait_ready(page, timeout=90000):
    page.goto(URL, wait_until="domcontentloaded", timeout=90000)
    page.wait_for_function("document.documentElement.classList.contains('stage-ready')", timeout=timeout)
    page.add_style_tag(content="html{scroll-behavior:auto!important}")
    page.wait_for_timeout(900)
    # The canvas fades in over the poster (0.9 s CSS transition). Software
    # WebGL frames can take seconds, so the fade advances with frame time —
    # wait until it has actually finished before checking opacity or shooting.
    page.wait_for_function(
        "() => parseFloat(getComputedStyle(document.getElementById('stage-canvas')).opacity) >= 0.999",
        timeout=timeout)


def wait_frame(page, timeout=15000):
    """Block until the stage loop has completed at least one frame since now.
    SwiftShader can take >1s per frame, so fixed sleeps are not enough."""
    try:
        t0 = page.evaluate("() => window.__grindStage ? window.__grindStage.t : null")
    except Exception:
        return False
    if t0 is None:
        return False
    try:
        page.wait_for_function("(t0) => window.__grindStage && window.__grindStage.t > t0 + 1e-4", arg=t0, timeout=timeout)
        return True
    except Exception as e:
        print("  wait_frame timeout", str(e)[:90])
        return False


def goto_section(page, sec):
    page.evaluate("""(sec) => {
        const el = document.getElementById(sec);
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad));
    }""", sec)


def stage_info(page, sec):
    return page.evaluate("""(sec) => {
      const s = window.__grindStage;
      const el = document.getElementById(sec);
      const grab = el.querySelector('.stage-grab');
      const idx = +grab.getAttribute('data-grab');
      const it = s.items[idx];
      const r = grab.getBoundingClientRect();
      const cam = s.camera; cam.updateMatrixWorld(true);
      const p = it.root.position, sc = it.root.scale.x;
      const vw = innerWidth, vh = innerHeight;
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      for (const c of it.points) {
        const v = c.clone();
        v.set(p.x + c.x*sc, p.y + c.y*sc, p.z + c.z*sc).project(cam);
        const sx=(v.x*.5+.5)*vw, sy=(-v.y*.5+.5)*vh;
        x0=Math.min(x0,sx); x1=Math.max(x1,sx); y0=Math.min(y0,sy); y1=Math.max(y1,sy);
      }
      const current = [...document.querySelectorAll('.primary-nav a[aria-current="location"]')].map(a => a.getAttribute('href').slice(1));
      const hintH = vw < 980 ? 36 : 38;
      return {
        idx, scale: +it.scale.toFixed(3), visible: it.root.visible, points: it.points.length,
        rect: {l:r.left, t:r.top, w:r.width, h:r.height, b:r.bottom, r:r.right},
        bbox: {l:x0, t:y0, r:x1, b:y1, w:x1-x0, h:y1-y0},
        zoneBottom: r.bottom - hintH,
        navCurrent: current,
        canvas: {w: document.getElementById('stage-canvas').width, h: document.getElementById('stage-canvas').height},
        scrollY: Math.round(scrollY)
      };
    }""", sec)


def assert_anchor(qa, page, sec, label, narrow=False):
    wait_frame(page)
    info = stage_info(page, sec)
    r, b = info["rect"], info["bbox"]
    tolX = r["w"] * 0.08 + 8
    qa.check(f"{label}: stage item visible ({sec})", info["visible"], {"scale": info["scale"]})
    qa.check(f"{label}: projected footprint is non-trivial ({sec})",
             b["w"] > 50 and b["h"] > 40, {"bbox": [round(b["w"]), round(b["h"])]})
    qa.check(f"{label}: footprint sits inside the drop zone ({sec})",
             b["l"] >= r["l"] - tolX and b["r"] <= r["r"] + tolX and b["t"] >= r["t"] - 10,
             {"bbox": [round(b["l"]), round(b["t"]), round(b["r"]), round(b["b"])],
              "rect": [round(r["l"]), round(r["t"]), round(r["r"]), round(r["b"])]})
    qa.check(f"{label}: footprint clears the drag hint ({sec})",
             b["b"] <= info["zoneBottom"] + 8,
             {"bboxBottom": round(b["b"]), "zoneBottom": round(info["zoneBottom"])})
    if sec in NAV_SECTIONS:
        # IntersectionObserver can lag a frame or two behind an instant jump,
        # especially under software WebGL; wait for it to settle.
        try:
            page.wait_for_function(
                """(sec) => [...document.querySelectorAll('.primary-nav a[aria-current="location"]')]
                     .some(a => a.getAttribute('href') === '#' + sec)""",
                arg=sec, timeout=6000)
        except Exception:
            pass
        info = stage_info(page, sec)
        qa.check(f"{label}: scrollspy marks {sec}", sec in info["navCurrent"], info["navCurrent"])
    return info


def menu_state(page):
    return page.evaluate("""() => ({
      visible: [...document.querySelectorAll('.menu-item')].filter(i => !i.hidden).length,
      count: document.getElementById('menu-count').textContent.trim(),
      pressed: [...document.querySelectorAll('.chip')].filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.dataset.filter)
    })""")


def overflow_check(page):
    return page.evaluate("""() => {
      const vw = innerWidth;
      const bad = [];
      document.querySelectorAll('body *').forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
        if (el.closest('.mobile-nav') || el.closest('.sprite') || el.classList.contains('skip-link')) return;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
          const cls = el.className && el.className.baseVal !== undefined ? el.className.baseVal : String(el.className || '');
          bad.push(el.tagName + '.' + cls.slice(0, 42) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
        }
      });
      return {scrollWidth: document.documentElement.scrollWidth, innerWidth: vw, bad: bad.slice(0, 15)};
    }""")


def snap(page, path, timeout=60000):
    for attempt in range(2):
        try:
            page.screenshot(path=str(path), timeout=timeout)
            return True
        except Exception as e:
            print("  screenshot retry", Path(path).name, str(e)[:90])
            page.wait_for_timeout(1500)
    return False


def launch(p):
    return p.chromium.launch(executable_path=CHROME, headless=True,
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])


def run():
    qa = QA()
    report = {"url": URL, "checks": qa.results}

    # server
    with urllib.request.urlopen(URL, timeout=5) as r:
        qa.check("static server responds 200", r.status == 200, r.status)

    with sync_playwright() as p:
        browser = launch(p)

        # ------------------------------------------------------------------
        # 1. Desktop load, stage, assets, fonts, sections
        # ------------------------------------------------------------------
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        log = {"console": [], "pageerrors": [], "failed": [], "responses": []}
        attach_logging(page, log)
        wait_ready(page)
        qa.check("html has js + stage-ready", page.evaluate("document.documentElement.classList.contains('js') && document.documentElement.classList.contains('stage-ready')"))

        base = page.evaluate("""() => {
          const s = window.__grindStage;
          const cv = document.getElementById('stage-canvas');
          const gl = cv.getContext('webgl2') || cv.getContext('webgl');
          return {
            hasStage: !!s, items: s ? s.items.length : 0,
            points: s ? s.items.map(i => i.points.length) : [],
            boxes: s ? s.items.every(i => !!i.box) : false,
            canvas: {w: cv.width, h: cv.height, cw: cv.clientWidth, ch: cv.clientHeight},
            gl: !!gl,
            renderer: s ? s.renderer.capabilities.isWebGL2 : null,
            pixelRatio: s ? s.renderer.getPixelRatio() : null,
            poster: (() => { const im = document.querySelector('.stage-poster'); return {complete: im.complete, w: im.naturalWidth, h: im.naturalHeight}; })(),
            fonts: {
              bricolage: document.fonts.check('800 40px "Bricolage Grotesque"'),
              archivo: document.fonts.check('700 24px "Archivo"'),
              caveat: document.fonts.check('700 40px "Caveat"'),
              fraunces: document.fonts.check('italic 500 40px "Fraunces"'),
              loaded: document.fonts.status
            },
            posterVisible: getComputedStyle(document.querySelector('.stage-poster')).opacity,
            canvasVisible: getComputedStyle(cv).opacity,
            scrollPad: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
          };
        }""")
        qa.check("stage API present with 7 pieces", base["hasStage"] and base["items"] == 7, base["items"])
        qa.check("every piece measured for anchoring", base["boxes"] and all(n > 0 for n in base["points"]), base["points"])
        qa.check("canvas matches 1440x900 viewport", base["canvas"]["w"] == 1440 and base["canvas"]["h"] == 900, base["canvas"])
        qa.check("WebGL context is live", base["gl"], {"webgl2": base["renderer"], "dpr": base["pixelRatio"]})
        qa.check("poster is present at 1440x900", base["poster"]["complete"] and base["poster"]["w"] == 1440, base["poster"])
        qa.check("all four self-hosted fonts are ready", all(base["fonts"][k] for k in ("bricolage", "archivo", "caveat", "fraunces")) and base["fonts"]["loaded"] == "loaded", base["fonts"])
        qa.check("stage canvas faded in over the poster", float(base["canvasVisible"]) == 1 and base["poster"]["complete"], {"canvas": base["canvasVisible"], "poster": base["posterVisible"]})
        page.screenshot(path=str(QA_DIR / "qa_desktop_hero.png"))

        anchors = {}
        for sec in SECTIONS:
            goto_section(page, sec)
            page.wait_for_timeout(1300)
            anchors[sec] = assert_anchor(qa, page, sec, "desktop")
            page.screenshot(path=str(QA_DIR / f"qa_1440_{sec}.png"))
        report["anchors_desktop"] = anchors

        # ------------------------------------------------------------------
        # 2. Drag, inertia, tilt lift (hero)
        # ------------------------------------------------------------------
        goto_section(page, "hello")
        page.wait_for_timeout(700)
        grab = page.locator('.stage-grab[data-grab="0"]')
        box = grab.bounding_box()
        cx, cy = box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.34
        before = page.evaluate("() => { const it = window.__grindStage.items[0]; return {spin: it.d.spin, tilt: it.d.tilt, y: it.root.position.y, rot: it.spin.rotation.y}; }")
        page.mouse.move(cx, cy)
        page.mouse.down()
        qa.check("drag starts on pointerdown", grab.evaluate("el => el.classList.contains('is-dragging')"))
        page.mouse.move(cx + 130, cy + 32, steps=10)
        during = page.evaluate("() => { const it = window.__grindStage.items[0]; return {spin: it.d.spin, tilt: it.d.tilt, y: it.root.position.y, rot: it.spin.rotation.y, dragging: it.d.dragging, vel: it.d.vel}; }")
        qa.check("horizontal drag turns the cup", during["spin"] > 0.2 and abs(during["rot"] - before["rot"]) > 0.2, {"spin": round(during["spin"], 3), "rot": round(during["rot"], 3)})
        qa.check("vertical drag tilts and lifts the cup", during["tilt"] > 0.05 and during["y"] > 0.03, {"tilt": round(during["tilt"], 3), "y": round(during["y"], 3)})
        qa.check("drag class stays during move", during["dragging"] and grab.evaluate("el => el.classList.contains('is-dragging')"))
        page.mouse.up()
        qa.check("drag class clears on pointerup", grab.evaluate("el => !el.classList.contains('is-dragging')"))
        spin_release = page.evaluate("() => window.__grindStage.items[0].d.spin")
        page.wait_for_timeout(1000)
        spin_coast = page.evaluate("() => window.__grindStage.items[0].d.spin")
        qa.check("inertia carries the spin after release", spin_coast > spin_release + 0.02, {"release": round(spin_release, 3), "coast": round(spin_coast, 3)})
        try:
            page.wait_for_function("""() => { const it = window.__grindStage.items[0];
                return Math.abs(it.d.tilt) < 0.01 && it.root.position.y <= 0.017; }""", timeout=12000)
        except Exception:
            pass
        rest = page.evaluate("() => { const it = window.__grindStage.items[0]; return {tilt: it.d.tilt, y: it.root.position.y, vel: it.d.vel}; }")
        qa.check("tilt settles back and the piece returns to the table", abs(rest["tilt"]) < 0.01 and rest["y"] <= 0.017, {"tilt": round(rest["tilt"], 4), "y": round(rest["y"], 4)})

        # ------------------------------------------------------------------
        # 3. Menu filters + jump link + scrollspy
        # ------------------------------------------------------------------
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        expected = {"coffee": 7, "matcha": 10, "kitchen": 2, "bakery": 3}
        initial = menu_state(page)
        qa.check("menu starts with all 24 items", initial["visible"] == 24 and "24" in initial["count"], initial)
        for cat, n in expected.items():
            page.locator(f'.chip[data-filter="{cat}"]').scroll_into_view_if_needed()
            page.locator(f'.chip[data-filter="{cat}"]').click()
            page.wait_for_timeout(180)
            st = menu_state(page)
            qa.check(f"menu filter {cat} shows {n}", st["visible"] == n and st["pressed"] == [cat] and f"of 24" in st["count"], st)
        page.locator('.chip[data-filter="all"]').click()
        page.wait_for_timeout(180)
        qa.check("menu filter All restores 24", menu_state(page)["visible"] == 24)

        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.locator('.hero-cta a[href="#matcha"]').click()
        page.wait_for_timeout(700)
        jump = page.evaluate("""() => ({
          hash: location.hash,
          top: document.getElementById('matcha').getBoundingClientRect().top,
          pad: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
          nav: [...document.querySelectorAll('.primary-nav a[aria-current="location"]')].map(a => a.getAttribute('href').slice(1))
        })""")
        qa.check("hero jump link lands the section below the header", jump["hash"] == "#matcha" and abs(jump["top"] - jump["pad"]) <= 2, jump)
        qa.check("scrollspy follows the jump to matcha", "matcha" in jump["nav"], jump["nav"])

        # skip link
        page.evaluate("window.scrollTo(0, 0)")
        page.locator(".skip-link").focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(300)
        qa.check("skip link targets main", page.evaluate("location.hash") == "#main", page.evaluate("location.hash"))

        # ------------------------------------------------------------------
        # 4. Content truth + links + map + images
        # ------------------------------------------------------------------
        content = page.evaluate("""() => {
          const txt = document.body.innerText;
          const menuNames = [...document.querySelectorAll('.menu-name')].map(e => e.textContent.trim());
          const prices = [...document.querySelectorAll('.menu-price')].map(e => e.textContent.trim());
          const ext = [...document.querySelectorAll('a[target="_blank"]')];
          return {
            h1: (() => { const t = document.querySelector('h1').textContent; return {text: t, ok: t.includes('Ground') && t.includes('fresh since') && t.includes('2018')}; })(),
            items: menuNames.length,
            hasEspresso: menuNames.includes('Espresso'),
            hasBarramundi: menuNames.some(n => n.includes('barramundi')),
            prices: ['850', '950', '1,750', '3,100', '1,200'].every(p => prices.includes(p)),
            phone: !!document.querySelector('a[href="tel:+94761051064"]'),
            ig: !!document.querySelector('a[href="https://www.instagram.com/thegrindlk/"]'),
            fb: !!document.querySelector('a[href="https://www.facebook.com/thegrindlk"]'),
            directions: !!document.querySelector('a[href="https://maps.app.goo.gl/BKaSsWrYqvJZW6mY9"]'),
            mailtos: document.querySelectorAll('a[href^="mailto:"]').length,
            forms: document.querySelectorAll('form').length,
            disclosure: txt.includes('Concept website sample') && txt.includes('not affiliated with or authorised by Grind'),
            concept3d: txt.includes('3D tabletop') && txt.includes('concept illustration'),
            credits: txt.includes('Placeholder photographs via Pexels'),
            quotes: txt.includes('the black sesame and raspberry versions are exquisite') && txt.includes('ideal spot to fuel up'),
            houses: txt.includes('60 Horton Place') && txt.includes('103 Chatham Street') && txt.includes('Elsmere') && txt.includes('De Mel'),
            externalNoopener: ext.every(a => (a.getAttribute('rel') || '').includes('noopener')),
            externalCount: ext.length,
            map: (() => { const f = document.querySelector('.visit-map iframe'); return f ? {title: f.title, src: f.src, loading: f.loading} : null; })(),
            images: [...document.images].map(im => ({src: im.getAttribute('src'), ok: im.complete && im.naturalWidth > 0})),
            title: document.title
          };
        }""")
        qa.check("h1 copy is intact", content["h1"]["ok"], content["h1"]["text"])
        qa.check("24 menu items with verified names/prices", content["items"] == 24 and content["hasEspresso"] and content["hasBarramundi"] and content["prices"], {"items": content["items"], "prices": content["prices"]})
        qa.check("contact links are call / Instagram / Facebook / directions", content["phone"] and content["ig"] and content["fb"] and content["directions"] and content["mailtos"] == 0 and content["forms"] == 0, {"mailto": content["mailtos"], "forms": content["forms"]})
        qa.check("concept + 3D + photo disclosure present", content["disclosure"] and content["concept3d"] and content["credits"])
        qa.check("press quotes are the verified ones", content["quotes"])
        qa.check("sister-house facts present", content["houses"])
        qa.check("all _blank links carry rel=noopener", content["externalNoopener"], content["externalCount"])
        qa.check("map iframe has title and embed src", bool(content["map"]) and "output=embed" in content["map"]["src"], content["map"])
        bad_imgs = [i for i in content["images"] if not i["ok"]]
        qa.check("every <img> decodes", not bad_imgs, bad_imgs)
        qa.check("page title is set", "Grind" in content["title"], content["title"])
        # map frame presence (loading=lazy only after visit is near)
        goto_section(page, "visit")
        page.wait_for_timeout(1400)
        frames = [f.url for f in page.frames if "google.com/maps" in f.url]
        qa.check("Google Maps embed frame attached", bool(frames), frames[:2])
        # close the desktop page before starting more WebGL pages: SwiftShader
        # renders in software and background pages would starve the next load.
        ctx.close()
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 5. Time mocks: midnight + dusk (state assertions only; the matching
        #    screenshots — midnight, dawn, morning, golden hour, dusk — are
        #    made by tools/qa_time_mocks.py -> screenshots/qa/qa_time_*.png
        #    and screenshots/preview-dusk-houses.png)
        # ------------------------------------------------------------------
        time_cases = {}
        for label, utc in [("midnight", "2026-12-17T19:00:00Z"), ("dusk", "2026-12-18T14:00:00Z")]:
            tctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            tp = tctx.new_page()
            tp.add_init_script(MOCK_JS % json.dumps(utc))
            wait_ready(tp)
            st = tp.evaluate("""() => {
              const s = window.__grindStage;
              const txt = (sel) => { const e = document.querySelector(sel); return e ? (e.querySelector('.status-text') || e).textContent.trim() : null; };
              return {
                clock: s.state.clock, night: +s.state.night.toFixed(2),
                open: {grind: s.state.grindOpen, seed: s.state.seedOpen, radicle: s.state.radicleOpen},
                bar: txt('[data-status-bar]'), pill: txt('[data-status-pill]'),
                houses: [...document.querySelectorAll('[data-status-house]')].map(e => (e.querySelector('.status-text') || e).textContent.trim()),
                bg: s.state.rig.bg
              };
            }""")
            time_cases[label] = st
            if label == "midnight":
                qa.check("midnight: all three houses closed, night light", (not any(st["open"].values())) and st["night"] >= 0.95, st)
                qa.check("midnight: status text says closed", "Closed" in st["pill"] and all("Closed" in h for h in st["houses"]), st)
            else:
                qa.check("19:30: only Grind open, dusk light", st["open"] == {"grind": True, "seed": False, "radicle": False} and 0.6 < st["night"] < 1.0, st)
                qa.check("19:30: house statuses match the hours", "Open" in st["houses"][0] and "Closed" in st["houses"][1] and "Closed" in st["houses"][2], st["houses"])
            tctx.close()
        report["time_cases"] = time_cases
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 6. Reduced motion
        # ------------------------------------------------------------------
        rctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1, reduced_motion="reduce")
        rp = rctx.new_page()
        wait_ready(rp)
        rm = rp.evaluate("""() => {
          const s = window.__grindStage;
          return {
            media: matchMedia('(prefers-reduced-motion: reduce)').matches,
            state: s.state.reduce,
            cam: [s.camera.position.x, s.camera.position.y, s.camera.position.z],
            cueAnim: getComputedStyle(document.querySelector('.scroll-cue-line')).animationName,
            scroll: getComputedStyle(document.documentElement).scrollBehavior
          };
        }""")
        rp.wait_for_timeout(1100)
        cam2 = rp.evaluate("() => { const c = window.__grindStage.camera.position; return [c.x, c.y, c.z]; }")
        qa.check("reduced motion is detected by CSS + stage", rm["media"] and rm["state"] and rm["scroll"] == "auto", {"media": rm["media"], "state": rm["state"], "scroll": rm["scroll"]})
        qa.check("camera stops breathing under reduced motion", all(abs(a - b) < 1e-6 for a, b in zip(rm["cam"], cam2)), {"a": rm["cam"], "b": cam2})
        qa.check("CSS animations are switched off under reduced motion", rm["cueAnim"] == "none", rm["cueAnim"])
        rbox = rp.locator('.stage-grab[data-grab="0"]').bounding_box()
        rx, ry = rbox["x"] + rbox["width"] * 0.5, rbox["y"] + rbox["height"] * 0.34
        rp.mouse.move(rx, ry); rp.mouse.down()
        rp.mouse.move(rx + 100, ry, steps=6)
        r_spin = rp.evaluate("() => window.__grindStage.items[0].d.spin")
        rp.mouse.up()
        rp.wait_for_timeout(900)
        r_after = rp.evaluate("() => ({spin: window.__grindStage.items[0].d.spin, vel: window.__grindStage.items[0].d.vel})")
        qa.check("reduced motion drag still turns, without inertia", 0.45 < r_spin < 0.8 and abs(r_after["spin"] - r_spin) < 0.03 and r_after["vel"] == 0, {"spin": round(r_spin, 3), "after": round(r_after["spin"], 3), "vel": r_after["vel"]})
        rp.screenshot(path=str(QA_DIR / "qa_reduced_hero.png"))
        rctx.close()
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 7. Mobile 390: anchors, nav focus trap, overflow, widths
        # ------------------------------------------------------------------
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        mp = mctx.new_page()
        mlog = {"console": [], "pageerrors": [], "failed": [], "responses": []}
        attach_logging(mp, mlog)
        wait_ready(mp)
        mp.screenshot(path=str(QA_DIR / "qa_mobile_hero.png"))
        anchors_m = {}
        for sec in SECTIONS:
            goto_section(mp, sec)
            mp.wait_for_timeout(1100)
            anchors_m[sec] = assert_anchor(qa, mp, sec, "mobile")
        report["anchors_mobile"] = anchors_m
        mp.screenshot(path=str(QA_DIR / "qa_mobile_visit.png"))
        m_over = overflow_check(mp)
        qa.check("mobile 390 has no horizontal overflow", m_over["scrollWidth"] <= m_over["innerWidth"] + 1 and not m_over["bad"], m_over)

        # mobile nav
        mp.evaluate("window.scrollTo(0, 0)")
        mp.wait_for_timeout(400)
        mp.locator("#nav-toggle").click()
        # the overlay adds .is-open on the second rAF so its transition runs
        mp.wait_for_function("() => document.getElementById('mobile-nav').classList.contains('is-open')", timeout=10000)
        mp.wait_for_timeout(350)
        nav = mp.evaluate("""() => ({
          hidden: document.getElementById('mobile-nav').hidden,
          open: document.getElementById('mobile-nav').classList.contains('is-open'),
          expanded: document.getElementById('nav-toggle').getAttribute('aria-expanded'),
          focus: document.activeElement.id,
          html: document.documentElement.className
        })""")
        qa.check("mobile nav opens and focuses the close button", (not nav["hidden"]) and nav["open"] and nav["expanded"] == "true" and nav["focus"] == "nav-close", nav)
        mp.screenshot(path=str(QA_DIR / "qa_mobile_nav.png"))
        mp.keyboard.press("Shift+Tab")
        wrap_back = mp.evaluate("() => ({tag: document.activeElement.tagName, text: (document.activeElement.textContent || '').trim().slice(0, 40)})")
        mp.keyboard.press("Tab")
        wrap_fwd = mp.evaluate("() => ({id: document.activeElement.id, tag: document.activeElement.tagName})")
        qa.check("mobile nav traps focus in both directions", wrap_fwd["id"] == "nav-close" and wrap_back["tag"] in ("A", "BUTTON"), {"back": wrap_back, "forward": wrap_fwd})
        mp.keyboard.press("Escape")
        mp.wait_for_function("() => document.getElementById('mobile-nav').hidden === true", timeout=8000)
        mp.wait_for_timeout(150)
        esc = mp.evaluate("""() => ({hidden: document.getElementById('mobile-nav').hidden, expanded: document.getElementById('nav-toggle').getAttribute('aria-expanded'), focus: document.activeElement.id})""")
        qa.check("Escape closes the nav and restores focus", esc["hidden"] and esc["expanded"] == "false" and esc["focus"] == "nav-toggle", esc)
        mp.locator("#nav-toggle").click()
        mp.wait_for_function("() => document.getElementById('mobile-nav').classList.contains('is-open')", timeout=10000)
        mp.wait_for_timeout(350)
        mp.locator('.mobile-nav-links a[href="#menu"]').click()
        mp.wait_for_function("() => document.getElementById('mobile-nav').hidden === true", timeout=8000)
        mp.wait_for_timeout(450)
        after_link = mp.evaluate("""() => ({hidden: document.getElementById('mobile-nav').hidden, top: document.getElementById('menu').getBoundingClientRect().top, pad: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)})""")
        qa.check("mobile nav link closes the overlay and lands the section", after_link["hidden"] and abs(after_link["top"] - after_link["pad"]) <= 2, after_link)

        # widths
        widths = {}
        for w, h in [(1280, 800), (1024, 800), (980, 800), (768, 900), (600, 800), (390, 844), (320, 720)]:
            mp.set_viewport_size({"width": w, "height": h})
            mp.wait_for_timeout(500)
            o = overflow_check(mp)
            widths[w] = o
            qa.check(f"no horizontal overflow at {w}px", o["scrollWidth"] <= w + 1 and not o["bad"], o)
        report["widths"] = widths
        report["mobile_log"] = mlog
        qa.check("mobile console has no page errors", not mlog["pageerrors"] and not [c for c in mlog["console"] if c.startswith("error")], {"pageerrors": mlog["pageerrors"], "errors": [c for c in mlog["console"] if c.startswith("error")]})
        mctx.close()
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 8. No-JS
        # ------------------------------------------------------------------
        nctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
        np = nctx.new_page()
        np.goto(URL, wait_until="domcontentloaded", timeout=60000)
        np.wait_for_timeout(900)
        try:
            nojs = np.evaluate("""() => ({
              html: document.documentElement.className,
              canvasDisplay: getComputedStyle(document.getElementById('stage-canvas')).display,
              posterOpacity: getComputedStyle(document.querySelector('.stage-poster')).opacity,
              posterLoaded: (() => { const im = document.querySelector('.stage-poster'); return im.complete && im.naturalWidth; })(),
              grabDisplay: getComputedStyle(document.querySelector('.stage-grab')).display,
              items: [...document.querySelectorAll('.menu-item')].filter(i => getComputedStyle(i).display !== 'none').length,
              count: document.getElementById('menu-count').textContent.trim(),
              h1ok: (() => { const t = document.querySelector('h1').textContent; return t.includes('Ground') && t.includes('fresh since') && t.includes('2018'); })(),
              loadingOpacity: getComputedStyle(document.querySelector('.stage-loading')).opacity
            })""")
        except Exception as e:
            nojs = {"error": str(e)}
        qa.check("no-JS: page keeps no-js class and hides the canvas", nojs.get("html", "").find("no-js") >= 0 and nojs.get("canvasDisplay") == "none", nojs)
        qa.check("no-JS: poster shows in place of the stage", float(nojs.get("posterOpacity", 0)) == 1 and nojs.get("posterLoaded") == 1440, nojs)
        qa.check("no-JS: drag zones hidden and all 24 items visible", nojs.get("grabDisplay") == "none" and nojs.get("items") == 24 and "24" in nojs.get("count", ""), nojs)
        qa.check("no-JS: hero copy remains", nojs.get("h1ok") is True, nojs.get("h1ok"))
        np.screenshot(path=str(QA_DIR / "qa_nojs_1440.png"))
        nctx.close()
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 9. No-WebGL fallback
        # ------------------------------------------------------------------
        wctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        wp = wctx.new_page()
        wp.add_init_script(NO_WEBGL_JS)
        wlog = {"console": [], "pageerrors": [], "failed": [], "responses": []}
        attach_logging(wp, wlog)
        wp.goto(URL, wait_until="domcontentloaded", timeout=60000)
        wp.wait_for_timeout(1500)
        nw = wp.evaluate("""() => ({
          html: document.documentElement.className,
          ready: document.documentElement.classList.contains('stage-ready'),
          canvasDisplay: getComputedStyle(document.getElementById('stage-canvas')).display,
          posterOpacity: getComputedStyle(document.querySelector('.stage-poster')).opacity,
          loadingOpacity: getComputedStyle(document.querySelector('.stage-loading')).opacity,
          grabEvents: getComputedStyle(document.querySelector('.stage-grab')).pointerEvents,
          h1ok: (() => { const t = document.querySelector('h1').textContent; return t.includes('Ground') && t.includes('fresh since') && t.includes('2018'); })()
        })""")
        qa.check("no-WebGL: html falls back to no-webgl (no stage-ready)", "no-webgl" in nw["html"] and not nw["ready"], nw)
        qa.check("no-WebGL: poster replaces canvas, loading chip hides", nw["canvasDisplay"] == "none" and float(nw["posterOpacity"]) == 1 and float(nw["loadingOpacity"]) == 0, nw)
        qa.check("no-WebGL: drag zones are inert, copy readable", nw["grabEvents"] == "none" and nw["h1ok"] is True, nw)
        qa.check("no-WebGL: no uncaught page errors", not wlog["pageerrors"], wlog["pageerrors"])
        wp.screenshot(path=str(QA_DIR / "qa_nowebgl_1440.png"))
        wctx.close()
        browser.close(); browser = launch(p)

        # ------------------------------------------------------------------
        # 10. Final previews (deterministic 09:30 Colombo)
        # ------------------------------------------------------------------
        pctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        pp = pctx.new_page()
        pp.add_init_script(MOCK_JS % json.dumps("2026-12-18T04:00:00Z"))  # 09:30 Colombo
        wait_ready(pp)
        pp.evaluate("window.scrollTo(0, 0)")
        pp.wait_for_timeout(2200)
        pp.screenshot(path=str(SHOTS / "preview-desktop.png"))
        pctx.close()

        pctx2 = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        pp2 = pctx2.new_page()
        pp2.add_init_script(MOCK_JS % json.dumps("2026-12-18T04:00:00Z"))
        wait_ready(pp2)
        pp2.evaluate("window.scrollTo(0, 0)")
        pp2.wait_for_timeout(2200)
        pp2.screenshot(path=str(SHOTS / "preview-mobile.png"))
        pctx2.close()

        # ------------------------------------------------------------------
        # 11. Console/asset audit for the desktop page
        # ------------------------------------------------------------------
        bad_resp = [r for r in log["responses"]]
        qa.check("desktop page made no failing requests", not bad_resp and not log["failed"], {"responses": bad_resp[:5], "failed": log["failed"][:5]})
        err_lines = [c for c in log["console"] if c.startswith("error")]
        qa.check("desktop console has no errors", not err_lines and not log["pageerrors"], {"errors": err_lines[:5], "pageerrors": log["pageerrors"][:5]})
        report["desktop_log"] = log

        browser.close()

    report["checks"] = qa.results
    report["summary"] = {"total": len(qa.results), "failed": len(qa.failures), "failures": qa.failures}
    (SITE / "tools" / "qa-3d-report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    (TMP / "report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    print("\nSUMMARY", json.dumps(report["summary"], ensure_ascii=False)[:3000])
    print("WROTE", SITE / "tools" / "qa-3d-report.json")


if __name__ == "__main__":
    run()
