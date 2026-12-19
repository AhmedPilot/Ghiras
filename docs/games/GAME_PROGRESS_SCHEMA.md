# Movement games — progress and checkpoint schema

## Profile fields (IndexedDB `ghiras.profiles`, also in backups)
```ts
profile.adventures[gameId] = {
  stage: number;            // furthest unlocked stage index
  completed: string[];      // stage ids completed at least once
  bestScore: number;        // game score, never learning points
  stageBest: Record<string, number>;
  tutorialDone: boolean;
  lastPlayedAt: number;
}
profile.mastery[objectiveId] = { ok, wrong, assisted, independent, days: string[], wrongStreak, last, state }
  // state: introduced | practicing | independent | mastered | needs_revision
profile.lastAdventure = { gameId, at }
profile.completed["adv:..."] = timestamp   // reward ledger (existing), makes every reward pay once
```

## Reward keys (version `v1`)
| Reward | Key | XP | Water |
|---|---|---|---|
| Objective, first independent success | `adv:obj:<objectiveId>:v1` | 10 | 0 |
| Stage, first completion | `adv:<gameId>:stage:<stageId>:v1` | 20 | 1 |
| Game, all stages completed | `adv:<gameId>:complete:v1` | 50 | 3 |

Assisted success (after a demonstration) updates mastery but pays no objective XP.

## Checkpoint (IndexedDB `ghiras.checkpoints`, key `<profileId>|<gameId>|<stageId>`)
```ts
{ schemaVersion: 1, profileId, gameId, sessionId, stageId, stageIndex, currentObjectiveId, score,
  completedObjectives: string[], worldSeed, state: <per game>, updatedAt, revision }
```
Per-game `state`: quran-journey `{target, collected, body, dir, obstacles, flowers, spawn, speed}`; mosque-maze `{pos, wuduDone, moves}`; runner `{distance, lane, speed, helped, carrying, objective}`; prayer-sky `{collected, x, y, scroll}`; wudu `{stepIndex, tapOpen, waterSeconds, coverage}`.

Restore order: newest valid `current` → `lastGood` → start of the stage. A broken checkpoint can never lose learning, because learning lives in the profile.

## Honest limits
Progress lives in this browser on this device only. There is no account and no cloud sync; clearing site data removes it. The parents' backup file (export/import) is the only way to move progress.
