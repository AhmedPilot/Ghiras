/**
 * Priority rules for game audio, independent of the browser so they are unit-tested.
 * 1 adhan > 2 important instruction > 3 current task > 4 resume > 5 praise > 6 environment.
 * Only one voice line plays at a time; a line about an old objective never plays late.
 */
export const PRIORITY = {
  adhan: 1,
  instruction: 2,
  task: 3,
  resume: 4,
  praise: 5,
  environment: 6,
} as const;
export type Priority = (typeof PRIORITY)[keyof typeof PRIORITY];

export type Line = {
  id: string;
  text: string;
  priority: Priority;
  /** Lines on the same topic replace each other (e.g. "target": find flower 5 -> find flower 6). */
  topic?: string;
};

export type Player = {
  play: (line: Line, done: () => void) => void;
  stop: () => void;
};

export class AudioQueue {
  private queue: Line[] = [];
  private current: Line | null = null;
  private lastStarted = new Map<string, number>();
  private blockedByAdhan = false;
  constructor(
    private player: Player,
    private now: () => number = () => Date.now(),
  ) {}

  get playing() {
    return this.current;
  }
  get pending() {
    return [...this.queue];
  }

  say(line: Line) {
    if (this.blockedByAdhan && line.priority !== PRIORITY.adhan) return;
    // The same line again within 2 s is a double trigger, not a new instruction.
    if (
      this.current?.id === line.id ||
      this.queue.some((q) => q.id === line.id)
    )
      return;
    if (this.now() - (this.lastStarted.get(line.id) ?? -Infinity) < 2000)
      return;
    if (line.topic) {
      this.queue = this.queue.filter((q) => q.topic !== line.topic);
      if (this.current?.topic === line.topic) this.interrupt();
    }
    if (line.priority === PRIORITY.adhan) {
      this.blockedByAdhan = true;
      this.queue = [];
      this.interrupt();
    } else if (this.current && line.priority < this.current.priority) {
      // A more important line interrupts lesser chatter (praise, environment).
      if (this.current.priority >= PRIORITY.praise) this.interrupt();
    }
    this.queue.push(line);
    this.queue.sort((a, b) => a.priority - b.priority);
    this.pump();
  }

  /** Drops queued and playing lines on a topic (the objective changed). */
  cancelTopic(topic: string) {
    this.queue = this.queue.filter((q) => q.topic !== topic);
    if (this.current?.topic === topic) {
      this.interrupt();
      this.pump();
    }
  }

  stopAll() {
    this.queue = [];
    this.interrupt();
  }

  endAdhan() {
    this.blockedByAdhan = false;
    if (this.current?.priority === PRIORITY.adhan) this.interrupt();
    this.pump();
  }

  private interrupt() {
    if (!this.current) return;
    this.current = null;
    this.player.stop();
  }

  private pump() {
    if (this.current || !this.queue.length) return;
    const line = this.queue.shift()!;
    this.current = line;
    this.lastStarted.set(line.id, this.now());
    this.player.play(line, () => {
      if (this.current !== line) return;
      this.current = null;
      if (line.priority === PRIORITY.adhan) this.blockedByAdhan = false;
      this.pump();
    });
  }
}
