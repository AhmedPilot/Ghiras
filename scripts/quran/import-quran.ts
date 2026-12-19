/**
 * Quran import script.
 *
 * Imports Quran text ONLY from a pinned, attributed source package and writes
 * per-surah JSON files plus a manifest with SHA-256 checksums.
 *
 * Source text: `quran-json@3.1.2` (Uthmani text from The Noble Qur'an
 * Encyclopedia / quranenc.com, compiled by Risan Bagja Pradana, CC BY-SA 4.0).
 * Expected ayah counts: `quran-meta@7.1.0` (Hafs riwaya), an independent package.
 *
 * The Quranic text is copied byte-for-byte. It is NEVER modified, normalised
 * or generated. Derived forms (for search/exercises) are computed at runtime
 * from this text and are never displayed as Quran.
 *
 * Usage: pnpm quran:import
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { getAyahCountInSurah, getSurahMeta } from "quran-meta/hafs";

const require = createRequire(import.meta.url);

export const SOURCE = {
  id: "quranenc-uthmani-via-quran-json",
  package: "quran-json",
  packageVersion: "3.1.2",
  name: "The Noble Qur'an Encyclopedia (quranenc.com) — Uthmani text",
  compiler: "quran-json by Risan Bagja Pradana",
  license: "CC BY-SA 4.0 (compilation); Quran text from quranenc.com",
  url: "https://github.com/risan/quran-json",
  upstreamUrl: "https://quranenc.com",
  riwaya: "Hafs 'an 'Asim",
  countsSource: "quran-meta@7.1.0 (Hafs)",
} as const;

/** MVP scope: Al-Fatihah + all of Juz 'Amma (78–114). */
export const IMPORT_SCOPE = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];

/** Individual ayah excerpts used by other modules (e.g. Ayat al-Kursi in Adhkar). */
export const EXCERPTS = [{ id: "ayat-al-kursi", surah: 2, from: 255, to: 255 }];

type SourceSurah = {
  id: number;
  name: string;
  transliteration: string;
  type: "meccan" | "medinan";
  total_verses: number;
  verses: { id: number; text: string }[];
};

export const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

export function surahChecksum(ayahs: { n: number; text: string }[]) {
  return sha256(ayahs.map((a) => `${a.n}|${a.text}`).join("\n"));
}

function main() {
  const pkgJson = JSON.parse(
    readFileSync(require.resolve("quran-json/package.json"), "utf8"),
  ) as { version: string };
  if (pkgJson.version !== SOURCE.packageVersion) {
    throw new Error(
      `Source version mismatch: expected ${SOURCE.packageVersion}, found ${pkgJson.version}. ` +
        "Re-verify the new source before changing the pinned version.",
    );
  }
  const all = JSON.parse(
    readFileSync(path.join(path.dirname(require.resolve("quran-json/package.json")), "dist/quran.json"), "utf8"),
  ) as SourceSurah[];

  if (all.length !== 114) throw new Error(`Expected 114 surahs, found ${all.length}`);

  const outDir = path.join(process.cwd(), "content/ar/quran/surahs");
  mkdirSync(outDir, { recursive: true });

  const index: unknown[] = [];
  const manifestSurahs: Record<string, { ayahCount: number; checksum: string }> = {};
  let total = 0;

  all.forEach((s, i) => {
    const number = i + 1;
    if (s.id !== number) throw new Error(`Surah order mismatch at ${number}`);
    const expected = getAyahCountInSurah(number as never);
    if (s.verses.length !== expected || s.total_verses !== expected) {
      throw new Error(`Surah ${number}: expected ${expected} ayahs, found ${s.verses.length}`);
    }
    s.verses.forEach((v, j) => {
      if (v.id !== j + 1) throw new Error(`Surah ${number}: ayah order mismatch at ${j + 1}`);
      if (!v.text || v.text.trim() !== v.text) throw new Error(`Surah ${number}:${v.id} empty or padded text`);
    });
    total += s.verses.length;
    const meta = getSurahMeta(number as never) as unknown as { juz?: number };
    const available = IMPORT_SCOPE.includes(number);
    index.push({
      number,
      nameAr: s.name,
      transliteration: s.transliteration,
      revelation: s.type,
      ayahCount: expected,
      available,
      juz: number >= 78 ? 30 : number >= 67 ? 29 : (meta?.juz ?? null),
    });
    if (!available) return;
    const ayahs = s.verses.map((v) => ({ n: v.id, text: v.text }));
    const checksum = surahChecksum(ayahs);
    manifestSurahs[String(number)] = { ayahCount: expected, checksum };
    writeFileSync(
      path.join(outDir, `${String(number).padStart(3, "0")}.json`),
      JSON.stringify(
        {
          number,
          nameAr: s.name,
          transliteration: s.transliteration,
          revelation: s.type,
          ayahCount: expected,
          sourceId: SOURCE.id,
          sourceVersion: SOURCE.packageVersion,
          checksum,
          ayahs,
        },
        null,
        1,
      ) + "\n",
    );
  });

  if (total !== 6236) throw new Error(`Expected 6236 ayahs in total, found ${total}`);

  const excerpts = EXCERPTS.map((e) => {
    const ayahs = all[e.surah - 1].verses
      .filter((v) => v.id >= e.from && v.id <= e.to)
      .map((v) => ({ n: v.id, text: v.text }));
    return { ...e, surahNameAr: all[e.surah - 1].name, ayahs, checksum: surahChecksum(ayahs) };
  });
  writeFileSync(path.join(process.cwd(), "content/ar/quran/excerpts.json"), JSON.stringify(excerpts, null, 1) + "\n");

  writeFileSync(path.join(process.cwd(), "content/ar/quran/index.json"), JSON.stringify(index, null, 1) + "\n");
  writeFileSync(
    path.join(process.cwd(), "content/ar/quran/manifest.json"),
    JSON.stringify(
      {
        source: SOURCE,
        importedAt: new Date().toISOString().slice(0, 10),
        scope: IMPORT_SCOPE,
        totalAyahsInSource: total,
        surahs: manifestSurahs,
        humanVerification: {
          status: "pending_review",
          note: "Text integrity is machine-verified (counts, order, checksums). A qualified human reviewer must compare the imported text against a printed Mushaf (Madinah Mushaf, Hafs) before public release and record their name and date here.",
          reviewedBy: null,
          reviewedAt: null,
        },
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`Imported ${IMPORT_SCOPE.length} surahs (${Object.values(manifestSurahs).reduce((a, b) => a + b.ayahCount, 0)} ayahs). Source verified: 114 surahs / ${total} ayahs.`);
}

main();
