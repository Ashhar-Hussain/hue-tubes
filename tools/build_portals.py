"""Build the web game for game portals.

    dist/hue-tubes-crazygames.zip   with the CrazyGames HTML5 SDK v3: rewarded videos for extra hints and an
                                    occasional midgame ad, under the same rules as the Android app
    dist/hue-tubes-itch.zip         for itch.io, with no ads

Both builds leave out the service worker and the web app manifest (the portal hosts the files) and hide the
footer links (each portal shows its own privacy policy). Upload a zip as an HTML5 game; index.html is at its root.
Run: python3 tools/build_portals.py
"""
import pathlib
import re
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
WWW, DIST = ROOT / "www", ROOT / "dist"
SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'
LEAVE_OUT = ("sw.js", "manifest.webmanifest")


def build(name: str, scripts: str) -> pathlib.Path:
    out = DIST / name
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(WWW, out, ignore=shutil.ignore_patterns(*LEAVE_OUT))
    page = out / "index.html"
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", page.read_text(encoding="utf-8"))
    app = '<script type="module" src="app.js"></script>'
    assert app in html, "index.html no longer loads app.js the expected way"
    page.write_text(html.replace(app, f"{scripts}\n{app}"), encoding="utf-8")
    zpath = DIST / f"hue-tubes-{name}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(out.rglob("*")):
            if f.is_file():
                z.write(f, f.relative_to(out).as_posix())
    return zpath


if __name__ == "__main__":
    built = [build("crazygames", f'{SDK}\n<script>window.HUE_PORTAL = "crazygames";</script>'),
             build("itch", '<script>window.HUE_PORTAL = "itch";</script>')]
    for z in built:
        print(f"{z.relative_to(ROOT)}  {z.stat().st_size / 1024:.0f} KB")
