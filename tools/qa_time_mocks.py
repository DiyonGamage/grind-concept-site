"""Time-of-day checks for the Grind 3D table ("The Living Table").

Each case freezes Date() to a UTC instant (= a Colombo wall-clock time,
UTC+5:30) before the page loads, then reads the live light rig, the
open/closed state of the three houses and the status text, and screenshots
the hero and the "Three houses" chapter at 1440x900.

Steam and the warm house lights are read while the piece is on screen:
scene.js only ticks a piece's update() while its root is visible, so — just
as for a visitor — the story V60 is checked after scrolling to "story" and
the house cups after scrolling to "houses". A steam sprite counts as shown
only when it and every ancestor are visible (the puffs keep their last
material opacity while their group is switched off).

Run from the workspace root with a static server on http://127.0.0.1:4173/
serving sites/grind:

    python -m http.server 4173 --directory sites/grind
    python sites/grind/tools/qa_time_mocks.py            # all 5 cases + report
    python sites/grind/tools/qa_time_mocks.py dusk       # one case, no report write

Writes screenshots to sites/grind/screenshots/qa/qa_time_<case>_<view>.png
and, on a full run, a JSON report to sites/grind/tools/time-mocks-report.json.
Takes about 7 minutes on software WebGL (one browser, five contexts).
"""
import json
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parent.parent
OUT = SITE / "screenshots" / "qa"
OUT.mkdir(parents=True, exist_ok=True)
REPORT = SITE / "tools" / "time-mocks-report.json"
URL = "http://127.0.0.1:4173/"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

# label, UTC instant (Colombo = UTC+5:30), caption, expected open (Grind, Seed, Radicle)
CASES = [
    ("midnight", "2026-12-17T19:00:00Z", "00:30 Colombo - all closed, night rig", (False, False, False)),
    ("dawn",     "2026-12-18T01:15:00Z", "06:45 Colombo - dawn light, still closed", (False, False, False)),
    ("morning",  "2026-12-18T02:00:00Z", "07:30 Colombo - all three open", (True, True, True)),
    ("golden",   "2026-12-18T12:15:00Z", "17:45 Colombo - golden hour, Grind + Radicle open", (True, False, True)),
    ("dusk",     "2026-12-18T14:00:00Z", "19:30 Colombo - only Grind open, night light", (True, False, False)),
]
# indexes in window.__grindStage.items (builders: hero, matcha, menu, story, houses, press, visit)
HERO, STORY, HOUSES = 0, 3, 4
PIECE_NAMES = ["hero", "matcha", "menu", "story", "houses", "press", "visit"]

MOCK = """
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


def wait_frame(page, timeout=20000):
    """Block until the stage loop has drawn at least one more frame."""
    try:
        t0 = page.evaluate("() => window.__grindStage ? window.__grindStage.t : null")
    except Exception:
        return False
    if t0 is None:
        return False
    try:
        page.wait_for_function(
            "(t0) => window.__grindStage && window.__grindStage.t > t0 + 1e-4",
            arg=t0, timeout=timeout)
        return True
    except Exception:
        return False


def read_state(page):
    """Clock, light rig, open states and live status text (DOM)."""
    return page.evaluate("""() => {
      const s = window.__grindStage;
      const g = (sel) => { const e = document.querySelector(sel); return e ? (e.querySelector('.status-text') || e).textContent.trim() : null; };
      return {
        clock: s.state.clock, hour: +s.state.hour.toFixed(2), night: +s.state.night.toFixed(3),
        open: { grind: s.state.grindOpen, seed: s.state.seedOpen, radicle: s.state.radicleOpen },
        rig: s.state.rig,
        envInt: +s.scene.environmentIntensity.toFixed(2),
        dom: {
          clock: document.getElementById('colombo-clock')?.textContent.trim(),
          bar: g('[data-status-bar]'), pill: g('[data-status-pill]'),
          houses: [...document.querySelectorAll('[data-status-house]')].map(e => (e.querySelector('.status-text') || e).textContent.trim()),
          pillOpen: document.querySelector('[data-status-pill]')?.classList.contains('is-open')
        }
      };
    }""")


def read_piece(page, idx):
    """Rendered visibility of one tabletop piece: root + steam sprites + point lights.

    A sprite is shown only when it and every ancestor up to the scene are
    visible (hidden steam groups keep their sprites' last material opacity).
    """
    return page.evaluate("""(idx) => {
      const it = window.__grindStage.items[idx];
      if (!it) return null;
      let total = 0, shown = 0, sum = 0;
      it.root.traverse(o => {
        if (!o.isSprite) return;
        total++;
        let vis = true;
        for (let q = o; q; q = q.parent) { if (!q.visible) { vis = false; break; } }
        if (vis) { shown++; sum += o.material.opacity || 0; }
      });
      const lights = [];
      it.root.traverse(o => {
        if (o.isPointLight) lights.push({ intensity: +o.intensity.toFixed(3), visible: o.visible });
      });
      return {
        name: it.root.name, rootVisible: it.root.visible,
        steam: total ? { sprites: total, visible: shown, mean: shown ? +(sum / shown).toFixed(3) : 0 } : null,
        glow: lights
      };
    }""", idx)


def evaluate_case(st, hero, story, houses, exp):
    """Check the scene against the expected Colombo state for this case."""
    g, s, r = exp
    res = {"open state matches clock": st["open"] == {"grind": g, "seed": s, "radicle": r}}

    hs = hero.get("steam") or {}
    res["hero cup steam follows Grind"] = bool(hero.get("rootVisible")) and hs.get("visible") == (hs.get("sprites") if g else 0) and hs.get("sprites", 0) > 0

    vs = story.get("steam") or {}
    res["V60 steam follows Grind"] = bool(story.get("rootVisible")) and vs.get("visible") == (vs.get("sprites") if g else 0) and vs.get("sprites", 0) > 0

    cs = houses.get("steam") or {}
    cups = cs.get("sprites", 0)
    res["house cups steam only while open"] = bool(houses.get("rootVisible")) and cups > 0 and cups % 3 == 0 and cs.get("visible") == (cups // 3) * sum(exp)

    lights = houses.get("glow") or []
    want = [bool(st["night"] > 0.02 and o) for o in exp]
    res["warm night lights only on open houses"] = (
        len(lights) == 3
        and [bool(x["visible"]) for x in lights] == want
        and [x["intensity"] > 0 for x in lights] == want
    )

    res["status text agrees with state"] = (
        ("Open now" in (st["dom"]["pill"] or "")) == g
        and all(("Open now" in h) == o for h, o in zip(st["dom"]["houses"][:3], exp))
    )
    return res


def goto_section(page, sec):
    page.evaluate("""(sec) => {
        const el = document.getElementById(sec);
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad));
    }""", sec)


def fmt_steam(p):
    s = p.get("steam")
    return f"{s['visible']}/{s['sprites']}" if s else "-"


def main():
    only = {a.lower() for a in sys.argv[1:]}
    cases = [c for c in CASES if (not only or c[0] in only)]
    unknown = only - {c[0] for c in CASES}
    if unknown:
        sys.exit(f"unknown case(s): {', '.join(sorted(unknown))} - pick from {', '.join(c[0] for c in CASES)}")
    full = len(cases) == len(CASES)
    report = {"url": URL, "cases": {}}
    failed = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME, headless=True,
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
        for label, utc, caption, exp in cases:
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            page = ctx.new_page()
            page.add_init_script(MOCK % json.dumps(utc))
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.goto(URL, wait_until="domcontentloaded", timeout=90000)
            page.wait_for_function("document.documentElement.classList.contains('stage-ready')", timeout=90000)
            page.add_style_tag(content="html{scroll-behavior:auto!important}")

            # hero: at the top of the page, cup on screen
            wait_frame(page)
            time.sleep(1.1)
            st = read_state(page)
            hero = read_piece(page, HERO)
            wait_frame(page)
            page.screenshot(path=str(OUT / f"qa_time_{label}_hero.png"), timeout=60000)

            # story: scroll the chapter on screen so the V60 is ticked like a visitor sees it
            goto_section(page, "story")
            wait_frame(page)
            wait_frame(page)
            story = read_piece(page, STORY)

            # three houses: house cups + tags + warm night lights on screen
            goto_section(page, "houses")
            wait_frame(page)
            wait_frame(page)
            time.sleep(0.9)
            houses = read_piece(page, HOUSES)
            page.screenshot(path=str(OUT / f"qa_time_{label}_houses.png"), timeout=60000)
            ctx.close()

            st["errors"] = errs
            st["caption"] = caption
            st["steam"] = {n: pcs["steam"] for n, pcs in (("hero", hero), ("story", story), ("houses", houses))}
            st["glow"] = houses["glow"]
            st["pieces"] = {"hero": hero, "story": story, "houses": houses}
            st["checks"] = evaluate_case(st, hero, story, houses, exp)
            st["ok"] = (not errs) and all(st["checks"].values())
            if not st["ok"]:
                failed += 1
            report["cases"][label] = st
            lights_on = sum(1 for x in houses["glow"] if x["visible"])
            print(f"{'PASS' if st['ok'] else 'FAIL'} {label} {st['clock']} bg {st['rig']['bg']} night {st['night']} env {st['envInt']} "
                  f"open {''.join('1' if st['open'][k] else '0' for k in ('grind', 'seed', 'radicle'))} "
                  f"steam hero {fmt_steam(hero)} v60 {fmt_steam(story)} cups {fmt_steam(houses)} houseLights {lights_on}/3", flush=True)
            for k, ok in st["checks"].items():
                if not ok:
                    print("   FAILED:", k, flush=True)
        browser.close()
    summary = {"cases": len(cases), "failed": failed, "full_run": full}
    report["summary"] = summary
    if full:
        REPORT.write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
        print("WROTE", REPORT, flush=True)
    print("SUMMARY", json.dumps(summary), flush=True)
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
