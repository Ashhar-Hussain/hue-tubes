"""Make the Android launcher icons, splash images and the Play Store icon from the web icons.

Run from the repository root:  python3 tools/make_icons.py

- Adaptive icon (Android 8+): the glyph (tubes and marbles) is cut out of www/icons/maskable-512.png
  and placed on a transparent 108 dp foreground, inside the 66 dp safe zone. The violet gradient behind
  it is fitted from the same image and drawn as the background layer, so the two layers line up.
- Legacy square and round icons, for launchers that ask for them.
- Splash images for Android 7 and older-style launches, at the sizes Capacitor's template uses.
- store/play-icon-512.png: the 512 x 512 icon for the Play Store listing.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "android" / "app" / "src" / "main" / "res"
MASKABLE = ROOT / "www" / "icons" / "maskable-512.png"
ROUNDED = ROOT / "www" / "icons" / "icon-512.png"
DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
SPLASH_BG = (18, 10, 42)  # #120a2a, the game's background


def fit_gradient(rgb: np.ndarray, band: int = 28):
    """Least-squares fit of colour = a + b*x + c*y per channel, from the border band (no glyph there)."""
    h, w, _ = rgb.shape
    ys, xs = np.mgrid[0:h, 0:w]
    border = (xs < band) | (xs >= w - band) | (ys < band) | (ys >= h - band)
    A = np.stack([np.ones(border.sum()), xs[border], ys[border]], axis=1).astype(float)
    coef = [np.linalg.lstsq(A, rgb[..., ch][border].astype(float), rcond=None)[0] for ch in range(3)]
    return coef


def gradient(coef, x0: float, y0: float, size: int, span: float) -> Image.Image:
    """Evaluate the fitted gradient on a size x size grid covering [x0, x0+span) x [y0, y0+span) in source pixels."""
    t = (np.arange(size) + 0.5) * span / size
    xs, ys = np.meshgrid(x0 + t, y0 + t)
    chans = [np.clip(c[0] + c[1] * xs + c[2] * ys, 0, 255) for c in coef]
    return Image.fromarray(np.stack(chans, axis=-1).round().astype(np.uint8), "RGB")


def main():
    src = Image.open(MASKABLE).convert("RGBA")
    rgb = np.asarray(src)[..., :3].astype(float)
    n = src.size[0]
    coef = fit_gradient(rgb)
    bg_here = np.asarray(gradient(coef, 0, 0, n, n)).astype(float)
    diff = np.abs(rgb - bg_here).sum(axis=-1)
    mask = Image.fromarray(((diff > 48) * 255).astype(np.uint8), "L").filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    glyph = src.copy()
    glyph.putalpha(mask)
    bbox = mask.getbbox()
    diag = ((bbox[2] - bbox[0]) ** 2 + (bbox[3] - bbox[1]) ** 2) ** 0.5

    # 108 dp canvas = 1.5 x the source, so the glyph keeps its size relative to the visible 72 dp.
    canvas = int(n * 1.5)
    pad = (canvas - n) // 2
    fg = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    fg.alpha_composite(glyph, (pad, pad))
    bg = gradient(coef, -pad, -pad, canvas, canvas)
    safe = 66 / 108 * canvas
    assert diag <= safe, f"glyph diagonal {diag:.0f}px exceeds the safe zone {safe:.0f}px"

    round_src = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    circle = Image.new("L", (n * 4, n * 4), 0)
    ImageDraw.Draw(circle).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
    round_src.paste(src, (0, 0), circle.resize((n, n), Image.LANCZOS))
    rounded = Image.open(ROUNDED).convert("RGBA")

    for name, d in DENSITIES.items():
        out = RES / f"mipmap-{name}"
        out.mkdir(parents=True, exist_ok=True)
        s108, s48 = round(108 * d), round(48 * d)
        fg.resize((s108, s108), Image.LANCZOS).save(out / "ic_launcher_foreground.png", optimize=True)
        bg.resize((s108, s108), Image.LANCZOS).save(out / "ic_launcher_background.png", optimize=True)
        rounded.resize((s48, s48), Image.LANCZOS).save(out / "ic_launcher.png", optimize=True)
        round_src.resize((s48, s48), Image.LANCZOS).save(out / "ic_launcher_round.png", optimize=True)

    for xml in ("ic_launcher.xml", "ic_launcher_round.xml"):
        (RES / "mipmap-anydpi-v26" / xml).write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@mipmap/ic_launcher_background"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
            '</adaptive-icon>\n')

    for path in sorted(RES.glob("drawable*/splash.png")):
        w, h = Image.open(path).size
        img = Image.new("RGB", (w, h), SPLASH_BG)
        side = round(min(w, h) * 0.32)
        icon = rounded.resize((side, side), Image.LANCZOS)
        img.paste(icon, ((w - side) // 2, (h - side) // 2), icon)
        img.save(path, optimize=True)

    (ROOT / "store").mkdir(exist_ok=True)
    src.convert("RGB").save(ROOT / "store" / "play-icon-512.png", optimize=True)

    preview = Image.new("RGB", (4 * 230 + 20, 250), (235, 235, 240))
    full = Image.alpha_composite(bg.convert("RGBA"), fg)
    shapes = []
    for kind in ("circle", "squircle", "square", "teardrop"):
        m = Image.new("L", (canvas, canvas), 0)
        dr = ImageDraw.Draw(m)
        lo, hi = (canvas - 72 / 108 * canvas) / 2, (canvas + 72 / 108 * canvas) / 2
        if kind == "circle":
            dr.ellipse((lo, lo, hi, hi), fill=255)
        elif kind == "squircle":
            dr.rounded_rectangle((lo, lo, hi, hi), radius=(hi - lo) * 0.3, fill=255)
        elif kind == "square":
            dr.rounded_rectangle((lo, lo, hi, hi), radius=(hi - lo) * 0.08, fill=255)
        else:
            dr.rounded_rectangle((lo, lo, hi, hi), radius=(hi - lo) * 0.5, fill=255)
            dr.rectangle((hi - (hi - lo) / 2, hi - (hi - lo) / 2, hi, hi), fill=255)
        shapes.append(m)
    for i, m in enumerate(shapes):
        tile = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
        tile.paste(full, (0, 0), m)
        tile = tile.crop((pad // 2, pad // 2, canvas - pad // 2, canvas - pad // 2)).resize((210, 210), Image.LANCZOS)
        preview.paste(tile, (20 + i * 230, 20), tile)
    preview.save(ROOT / "tools" / "icon-preview.png")
    print(f"glyph diagonal {diag:.0f}px of {safe:.0f}px safe zone; icons for {len(DENSITIES)} densities, "
          f"{len(list(RES.glob('drawable*/splash.png')))} splash images, Play icon written")


if __name__ == "__main__":
    main()
