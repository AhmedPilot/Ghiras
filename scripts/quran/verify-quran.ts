/**
 * Re-verifies imported Quran files: ordering, ayah counts against an
 * independent metadata package, per-surah checksums, source version and
 * byte-for-byte equality with the pinned source package.
 *
 * Usage: pnpm quran:verify  (exit code 1 on any failure)
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { getAyahCountInSurah } from "quran-meta/hafs";

const require = createRequire(import.meta.url);
const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

const root = process.cwd();
const manifest = JSON.parse(readFileSync(path.join(root, "content/ar/quran/manifest.json"), "utf8"));
const source = JSON.parse(
  readFileSync(path.join(path.dirname(require.resolve("quran-json/package.json")), "dist/quran.json"), "utf8"),
) as { verses: { id: number; text: string }[] }[];

const errors: string[] = [];
const dir = path.join(root, "content/ar/quran/surahs");
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();

for (const n of manifest.scope as number[]) {
  if (!files.includes(`${String(n).padStart(3, "0")}.json`)) errors.push(`Missing file for surah ${n}`);
}

for (const f of files) {
  const s = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
  const n = s.number as number;
  const tag = `Surah ${n}`;
  if (f !== `${String(n).padStart(3, "0")}.json`) errors.push(`${tag}: filename mismatch`);
  const expected = getAyahCountInSurah(n as never);
  if (s.ayahCount !== expected || s.ayahs.length !== expected) errors.push(`${tag}: ayah count ${s.ayahs.length} ≠ ${expected}`);
  s.ayahs.forEach((a: { n: number; text: string }, i: number) => {
    if (a.n !== i + 1) errors.push(`${tag}: ayah order broken at index ${i}`);
    const src = source[n - 1]?.verses[i]?.text;
    if (src !== a.text) errors.push(`${tag}:${a.n} text differs from pinned source`);
  });
  const checksum = sha256(s.ayahs.map((a: { n: number; text: string }) => `${a.n}|${a.text}`).join("\n"));
  if (checksum !== s.checksum) errors.push(`${tag}: checksum mismatch in file`);
  if (manifest.surahs[String(n)]?.checksum !== checksum) errors.push(`${tag}: checksum mismatch with manifest`);
  if (s.sourceVersion !== manifest.source.packageVersion) errors.push(`${tag}: source version mismatch`);
  if (s.sourceId !== manifest.source.id) errors.push(`${tag}: source attribution missing`);
}

const excerpts = JSON.parse(readFileSync(path.join(root, "content/ar/quran/excerpts.json"), "utf8")) as {
  id: string; surah: number; from: number; to: number; checksum: string; ayahs: { n: number; text: string }[];
}[];
for (const e of excerpts) {
  e.ayahs.forEach((a) => {
    if (source[e.surah - 1]?.verses[a.n - 1]?.text !== a.text) errors.push(`Excerpt ${e.id}: ${e.surah}:${a.n} differs from source`);
  });
  if (e.ayahs.length !== e.to - e.from + 1) errors.push(`Excerpt ${e.id}: wrong ayah count`);
  const c = sha256(e.ayahs.map((a) => `${a.n}|${a.text}`).join("\n"));
  if (c !== e.checksum) errors.push(`Excerpt ${e.id}: checksum mismatch`);
}

if (errors.length) {
  console.error(`Quran verification FAILED (${errors.length}):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log(`Quran verification passed: ${files.length} surahs, source ${manifest.source.package}@${manifest.source.packageVersion}.`);
