import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { GhirasDB, __setDb } from "@/lib/db";
import { useActiveProfile, useApp } from "@/store/app";

beforeEach(async () => {
  const db = new GhirasDB();
  await db.delete();
  __setDb(new GhirasDB());
  useApp.setState({ ready: false, profiles: [], celebration: null, storageError: false });
  await useApp.getState().init();
});

describe("app store with IndexedDB", () => {
  it("persists a profile and its awards across a reload", async () => {
    const p = await useApp.getState().addProfile({ nickname: "يوسف", ageGroup: "trees", avatar: "sun" });
    expect(await useApp.getState().award({ key: "story:nuh", kind: "story" })).toBe(true);
    expect(await useApp.getState().award({ key: "story:nuh", kind: "story" })).toBe(false);

    // Simulate a fresh page load reading from IndexedDB.
    __setDb(new GhirasDB());
    useApp.setState({ ready: false, profiles: [] });
    await useApp.getState().init();
    const loaded = useApp.getState().profiles.find((x) => x.id === p.id)!;
    expect(loaded.points).toBe(20);
    expect(useApp.getState().settings.activeProfileId).toBe(p.id);
  });

  it("deletes a profile and wipes everything", async () => {
    const a = await useApp.getState().addProfile({ nickname: "أ", ageGroup: "seeds", avatar: "sun" });
    await useApp.getState().addProfile({ nickname: "ب", ageGroup: "seeds", avatar: "sun" });
    await useApp.getState().deleteProfile(a.id);
    expect(useApp.getState().profiles.map((x) => x.nickname)).toEqual(["ب"]);
    await useApp.getState().wipeAll();
    expect(useApp.getState().profiles).toHaveLength(0);
  });

  it("caps active-time ticks so a stuck timer cannot inflate usage", async () => {
    await useApp.getState().addProfile({ nickname: "ج", ageGroup: "seeds", avatar: "sun" });
    await useApp.getState().addActiveSeconds(100000);
    const p = useApp.getState().profiles[0];
    const today = Object.values(p.daily)[0];
    expect(today.seconds).toBeLessThanOrEqual(120);
  });

  it("exposes useActiveProfile", () => {
    expect(typeof useActiveProfile).toBe("function");
  });
});
