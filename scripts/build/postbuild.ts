/**
 * Runs after `next build` (static export to out/):
 *  1. Builds the service-worker precache list from every file in out/.
 *  2. Stamps a content hash as the cache version so each deploy gets a fresh cache.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const SKIP = new Set(["sw.js", "_headers", "_redirects", "robots.txt"]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// Mushaf pages (~70 MB) are cached when read, not precached.
const files = walk(OUT).filter((p) => !SKIP.has(path.relative(OUT, p)) && !p.endsWith(".map") && !p.endsWith(".woff") && !path.relative(OUT, p).startsWith("mushaf" + path.sep));
const hash = createHash("sha256");
let bytes = 0;
const urls = files
  .map((p) => {
    const rel = "/" + path.relative(OUT, p).split(path.sep).join("/");
    const buf = readFileSync(p);
    bytes += buf.length;
    hash.update(rel).update(buf);
    if (rel.endsWith("/index.html")) return rel.slice(0, -"index.html".length);
    if (rel === "/404.html") return rel;
    return rel;
  })
  .sort();

const version = hash.digest("hex").slice(0, 12);
const swPath = path.join(OUT, "sw.js");
const sw = readFileSync(swPath, "utf8").replace("__GHIRAS_VERSION__", version);
writeFileSync(swPath, `self.__GHIRAS_PRECACHE = ${JSON.stringify(urls)};\n${sw}`);
console.log(`postbuild: service worker v${version}, ${urls.length} files precached (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
