/** CheckpointService: IndexedDB persistence for in-stage positions, safe across tabs and broken data. */
import { getDb } from "@/lib/db";
import {
  checkpointKey,
  chooseRestore,
  parseCheckpoint,
  shouldWrite,
  type GameCheckpoint,
} from "../logic/checkpoint";

export type SaveResult = "saved" | "stale" | "failed";

export async function saveCheckpoint(cp: GameCheckpoint): Promise<SaveResult> {
  const db = getDb();
  const key = checkpointKey(cp.profileId, cp.gameId, cp.stageId);
  try {
    return await db.transaction("rw", db.checkpoints, async () => {
      const row = await db.checkpoints.get(key);
      const stored = parseCheckpoint(row?.current, {
        profileId: cp.profileId,
        gameId: cp.gameId,
      });
      if (!shouldWrite(stored, cp)) return "stale" as const;
      await db.checkpoints.put({
        key,
        profileId: cp.profileId,
        gameId: cp.gameId,
        current: cp,
        lastGood: stored ?? row?.lastGood ?? null,
      });
      return "saved" as const;
    });
  } catch {
    // Quota exceeded or storage unavailable: learning progress is in the profile, so play goes on.
    return "failed";
  }
}

export async function loadCheckpoint(
  profileId: string,
  gameId: string,
  stageId: string,
): Promise<GameCheckpoint | null> {
  try {
    const row = await getDb().checkpoints.get(
      checkpointKey(profileId, gameId, stageId),
    );
    return row
      ? chooseRestore(row.current, row.lastGood, { profileId, gameId })
      : null;
  } catch {
    return null;
  }
}

/** A finished stage starts fresh next time it is replayed. */
export async function clearCheckpoint(
  profileId: string,
  gameId: string,
  stageId: string,
) {
  try {
    await getDb().checkpoints.delete(checkpointKey(profileId, gameId, stageId));
  } catch {
    /* nothing to clear */
  }
}

export async function clearProfileCheckpoints(profileId: string) {
  try {
    await getDb().checkpoints.where("profileId").equals(profileId).delete();
  } catch {
    /* nothing to clear */
  }
}
