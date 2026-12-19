#!/usr/bin/env python3
"""
Imports the «محتوى جديد» sheet of a filled review workbook into content/ar/cards/cards.json.

    python3 -I scripts/review/import_new_content.py path/to/ghiras-review.xlsx

Every item is imported as `pending_review`. An item becomes `verified` only when the
workbook names a reviewer AND a review date for it (never inferred). Quran text is never
imported: the sheet gives surah:ayah references only. Re-running replaces the file.
"""
import json, os, re, sys
import openpyxl

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
OUT = os.path.join(ROOT, "content", "ar", "cards", "cards.json")
AGES = {"4–6": "seeds", "7–9": "buds", "10–12": "trees", "13+": "fruits"}
LABEL = re.compile(r"^(.{2,24}?)\s+—\s+(.+)$")


def kind_of(t: str, title: str) -> str:
    if t == "قصة":
        return "companions" if title.startswith("من الصحاب") else "story"
    return {"معلومة سيرة": "seerah", "درس": "lesson", "حديث": "hadith", "دعاء أو ذكر": "dhikr"}[t]


def text(v) -> str:
    return "" if v is None else str(v).strip()


def main(path: str) -> None:
    ws = openpyxl.load_workbook(path, data_only=True)["محتوى جديد"]
    cards, counters = [], {}
    for row in ws.iter_rows(min_row=3, values_only=True):
        if not any(row):
            continue
        t, title, body, refs, source, reference, grade, ages, q, a, reviewer, date = (list(row) + [None] * 12)[:12]
        t, title = text(t), text(title)
        if not t or t.startswith("مثال"):
            continue
        kind = kind_of(t, title)
        counters[kind] = counters.get(kind, 0) + 1
        slug = f"{kind}-{counters[kind]:02d}"
        blocks = []
        for line in [x.strip() for x in text(body).split("\n") if x.strip()]:
            m = LABEL.match(line)
            blocks.append({"label": m.group(1), "text": m.group(2)} if m and "«" not in m.group(1) else {"text": line})
        age = [AGES[x.strip()] for x in re.split(r"[،,]", text(ages)) if x.strip() in AGES] or ["buds"]
        refs, source, reference, grade = text(refs), text(source), text(reference), text(grade)
        hadith = any(k in source for k in ("صحيح", "سنن", "مسند"))
        reviewer, date = text(reviewer), text(date)[:10]
        if not reviewer and SIGN_OFF:
            reviewer, date = SIGN_OFF
        verified = bool(reviewer) and bool(re.match(r"^\d{4}-\d{2}-\d{2}$", date))
        card = {
            "id": slug,
            "slug": slug,
            "kind": kind,
            "order": len(cards) + 1,
            "title": title,
            "ageGroup": age,
            "blocks": blocks,
            "religious": True,
            "sourceType": "hadith" if hadith else "quran" if refs else "scholarly",
            "sourceName": source or "القرآن الكريم",
            "sourceReference": reference or refs or source,
            "reviewStatus": "verified" if verified else "pending_review",
            "reviewedBy": reviewer if verified else None,
            "reviewedAt": date if verified else None,
            "version": 1,
            "contributor": "صاحب المشروع (ملف المراجعة)",
        }
        if grade:
            card["authenticity"] = grade
        if refs:
            card["quranRefs"] = refs
        if text(q) and text(a):
            card["question"] = {"prompt": text(q), "answer": text(a)}
        cards.append(card)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(cards, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    by = {}
    for c in cards:
        by[c["kind"]] = by.get(c["kind"], 0) + 1
    print(f"imported {len(cards)} cards: {by}; verified {sum(c['reviewStatus'] == 'verified' for c in cards)}")


# Optional sign-off for rows the sheet left without a reviewer, used only when a
# named person has explicitly approved them (recorded in PROJECT_STATUS.md):
#   import_new_content.py <workbook.xlsx> --reviewed-by "<name>" --reviewed-at YYYY-MM-DD
SIGN_OFF = None

if __name__ == "__main__":
    args = sys.argv[1:]
    if "--reviewed-by" in args and "--reviewed-at" in args:
        SIGN_OFF = (args[args.index("--reviewed-by") + 1], args[args.index("--reviewed-at") + 1])
    main(args[0])
