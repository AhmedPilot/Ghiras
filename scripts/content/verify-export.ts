/**
 * Scans the final static export (out/) and fails if any content that the
 * production publication gate withholds appears anywhere in it: HTML, RSC
 * payloads, JS chunks, the service-worker precache list, or route folders.
 *
 *   GHIRAS_CONTENT_MODE=production tsx scripts/content/verify-export.ts
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { isPublishable } from "./build-content";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const SRC = path.join(ROOT, "content", "ar");
const mode = process.env.GHIRAS_CONTENT_MODE ?? "preview";

if (mode !== "production") {
  console.log("verify-export: preview build, nothing to verify (drafts are expected and labelled).");
  process.exit(0);
}
if (!existsSync(OUT)) {
  console.error("verify-export: out/ not found. Run next build first.");
  process.exit(1);
}

type Node = Record<string, unknown>;
const META_KEYS = new Set(["sourceType", "sourceName", "sourceReference", "sourceUrl", "reviewStatus", "reviewedBy", "reviewedAt", "references"]);
const withheld = new Set<string>();
const published = new Set<string>();
const withheldRoutes: string[] = [];

/** Collect string leaves, assigning each to the nearest enclosing review-tracked object. */
function collect(value: unknown, parentOk: boolean, sink?: Set<string>) {
  if (typeof value === "string") {
    (sink ?? (parentOk ? published : withheld)).add(value);
    return;
  }
  if (Array.isArray(value)) return value.forEach((v) => collect(v, parentOk, sink));
  if (value && typeof value === "object") {
    const obj = value as Node;
    let ok = parentOk;
    if (typeof obj.reviewStatus === "string") {
      // Nested references without an explicit flag are treated as religious (conservative).
      const religious = typeof obj.religious === "boolean" ? obj.religious : true;
      ok = parentOk && isPublishable({ religious, reviewStatus: obj.reviewStatus as never }, "production");
    }
    for (const [k, v] of Object.entries(obj)) {
      // Bibliographic metadata (e.g. the name of a hadith collection) is not content and is listed on /sources.
      if (META_KEYS.has(k)) continue;
      collect(v, ok, ok ? published : withheld);
    }
  }
}

function walkJson(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walkJson(p) : f.endsWith(".json") ? [p] : [];
  });
}

const manifest = JSON.parse(readFileSync(path.join(SRC, "quran", "manifest.json"), "utf8"));
const quranOk = manifest.humanVerification?.status === "verified";

for (const file of walkJson(SRC)) {
  const rel = path.relative(SRC, file).split(path.sep).join("/");
  if (rel === "quran/manifest.json" || rel === "quran/index.json" || rel.startsWith("quran/mushaf/")) continue;
  const data = JSON.parse(readFileSync(file, "utf8"));
  if (rel.startsWith("quran/surahs/") || rel === "quran/excerpts.json") {
    collect(data, quranOk);
    if (!quranOk && rel.startsWith("quran/surahs/")) withheldRoutes.push(`quran/${Number(path.basename(file, ".json"))}`);
    continue;
  }
  collect(data, true);
  // Route folders for withheld lessons and stories must not exist.
  const items = Array.isArray(data) ? data : [data];
  for (const it of items as Node[]) {
    if (typeof it?.reviewStatus !== "string") continue;
    const ok = isPublishable({ religious: it.religious !== false, reviewStatus: it.reviewStatus as never }, "production");
    if (ok) continue;
    if (rel.startsWith("stories/")) withheldRoutes.push(`stories/${it.slug}`);
    if (rel === "akhlaq/scenarios.json") withheldRoutes.push(`akhlaq/${it.slug}`);
    if (rel === "cards/cards.json") withheldRoutes.push(`cards/${it.slug}`);
    if (rel === "prayer/lessons.json") withheldRoutes.push(`prayer/${it.id}`);
    if (rel === "wudu/lessons.json") withheldRoutes.push(`wudu/${it.id}`);
  }
}

/** A searchable fingerprint: a 22-char slice from the middle of an Arabic string, free of escapable chars. */
function fingerprint(s: string): string | null {
  if (s.length < 22 || !/[\u0600-\u06FF]/.test(s)) return null;
  const start = Math.max(0, Math.floor(s.length / 2) - 11);
  const fp = s.slice(start, start + 22);
  return /["\\\n<>&']/.test(fp) ? null : fp;
}

const publishedText = [...published].join("\u0000");
const prints = new Map<string, string>();
for (const s of withheld) {
  const fp = fingerprint(s);
  if (fp && !publishedText.includes(fp)) prints.set(fp, s);
}

function walkOut(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walkOut(p) : /\.(html|txt|js|json|webmanifest|css|rsc)$/.test(f) ? [p] : [];
  });
}

const failures: string[] = [];
const mushafManifest = path.join(SRC, "quran", "mushaf", "manifest.json");
const mushafOk = existsSync(mushafManifest) && JSON.parse(readFileSync(mushafManifest, "utf8")).humanVerification?.status === "verified";
if (!mushafOk && existsSync(path.join(OUT, "mushaf"))) failures.push("mushaf page images exist although the mushaf is not human-verified");
for (const r of withheldRoutes) if (existsSync(path.join(OUT, r))) failures.push(`route exists for withheld item: /${r}/`);

const outFiles = walkOut(OUT);
for (const file of outFiles) {
  const text = readFileSync(file, "utf8");
  // Game test hooks exist only in test builds (NEXT_PUBLIC_TEST_HOOKS=1).
  if (text.includes("__adventure")) failures.push(`${path.relative(OUT, file)} contains the game test hook`);
  for (const [fp, full] of prints) {
    if (text.includes(fp)) failures.push(`${path.relative(OUT, file)} contains withheld text: "${full.slice(0, 60)}…"`);
  }
}

if (failures.length) {
  console.error(`verify-export FAILED (${failures.length}):\n- ${failures.slice(0, 40).join("\n- ")}`);
  process.exit(1);
}
console.log(
  `verify-export: OK. Scanned ${outFiles.length} files for ${prints.size} withheld fingerprints and ${withheldRoutes.length} withheld routes. Quran published: ${quranOk}.`,
);
