/** Stage lists for each movement game, built from reviewed content (ids are stable: they key rewards and saves). */
import type { AdventuresContent } from "@/content/schema";
import type { AdventureId } from "../config";
import { PRAYER_ORDER, stageId as mazeStageId } from "./mosqueMaze";
import { skyStages } from "./prayerSky";

export type StageInfo = { id: string; index: number; label: string };

export function stagesFor(
  gameId: AdventureId,
  content: AdventuresContent,
): StageInfo[] {
  switch (gameId) {
    case "quran-journey":
      return (content["quran-journey"]?.levels ?? []).map((l, i) => ({
        id: l.id,
        index: i,
        label: `${l.from}–${l.to}`,
      }));
    case "mosque-maze": {
      const names = Object.fromEntries(
        (content["mosque-maze"]?.prayers ?? []).map((p) => [p.id, p.nameAr]),
      );
      return PRAYER_ORDER.flatMap((p, pi) =>
        [0, 1, 2].map((lv) => ({
          id: mazeStageId(p, lv),
          index: pi * 3 + lv,
          label: `${names[p] ?? p} ${lv + 1}`,
        })),
      );
    }
    case "good-deeds-runner": {
      const acts = content["good-deeds-runner"]?.activities ?? [];
      return [0, 1, 2].flatMap((lv) =>
        acts.map((a, ai) => ({
          id: `${a.id}-${lv + 1}`,
          index: lv * acts.length + ai,
          label: `${a.nameAr} ${lv + 1}`,
        })),
      );
    }
    case "prayer-sky": {
      const c = content["prayer-sky"];
      if (!c) return [];
      const names = Object.fromEntries(c.prayers.map((p) => [p.id, p.nameAr]));
      return skyStages(c).map((s) => ({
        id: s.id,
        index: s.index,
        label:
          s.mode === "order"
            ? `ترتيب الصلوات ${s.id.slice(2)}`
            : s.mode === "day"
              ? "رحلة اليوم كله"
              : s.mode === "quiz"
                ? `جزر ${names[s.prayerId] ?? s.prayerId}`
                : (names[s.prayerId] ?? s.prayerId),
      }));
    }
    case "wudu-hero":
      return content["wudu-hero"]
        ? [
            { id: "w1", index: 0, label: "شاهد وتعلّم" },
            { id: "w2", index: 1, label: "تدرّب مع المساعدة" },
            { id: "w3", index: 2, label: "توضأ وحدك" },
          ]
        : [];
  }
}
