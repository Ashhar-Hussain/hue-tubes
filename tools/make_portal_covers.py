"""Make the cover images for web game portals from the game's own screenshots and icon.

    store/portals/cover-landscape-1920x1080.png   CrazyGames (16:9)
    store/portals/cover-portrait-800x1200.png     CrazyGames (2:3)
    store/portals/cover-square-800x800.png        CrazyGames (1:1)
    store/portals/itch-cover-630x500.png          itch.io

Run: python3 tools/make_portal_covers.py   (needs Pillow and the Inter Display font)
"""
import pathlib

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
STORE, OUT = ROOT / "store", ROOT / "store" / "portals"
FONT_DIR = pathlib.Path("/usr/share/fonts/opentype/inter")
TITLE_FONT, BODY_FONT = FONT_DIR / "InterDisplay-Black.otf", FONT_DIR / "InterDisplay-SemiBold.otf"
TOP, BOTTOM = (43, 21, 87), (18, 10, 42)            # the game's own background colours
GOLD, SOFT = (255, 200, 61), (201, 191, 230)


def background(w, h):
    """Radial gradient like the game: light purple at the top centre, deep purple at the edges."""
    small = Image.new("RGB", (64, 64))
    px = small.load()
    for y in range(64):
        for x in range(64):
            d = min(1.0, (((x - 32) / 40) ** 2 + ((y + 10) / 60) ** 2) ** 0.5)
            px[x, y] = tuple(round(TOP[i] + (BOTTOM[i] - TOP[i]) * d) for i in range(3))
    return small.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))


def phone(path, height, radius_frac=0.06):
    """A screenshot with rounded corners and a thin light rim."""
    shot = Image.open(path).convert("RGB")
    w = round(shot.width * height / shot.height)
    shot = shot.resize((w, height), Image.LANCZOS)
    r = round(w * radius_frac)
    mask = Image.new("L", (w, height), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, height - 1), r, fill=255)
    card = Image.new("RGBA", (w, height))
    card.paste(shot, (0, 0), mask)
    ImageDraw.Draw(card).rounded_rectangle((1, 1, w - 2, height - 2), r, outline=(255, 255, 255, 110), width=max(2, w // 180))
    return card


def paste_with_shadow(canvas, card, xy, angle=0.0, blur=28):
    if angle:
        card = card.rotate(angle, resample=Image.BICUBIC, expand=True)
    shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
    shadow.putalpha(card.getchannel("A").point(lambda a: int(a * 0.55)))
    pad = blur * 3
    sh = Image.new("RGBA", (card.width + 2 * pad, card.height + 2 * pad), (0, 0, 0, 0))
    sh.paste(shadow, (pad, pad))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (xy[0] - pad + blur // 2, xy[1] - pad + blur))
    canvas.alpha_composite(card, xy)


def icon(size):
    im = Image.open(STORE / "play-icon-512.png").convert("RGBA").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), round(size * 0.22), fill=255)
    im.putalpha(mask)
    return im


def text(draw, xy, s, font, fill, anchor="la"):
    draw.text(xy, s, font=font, fill=fill, anchor=anchor)


def landscape(w=1920, h=1080):
    c = background(w, h).convert("RGBA")
    d = ImageDraw.Draw(c)
    paste_with_shadow(c, icon(170), (150, 250))
    text(d, (150, 470), "Hue Tubes", ImageFont.truetype(str(TITLE_FONT), 150), (255, 255, 255))
    body = ImageFont.truetype(str(BODY_FONT), 50)
    text(d, (155, 640), "Sort the colours.", body, GOLD)
    text(d, (155, 705), "Calm, endless, and every level", body, SOFT)
    text(d, (155, 765), "can be solved.", body, SOFT)
    paste_with_shadow(c, phone(STORE / "screen-1.png", 820), (990, 170), angle=6)
    paste_with_shadow(c, phone(STORE / "screen-3.png", 820), (1335, 120), angle=-5)
    return c


def portrait(w=800, h=1200):
    c = background(w, h).convert("RGBA")
    d = ImageDraw.Draw(c)
    text(d, (w // 2, 70), "Hue Tubes", ImageFont.truetype(str(TITLE_FONT), 112), (255, 255, 255), "mt")
    text(d, (w // 2, 205), "Sort the colours", ImageFont.truetype(str(BODY_FONT), 44), GOLD, "mt")
    card = phone(STORE / "screen-2.png", 900)
    paste_with_shadow(c, card, ((w - card.width) // 2, 285))
    return c


def square(w=800, h=800):
    c = background(w, h).convert("RGBA")
    d = ImageDraw.Draw(c)
    ic = icon(420)
    paste_with_shadow(c, ic, ((w - 420) // 2, 90))
    text(d, (w // 2, 560), "Hue Tubes", ImageFont.truetype(str(TITLE_FONT), 112), (255, 255, 255), "mt")
    text(d, (w // 2, 690), "Sort the colours", ImageFont.truetype(str(BODY_FONT), 42), GOLD, "mt")
    return c


def itch(w=630, h=500):
    c = background(w, h).convert("RGBA")
    d = ImageDraw.Draw(c)
    text(d, (40, 150), "Hue", ImageFont.truetype(str(TITLE_FONT), 92), (255, 255, 255))
    text(d, (40, 250), "Tubes", ImageFont.truetype(str(TITLE_FONT), 92), (255, 255, 255))
    text(d, (44, 370), "Sort the colours", ImageFont.truetype(str(BODY_FONT), 30), GOLD)
    paste_with_shadow(c, phone(STORE / "screen-1.png", 430), (350, 30), angle=-4, blur=16)
    return c


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, im in [("cover-landscape-1920x1080.png", landscape()), ("cover-portrait-800x1200.png", portrait()),
                     ("cover-square-800x800.png", square()), ("itch-cover-630x500.png", itch())]:
        im.convert("RGB").save(OUT / name)
        print(OUT.relative_to(ROOT) / name, im.size)
