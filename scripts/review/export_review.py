"""
Exports all religious content (and the religious references of akhlaq scenarios)
into a review workbook for a qualified scholar.

    python3 scripts/review/export_review.py OUT.xlsx

Column A ("المعرّف") is the key used to import decisions back; do not edit it.
"""
import glob, json, os, sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = os.path.join(ROOT, "content", "ar")
OUT = sys.argv[1]

FONT = "Arial"
HEAD_FILL = PatternFill("solid", fgColor="145C46")
INPUT_FILL = PatternFill("solid", fgColor="FFF4CC")
thin = Side(style="thin", color="C9D6D2")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
DECISIONS = ["معتمد", "معتمد بعد التعديل", "يحتاج مراجعة إضافية", "مرفوض"]

AGES = {"seeds": "4–6", "buds": "7–9", "trees": "10–12", "fruits": "13+"}
META = {"id", "slug", "module", "ageGroup", "category", "illustration", "scene", "icon", "cover", "order", "religious",
        "sourceType", "sourceName", "sourceReference", "sourceUrl", "authenticity", "reviewStatus", "reviewedBy",
        "reviewedAt", "version", "difficulty", "readingMinutes", "deck", "answerIndex", "reference", "quran"}
LABELS = {
    "title": "العنوان", "learningObjective": "الهدف", "steps": "الخطوات", "content": "النص", "note": "ملاحظة",
    "quiz": "الأسئلة", "prompt": "السؤال", "options": "الخيارات", "explanation": "الشرح", "chapters": "الفصول",
    "references": "المراجع", "question": "سؤال", "moral": "العبرة", "application": "التطبيق", "assessment": "التقييم",
    "repeat": "عدد المرات", "repeatNote": "ملاحظة التكرار", "words": "معاني الكلمات", "word": "الكلمة", "meaning": "المعنى",
    "ayah": "الآية", "surah": "السورة", "name": "الاسم", "ayahRef": "موضعه في القرآن", "place": "المكان", "a": "البطاقة أ",
    "b": "البطاقة ب", "before": "قبل الفراغ", "after": "بعد الفراغ", "answer": "الإجابة", "distractors": "خيارات خاطئة",
    "items": "العناصر بالترتيب الصحيح", "situation": "الموقف", "statements": "العبارات", "clues": "التلميحات",
    "correct": "صحيحة؟", "text": "النص", "best": "الأفضل؟", "feedback": "التعليق", "advice": "النصيحة",
}

def render(v, depth=0):
    pad = "  " * depth
    if isinstance(v, dict):
        lines = []
        for k, x in v.items():
            if k in META or x in (None, "", []):
                continue
            lab = LABELS.get(k, k)
            if isinstance(x, (dict, list)):
                lines.append(f"{pad}{lab}:")
                lines.append(render(x, depth + 1))
            else:
                if isinstance(x, bool):
                    x = "نعم" if x else "لا"
                lines.append(f"{pad}{lab}: {x}")
        return "\n".join(l for l in lines if l)
    if isinstance(v, list):
        out = []
        for i, x in enumerate(v, 1):
            if isinstance(x, (dict, list)):
                out.append(f"{pad}{i})")
                out.append(render(x, depth + 1))
            else:
                out.append(f"{pad}{i}) {x}")
        return "\n".join(out)
    return f"{pad}{v}"

def answer_line(it):
    if "options" in it and "answerIndex" in it:
        return f"\nالإجابة الصحيحة: {it['options'][it['answerIndex']]}"
    return ""

def load(rel):
    return json.load(open(os.path.join(C, rel), encoding="utf-8"))

def row(key, title, text, it, extra=""):
    return {
        "key": key, "title": title, "text": (text + extra).strip(),
        "source": it.get("sourceName", ""), "ref": it.get("sourceReference", ""), "grade": it.get("authenticity", ""),
        "ages": "، ".join(AGES.get(a, a) for a in it.get("ageGroup", [])), "status": it.get("reviewStatus", ""),
    }

wb = Workbook()
readme = wb.active
readme.title = "اقرأني"

sheets = []

# Quran
manifest = load("quran/manifest.json")
quran_rows = []
for f in sorted(glob.glob(os.path.join(C, "quran/surahs/*.json"))):
    s = json.load(open(f, encoding="utf-8"))
    text = "\n".join(f"({a['n']}) {a['text']}" for a in s["ayahs"])
    quran_rows.append({"key": f"quran/surahs/{os.path.basename(f)}", "title": f"{s['number']} — سورة {s['nameAr']}",
                       "text": text, "source": "موسوعة القرآن الكريم quranenc.com (حزمة quran-json 3.1.2)",
                       "ref": f"{len(s['ayahs'])} آية", "grade": "", "ages": "", "status": manifest["humanVerification"]["status"]})
sheets.append(("القرآن الكريم", quran_rows, "قارن كل سورة بالمصحف المطبوع (رواية حفص) كلمة كلمة مع التشكيل وعلامات الوقف وترقيم الآيات. النص منقول آلياً ولم يُكتب يدوياً."))

notes = [row(f"quran/notes.json#{n['id']}", f"معاني سورة رقم {n['surah']}", render(n), n) for n in load("quran/notes.json")]
sheets.append(("معاني السور", notes, "المعاني المبسطة للأطفال: هل هي صحيحة وموافقة للتفسير المعتمد؟"))

lessons = [row(f"prayer/lessons.json#{l['id']}", l["title"], render(l), l) for l in load("prayer/lessons.json")]
lessons += [row(f"wudu/lessons.json#{l['id']}", l["title"], render(l), l) for l in load("wudu/lessons.json")]
sheets.append(("الصلاة والوضوء", lessons, "صحة الخطوات وترتيبها، والتفريق بين الفرض والسنة، ومراعاة الخلاف المعتبر."))

stories = []
for f in sorted(glob.glob(os.path.join(C, "stories/*.json"))):
    s = json.load(open(f, encoding="utf-8"))
    stories.append(row(f"stories/{os.path.basename(f)}#{s['id']}", s["title"], render(s), s))
sheets.append(("قصص الأنبياء", stories, "ثبوت الأحداث من القرآن والسنة الصحيحة، وعدم نسبة كلام غير ثابت للأنبياء، وتجنب الإسرائيليات."))

adhkar = []
for d in load("adhkar/adhkar.json"):
    extra = ""
    if d.get("quran"):
        q = d["quran"]
        extra = "\n[نص قرآني يُعرض من المصدر الموثّق: " + ("، ".join(f"سورة {n}" for n in q.get("surahs", [])) or q.get("excerpt", "")) + "]"
    adhkar.append(row(f"adhkar/adhkar.json#{d['id']}", d["title"], render(d), d, extra))
sheets.append(("الأذكار", adhkar, "مطابقة اللفظ للمصدر، ودرجة الحديث، وعدد التكرار (لا يُذكر إلا إذا ثبت)."))

qs = [row(f"quizzes/questions.json#{q['id']}", q["id"], render(q), q, answer_line(q)) for q in load("quizzes/questions.json") if q.get("religious")]
sheets.append(("أسئلة المسابقات", qs, "إجابة صحيحة واحدة فقط، وصحة الشرح، ومناسبة الصعوبة للعمر."))

games = []
for f in sorted(glob.glob(os.path.join(C, "games/*.json"))):
    name = os.path.basename(f)
    for it in json.load(open(f, encoding="utf-8")):
        if not it.get("religious", True):
            continue
        title = it.get("title") or it.get("name") or it.get("answer") or it.get("situation") or it["id"]
        extra = answer_line(it)
        if isinstance(it.get("question"), dict):
            extra += answer_line(it["question"])
        games.append(row(f"games/{name}#{it['id']}", f"{name.replace('.json','')}: {title}", render(it), it, extra))
sheets.append(("عناصر الألعاب", games, "صحة كل معلومة وإجابة، وبخاصة أسماء الله الحسنى ومعانيها وأحداث السيرة."))

refs = []
for s in load("akhlaq/scenarios.json"):
    r = s.get("reference")
    if r:
        refs.append(row(f"akhlaq/scenarios.json#{s['id']}#reference", s["title"], f"الموقف: {s['content']}\n\nالمرجع الإسلامي: {r.get('text','')}", r))
sheets.append(("مراجع الأخلاق", refs, "المرجع (آية أو حديث) المرفق بموقف أخلاقي: هل هو صحيح ومناسب للموقف؟"))

cards = []
if os.path.exists(os.path.join(C, "cards/cards.json")):
    for it in load("cards/cards.json"):
        body = "\n".join((b["label"] + " — " if b.get("label") else "") + b["text"] for b in it["blocks"])
        extra = (f"\n\nالسؤال: {it['question']['prompt']}\nالإجابة: {it['question']['answer']}" if it.get("question") else "") + (f"\nالمرجع القرآني: {it['quranRefs']}" if it.get("quranRefs") else "")
        cards.append(row(f"cards/cards.json#{it['id']}", it["title"], body, it, extra))
sheets.append(("حكايات ودروس", cards, "المحتوى الذي أضفته في «محتوى جديد»: راجعه واكتب اسمك وتاريخ المراجعة ليُنشر."))

COLS = [("المعرّف (لا تعدّله)", 26), ("العنوان", 26), ("النص للمراجعة", 80), ("المصدر", 24), ("المرجع", 26),
        ("درجة الحديث", 18), ("العمر", 12), ("الحالة الحالية", 14), ("القرار", 18), ("التصحيح المقترح", 50),
        ("ملاحظات", 30), ("اسم المراجع", 20), ("تاريخ المراجعة", 16)]
INPUT_COLS = {9, 10, 11, 12, 13}

def style_header(ws, cols):
    for i, (h, w) in enumerate(cols, 1):
        c = ws.cell(row=1, column=i, value=h)
        c.font = Font(name=FONT, bold=True, color="FFFFFF")
        c.fill = HEAD_FILL
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BORDER
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "C2"
    ws.sheet_view.rightToLeft = True

summary_refs = []
for title, rows, hint in sheets:
    ws = wb.create_sheet(title)
    style_header(ws, COLS)
    dv = DataValidation(type="list", formula1='"' + ",".join(DECISIONS) + '"', allow_blank=True)
    dv.prompt = "اختر القرار"
    ws.add_data_validation(dv)
    dvd = DataValidation(type="date", operator="greaterThan", formula1="DATE(2024,1,1)", allow_blank=True)
    dvd.error = "اكتب تاريخاً صحيحاً"
    ws.add_data_validation(dvd)
    for r_i, r in enumerate(rows, 2):
        vals = [r["key"], r["title"], r["text"], r["source"], r["ref"], r["grade"], r["ages"], r["status"], None, None, None, None, None]
        for c_i, v in enumerate(vals, 1):
            c = ws.cell(row=r_i, column=c_i, value=v)
            c.font = Font(name="Arial" if c_i != 3 else "Arial", size=11 if c_i != 3 else 12)
            c.alignment = Alignment(vertical="top", wrap_text=True, horizontal="right")
            c.border = BORDER
            if c_i in INPUT_COLS:
                c.fill = INPUT_FILL
        ws.cell(row=r_i, column=1).font = Font(name=FONT, size=9, color="6B7F7A")
        ws.cell(row=r_i, column=13).number_format = "yyyy-mm-dd"
        lines = r["text"].count("\n") + 1
        ws.row_dimensions[r_i].height = min(409, max(30, 15 * lines))
    last = len(rows) + 1
    dv.add(f"I2:I{last}")
    dvd.add(f"M2:M{last}")
    ws.auto_filter.ref = f"A1:M{last}"
    summary_refs.append((title, last, hint))

# Summary sheet with live formulas
sm = wb.create_sheet("ملخص", 1)
sm.sheet_view.rightToLeft = True
heads = [("القسم", 22), ("عدد العناصر", 14)] + [(d, 16) for d in DECISIONS] + [("لم يُراجع بعد", 16), ("ما يُراجع فيه", 70)]
for i, (h, w) in enumerate(heads, 1):
    c = sm.cell(row=1, column=i, value=h)
    c.font = Font(name=FONT, bold=True, color="FFFFFF"); c.fill = HEAD_FILL
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True); c.border = BORDER
    sm.column_dimensions[get_column_letter(i)].width = w
for r_i, (title, last, hint) in enumerate(summary_refs, 2):
    q = f"'{title}'"
    vals = [title, f"=COUNTA({q}!A2:A{last})"]
    vals += [f'=COUNTIF({q}!I2:I{last},"{d}")' for d in DECISIONS]
    vals += [f"=B{r_i}-SUM(C{r_i}:F{r_i})", hint]
    for c_i, v in enumerate(vals, 1):
        c = sm.cell(row=r_i, column=c_i, value=v)
        c.font = Font(name=FONT); c.border = BORDER
        c.alignment = Alignment(horizontal="right", vertical="top", wrap_text=True)
tot = len(summary_refs) + 2
sm.cell(row=tot, column=1, value="المجموع").font = Font(name=FONT, bold=True)
for c_i in range(2, 8):
    col = get_column_letter(c_i)
    c = sm.cell(row=tot, column=c_i, value=f"=SUM({col}2:{col}{tot-1})")
    c.font = Font(name=FONT, bold=True); c.border = BORDER

# New content template
nw = wb.create_sheet("محتوى جديد")
nw.sheet_view.rightToLeft = True
ncols = [("النوع", 18), ("العنوان", 26), ("النص (بلا نص قرآني — اكتب السورة والآية فقط)", 70), ("السورة:الآية إن وجدت", 18),
         ("المصدر", 24), ("المرجع (الكتاب ورقم الحديث)", 28), ("درجة الحديث ومن حكم بها", 24), ("العمر", 14),
         ("سؤال للطفل (اختياري)", 30), ("الإجابة الصحيحة", 20), ("اسم المراجع", 20), ("تاريخ المراجعة", 16)]
for i, (h, w) in enumerate(ncols, 1):
    c = nw.cell(row=1, column=i, value=h)
    c.font = Font(name=FONT, bold=True, color="FFFFFF"); c.fill = HEAD_FILL
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True); c.border = BORDER
    nw.column_dimensions[get_column_letter(i)].width = w
nw.row_dimensions[1].height = 45
example = ["مثال: حديث", "مثال — الرحمة بالحيوان", "(اكتب هنا نص الحديث كما في المصدر، ثم شرحاً قصيراً للطفل)", "",
           "صحيح البخاري", "صحيح البخاري (رقم الحديث)", "صحيح — رواه البخاري", "7–9", "ماذا تعلمنا من الحديث؟", "", "", ""]
for c_i, v in enumerate(example, 1):
    c = nw.cell(row=2, column=c_i, value=v)
    c.font = Font(name=FONT, italic=True, color="6B7F7A"); c.alignment = Alignment(wrap_text=True, vertical="top", horizontal="right")
types = DataValidation(type="list", formula1='"قصة,حديث,دعاء أو ذكر,درس,سؤال مسابقة,معلومة سيرة,أخرى"', allow_blank=True)
nw.add_data_validation(types); types.add("A3:A500")
for r_i in range(3, 60):
    for c_i in range(1, 13):
        c = nw.cell(row=r_i, column=c_i); c.fill = INPUT_FILL; c.border = BORDER
        c.font = Font(name=FONT); c.alignment = Alignment(wrap_text=True, vertical="top", horizontal="right")
    nw.cell(row=r_i, column=12).number_format = "yyyy-mm-dd"

# Read-me
readme.sheet_view.rightToLeft = True
readme.column_dimensions["A"].width = 110
lines = [
    ("ملف مراجعة المحتوى الإسلامي — غِراس", True),
    ("كل المحتوى في هذا الملف أعدّه فريق التطوير بمساعدة الذكاء الاصطناعي، ولم يراجعه أي عالم بعد. لن يُنشر أي عنصر للعامة حتى يعتمده مراجع مؤهل باسمه.", False),
    ("", False),
    ("طريقة المراجعة", True),
    ("1. افتح كل ورقة (القرآن الكريم، معاني السور، الصلاة والوضوء، ...). كل صف عنصر واحد.", False),
    ("2. الخلايا الصفراء فقط هي التي تُعبّأ: القرار، التصحيح المقترح، ملاحظات، اسم المراجع، تاريخ المراجعة.", False),
    ("3. اختر القرار من القائمة: معتمد / معتمد بعد التعديل / يحتاج مراجعة إضافية / مرفوض.", False),
    ("4. عند «معتمد بعد التعديل» اكتب النص الصحيح كاملاً في عمود «التصحيح المقترح».", False),
    ("5. اكتب اسم المراجع الحقيقي وتاريخ المراجعة (مثل 2026-12-20) في كل صف تراجعه.", False),
    ("6. لا تعدّل عمود «المعرّف»؛ نستخدمه لإعادة إدخال قراراتك إلى التطبيق.", False),
    ("", False),
    ("مثال على صف مُعبّأ", True),
    ("القرار: معتمد بعد التعديل | التصحيح المقترح: (النص المصحَّح كاملاً) | ملاحظات: الرقم الصحيح للحديث كذا | اسم المراجع: (الاسم) | التاريخ: 2026-12-20", False),
    ("", False),
    ("تنبيهات", True),
    ("• نصوص القرآن منقولة آلياً من مصدر موثّق ولم تُكتب يدوياً؛ المطلوب مقارنتها بالمصحف المطبوع.", False),
    ("• عدد التكرار في الأذكار لا يُذكر إلا إذا ثبت في المصدر. درجات الأحاديث غير المعروفة تُركت للمراجع.", False),
    ("• النقاط في التطبيق «نقاط تعلّم» فقط، لا تُسمّى حسنات ولا تُعطى على العبادات.", False),
    ("• ورقة «ملخص» تحسب التقدم تلقائياً. ورقة «محتوى جديد» لإضافة محتوى جديد بالصيغة نفسها.", False),
]
for i, (t, bold) in enumerate(lines, 1):
    c = readme.cell(row=i, column=1, value=t)
    c.font = Font(name=FONT, bold=bold, size=14 if bold else 12, color="145C46" if bold else "183B35")
    c.alignment = Alignment(wrap_text=True, horizontal="right", vertical="top")

wb.save(OUT)
print({t: len(r) for t, r, _ in sheets})
