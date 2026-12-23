"""Builds the single voice-recording workbook (one sheet per game) and the matching line order.

Reads docs/games/GAME_AUDIO_MANIFEST.json, keeps every distinct spoken line once per game in manifest
order (the one general line joins the first game), and writes:
  - docs/games/voice-script-order.json  (what scripts/games/import_voice.py splits recordings against)
  - the workbook at the path given (default: ghiras-voice-script.xlsx)
Run again whenever lines are added: the sheet and the order always match.
Usage: python3 scripts/games/voice_sheet.py [out.xlsx]
"""
import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parents[2]
GAMES = [
    ("quran-journey", "رحلة الثلاثين جزءًا"),
    ("mosque-maze", "متاهة المسجد"),
    ("good-deeds-runner", "سباق الأخلاق"),
    ("prayer-sky", "رحلة الصلوات الخمس"),
    ("wudu-hero", "بطل الوضوء"),
]
README = [
    "طريقة التسجيل",
    "1) سجّل كل لعبة في ملف صوتي لوحده (5 ملفات: ملف لكل شيت). اسم الملف = اسم الشيت.",
    "2) اقرأ الجمل بالترتيب من أول الشيت لآخره، جملة واحدة كل مرة.",
    "3) اسكت حوالي ثانيتين بين كل جملة والتانية. ده اللي بيخليني أفصل الجمل أوتوماتيك.",
    "4) لو غلطت في جملة: اسكت 6 ثواني كاملة، وبعدين أعد نفس الجملة من الأول. السكتة الطويلة دي بتقولّي أشيل المحاولة الغلط.",
    "5) مكان هادي، الموبايل على بعد شبر من البُق، من غير مروحة أو تكييف عالي.",
    "6) صوت طفل (بوجود ولي الأمر) أو كبير بصوت لطيف وواضح، بالفصحى البسيطة، وبتمهّل.",
    "7) ابعت الملفات بأي صيغة (m4a من Voice Memos تمام).",
    "ملحوظة: الأذان مش في الشيت ده، لأنه محتاج تسجيل مؤذّن مرخّص لوحده.",
]


def ordered_lines():
    manifest = json.loads((ROOT / "docs/games/GAME_AUDIO_MANIFEST.json").read_text())
    out = {name: [] for _, name in GAMES}
    names = dict(GAMES)
    for line in manifest["lines"]:
        name = names.get(line["game"], GAMES[0][1])
        if line["text"] not in out[name]:
            out[name].append(line["text"])
    return out


def main():
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("ghiras-voice-script.xlsx")
    lines = ordered_lines()
    (ROOT / "docs/games/voice-script-order.json").write_text(
        json.dumps(lines, ensure_ascii=False, indent=1) + "\n"
    )
    wb = Workbook()
    ws = wb.active
    ws.title = "اقرأ أولًا"
    ws.sheet_view.rightToLeft = True
    ws.column_dimensions["A"].width = 110
    for i, t in enumerate(README, 1):
        c = ws.cell(row=i, column=1, value=t)
        c.font = Font(name="Arial", size=14 if i == 1 else 12, bold=i == 1)
        c.alignment = Alignment(wrap_text=True, vertical="top")
    head = PatternFill("solid", fgColor="DDF3E4")
    for n, (_, name) in enumerate(GAMES, 1):
        s = wb.create_sheet(f"{n}-{name}")
        s.sheet_view.rightToLeft = True
        for col, w in (("A", 7), ("B", 80), ("C", 14)):
            s.column_dimensions[col].width = w
        for col, t in enumerate(("رقم", "الجملة", "تم التسجيل؟"), 1):
            c = s.cell(row=1, column=col, value=t)
            c.font = Font(name="Arial", size=12, bold=True)
            c.fill = head
        for i, text in enumerate(lines[name], 1):
            s.cell(row=i + 1, column=1, value=i).font = Font(name="Arial", size=12)
            c = s.cell(row=i + 1, column=2, value=text)
            c.font = Font(name="Arial", size=14)
            c.alignment = Alignment(wrap_text=True, vertical="center")
        s.freeze_panes = "A2"
    wb.save(target)
    print({k: len(v) for k, v in lines.items()}, "total", sum(len(v) for v in lines.values()))


if __name__ == "__main__":
    main()
