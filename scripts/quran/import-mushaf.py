#!/usr/bin/env python3
"""
Renders the owner-provided Mushaf PDF into page images for the Quran section.

    python3 -I scripts/quran/import-mushaf.py /path/to/mushaf.pdf

Writes content/ar/quran/mushaf/pages/NNN.webp (200 dpi render, margins cropped,
960 px wide, WebP q72) and the surah -> first page map from the PDF bookmarks into
content/ar/quran/mushaf/manifest.json (keeping its humanVerification block).
The pages are published only through scripts/content/build-content.ts, which
copies them to public/mushaf when the manifest is human-verified.
Needs poppler (pdftoppm), Pillow and pypdf.
"""
import hashlib, json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageOps
import pypdf

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OUT = os.path.join(ROOT, "content", "ar", "quran", "mushaf")


def render(pdf: str, page: int, dst: str, tmp: str) -> None:
    subprocess.run(["pdftoppm", "-r", "200", "-png", "-f", str(page), "-l", str(page), "-singlefile", pdf, f"{tmp}/pg"], check=True)
    im = Image.open(f"{tmp}/pg.png").convert("RGB")
    bb = ImageOps.invert(im.convert("L")).point(lambda v: 255 if v > 20 else 0).getbbox()
    pad = 16
    c = im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)))
    c = c.resize((960, round(c.height * 960 / c.width)), Image.LANCZOS)
    c.save(dst, "WEBP", quality=72, method=6)


def main(pdf: str) -> None:
    reader = pypdf.PdfReader(pdf)
    if reader.is_encrypted:
        reader.decrypt("")
    starts: dict[int, int] = {}

    def walk(items):
        for x in items:
            if isinstance(x, list):
                walk(x)
                continue
            m = re.match(r"^(.+?)\s*-(\d{3})$", x.title.strip())
            if m:
                starts[int(m.group(2))] = reader.get_destination_page_number(x) + 1

    walk(reader.outline)
    missing = [n for n in range(1, 115) if n not in starts]
    if missing:
        sys.exit(f"bookmarks missing for surahs {missing}")

    os.makedirs(os.path.join(OUT, "pages"), exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for p in range(1, len(reader.pages) + 1):
            dst = os.path.join(OUT, "pages", f"{p:03d}.webp")
            if not os.path.exists(dst):
                render(pdf, p, dst, tmp)

    path = os.path.join(OUT, "manifest.json")
    manifest = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    manifest.setdefault("source", {})
    manifest["source"]["pages"] = len(reader.pages)
    manifest["source"]["sha256"] = hashlib.sha256(open(pdf, "rb").read()).hexdigest()
    manifest.setdefault("humanVerification", {"status": "pending_review"})
    manifest["surahStartPage"] = {str(n): starts[n] for n in range(1, 115)}
    json.dump(manifest, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"mushaf: {len(reader.pages)} pages, 114 surah starts")


if __name__ == "__main__":
    main(sys.argv[1])
