"""Download the placeholder photography (Pexels, free license) and write web-ready JPEGs.
Run from sites/grind: python tools/fetch_photos.py
Each photo is a stand-in for Grind's own Instagram photography - see assets/img/CREDITS.md.
"""
import io
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
IMG.mkdir(parents=True, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

# (output name, pexels id, max long edge, crop aspect (w,h) or None)
PHOTOS = [
    ("hero-cafe", 32580602, 1900, None),
    ("room-windows", 16052391, 1700, None),
    ("latte-art", 6205784, 1500, None),
    ("milk-pour", 39475008, 1800, None),
    ("matcha-tall", 32972501, 1700, None),
    ("matcha-sun", 32599385, 1500, None),
    ("carrot-cake", 7451885, 1500, None),
]


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()


for name, pid, long_edge, crop in PHOTOS:
    url = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=2200"
    raw = fetch(url)
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if crop:
        im = ImageOps.fit(im, crop, Image.LANCZOS)
    im.thumbnail((long_edge, long_edge), Image.LANCZOS)
    out = IMG / f"{name}.jpg"
    im.save(out, "JPEG", quality=82, optimize=True, progressive=True)
    print(f"{name}.jpg  {im.width}x{im.height}  {out.stat().st_size // 1024} KB  (pexels {pid})")
