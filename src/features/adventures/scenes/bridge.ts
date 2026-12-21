/** The narrow contract between React (identity, saving, rewards, overlays) and a Phaser scene (gameplay). */
import type { Priority } from "../services/audioQueue";
import type { ObjectiveResult } from "../logic/progress";

export type Control = "up" | "down" | "left" | "right" | "action" | "release";

export type Bridge<C = unknown, S = Record<string, unknown>> = {
  content: C;
  stageIndex: number;
  stageId: string;
  /** Restored in-stage state (validated), or null to start the stage fresh. */
  restore: S | null;
  restoreScore: number;
  /** Lower assistance once the child has already shown they can do it. */
  assisted: boolean;
  reducedMotion: boolean;
  /** The child's portrait avatar (boy/girl), drawn as the player's face in walking games. */
  avatarUrl?: string;
  /** The child's saved world for this game (completed stage ids, finished plays): companions, islands, lanterns. */
  world?: { completed: string[]; plays: number };
  say: (id: string, text: string, priority?: Priority, topic?: string) => void;
  cancelTopic: (topic: string) => void;
  effect: (
    name:
      | "pop"
      | "chime"
      | "soft"
      | "step"
      | "water"
      | "whoosh"
      | "sparkle"
      | "bird",
  ) => void;
  stopWater: () => void;
  /** A learning event; React saves it at once. */
  objective: (objectiveId: string, result: ObjectiveResult) => void;
  /** Throttled position save; `important` saves immediately. */
  checkpoint: (
    state: S,
    score: number,
    objectiveId: string,
    completed: string[],
    important?: boolean,
  ) => void;
  stageComplete: (score: number) => void;
  hud: (h: {
    score?: number;
    progress?: number;
    goal?: string;
    slots?: { filled: number; total: number };
  }) => void;
  /** Gameplay is running (not paused, no overlay). */
  active: () => boolean;
};

export const HINT_TIMES = { visual: 5000, audio: 10000, demo: 15000 } as const;
