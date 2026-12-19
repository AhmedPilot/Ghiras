/** Lazy scene loading: Phaser and each game's code download only when that game is opened. */
import type { AdventureId } from "../config";

export async function loadScene(id: AdventureId) {
  switch (id) {
    case "quran-journey":
      return (await import("./QuranJourneyScene")).QuranJourneyScene;
    case "mosque-maze":
      return (await import("./MosqueMazeScene")).MosqueMazeScene;
    case "good-deeds-runner":
      return (await import("./RunnerScene")).RunnerScene;
    case "prayer-sky":
      return (await import("./PrayerSkyScene")).PrayerSkyScene;
    case "wudu-hero":
      return (await import("./WuduScene")).WuduScene;
  }
}
