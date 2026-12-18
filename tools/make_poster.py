"""Render the Grind tabletop frame as assets/img/table-poster.jpg.

The poster is the fallback shown when WebGL is unavailable or JavaScript is
off (it is NOT a photograph and not from Pexels). It captures only the 3D
table: all page chrome is hidden with visibility:hidden — not display:none,
which would zero the drop zones and hide the anchored model — and the canvas
stays visible above the hidden content.

Run from the workspace root with a static server on http://127.0.0.1:4173/
serving sites/grind:

    python -m http.server 4173 --directory sites/grind
    python sites/grind/tools/make_poster.py

Needs Playwright, Google Chrome, Pillow and a WebGL-capable browser (software
WebGL works; without WebGL the stage never starts and the script times out).
"""
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parent.parent
OUT = SITE / "assets" / "img" / "table-poster.jpg"
SHOT = Path(tempfile.gettempdir()) / "grind-poster-source.png"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

HIDE = """
.utility, .masthead, main, .grain, .stage-loading, .mobile-nav, .to-top { visibility: hidden !important; }
html, body { background: #E9DFCE !important; overflow: hidden !important; }
.stage { z-index: 10 !important; }
"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True,
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page = ctx.new_page()
    # domcontentloaded + 90 s: the first software-WebGL shader compile can take
    # longer than Playwright's default 30 s navigation timeout.
    page.goto("http://127.0.0.1:4173/", wait_until="domcontentloaded", timeout=90000)
    page.wait_for_function("document.documentElement.classList.contains('stage-ready')", timeout=90000)
    page.evaluate("window.scrollTo(0, 0)")
    page.add_style_tag(content=HIDE)
    time.sleep(2.2)  # let the canvas fade in and steam rise a little
    page.screenshot(path=str(SHOT))
    ctx.close()
    b.close()

from PIL import Image
im = Image.open(SHOT).convert("RGB")
im.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
print("poster", OUT, im.size, OUT.stat().st_size, "bytes")
