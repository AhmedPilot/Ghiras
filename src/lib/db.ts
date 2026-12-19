/**
 * Local-first persistence with IndexedDB (Dexie). No data ever leaves the device.
 */
import Dexie, { type Table } from "dexie";
import type { Profile, Settings } from "./types";

export type SettingsRow = { key: "settings"; value: Settings };

/** Movement-game checkpoint per profile + game + stage, with the last known good copy. */
export type CheckpointRow = { key: string; profileId: string; gameId: string; current: unknown; lastGood: unknown };

export class GhirasDB extends Dexie {
  profiles!: Table<Profile, string>;
  settings!: Table<SettingsRow, string>;
  checkpoints!: Table<CheckpointRow, string>;
  constructor(name = "ghiras") {
    super(name);
    this.version(1).stores({ profiles: "&id, createdAt", settings: "&key" });
    // v2 only adds a table: existing profiles and settings are kept as they are.
    this.version(2).stores({ profiles: "&id, createdAt", settings: "&key", checkpoints: "&key, profileId, [profileId+gameId]" });
  }
}

let _db: GhirasDB | null = null;
export function getDb(): GhirasDB {
  if (!_db) _db = new GhirasDB();
  return _db;
}

/** For tests only. */
export function __setDb(db: GhirasDB | null) {
  _db = db;
}
