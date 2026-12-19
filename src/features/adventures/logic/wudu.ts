/** بطل الوضوء — order and coverage rules. Steps come only from reviewed content (content/ar/adventures/wudu-hero.json). */
export type CoverageGrid = { cols: number; rows: number; hit: boolean[] };

export const newCoverage = (cols = 6, rows = 6): CoverageGrid => ({
  cols,
  rows,
  hit: Array(cols * rows).fill(false),
});

/** Marks the cell under a point given in the area's local 0..1 coordinates. */
export function cover(g: CoverageGrid, u: number, v: number): CoverageGrid {
  if (u < 0 || v < 0 || u > 1 || v > 1) return g;
  const c = Math.min(g.cols - 1, Math.floor(u * g.cols));
  const r = Math.min(g.rows - 1, Math.floor(v * g.rows));
  const i = r * g.cols + c;
  if (g.hit[i]) return g;
  const hit = [...g.hit];
  hit[i] = true;
  return { ...g, hit };
}

export const coverageRatio = (g: CoverageGrid) =>
  g.hit.filter(Boolean).length / g.hit.length;

/** A wash needs most of the area; a wipe or rinse needs a real gesture over it, not one tap. */
export function stepDone(
  action: "wash" | "wipe" | "rinse",
  g: CoverageGrid,
): boolean {
  return (
    coverageRatio(g) >=
    (action === "wash" ? 0.7 : action === "wipe" ? 0.45 : 0.3)
  );
}

/** Only the current step's area accepts water; any other area is a gentle "not yet". */
export function isExpectedArea<T extends { area: string }>(
  steps: readonly T[],
  index: number,
  area: string,
): boolean {
  return steps[index]?.area === area;
}

/** Water drops are counted only while the tap is open, as a gentle reminder to save water. */
export function waterMeter(openSeconds: number): "low" | "ok" | "high" {
  if (openSeconds < 40) return "low";
  if (openSeconds < 90) return "ok";
  return "high";
}
