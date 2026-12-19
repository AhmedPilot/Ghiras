import * as Phaser from "phaser";
import type { WuduHeroContent } from "@/content/schema";
import { GAME_SCORE } from "@/config/rewards";
import { PRIORITY } from "../services/audioQueue";
import {
  cover,
  coverageRatio,
  newCoverage,
  stepDone,
  waterMeter,
  type CoverageGrid,
} from "../logic/wudu";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

type Saved = {
  stepIndex: number;
  tapOpen: boolean;
  waterSeconds: number;
  coverage: boolean[];
};
type Rect = { x: number; y: number; w: number; h: number };
type Area = WuduHeroContent["steps"][number]["area"];

const CX = 590;
/** Touch regions on a simple figure seen from the front. The child's right side is on the screen's left. Faceless by design. */
const AREAS: Record<Area, Rect[]> = {
  head: [{ x: CX - 60, y: 74, w: 120, h: 50 }],
  face: [{ x: CX - 46, y: 118, w: 92, h: 80 }],
  mouth: [{ x: CX - 22, y: 170, w: 44, h: 22 }],
  nose: [{ x: CX - 12, y: 140, w: 24, h: 26 }],
  ears: [
    { x: CX - 80, y: 118, w: 24, h: 44 },
    { x: CX + 56, y: 118, w: 24, h: 44 },
  ],
  armRight: [{ x: CX - 134, y: 214, w: 52, h: 150 }],
  armLeft: [{ x: CX + 82, y: 214, w: 52, h: 150 }],
  hands: [
    { x: CX - 140, y: 362, w: 64, h: 52 },
    { x: CX + 76, y: 362, w: 64, h: 52 },
  ],
  footRight: [{ x: CX - 78, y: 520, w: 72, h: 42 }],
  footLeft: [{ x: CX + 6, y: 520, w: 72, h: 42 }],
};
const TAP = { x: 150, y: 170 };

function localUV(
  area: Area,
  x: number,
  y: number,
): { u: number; v: number } | null {
  const rects = AREAS[area];
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
      return { u: (i + (x - r.x) / r.w) / rects.length, v: (y - r.y) / r.h };
  }
  return null;
}

/**
 * بطل الوضوء: a touch practice of the order of wudu. It teaches the sequence only; it never replaces real
 * wudu, and the closing reminder says so. Steps, names and spoken lines come only from reviewed content.
 */
export class WuduScene extends AdventureScene<WuduHeroContent, Saved> {
  private stepIndex = 0;
  private tapOpen = false;
  private waterSeconds = 0;
  private grid: CoverageGrid = newCoverage();
  private score = 0;
  private held = false;
  private washUntil = 0;
  private lastWash = 0;
  private wrongSaid = -1;
  private waterSaid = false;
  private assisted = false;
  private finished = false;
  private closing = false;
  private highlight!: Phaser.GameObjects.Graphics;
  private wet!: Phaser.GameObjects.Graphics;
  private stream!: Phaser.GameObjects.Rectangle;
  private meter!: Phaser.GameObjects.Rectangle;
  private tapKnob!: Phaser.GameObjects.Arc;
  private hintObjs: Phaser.GameObjects.GameObject[] = [];
  private stepLabel!: Phaser.GameObjects.Text;

  constructor() {
    super("wudu-hero");
  }

  private get steps() {
    return this.bridge.content.steps;
  }
  private get step() {
    return this.steps[this.stepIndex];
  }
  /** Level 1 shows and narrates every step, level 2 highlights after a pause, level 3 is independent. */
  private get level() {
    return this.bridge.stageIndex;
  }

  protected build() {
    const r = this.bridge.restore;
    if (r) {
      this.stepIndex = Math.min(r.stepIndex, this.steps.length);
      this.tapOpen = r.tapOpen;
      this.waterSeconds = r.waterSeconds;
      if (r.coverage.length === 36)
        this.grid = { cols: 6, rows: 6, hit: r.coverage };
      this.score = this.bridge.restoreScore;
    }
    this.add
      .graphics()
      .fillGradientStyle(0xe5f5ff, 0xe5f5ff, 0xcfeee0, 0xcfeee0, 1)
      .fillRect(0, 0, W, H);
    // Tiled wall and the basin with its tap.
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.6);
    for (let y = 0; y < H; y += 64)
      for (let x = (y / 64) % 2 ? 32 : 0; x < 300; x += 64)
        g.fillRoundedRect(x + 4, y + 4, 56, 56, 8);
    g.fillStyle(0xbfe7f7).fillRoundedRect(60, 300, 180, 50, 24);
    g.fillStyle(0x9c968d)
      .fillRoundedRect(TAP.x - 10, TAP.y, 20, 60, 6)
      .fillRoundedRect(TAP.x - 10, TAP.y + 50, 60, 18, 8);
    this.stream = this.add
      .rectangle(TAP.x + 40, TAP.y + 68, 12, 230, 0x74c9f4, 0.85)
      .setOrigin(0.5, 0)
      .setVisible(this.tapOpen);
    this.tweens.add({
      targets: this.stream,
      alpha: 0.6,
      yoyo: true,
      repeat: -1,
      duration: 200,
    });
    this.tapKnob = this.add
      .circle(TAP.x, TAP.y - 10, 34, this.tapOpen ? 0x3faf6c : 0x2e9bd6)
      .setStrokeStyle(5, 0xffffff)
      .setInteractive({ useHandCursor: true });
    this.label(TAP.x, TAP.y - 10, "💧", 28);
    this.label(TAP.x, TAP.y - 64, "الصنبور", 22);
    this.tapKnob.on("pointerdown", () => {
      if (!this.bridge.active()) return;
      this.interacted();
      this.toggleTap();
    });
    // Water meter (a gentle reminder not to waste water; never a score).
    this.add
      .rectangle(40, 600, 26, 220, 0xffffff, 0.8)
      .setOrigin(0.5, 1)
      .setStrokeStyle(3, 0x2e9bd6);
    this.meter = this.add.rectangle(40, 597, 18, 0, 0x74c9f4).setOrigin(0.5, 1);

    this.drawFigure();
    this.highlight = this.add.graphics().setDepth(4);
    this.wet = this.add.graphics().setDepth(5);
    this.stepLabel = this.label(CX, 34, "", 30).setDepth(8);
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) =>
      this.touch(p.x, p.y, true),
    );
    this.input.on(
      "pointermove",
      (p: Phaser.Input.Pointer) => p.isDown && this.touch(p.x, p.y, false),
    );
    this.enableKeys((c) => {
      if (c === "action") this.washUntil = this.time.now + 400;
      else if (c === "up") this.toggleTap();
    });
    if (this.stepIndex === 0 && !r)
      this.bridge.say(
        "wudu-intention",
        this.bridge.content.intentionAr,
        PRIORITY.instruction,
      );
    this.showStep(true);
  }

  private drawFigure() {
    const g = this.add.graphics().setDepth(2);
    const skin = 0xf1c7a3;
    g.fillStyle(0x74c9f4).fillRoundedRect(CX - 72, 208, 144, 180, 26);
    g.fillStyle(skin);
    for (const a of [...AREAS.armRight, ...AREAS.armLeft])
      g.fillRoundedRect(a.x + 6, a.y, a.w - 12, a.h, 20);
    for (const a of AREAS.hands) g.fillCircle(a.x + a.w / 2, a.y + a.h / 2, 24);
    g.fillStyle(0x2e6f9e)
      .fillRoundedRect(CX - 62, 380, 52, 146, 16)
      .fillRoundedRect(CX + 10, 380, 52, 146, 16);
    g.fillStyle(skin);
    for (const a of [...AREAS.footRight, ...AREAS.footLeft])
      g.fillRoundedRect(a.x + 4, a.y + 6, a.w - 8, a.h - 8, 14);
    for (const a of AREAS.ears)
      g.fillEllipse(a.x + a.w / 2, a.y + a.h / 2, a.w, a.h - 6);
    g.fillCircle(CX, 140, 64);
    g.fillStyle(0x3d2b1f).fillEllipse(CX, 92, 124, 50);
    // Nose and mouth are soft shapes only, so the areas can be found without drawing a face.
    g.fillStyle(0xe3ad86)
      .fillEllipse(CX, 154, 14, 20)
      .fillRoundedRect(CX - 16, 176, 32, 8, 4);
  }

  private toggleTap() {
    this.tapOpen = !this.tapOpen;
    this.stream.setVisible(this.tapOpen);
    this.tapKnob.setFillStyle(this.tapOpen ? 0x3faf6c : 0x2e9bd6);
    this.bridge.effect(this.tapOpen ? "water" : "pop");
    if (!this.tapOpen) this.bridge.stopWater();
    if (this.closing && !this.tapOpen) this.finish();
  }

  private showStep(first = false) {
    this.highlight.clear();
    this.wet.clear();
    if (!this.step) return;
    this.stepLabel.setText(
      `${this.step.nameAr} (${this.stepIndex + 1} من ${this.steps.length})`,
    );
    if (this.level < 2 || first) this.drawHighlight();
    this.drawWet();
    this.bridge.say(
      `wudu-step-${this.step.id}`,
      this.step.sayAr,
      PRIORITY.task,
      "step",
    );
    this.bridge.hud({
      score: this.score,
      progress: this.stepIndex / this.steps.length,
      goal: this.step.nameAr,
    });
    if (this.level === 0) this.demo();
  }

  private drawHighlight(force = false) {
    if (!this.step || (this.level === 2 && this.stepIndex > 0 && !force))
      return;
    this.highlight.clear().lineStyle(5, 0xffd166, 1).fillStyle(0xffd166, 0.25);
    for (const r of AREAS[this.step.area])
      this.highlight
        .fillRoundedRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14)
        .strokeRoundedRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
  }

  private drawWet() {
    this.wet.clear();
    if (!this.step) return;
    const rects = AREAS[this.step.area];
    this.wet.fillStyle(0x74c9f4, 0.55);
    this.grid.hit.forEach((h, i) => {
      if (!h) return;
      const c = i % this.grid.cols;
      const rw = i / this.grid.cols;
      const u = (c + 0.5) / this.grid.cols;
      const v = (Math.floor(rw) + 0.5) / this.grid.rows;
      const ri = Math.min(rects.length - 1, Math.floor(u * rects.length));
      const r = rects[ri];
      const lu = u * rects.length - ri;
      this.wet.fillCircle(
        Math.round(r.x + lu * r.w),
        Math.round(r.y + v * r.h),
        Math.max(
          5,
          Math.round(
            Math.min(
              r.w / (this.grid.cols / rects.length),
              r.h / this.grid.rows,
            ) / 2,
          ),
        ),
      );
    });
  }

  /** Level 1: a moving hand shows the gesture on the glowing area. */
  private demo() {
    this.clearHint();
    if (!this.step) return;
    const r = AREAS[this.step.area][0];
    const hand = this.add
      .text(r.x, r.y + r.h / 2, "👆", { fontSize: "52px" })
      .setDepth(9)
      .setAlpha(0.9);
    this.tweens.add({
      targets: hand,
      x: r.x + r.w,
      yoyo: true,
      repeat: -1,
      duration: 700,
    });
    this.hintObjs.push(hand);
  }

  private needsWater() {
    return this.step && this.step.action !== "wipe";
  }

  private touch(x: number, y: number, start: boolean) {
    if (!this.bridge.active() || this.finished || this.closing || !this.step)
      return;
    if (Math.hypot(x - TAP.x, y - (TAP.y - 10)) < 40) return;
    this.interacted();
    const uv = localUV(this.step.area, x, y);
    if (uv) {
      if (this.needsWater() && !this.tapOpen) {
        if (start)
          this.bridge.say(
            "wudu-open-tap",
            "افتح الصنبور أولًا",
            PRIORITY.task,
            "step",
          );
        return;
      }
      this.wash(uv.u, uv.v);
      return;
    }
    if (!start) return;
    const other = (Object.keys(AREAS) as Area[]).find(
      (a) => a !== this.step.area && localUV(a, x, y),
    );
    if (other) {
      this.bridge.effect("soft");
      if (this.wrongSaid !== this.stepIndex) {
        this.wrongSaid = this.stepIndex;
        if (this.level === 2)
          this.bridge.objective(`wudu.step.${this.step.id}`, "wrong");
        this.bridge.say(
          `wudu-notyet-${this.step.id}`,
          `ليس بعد. الآن ${this.step.nameAr}`,
          PRIORITY.task,
          "step",
        );
        this.drawHighlight();
      }
    }
  }

  private wash(u: number, v: number) {
    const before = coverageRatio(this.grid);
    this.grid = cover(this.grid, u, v);
    if (coverageRatio(this.grid) > before) {
      const now = this.time.now;
      if (now - this.lastWash > 180) this.bridge.effect("step");
      this.lastWash = now;
      this.drawWet();
    }
    if (stepDone(this.step.action, this.grid)) this.nextStep();
  }

  protected control(c: Control) {
    if (this.finished) return;
    if (c === "action") this.held = true;
    else if (c === "release") this.held = false;
    else if (c === "up") this.toggleTap();
  }

  protected tick(time: number, delta: number) {
    if (this.tapOpen) {
      this.waterSeconds += delta / 1000;
      const m = waterMeter(this.waterSeconds);
      this.meter.height = -Math.min(214, this.waterSeconds * 2);
      this.meter.setFillStyle(m === "high" ? 0xff9f68 : 0x74c9f4);
      if (this.step?.action === "wipe" && !this.waterSaid) {
        this.waterSaid = true;
        this.bridge.say(
          "wudu-save-water",
          "نمسح بيد مبلولة، ويمكننا إغلاق الصنبور حتى لا نسرف الماء",
          PRIORITY.environment,
        );
      }
    }
    // Keyboard and the on-screen button wash the glowing area step by step (an alternative to dragging).
    if (
      (this.held || time < this.washUntil) &&
      this.step &&
      !this.closing &&
      time - this.lastWash > 70
    ) {
      if (this.needsWater() && !this.tapOpen) {
        this.washUntil = 0;
        this.bridge.say(
          "wudu-open-tap",
          "افتح الصنبور أولًا",
          PRIORITY.task,
          "step",
        );
        return;
      }
      const i = this.grid.hit.findIndex((h) => !h);
      if (i >= 0)
        this.wash(
          ((i % this.grid.cols) + 0.5) / this.grid.cols,
          (Math.floor(i / this.grid.cols) + 0.5) / this.grid.rows,
        );
      this.lastWash = time;
    }
  }

  private nextStep() {
    const done = this.step;
    this.score += GAME_SCORE.interaction;
    this.bridge.effect("chime");
    this.bridge.objective(
      `wudu.step.${done.id}`,
      this.level === 0 || this.assisted ? "assisted" : "success",
    );
    this.assisted = false;
    this.clearHint();
    this.stepIndex++;
    this.grid = newCoverage();
    this.waterSaid = false;
    this.bridge.cancelTopic("step");
    this.bridge.checkpoint(
      this.saved(),
      this.score,
      this.step ? `wudu.step.${this.step.id}` : "wudu.closing",
      this.steps.slice(0, this.stepIndex).map((s) => `wudu.step.${s.id}`),
      true,
    );
    if (this.stepIndex >= this.steps.length) return this.close();
    this.bridge.say(`wudu-ok-${done.id}`, "أحسنت", PRIORITY.praise);
    this.showStep();
  }

  private close() {
    this.closing = true;
    this.highlight.clear();
    this.wet.clear();
    this.stepLabel.setText("");
    this.bridge.hud({ score: this.score, progress: 1 });
    this.bridge.say(
      "wudu-closing",
      this.bridge.content.closingAr,
      PRIORITY.instruction,
    );
    if (!this.tapOpen) this.finish();
    else {
      const ring = this.add
        .circle(TAP.x, TAP.y - 10, 46)
        .setStrokeStyle(6, 0xffd166)
        .setDepth(7);
      this.tweens.add({
        targets: ring,
        scale: 1.25,
        yoyo: true,
        repeat: -1,
        duration: 500,
      });
      this.hintObjs.push(ring);
    }
  }

  private finish() {
    if (this.finished) return;
    this.finished = true;
    this.clearHint();
    this.score += GAME_SCORE.stage;
    this.bridge.hud({ score: this.score, progress: 1 });
    this.bridge.effect("sparkle");
    // The practice never replaces real wudu: the reviewed reminder is shown and spoken.
    const box = this.add
      .rectangle(W / 2, H / 2, 720, 150, 0xffffff, 0.95)
      .setStrokeStyle(4, 0x3faf6c)
      .setDepth(10);
    const t = this.label(W / 2, H / 2, this.bridge.content.reminderAr, 26)
      .setDepth(11)
      .setWordWrapWidth(680);
    box.setScale(0.6);
    t.setScale(0.6);
    this.tweens.add({
      targets: [box, t],
      scale: 1,
      duration: 400,
      ease: "Back.out",
    });
    this.bridge.say(
      "wudu-reminder",
      this.bridge.content.reminderAr,
      PRIORITY.instruction,
    );
    this.time.delayedCall(3200, () => this.bridge.stageComplete(this.score));
  }

  private saved(): Saved {
    return {
      stepIndex: this.stepIndex,
      tapOpen: this.tapOpen,
      waterSeconds: Math.round(this.waterSeconds * 10) / 10,
      coverage: this.grid.hit,
    };
  }

  saveNow() {
    if (!this.finished)
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        this.step ? `wudu.step.${this.step.id}` : "wudu.closing",
        this.steps.slice(0, this.stepIndex).map((s) => `wudu.step.${s.id}`),
      );
  }

  protected giveHint(level: 1 | 2 | 3) {
    if (this.finished || this.closing || !this.step) return;
    if (level === 1) this.drawHighlight(true);
    if (level === 2)
      this.bridge.say(
        `wudu-hint-${this.step.id}`,
        this.needsWater() && !this.tapOpen
          ? "افتح الصنبور، ثم امسح على الجزء المضيء"
          : `امسح بإصبعك على ${this.step.nameAr}`,
        PRIORITY.task,
        "step",
      );
    if (level === 3) {
      this.assisted = true;
      this.drawHighlight(true);
      this.demo();
    }
  }

  protected clearHint() {
    for (const o of this.hintObjs) o.destroy();
    this.hintObjs = [];
  }

  protected debugState() {
    return {
      stepIndex: this.stepIndex,
      step: this.step?.id ?? null,
      area: this.step?.area ?? null,
      rects: this.step ? AREAS[this.step.area] : [],
      tapOpen: this.tapOpen,
      coverage: coverageRatio(this.grid),
      waterSeconds: this.waterSeconds,
      score: this.score,
      finished: this.finished,
      closing: this.closing,
      tap: TAP,
    };
  }
}
