# Movement games — architecture

```
content/ar/adventures/*.json ──content:build (Zod + review gate)──▶ src/generated/adventures.json
                                                                       │ (server page, only this game's content)
/games/play/[id]/page.tsx ──▶ AdventurePlayer (React: identity, saving, rewards, overlays, HUD, controls)
                                   │ Bridge (narrow contract)
                                   ▼
                     Phaser 3.90 scene (gameplay only), lazy-loaded per game
                                   │ pure rules (unit-tested, no Phaser)
                                   ▼
                     logic/*.ts  (quranJourney, mosqueMaze, runner, prayerSky, wudu, progress, checkpoint)
```

- **Lazy loading:** Phaser and each scene download only when a game starts (`scenes/registry.ts`). Other pages do not load Phaser.
- **Canvas:** 960×640 logical, `Scale.FIT`, host is LTR so the canvas centres inside the RTL page; art is drawn once to textures (`scenes/art.ts`), no image downloads.
- **Bridge (`scenes/bridge.ts`):** `say`, `cancelTopic`, `effect`, `objective`, `checkpoint`, `stageComplete`, `hud`, `active`. Scenes never touch storage or rewards.
- **Saving:** `services/checkpointService.ts` writes `{current, lastGood}` per profile+game+stage inside a Dexie transaction; `shouldWrite` stops stale writes from the same session and lower-progress writes from another tab. Learning events go straight to the profile through `updateProfileAtomic` (a transaction that re-reads the profile), and a BroadcastChannel refreshes other tabs.
- **Audio (`services/audioQueue.ts`, `services/gameAudio.ts`):** one queue, one voice at a time, priority adhan > instruction > task > resume > praise > environment; topic replacement drops stale lines; duplicates within 2 s are ignored. Recorded files (none yet) take precedence; the device voice is a fallback only for instruction/task/resume lines. The Adhan path plays only a licensed file and blocks all other speech; `ADHAN_RECORDINGS` is empty.
- **Test hooks:** `window.__adventure.state()` exists only when built with `NEXT_PUBLIC_TEST_HOOKS=1` (`pnpm e2e:build`). `next.config.ts` always defines the flag so normal builds remove the code, and `verify-export` fails if `__adventure` appears in `out/`.
- **Production gate:** religious game content is published only when `verified`; otherwise the card says it awaits review and the play page shows the same notice.
