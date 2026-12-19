/**
 * Local-first persistence with IndexedDB (Dexie). No data ever leaves the device.
 */
import Dexie, { type Table } from "dexie";
import type { Profile, Settings } from "./types";

export type SettingsRow = { key: "settings"; value: Settings };

export class GhirasDB extends Dexie {
  profiles!: Table<Profile, string>;
  settings!: Table<SettingsRow, string>;
  constructor(name = "ghiras") {
    super(name);
    this.version(1).stores({ profiles: "&id, createdAt", settings: "&key" });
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
