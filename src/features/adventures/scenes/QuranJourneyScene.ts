import * as Phaser from "phaser";
import type { QuranJourneyContent } from "@/content/schema";
import { PRIORITY } from "../services/audioQueue";
import { type Dir } from "../logic/grid";
import {
  QJ_COLS,
  QJ_ROWS,
  createLevel,
  routeToTarget,
  safeResume,
  step,
  type QJState,
} from "../logic/quranJourney";
import { makeGardenArt } from "./art";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

const CELL = 56;
const OX = (W - QJ_COLS * CELL) / 2;
const OY = (H - QJ_ROWS * CELL) / 2;
const px = (c: { x: number; y: number }) => ({
  x: OX + c.x * CELL + CELL / 2,
  y: OY + c.y * CELL + CELL / 2,
});
const ANGLE: Record<Dir, number> = { right: 0, down: 90, left: 180, up: -90 };
const FLOWER_KEYS = ["flower-a", "flower-b", "flower-c"];

type Saved = {
  target: number;
  collected: number[];
  body: { x: number; y: number }[];
  dir: Dir;
  obstacles: { x: number; y: number }[];
  flowers: { n: number; cell: { x: number; y: number } }[];
  spawn: number;
  speed: number;
};

export class QuranJourneyScene extends AdventureScene<
  QuranJourneyContent,
  Saved
> {
  private s!: QJState;
  private moving = false;
  private stepEvery = 330;
  private acc = 0;
  private want: Dir | undefined;
  private head!: Phaser.GameObjects.Image;
  private segments: Phaser.GameObjects.Image[] = [];
  private flowerObjs: Phaser.GameObjects.Container[] = [];
  private hintObjs: Phaser.GameObjects.GameObject[] = [];
  private assistedTarget = false;
  private finished = false;

  constructor() {
    super("quran-journey");
  }

  private ordinal(n: number) {
    return this.bridge.content.parts[n - 1]?.ordinalAr ?? String(n);
  }

  protected build() {
    makeGardenArt(this);
    const level = this.bridge.content.levels[this.bridge.stageIndex];
    const seed = `qj:${level.id}`;
    const fresh = createLevel(level, seed);
    const r = this.bridge.restore;
    this.s = r
      ? safeResume({
          ...fresh,
          target: r.target,
          collected: r.collected,
          body: r.body,
          dir: r.dir,
          obstacles: r.obstacles,
          flowers: r.flowers,
          spawn: r.spawn,
          score: this.bridge.restoreScore,
        })
      : fresh;
    this.stepEvery = Math.round(
      1000 / (r?.speed ?? 2.6 + this.bridge.stageIndex * 0.25),
    );

    this.add.tileSprite(W / 2, H / 2, W, H, "grass");
    // Soft paths and decorations around the play field.
    const g = this.add.graphics();
    g.fillStyle(0xbfe8c8, 0.6).fillRoundedRect(
      OX - 6,
      OY - 6,
      QJ_COLS * CELL + 12,
      QJ_ROWS * CELL + 12,
      28,
    );
    for (const t of [
      [OX - 4, OY + 40],
      [W - OX + 4, OY + 120],
      [OX - 4, H - 80],
      [W - OX + 4, H - 60],
    ])
      this.add
        .image(t[0], t[1], "tree")
        .setScale(0.55)
        .setAlpha(0.9)
        .setDepth(1);
    for (const o of this.s.obstacles)
      this.add.image(px(o).x, px(o).y, "stone").setScale(0.85).setDepth(2);
    for (let i = 0; i < 3; i++) {
      const c = this.add
        .image(-200 - i * 380, 40 + i * 26, "cloud")
        .setAlpha(0.8)
        .setDepth(9)
        .setScale(0.8);
      this.tweens.add({
        targets: c,
        x: W + 220,
        duration: 38000 + i * 9000,
        repeat: -1,
        delay: i * 4000,
      });
    }
    for (let i = 0; i < 2; i++) {
      const b = this.add
        .image(200 + i * 500, 200 + i * 160, "butterfly")
        .setDepth(9)
        .setScale(0.8);
      this.tweens.add({
        targets: b,
        x: b.x + 140,
        y: b.y - 60,
        yoyo: true,
        repeat: -1,
        duration: 4200 + i * 900,
        ease: "Sine.inOut",
      });
      this.tweens.add({
        targets: b,
        scaleY: 0.45,
        yoyo: true,
        repeat: -1,
        duration: 220,
      });
    }

    this.head = this.add.image(0, 0, "cat-head").setDepth(6).setScale(0.9);
    this.drawCaterpillar(true);
    this.drawFlowers();
    this.enableKeys((c) => this.control(c));
    this.enableSwipe();
    this.announceTarget(true);
    this.pushHud();
  }

  private announceTarget(first = false) {
    const n = this.s.target;
    const text =
      first && !this.s.collected.length
        ? `هيا نبحث عن الجزء ${this.ordinal(n)}`
        : `الآن ابحث عن الجزء ${this.ordinal(n)}`;
    this.bridge.say(`qj-find-${n}`, text, PRIORITY.task, "target");
  }

  private pushHud() {
    const total = this.s.to - this.s.from + 1;
    this.bridge.hud({
      score: this.s.score,
      progress: this.s.collected.length / total,
      goal: String(this.s.target),
    });
  }

  protected control(c: Control) {
    if (this.finished) return;
    if (c === "up" || c === "down" || c === "left" || c === "right") {
      this.want = c;
      if (!this.moving) {
        this.moving = true;
        this.acc = this.stepEvery;
      }
    }
  }

  protected tick(_time: number, delta: number) {
    if (!this.moving || this.finished) return;
    this.acc += delta;
    if (this.acc < this.stepEvery) return;
    this.acc = 0;
    const { state, event } = step(this.s, this.want);
    this.want = undefined;
    this.s = state;
    switch (event.type) {
      case "blocked":
        this.moving = false;
        this.bridge.effect("soft");
        this.tweens.add({
          targets: this.head,
          scale: 0.8,
          yoyo: true,
          duration: 120,
        });
        break;
      case "wrong":
        this.moving = false;
        this.onWrong(event.n);
        break;
      case "correct":
        this.onCorrect(event.n);
        break;
      default:
        this.bridge.effect("step");
    }
    this.drawCaterpillar();
  }

  private onWrong(n: number) {
    const obj = this.flowerObjs.find((f) => f.getData("n") === n);
    if (obj)
      this.tweens.add({
        targets: obj,
        angle: { from: -12, to: 12 },
        yoyo: true,
        repeat: 2,
        duration: 90,
        onComplete: () => obj.setAngle(0),
      });
    this.bridge.effect("soft");
    this.bridge.objective(
      `quran.parts.sequence.${String(this.s.target).padStart(2, "0")}`,
      "wrong",
    );
    this.highlightTarget();
    this.bridge.say(
      `qj-wrong-${this.s.target}`,
      `هذه زهرة ${n}. نبحث أولًا عن الجزء ${this.ordinal(this.s.target)}`,
      PRIORITY.task,
      "target",
    );
  }

  private onCorrect(n: number) {
    this.bridge.effect("chime");
    const id = `quran.parts.sequence.${String(n).padStart(2, "0")}`;
    this.bridge.objective(id, this.assistedTarget ? "assisted" : "success");
    this.assistedTarget = false;
    this.clearHint();
    const at = px(this.s.body[0]);
    const sparkle = this.add
      .image(at.x, at.y, "glow")
      .setDepth(8)
      .setScale(0.4);
    this.tweens.add({
      targets: sparkle,
      scale: 1.4,
      alpha: 0,
      duration: 600,
      onComplete: () => sparkle.destroy(),
    });
    this.bridge.cancelTopic("target");
    if (this.s.done) {
      this.finish();
      return;
    }
    let praise = `أحسنت! هذا هو الجزء ${this.ordinal(n)}`;
    if (n % 10 === 0) praise = `رائع! لقد وصلت إلى الجزء ${this.ordinal(n)}`;
    else if (this.s.to - n <= 2 && this.s.to - this.s.from >= 4)
      praise = "اقتربنا من النهاية يا بطل";
    this.bridge.say(`qj-ok-${n}`, praise, PRIORITY.praise);
    this.announceTarget();
    this.drawFlowers();
    this.pushHud();
    this.bridge.checkpoint(
      this.saved(),
      this.s.score,
      `quran.parts.sequence.${String(this.s.target).padStart(2, "0")}`,
      this.s.collected.map(
        (x) => `quran.parts.sequence.${String(x).padStart(2, "0")}`,
      ),
      true,
    );
  }

  private finish() {
    this.finished = true;
    this.moving = false;
    this.pushHud();
    for (const f of this.flowerObjs) f.destroy();
    const center = px(this.s.body[0]);
    const parts = [this.head, ...this.segments];
    this.tweens.add({
      targets: parts,
      x: center.x,
      y: center.y,
      alpha: 0,
      duration: 700,
      ease: "Back.in",
    });
    const bf = this.add
      .image(center.x, center.y, "big-butterfly")
      .setDepth(10)
      .setScale(0.1)
      .setAlpha(0);
    this.time.delayedCall(650, () => {
      this.bridge.effect("sparkle");
      this.tweens.add({
        targets: bf,
        x: W / 2,
        y: H / 2,
        scale: 1,
        alpha: 1,
        duration: 900,
        ease: "Back.out",
      });
      this.tweens.add({
        targets: bf,
        scaleY: 0.82,
        yoyo: true,
        repeat: 6,
        duration: 260,
        delay: 900,
      });
      for (let i = 0; i < 14; i++) {
        const st = this.add
          .image(W / 2, H / 2, "glow")
          .setScale(0.2)
          .setDepth(9);
        const a = (i / 14) * Math.PI * 2;
        this.tweens.add({
          targets: st,
          x: W / 2 + Math.cos(a) * 300,
          y: H / 2 + Math.sin(a) * 220,
          alpha: 0,
          duration: 1400,
          delay: 900,
        });
      }
    });
    const full = this.s.from === 1 && this.s.to === 30;
    this.bridge.say(
      "qj-done",
      full
        ? "أحسنت! عرفت ترتيب أجزاء القرآن الثلاثين"
        : `أحسنت! جمعت الأجزاء من ${this.ordinal(this.s.from)} إلى ${this.ordinal(this.s.to)}`,
      PRIORITY.instruction,
    );
    this.time.delayedCall(2600, () => this.bridge.stageComplete(this.s.score));
  }

  private saved(): Saved {
    return {
      target: this.s.target,
      collected: this.s.collected,
      body: this.s.body,
      dir: this.s.dir,
      obstacles: this.s.obstacles,
      flowers: this.s.flowers,
      spawn: this.s.spawn,
      speed: Math.round((1000 / this.stepEvery) * 100) / 100,
    };
  }

  /** Periodic save (React throttles to every few seconds). */
  saveNow() {
    if (!this.finished)
      this.bridge.checkpoint(
        this.saved(),
        this.s.score,
        `quran.parts.sequence.${String(this.s.target).padStart(2, "0")}`,
        this.s.collected.map(
          (x) => `quran.parts.sequence.${String(x).padStart(2, "0")}`,
        ),
      );
  }

  private drawCaterpillar(instant = false) {
    const body = this.s.body;
    while (this.segments.length < body.length - 1)
      this.segments.push(
        this.add.image(0, 0, "cat-body").setDepth(5).setScale(0.82),
      );
    const all = [this.head, ...this.segments];
    body.forEach((c, i) => {
      const p = px(c);
      const obj = all[i];
      if (instant || this.bridge.reducedMotion) obj.setPosition(p.x, p.y);
      else
        this.tweens.add({
          targets: obj,
          x: p.x,
          y: p.y,
          duration: Math.min(this.stepEvery - 20, 260),
        });
    });
    this.head
      .setAngle(ANGLE[this.s.dir] === 180 ? 0 : ANGLE[this.s.dir])
      .setFlipX(this.s.dir === "left");
  }

  private drawFlowers() {
    for (const f of this.flowerObjs) f.destroy();
    this.flowerObjs = this.s.flowers.map((f, i) => {
      const p = px(f.cell);
      const c = this.add.container(p.x, p.y).setDepth(4).setData("n", f.n);
      const glow = this.add
        .image(0, 0, "glow")
        .setScale(0.75)
        .setVisible(f.n === this.s.target && this.bridge.assisted);
      c.add([
        glow,
        this.add.image(0, 0, FLOWER_KEYS[i % 3]).setScale(0.78),
        this.label(0, 1, String(f.n), 26),
      ]);
      c.setScale(0.2);
      this.tweens.add({
        targets: c,
        scale: 1,
        duration: 380,
        ease: "Back.out",
      });
      if (f.n === this.s.target) {
        c.setData("glow", glow);
        this.tweens.add({
          targets: glow,
          scale: 0.95,
          yoyo: true,
          repeat: -1,
          duration: 700,
        });
      }
      return c;
    });
  }

  private highlightTarget() {
    const t = this.flowerObjs.find((f) => f.getData("n") === this.s.target);
    (t?.getData("glow") as Phaser.GameObjects.Image | undefined)?.setVisible(
      true,
    );
  }

  protected giveHint(level: 1 | 2 | 3) {
    if (this.finished) return;
    if (level === 1) this.highlightTarget();
    if (level === 2)
      this.bridge.say(
        `qj-hint-${this.s.target}`,
        `ابحث عن الزهرة التي عليها رقم ${this.s.target}`,
        PRIORITY.task,
        "target",
      );
    if (level === 3) {
      // Demonstrate: a dotted trail of paw prints from the head to the right flower.
      this.assistedTarget = true;
      const route = routeToTarget(this.s) ?? [];
      route.slice(1, -1).forEach((c, i) => {
        const p = px(c);
        const dot = this.add
          .circle(p.x, p.y, 7, 0xffd166)
          .setDepth(3)
          .setAlpha(0);
        this.tweens.add({
          targets: dot,
          alpha: 0.9,
          delay: i * 70,
          duration: 200,
        });
        this.hintObjs.push(dot);
      });
    }
  }

  protected clearHint() {
    for (const o of this.hintObjs) o.destroy();
    this.hintObjs = [];
  }

  protected debugState() {
    return {
      ...this.s,
      route: routeToTarget(this.s),
      moving: this.moving,
      cell: CELL,
      origin: { x: OX, y: OY },
      finished: this.finished,
    };
  }
}
