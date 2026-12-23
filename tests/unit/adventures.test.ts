import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GAME_SCORE } from "@/config/rewards";
import {
  GoodDeedsContentSchema,
  MosqueMazeContentSchema,
  PrayerSkyContentSchema,
  QuranJourneyContentSchema,
  WuduHeroContentSchema,
  type AdventuresContent,
} from "@/content/schema";
import { ADVENTURES, ADVENTURE_IDS } from "@/features/adventures/config";
import {
  CHECKPOINT_SCHEMA_VERSION,
  checkpointKey,
  chooseRestore,
  migrateCheckpoint,
  parseCheckpoint,
  shouldWrite,
  type GameCheckpoint,
} from "@/features/adventures/logic/checkpoint";
import { bfsPath, key, reachable } from "@/features/adventures/logic/grid";
import {
  PRAYER_ORDER,
  allStages,
  buildMaze,
  hintPath,
  isWall,
  nextGoal,
  tryMove,
  validateMaze,
} from "@/features/adventures/logic/mosqueMaze";
import {
  builtByStage,
  companions,
  flowerCount,
  hasChoice,
  kindPieces,
} from "@/features/adventures/logic/kindWorld";
import {
  albumSparkles,
  collectStar,
  isRightIsland,
  orderQuestions,
  quizQuestions,
  rakahsOf,
  skyAlbum,
  skyStages,
  starField,
} from "@/features/adventures/logic/prayerSky";
import {
  applyObjective,
  applyStageComplete,
  markTutorialDone,
  nextMastery,
  progressOf,
  rewardKey,
} from "@/features/adventures/logic/progress";
import {
  QJ_COLS,
  QJ_ROWS,
  QJ_START,
  createLevel,
  makeObstacles,
  routeToTarget,
  safeResume,
  spawnFlowers,
  step,
  type QJState,
} from "@/features/adventures/logic/quranJourney";
import { makeRng } from "@/features/adventures/logic/rng";
import {
  LANES,
  buildRunnerStage,
  dropOk,
  segmentPassable,
  speedAt,
  validateRunnerStage,
} from "@/features/adventures/logic/runner";
import { stagesFor } from "@/features/adventures/logic/stages";
import {
  cover,
  coverageRatio,
  isExpectedArea,
  newCoverage,
  stepDone,
  waterMeter,
} from "@/features/adventures/logic/wudu";
import {
  AudioQueue,
  PRIORITY,
  type Line,
} from "@/features/adventures/services/audioQueue";
import { createBackup, parseBackup } from "@/lib/backup";
import { createProfile } from "@/lib/profile";

const ROOT = path.resolve(__dirname, "../..");
const read = (name: string) =>
  JSON.parse(
    readFileSync(
      path.join(ROOT, "content/ar/adventures", `${name}.json`),
      "utf8",
    ),
  );
const content: AdventuresContent = {
  "quran-journey": QuranJourneyContentSchema.parse(read("quran-journey")),
  "mosque-maze": MosqueMazeContentSchema.parse(read("mosque-maze")),
  "good-deeds-runner": GoodDeedsContentSchema.parse(read("good-deeds-runner")),
  "prayer-sky": PrayerSkyContentSchema.parse(read("prayer-sky")),
  "wudu-hero": WuduHeroContentSchema.parse(read("wudu-hero")),
};
const kid = () =>
  createProfile({ nickname: "يوسف", ageGroup: "trees", avatar: "sun" });
const day1 = new Date(2026, 5, 1, 10);
const day2 = new Date(2026, 5, 2, 10);

describe("game content", () => {
  it("is published only with a named human reviewer and date (never self-verified)", () => {
    for (const id of ADVENTURE_IDS) {
      const c = content[id]!;
      if (c.reviewStatus === "verified") {
        expect(c.reviewedBy).toBeTruthy();
        expect(c.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      } else expect(c.reviewedBy).toBeNull();
    }
  });

  it("has exactly five games with the stage counts from the spec", () => {
    expect(ADVENTURES.map((a) => [a.id, a.stages])).toEqual([
      ["quran-journey", 5],
      ["mosque-maze", 15],
      ["good-deeds-runner", 15],
      ["prayer-sky", 23],
      ["wudu-hero", 3],
    ]);
    for (const a of ADVENTURES) {
      const stages = stagesFor(a.id, content);
      expect(stages.length).toBe(a.stages);
      expect(new Set(stages.map((s) => s.id)).size).toBe(stages.length);
    }
  });

  it("orders all thirty parts with Arabic ordinals and the five levels", () => {
    const qj = content["quran-journey"]!;
    expect(qj.parts.map((p) => p.n)).toEqual(
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
    expect(qj.parts[0].ordinalAr).toBe("الأول");
    expect(qj.parts[29].ordinalAr).toBe("الثلاثون");
    expect(qj.levels.map((l) => [l.from, l.to])).toEqual([
      [1, 5],
      [6, 10],
      [11, 20],
      [21, 30],
      [1, 30],
    ]);
  });
});

describe("رحلة الثلاثين جزءًا", () => {
  const level = { id: "t", from: 1, to: 30 };

  it("keeps every free cell connected for 1000 stone layouts", () => {
    for (let i = 0; i < 1000; i++) {
      const stones = makeObstacles(`seed-${i}`);
      const set = new Set(stones.map(key));
      expect(set.has(key(QJ_START))).toBe(false);
      expect(
        reachable(QJ_COLS, QJ_ROWS, (c) => set.has(key(c)), QJ_START).size,
      ).toBe(QJ_COLS * QJ_ROWS - stones.length);
    }
  });

  it("spawns reachable flowers away from the head, never on stones or the body (1000 spawns)", () => {
    for (let i = 0; i < 1000; i++) {
      const s = createLevel(
        { id: "x", from: 1 + (i % 28), to: 30 },
        `spawn-${i}`,
      );
      const head = s.body[0];
      expect(s.flowers[0].n).toBe(s.target);
      const stones = new Set(s.obstacles.map(key));
      for (const f of s.flowers) {
        expect(stones.has(key(f.cell))).toBe(false);
        expect(s.body.some((b) => b.x === f.cell.x && b.y === f.cell.y)).toBe(
          false,
        );
        expect(
          Math.abs(f.cell.x - head.x) + Math.abs(f.cell.y - head.y),
        ).toBeGreaterThanOrEqual(4);
      }
      // The target is reachable without passing through a decoy flower.
      expect(routeToTarget(s)).not.toBeNull();
    }
  });

  it("collects 1..30 in order by following the route, and a wrong flower never ends the game", () => {
    let s = createLevel(level, "full-run");
    let guard = 0;
    while (!s.done && guard++ < 5000) {
      const r = routeToTarget(s)!;
      const d =
        r[1].x > r[0].x
          ? "right"
          : r[1].x < r[0].x
            ? "left"
            : r[1].y > r[0].y
              ? "down"
              : "up";
      s = step(s, d).state;
    }
    expect(s.done).toBe(true);
    expect(s.collected).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(s.score).toBe(30 * 10 + 100);
  });

  it("a wrong flower wiggles: the state stays and the target does not change", () => {
    const s0 = createLevel(level, "wrong");
    const decoy = s0.flowers[1];
    const s: QJState = {
      ...s0,
      body: [{ x: decoy.cell.x - 1, y: decoy.cell.y }, ...s0.body.slice(1)],
      dir: "right",
    };
    if (s.obstacles.some((o) => o.x === s.body[0].x && o.y === s.body[0].y))
      return;
    const r = step(s, "right");
    expect(r.event).toEqual({ type: "wrong", n: decoy.n, expected: s.target });
    expect(r.state.body).toEqual(s.body);
    expect(r.state.target).toBe(s.target);
  });

  it("stones and walls only stop the caterpillar", () => {
    const s = createLevel(level, "wall");
    const atEdge: QJState = {
      ...s,
      body: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      dir: "left",
      flowers: [],
    };
    expect(step(atEdge).event.type).toBe("blocked");
  });

  it("resumes at part 18 after part 17 and turns away from a stone", () => {
    const s = createLevel(level, "resume");
    const saved: QJState = spawnFlowers({
      ...s,
      target: 18,
      collected: Array.from({ length: 17 }, (_, i) => i + 1),
    });
    expect(saved.flowers[0].n).toBe(18);
    const head = saved.body[0];
    const blocked: QJState = {
      ...saved,
      obstacles: [...saved.obstacles, { x: head.x + 1, y: head.y }],
      dir: "right",
    };
    const r = safeResume(blocked);
    expect(r.target).toBe(18);
    expect(r.dir).not.toBe("right");
  });
});

describe("متاهة المسجد", () => {
  it("builds 1000 valid mazes: home -> (wudu) -> mosque always reachable", () => {
    for (let i = 0; i < 1000; i++) {
      const prayer = PRAYER_ORDER[i % 5];
      const m = buildMaze(prayer, i % 3, i % 2 === 0, `t-${i}`);
      expect(validateMaze(m)).toBe(true);
      expect(isWall(m, m.start)).toBe(false);
      expect(isWall(m, m.mosque)).toBe(false);
    }
  });

  it("has 15 fixed stages, wudu only where the content asks for it (Fajr)", () => {
    const wudu = Object.fromEntries(
      content["mosque-maze"]!.prayers.map((p) => [p.id, p.wudu]),
    );
    const stages = allStages((p) => wudu[p]);
    expect(stages.map((m) => m.id)).toEqual(
      PRAYER_ORDER.flatMap((p) => [1, 2, 3].map((n) => `${p}-${n}`)),
    );
    for (const m of stages) {
      expect(validateMaze(m)).toBe(true);
      expect(!!m.wudu).toBe(m.prayer === "fajr");
    }
  });

  it("the hint path leads to the wudu area first, then to the mosque", () => {
    const m = buildMaze("fajr", 1, true);
    let pos = m.start;
    let wuduDone = false;
    for (let i = 0; i < 500; i++) {
      const p = hintPath(m, pos, wuduDone);
      if (p.length < 2) {
        if (!wuduDone && m.wudu && pos.x === m.wudu.x && pos.y === m.wudu.y) {
          wuduDone = true;
          continue;
        }
        break;
      }
      const n = p[1];
      pos = tryMove(
        m,
        pos,
        n.x > pos.x
          ? "right"
          : n.x < pos.x
            ? "left"
            : n.y > pos.y
              ? "down"
              : "up",
      );
    }
    expect(wuduDone).toBe(true);
    expect(pos).toEqual(m.mosque);
    expect(nextGoal(m, true)).toEqual(m.mosque);
  });

  it("walls stop movement", () => {
    const m = buildMaze("isha", 0, false);
    expect(tryMove(m, { x: 0, y: 0 }, "left")).toEqual({ x: 0, y: 0 });
    expect(
      bfsPath(m.w, m.h, (c) => isWall(m, c), m.start, m.mosque),
    ).not.toBeNull();
  });
});

describe("سباق الأخلاق", () => {
  it("every runner stage is valid: a free lane in every segment, calm space around kindness", () => {
    const acts = content["good-deeds-runner"]!.activities;
    for (const a of acts)
      for (const lv of [0, 1, 2]) {
        const s = buildRunnerStage(a.id, lv);
        expect(validateRunnerStage(s)).toBe(true);
        expect(s.interactions.length).toBe(lv + 1);
      }
    for (let i = 0; i < 1000; i++) {
      const s = buildRunnerStage("x", i % 3, `seed-${i}`);
      expect(validateRunnerStage(s)).toBe(true);
      for (const seg of s.segments) expect(segmentPassable(seg)).toBe(true);
    }
  });

  it("slows to a calm walk near a pending kindness scene only", () => {
    const s = buildRunnerStage("water-cat", 0);
    const it0 = s.interactions[0];
    const pending = new Set([`${it0.activityId}:${it0.part}`]);
    expect(speedAt(s, it0.at - 100, pending)).toBeLessThanOrEqual(60);
    expect(speedAt(s, it0.at - 100, new Set())).toBe(s.speed);
    expect(LANES).toBe(3);
  });
});

describe("رحلة الصلوات الخمس", () => {
  it("uses exactly 2/4/4/3/4 rak'ahs from the reviewed content", () => {
    const sky = content["prayer-sky"]!;
    expect(PRAYER_ORDER.map((p) => rakahsOf(sky, p))).toEqual([2, 4, 4, 3, 4]);
  });

  it("has 5 guided, 5 independent and 5 mixed stages", () => {
    const st = skyStages(content["prayer-sky"]!);
    expect(st.filter((s) => s.mode === "guided").length).toBe(5);
    expect(st.filter((s) => s.mode === "independent").length).toBe(5);
    expect(
      new Set(st.filter((s) => s.mode === "mixed").map((s) => s.prayerId)),
    ).toEqual(new Set(PRAYER_ORDER));
  });

  it("stops accepting stars at the required count", () => {
    let c = 0;
    const log: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      const r = collectStar(c, 3);
      c = r.collected;
      log.push(r.accepted);
    }
    expect(c).toBe(3);
    expect(log).toEqual([true, true, true, false]);
  });

  it("always offers at least the required stars inside the safe band (1000 fields)", () => {
    for (let i = 0; i < 1000; i++) {
      const req = 2 + (i % 3);
      // Independent rounds offer up to five stars; all lie before the round check.
      const f = starField(`f-${i}`, req, 5 - req);
      expect(f.length).toBeGreaterThanOrEqual(req);
      for (const s of f) {
        expect(s.y).toBeGreaterThanOrEqual(140);
        expect(s.y).toBeLessThanOrEqual(560);
        expect(s.x).toBeLessThan(1750);
      }
    }
  });
});

describe("بطل الوضوء", () => {
  it("follows the reviewed order of the ten steps", () => {
    expect(content["wudu-hero"]!.steps.map((s) => s.area)).toEqual([
      "hands",
      "mouth",
      "nose",
      "face",
      "armRight",
      "armLeft",
      "head",
      "ears",
      "footRight",
      "footLeft",
    ]);
    expect(isExpectedArea(content["wudu-hero"]!.steps, 3, "face")).toBe(true);
    expect(isExpectedArea(content["wudu-hero"]!.steps, 3, "hands")).toBe(false);
  });

  it("a single tap never completes a step; a real wash does", () => {
    let g = cover(newCoverage(), 0.5, 0.5);
    expect(stepDone("wash", g)).toBe(false);
    expect(stepDone("wipe", g)).toBe(false);
    for (let u = 0; u < 6; u++)
      for (let v = 0; v < 6; v++) g = cover(g, (u + 0.5) / 6, (v + 0.5) / 6);
    expect(coverageRatio(g)).toBe(1);
    expect(stepDone("wash", g)).toBe(true);
    expect(cover(g, 2, 2)).toBe(g);
  });

  it("the water meter is a gentle reminder only", () => {
    expect([waterMeter(10), waterMeter(60), waterMeter(120)]).toEqual([
      "low",
      "ok",
      "high",
    ]);
  });
});

describe("progress, mastery and rewards", () => {
  it("rewards an objective once, only for independent success", () => {
    const a = applyObjective(kid(), {
      gameId: "quran-journey",
      objectiveId: "quran.parts.sequence.01",
      result: "assisted",
      now: day1,
    });
    expect(a.rewards).toEqual([]);
    const b = applyObjective(a.profile, {
      gameId: "quran-journey",
      objectiveId: "quran.parts.sequence.01",
      result: "success",
      now: day1,
    });
    expect(b.rewards.map((r) => r.points)).toEqual([10]);
    const c = applyObjective(b.profile, {
      gameId: "quran-journey",
      objectiveId: "quran.parts.sequence.01",
      result: "success",
      now: day2,
    });
    expect(c.rewards).toEqual([]);
    expect(c.profile.points).toBe(10);
    expect(
      c.profile.completed[rewardKey.objective("quran.parts.sequence.01")],
    ).toBeDefined();
  });

  it("first stage completion pays 20 once; finishing every stage pays 50 once", () => {
    let p = kid();
    const ids = ["w1", "w2", "w3"];
    let total = 0;
    ids.forEach((id, i) => {
      const r = applyStageComplete(p, {
        gameId: "wudu-hero",
        stageId: id,
        stageIndex: i,
        totalStages: 3,
        score: 200,
        now: day1,
      });
      total += r.rewards.reduce((a, x) => a + x.points, 0);
      p = r.profile;
    });
    expect(total).toBe(20 * 3 + 50);
    const again = applyStageComplete(p, {
      gameId: "wudu-hero",
      stageId: "w1",
      stageIndex: 0,
      totalStages: 3,
      score: 500,
      now: day2,
    });
    expect(again.rewards).toEqual([]);
    expect(progressOf(again.profile, "wudu-hero").bestScore).toBe(500);
    expect(progressOf(again.profile, "wudu-hero").completed).toEqual(ids);
    expect(again.profile.lastAdventure?.gameId).toBe("wudu-hero");
  });

  it("keeps the game score separate from learning points and waters the garden", () => {
    const r = applyStageComplete(kid(), {
      gameId: "mosque-maze",
      stageId: "fajr-1",
      stageIndex: 0,
      totalStages: 15,
      score: 110,
      now: day1,
    });
    expect(r.profile.points).toBe(20);
    expect(progressOf(r.profile, "mosque-maze").bestScore).toBe(110);
    expect(r.profile.garden.water).toBeGreaterThan(0);
    expect(GAME_SCORE).toEqual({ interaction: 10, stage: 100 });
  });

  it("mastery needs independent success on two different days; assisted never counts", () => {
    let m = nextMastery(undefined, "assisted", day1);
    expect(m.state).toBe("practicing");
    m = nextMastery(m, "success", day1);
    expect(m.state).toBe("independent");
    m = nextMastery(m, "success", day1);
    expect(m.state).toBe("independent");
    m = nextMastery(m, "success", day2);
    expect(m.state).toBe("mastered");
    for (let i = 0; i < 3; i++) m = nextMastery(m, "wrong", day2);
    expect(m.state).toBe("needs_revision");
  });

  it("keeps two profiles apart", () => {
    const a = applyStageComplete(kid(), {
      gameId: "quran-journey",
      stageId: "l1",
      stageIndex: 0,
      totalStages: 5,
      score: 150,
      now: day1,
    }).profile;
    const b = markTutorialDone(kid(), "quran-journey", day1);
    expect(progressOf(a, "quran-journey").completed).toEqual(["l1"]);
    expect(progressOf(b, "quran-journey").completed).toEqual([]);
    expect(b.points).toBe(0);
  });

  it("backs up and restores game progress", () => {
    const p = applyStageComplete(kid(), {
      gameId: "quran-journey",
      stageId: "l1",
      stageIndex: 0,
      totalStages: 5,
      score: 150,
      now: day1,
    }).profile;
    const r = parseBackup(JSON.stringify(createBackup([p])));
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(r.profiles[0].adventures?.["quran-journey"].completed).toEqual([
        "l1",
      ]);
  });
});

describe("checkpoints", () => {
  const base: GameCheckpoint = {
    schemaVersion: CHECKPOINT_SCHEMA_VERSION,
    profileId: "p1",
    gameId: "mosque-maze",
    sessionId: "s1",
    stageId: "fajr-1",
    stageIndex: 0,
    currentObjectiveId: "prayer.times.fajr",
    score: 10,
    completedObjectives: ["prayer.times.wudu-before"],
    worldSeed: "ghiras-maze-v1",
    state: { pos: { x: 1, y: 3 }, wuduDone: true, moves: 7 },
    updatedAt: "2026-06-01T10:00:00.000Z",
    revision: 3,
  };

  it("validates the envelope and the game state", () => {
    expect(parseCheckpoint(base)).not.toBeNull();
    expect(parseCheckpoint({ ...base, state: { pos: "x" } })).toBeNull();
    expect(parseCheckpoint({ ...base, schemaVersion: 99 })).toBeNull();
    expect(
      parseCheckpoint(base, { profileId: "other", gameId: "mosque-maze" }),
    ).toBeNull();
  });

  it("falls back to the last good checkpoint when the newest is broken", () => {
    expect(
      chooseRestore({ broken: true }, base, {
        profileId: "p1",
        gameId: "mosque-maze",
      })?.revision,
    ).toBe(3);
    expect(
      chooseRestore(null, null, { profileId: "p1", gameId: "mosque-maze" }),
    ).toBeNull();
    expect(migrateCheckpoint({ old: 1 })).toBeNull();
  });

  it("never lets an older write replace a newer one", () => {
    expect(shouldWrite(base, { ...base, revision: 2 })).toBe(false);
    expect(shouldWrite(base, { ...base, revision: 4 })).toBe(true);
    // Another tab with less progress cannot overwrite more progress.
    expect(
      shouldWrite(base, {
        ...base,
        sessionId: "s2",
        revision: 0,
        completedObjectives: [],
      }),
    ).toBe(false);
    expect(shouldWrite(base, { ...base, sessionId: "s2", revision: 0 })).toBe(
      true,
    );
    expect(checkpointKey("p1", "mosque-maze", "fajr-1")).toBe(
      "p1|mosque-maze|fajr-1",
    );
  });
});

describe("game audio queue", () => {
  function setup() {
    const played: string[] = [];
    let done: (() => void) | null = null;
    let now = 0;
    const q = new AudioQueue(
      {
        play: (l: Line, d) => {
          played.push(l.id);
          done = d;
        },
        stop: () => {
          done = null;
        },
      },
      () => now,
    );
    return {
      q,
      played,
      finish: () => done?.(),
      tick: (ms: number) => (now += ms),
    };
  }

  it("never overlaps speech and plays by priority", () => {
    const { q, played, finish } = setup();
    q.say({ id: "a", text: "a", priority: PRIORITY.task });
    q.say({ id: "env", text: "e", priority: PRIORITY.environment });
    q.say({ id: "ins", text: "i", priority: PRIORITY.instruction });
    expect(played).toEqual(["a"]);
    finish();
    expect(played).toEqual(["a", "ins"]);
    finish();
    expect(played).toEqual(["a", "ins", "env"]);
  });

  it("an important line interrupts praise; a new target replaces the old one", () => {
    const { q, played } = setup();
    q.say({ id: "praise", text: "p", priority: PRIORITY.praise });
    q.say({
      id: "find-5",
      text: "5",
      priority: PRIORITY.task,
      topic: "target",
    });
    expect(played).toEqual(["praise", "find-5"]);
    q.say({
      id: "find-6",
      text: "6",
      priority: PRIORITY.task,
      topic: "target",
    });
    expect(played).toEqual(["praise", "find-5", "find-6"]);
  });

  it("drops double triggers within 2 seconds", () => {
    const { q, played, finish, tick } = setup();
    q.say({ id: "x", text: "x", priority: PRIORITY.task });
    finish();
    q.say({ id: "x", text: "x", priority: PRIORITY.task });
    expect(played).toEqual(["x"]);
    tick(2500);
    q.say({ id: "x", text: "x", priority: PRIORITY.task });
    expect(played).toEqual(["x", "x"]);
  });

  it("the adhan blocks every other line until it ends", () => {
    const { q, played, finish } = setup();
    q.say({ id: "adhan", text: "", priority: PRIORITY.adhan });
    q.say({ id: "t", text: "t", priority: PRIORITY.task });
    expect(played).toEqual(["adhan"]);
    finish();
    q.say({ id: "t2", text: "t", priority: PRIORITY.task });
    expect(played).toEqual(["adhan", "t2"]);
  });
});

describe("rng", () => {
  it("is deterministic per seed", () => {
    expect(makeRng("a").next()).toBe(makeRng("a").next());
    expect(makeRng("a").next()).not.toBe(makeRng("b").next());
  });
});

describe("حيّ الخير (cumulative neighbourhood)", () => {
  const acts = () => content["good-deeds-runner"]!.activities;

  it("builds each corner one level per completed stage, in any order", () => {
    const p = kindPieces(acts(), ["water-cat-1", "water-cat-3", "recycle-2"]);
    expect(p.find((x) => x.activityId === "water-cat")!.level).toBe(2);
    expect(p.find((x) => x.activityId === "recycle")!.level).toBe(1);
    expect(p.find((x) => x.activityId === "lost-item")!.level).toBe(0);
  });

  it("brings helped friends along: cat, school friend, then a bird", () => {
    expect(companions(kindPieces(acts(), []))).toEqual([]);
    expect(
      companions(
        kindPieces(acts(), ["water-cat-1", "help-books-1", "remove-obstacle-1"]),
      ),
    ).toEqual(["cat", "friend"]);
    expect(
      companions(kindPieces(acts(), ["remove-obstacle-1", "remove-obstacle-2"])),
    ).toEqual(["bird"]);
  });

  it("names what a first completion builds; a replay only plants a flower", () => {
    const b = builtByStage(acts(), ["water-cat-1"], "water-cat-2");
    expect(b).toEqual({ activityId: "water-cat", level: 2, nameAr: "بيت القطة" });
    expect(builtByStage(acts(), ["water-cat-1"], "water-cat-1")).toBeNull();
    expect(flowerCount(0)).toBe(0);
    expect(flowerCount(7)).toBe(7);
    expect(flowerCount(500)).toBe(30);
  });

  it("asks for the kind choice only from level 2, on the first scene", () => {
    expect(hasChoice(0, 0)).toBe(false);
    expect(hasChoice(1, 0)).toBe(true);
    expect(hasChoice(2, 1)).toBe(false);
    for (const a of acts()) {
      expect(a.buildsAr).toHaveLength(3);
      expect(a.choice.options.filter((o) => o.right)).toHaveLength(1);
    }
  });

  it("counts finished plays (replays too) in the saved progress, never as XP", () => {
    let p = kid();
    for (let i = 0; i < 3; i++)
      p = applyStageComplete(p, {
        gameId: "good-deeds-runner",
        stageId: "water-cat-1",
        stageIndex: 1,
        totalStages: 15,
        score: 110,
      }).profile;
    const g = progressOf(p, "good-deeds-runner");
    expect(g.plays).toBe(3);
    expect(g.completed).toEqual(["water-cat-1"]);
  });
});

describe("رحلة اليوم وسمائي", () => {
  const sky = () => content["prayer-sky"]!;

  it("appends 5 quiz, 2 order and 1 whole-day stage after the original 15", () => {
    const st = skyStages(sky());
    expect(st).toHaveLength(23);
    expect(st.slice(0, 15).map((s) => s.id)).toEqual(
      skyStages(sky()).slice(0, 15).map((s) => s.id),
    );
    expect(st[0].id).toBe("a-fajr");
    expect(st.slice(15).map((s) => s.id)).toEqual([
      "q-fajr",
      "q-dhuhr",
      "q-asr",
      "q-maghrib",
      "q-isha",
      "o-1",
      "o-2",
      "d-day",
    ]);
    expect(st.every((s, i) => s.index === i)).toBe(true);
  });

  it("quiz islands offer the distinct counts from the content, with the right answer", () => {
    for (const p of PRAYER_ORDER) {
      const qs = quizQuestions(sky(), p);
      expect(qs).toHaveLength(2);
      expect(qs[0]).toMatchObject({ kind: "count", prayerId: p });
      for (const q of qs) {
        if (q.kind !== "count") throw new Error("count expected");
        expect(new Set(q.options)).toEqual(new Set([2, 3, 4]));
        expect(q.answer).toBe(rakahsOf(sky(), q.prayerId));
        expect(isRightIsland(q, q.answer)).toBe(true);
      }
    }
  });

  it("order islands follow the reviewed order of the day", () => {
    for (const n of [2, 3] as const) {
      const qs = orderQuestions(sky(), n);
      expect(qs).toHaveLength(4);
      qs.forEach((q, i) => {
        if (q.kind !== "next") throw new Error("next expected");
        expect(q.afterId).toBe(PRAYER_ORDER[i]);
        expect(q.answer).toBe(PRAYER_ORDER[i + 1]);
        expect(q.options).toHaveLength(n);
        expect(q.options).toContain(q.answer);
        expect(q.options).not.toContain(q.afterId);
        expect(new Set(q.options).size).toBe(n);
      });
    }
  });

  it("brightens each constellation as the child learns, and forms the crescent after the whole day", () => {
    const prayers = sky().prayers;
    expect(skyAlbum(prayers, []).stars.every((s) => s.level === 0)).toBe(true);
    const a = skyAlbum(prayers, ["a-fajr", "q-dhuhr", "c-asr"]);
    expect(a.stars.map((s) => s.level)).toEqual([1, 2, 3, 0, 0]);
    expect(a.stars.map((s) => s.rakahs)).toEqual([2, 4, 4, 3, 4]);
    const all = PRAYER_ORDER.map((p) => `b-${p}`);
    expect(skyAlbum(prayers, all).crescent).toBe(false);
    expect(skyAlbum(prayers, [...all, "d-day"]).crescent).toBe(true);
    expect(albumSparkles(4)).toBe(8);
    expect(albumSparkles(1000)).toBe(60);
  });
});

describe("سباق الأخلاق: hearts and drag and drop", () => {
  it("hearts never share a lane with a nearby obstacle and keep away from kindness scenes (1000 stages)", () => {
    for (let i = 0; i < 1000; i++) {
      const s = buildRunnerStage("x", i % 3, `h-${i}`);
      for (const h of s.hearts) {
        expect(s.interactions.every((it) => Math.abs(it.at - h.at) >= 200)).toBe(true);
        for (const seg of s.segments)
          if (Math.abs(seg.at - h.at) < 90) expect(seg.obstacles.some((o) => o.lane === h.lane)).toBe(false);
      }
    }
    expect(buildRunnerStage("water-cat", 0).hearts.length).toBeGreaterThan(3);
  });

  it("checks drops: off the road, near the helper, or on the player", () => {
    const scene = { x: 480, y: 500 };
    const player = { x: 480, y: 520 };
    expect(dropOk({ kind: "offRoad" }, { x: 150, y: 300 }, scene, player)).toBe(true);
    expect(dropOk({ kind: "offRoad" }, { x: 480, y: 300 }, scene, player)).toBe(false);
    expect(dropOk({ kind: "near", dx: 110, dy: -10, r: 80 }, { x: 600, y: 480 }, scene, player)).toBe(true);
    expect(dropOk({ kind: "near", dx: 110, dy: -10, r: 80 }, { x: 380, y: 480 }, scene, player)).toBe(false);
    expect(dropOk({ kind: "player", r: 90 }, { x: 470, y: 540 }, scene, player)).toBe(true);
  });
});
