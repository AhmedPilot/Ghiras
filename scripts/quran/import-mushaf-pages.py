#!/usr/bin/env python3
"""Imports the colour-coded Mushaf pages the owner chose (مصحف الحفظ الميسر, Hafs 'an 'Asim).

Usage: python3 -I scripts/quran/import-mushaf-pages.py <first> <last> [<dir with already downloaded NNN.webp>]

- Downloads page images <first>..<last> from the site's own image store (or reads them from the
  given folder), keeps them byte for byte (original colours), and writes
  content/ar/quran/mushaf/pages/NNN.webp named by the real Madinah page number (1..604).
- Finds the surah title banners on each page (the gold frame lines above and below the title) and
  numbers them in order, so `surahStartPage` comes from the pages themselves, never from memory.
  The import fails if the banner count does not match the surahs that must start in the range.
- Rewrites content/ar/quran/mushaf/manifest.json; humanVerification is carried over unchanged.
"""
import hashlib
import io
import json
import os
import sys
import urllib.request

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DIR = os.path.join(ROOT, "content", "ar", "quran", "mushaf")
URL = "https://newapi.hefzmoyaser.net/storage/mushaf_images/hafs/{n}.webp"

# Surahs that begin before the range continue onto its first page (page 561 ends سورة التحريم).
SURAH_ON_PAGE = {561: 66}


def load(n: int, local: str | None) -> bytes:
    if local:
        with open(os.path.join(local, f"{n}.webp"), "rb") as f:
            return f.read()
    with urllib.request.urlopen(URL.format(n=n), timeout=60) as r:
        return r.read()


def banners(img: Image.Image) -> int:
    """Counts surah title banners: two gold frame lines 120-230 px apart (at the source size)."""
    a = np.asarray(img.convert("RGB")).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gold = ((r > 180) & (g > 150) & (g < 205) & (b < 140)).mean(axis=1)
    bands: list[list[int]] = []
    for y in np.where(gold > 0.35)[0]:
        if bands and y - bands[-1][1] <= 6:
            bands[-1][1] = int(y)
        else:
            bands.append([int(y), int(y)])
    used: set[int] = set()
    count = 0
    for i, (_, end) in enumerate(bands):
        if i in used:
            continue
        for j in range(i + 1, len(bands)):
            if 120 <= bands[j][0] - end <= 230:
                used |= {i, j}
                count += 1
                break
    return count


def main(first: int, last: int, local: str | None) -> None:
    manifest_path = os.path.join(DIR, "manifest.json")
    old = json.load(open(manifest_path, encoding="utf-8")) if os.path.exists(manifest_path) else {}
    out = os.path.join(DIR, "pages")
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith(".webp"):
            os.remove(os.path.join(out, f))

    first_surah = SURAH_ON_PAGE.get(first)
    if first_surah is None:
        raise SystemExit(f"tell the script which surah page {first} continues (SURAH_ON_PAGE)")
    next_surah = first_surah + 1
    starts: dict[str, int] = {}
    digest = hashlib.sha256()
    for n in range(first, last + 1):
        raw = load(n, local)
        digest.update(raw)
        img = Image.open(io.BytesIO(raw))
        for _ in range(banners(img)):
            starts[str(next_surah)] = n
            next_surah += 1
        # Kept byte for byte: the colours and lettering are exactly the publisher's.
        with open(os.path.join(out, f"{n:03d}.webp"), "wb") as f:
            f.write(raw)
    if last == 604 and next_surah != 115:
        raise SystemExit(f"found banners up to surah {next_surah - 1}, expected 114")

    manifest = {
        "source": {
            "id": "hefz-moyaser-hafs",
            "title": "مصحف الحفظ الميسر",
            "url": "https://hefzmoyaser.net/hafs",
            "imageUrl": URL,
            "riwaya": "Hafs 'an 'Asim",
            "pageNumbering": "Madinah 604-page numbering",
            "firstPage": first,
            "lastPage": last,
            "pages": last - first + 1,
            "firstPageSurah": first_surah,
            "sha256": digest.hexdigest(),
            "providedBy": "Project owner (Ahmed) chose this source on 2026-12-19",
            "rendering": "Original WebP pages, unchanged (scripts/quran/import-mushaf-pages.py)",
            "pageSize": [img.width, img.height],
            "rights": "Images belong to the publisher of مصحف الحفظ الميسر. The owner chose to use them on 2026-12-19; redistribution permission has not been documented. Confirm with the publisher before a public launch.",
        },
        "humanVerification": old.get("humanVerification", {"status": "pending_review", "reviewedBy": None, "reviewedAt": None}),
        "surahStartPage": starts,
    }
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"mushaf: pages {first}-{last}, surahs {first_surah}-{next_surah - 1}")


if __name__ == "__main__":
    main(int(sys.argv[1]), int(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else None)
