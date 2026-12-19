"""Split one recording per game into lines and wire them into the games.

Usage: python3 scripts/games/import_voice.py <folder with 5 recordings>
Each file name contains its sheet name (e.g. "1-رحلة الثلاثين جزءًا.m4a" or starts with "1-").
Lines are separated by ~2 s of silence; a silence of 5 s or more means "discard the previous take".
Writes public/audio/games/<sha1>.mp3 and src/features/adventures/services/recorded.json (text -> url).
"""
import hashlib, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
ORDER = json.loads((ROOT / "docs/games/voice-script-order.json").read_text())
OUT = ROOT / "public/audio/games"
REC = ROOT / "src/features/adventures/services/recorded.json"

def segments(path: pathlib.Path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "silencedetect=noise=-38dB:d=0.9", "-f", "null", "-"], capture_output=True, text=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    speech, cur = [], 0.0
    for s, e in zip(starts, ends + [dur]):
        if s - cur > 0.25:
            speech.append([cur, s, e - s])  # start, end, following silence
        cur = e
    if dur - cur > 0.25:
        speech.append([cur, dur, 0])
    takes = []
    for seg in speech:
        if takes and takes[-1][2] >= 5:  # long pause after the previous take: it was a mistake
            takes.pop()
        takes.append(seg)
    return takes

def main(folder: str):
    OUT.mkdir(parents=True, exist_ok=True)
    recorded = json.loads(REC.read_text())
    files = list(pathlib.Path(folder).iterdir())
    report = []
    for i, (sheet, lines) in enumerate(ORDER.items(), 1):
        match = [f for f in files if sheet in f.name or f.name.startswith(f"{i}-") or f.stem == str(i)]
        if not match:
            report.append(f"{sheet}: no file"); continue
        takes = segments(match[0])
        report.append(f"{sheet}: {len(takes)} takes for {len(lines)} lines" + ("" if len(takes) == len(lines) else "  <-- MISMATCH, nothing imported"))
        if len(takes) != len(lines):
            continue
        for (s, e, _), text in zip(takes, lines):
            name = hashlib.sha1(text.encode()).hexdigest()[:16] + ".mp3"
            subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{max(0, s - 0.08):.3f}", "-to", f"{e + 0.15:.3f}", "-i", str(match[0]),
                            "-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "44100", "-b:a", "64k", str(OUT / name)], check=True)
            recorded[text] = f"/audio/games/{name}"
    REC.write_text(json.dumps(recorded, ensure_ascii=False, indent=1) + "\n")
    print("\n".join(report))

if __name__ == "__main__":
    main(sys.argv[1])
