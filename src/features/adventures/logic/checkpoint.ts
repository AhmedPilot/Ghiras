/**
 * Versioned, validated checkpoints. A checkpoint is the exact place inside a stage (positions,
 * collected items). Learning progress itself lives in the profile and is saved immediately, so a
 * broken checkpoint can never lose learning: the game falls back to the last good checkpoint, then
 * to the start of the current stage.
 */
import { z } from "zod";

export const CHECKPOINT_SCHEMA_VERSION = 1;

const cell = z.object({
  x: z.number().int().min(0).max(64),
  y: z.number().int().min(0).max(64),
});

export const QuranJourneyStateSchema = z.object({
  target: z.number().int().min(1).max(30),
  collected: z.array(z.number().int().min(1).max(30)).max(30),
  body: z.array(cell).min(1).max(40),
  dir: z.enum(["up", "down", "left", "right"]),
  obstacles: z.array(cell).max(60),
  flowers: z
    .array(z.object({ n: z.number().int().min(1).max(30), cell }))
    .max(5),
  spawn: z.number().int().min(0),
  speed: z.number().positive().max(20),
});

export const MosqueMazeStateSchema = z.object({
  pos: cell,
  wuduDone: z.boolean(),
  moves: z.number().int().min(0),
});

export const RunnerStateSchema = z.object({
  distance: z.number().min(0),
  lane: z.number().int().min(0).max(2),
  speed: z.number().min(0).max(400),
  helped: z.array(z.string()).max(10),
  carrying: z.string().nullable(),
  objective: z.string(),
  /** Levels 2–3: the kind way to help was already chosen for the first scene. */
  chosen: z.boolean().optional(),
});

export const PrayerSkyStateSchema = z.object({
  collected: z.number().int().min(0).max(4),
  x: z.number(),
  y: z.number(),
  scroll: z.number().min(0),
  /** Island stages: which question (or which prayer of the day) the child is on. */
  step: z.number().int().min(0).max(10).optional(),
});

export const WuduStateSchema = z.object({
  stepIndex: z.number().int().min(0).max(11),
  tapOpen: z.boolean(),
  waterSeconds: z.number().min(0),
  coverage: z.array(z.boolean()).max(64),
});

export const GAME_STATE_SCHEMAS = {
  "quran-journey": QuranJourneyStateSchema,
  "mosque-maze": MosqueMazeStateSchema,
  "good-deeds-runner": RunnerStateSchema,
  "prayer-sky": PrayerSkyStateSchema,
  "wudu-hero": WuduStateSchema,
} as const;

export type GameId = keyof typeof GAME_STATE_SCHEMAS;

export const CheckpointSchema = z.object({
  schemaVersion: z.literal(CHECKPOINT_SCHEMA_VERSION),
  profileId: z.string().min(1),
  gameId: z.enum([
    "quran-journey",
    "mosque-maze",
    "good-deeds-runner",
    "prayer-sky",
    "wudu-hero",
  ]),
  sessionId: z.string().min(1),
  stageId: z.string().min(1),
  stageIndex: z.number().int().min(0).max(40),
  currentObjectiveId: z.string(),
  score: z.number().int().min(0),
  completedObjectives: z.array(z.string()).max(200),
  worldSeed: z.string(),
  state: z.record(z.string(), z.unknown()),
  updatedAt: z.string(),
  revision: z.number().int().min(0),
});
export type GameCheckpoint = z.infer<typeof CheckpointSchema>;

/** Validates the envelope and the game-specific state. Older or broken data returns null. */
export function parseCheckpoint(
  raw: unknown,
  expect?: { profileId: string; gameId: string },
): GameCheckpoint | null {
  const r = CheckpointSchema.safeParse(raw);
  if (!r.success) return null;
  const cp = r.data;
  if (
    expect &&
    (cp.profileId !== expect.profileId || cp.gameId !== expect.gameId)
  )
    return null;
  if (!GAME_STATE_SCHEMAS[cp.gameId].safeParse(cp.state).success) return null;
  return cp;
}

/** Old schema versions are upgraded here when a future version changes the shape. */
export function migrateCheckpoint(raw: unknown): unknown {
  if (
    raw &&
    typeof raw === "object" &&
    (raw as { schemaVersion?: unknown }).schemaVersion === undefined
  )
    return null;
  return raw;
}

/** Picks what to restore: the newest valid checkpoint, else the last good one, else nothing. */
export function chooseRestore(
  current: unknown,
  lastGood: unknown,
  expect: { profileId: string; gameId: string },
): GameCheckpoint | null {
  return (
    parseCheckpoint(migrateCheckpoint(current), expect) ??
    parseCheckpoint(migrateCheckpoint(lastGood), expect)
  );
}

/**
 * Checkpoints are kept per stage. Within one stage, a write from the same session must be newer, and
 * a write from another session (a second tab, or after a reload) must not have less progress.
 */
export function shouldWrite(
  stored: GameCheckpoint | null,
  incoming: GameCheckpoint,
): boolean {
  if (!stored) return true;
  if (incoming.sessionId === stored.sessionId)
    return incoming.revision > stored.revision;
  return (
    incoming.completedObjectives.length >= stored.completedObjectives.length
  );
}

export const checkpointKey = (
  profileId: string,
  gameId: string,
  stageId: string,
) => `${profileId}|${gameId}|${stageId}`;
