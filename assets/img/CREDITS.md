# Photo credits

All photographs in `assets/img/` are **placeholder stock photos** downloaded from
[Pexels](https://www.pexels.com) and cropped/resized for this concept sample. They are
stand-ins for Grind's own photography and do not show Grind's premises, staff or menu.
In the 3D edition three are used as small editorial plates (carrot cake, latte-art
inset, the bar); the other four are retained from the paper edition and are not
referenced by the page.

Pexels license: free for commercial use, no attribution required
(<https://www.pexels.com/license/>). Credited here as good practice.

| File | Pexels photo ID | Photographer (as listed on Pexels) | Used in |
|------|-----------------|------------------------------------|---------|
| `hero-cafe.jpg` | [32580602](https://www.pexels.com/photo/32580602/) | abdallah Rawashdeh | Retained from the paper edition — not used in the 3D page |
| `room-windows.jpg` | [16052391](https://www.pexels.com/photo/16052391/) | efnanyll | Story — Plate 05 |
| `milk-pour.jpg` | [39475008](https://www.pexels.com/photo/39475008/) | Mustafa Fatemi | Retained from the paper edition — not used in the 3D page |
| `matcha-tall.jpg` | [32972501](https://www.pexels.com/photo/32972501/) | dickydikiw | Retained from the paper edition — not used in the 3D page |
| `matcha-sun.jpg` | [32599385](https://www.pexels.com/photo/32599385/) | Gu Ko | Retained from the paper edition — not used in the 3D page |
| `carrot-cake.jpg` | [7451885](https://www.pexels.com/photo/7451885/) | (photographer not listed on the CDN copy) | Menu aside — Plate 04 |
| `latte-art.jpg` | [6205784](https://www.pexels.com/photo/6205784/) | Tim Douglas | Menu aside — "First time?" inset |

**Not a photograph:** `table-poster.jpg` is a rendered frame of the code-built 3D
tabletop (hero cup, steam, coffee ring, handwritten note). It is the fallback poster
shown when WebGL is unavailable or JavaScript is off; it is produced from the live
scene by `tools/make_poster.py` and is original to this sample.

To re-download the exact photo files, run `python tools/fetch_photos.py` from `sites/grind/`.

**Replacing them with real Grind photography:** overwrite these files keeping the same
names (or update the `src` attributes in `index.html`). Recommended sizes: portraits
1000×1250+, landscapes 1800×1125+. Update `width`/`height` attributes on the `<img>`
tags and remove the words "Stand-in photograph" from the `figcaption`s and the
placeholder note in the footer. (The hero, matcha and pour plates of the paper edition
are now 3D table pieces, so no photograph is needed there.)
