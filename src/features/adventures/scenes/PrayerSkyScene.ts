import * as Phaser from "phaser";
import type { PrayerSkyContent } from "@/content/schema";
import { GAME_SCORE } from "@/config/rewards";
import { PRIORITY } from "../services/audioQueue";
import {
  collectStar,
  rakahsOf,
  skyStages,
  starField,
  type SkyStage,
} from "../logic/prayerSky";
import { makeSkyArt } from "./art";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

type Saved = { collected: number; x: number; y: number; scroll: number };
type Star = {
  id: string;
  x: number;
  y: number;
  obj: Phaser.GameObjects.Image;
  taken: boolean;
};

/** The balloon sits on the right and the sky travels past it from the left (a right-to-left journey). */
const BASE_X = 760;
const ROUND = 2200;
const SPEED = 95;
/** Every star of a round lies before x = 1500, so a round is complete once the sky has scrolled past it. */
const ROUND_CHECK = 1750;
const SKY_COLORS: Record<string, [number, number]> = {
  fajr: [0x3b4a8c, 0xf6b98a],
  dhuhr: [0x6cc4f2, 0xd9f1ff],
  asr: [0x8fc8e8, 0xffe2a8],
  maghrib: [0x7b4a9c, 0xff9f68],
  isha: [0x1b2450, 0x3b4a8c],
};

export class PrayerSkyScene extends AdventureScene<PrayerSkyContent, Saved> {
  private stageInfo!: SkyStage;
  private prayer!: PrayerSkyContent["prayers"][number];
  private required = 2;
  private collected = 0;
  private scroll = 0;
  private score = 0;
  private balloon!: Phaser.GameObjects.Image;
  private target = { x: BASE_X, y: H / 2 };
  private held: Control | null = null;
  private stars: Star[] = [];
  private rounds = new Set<number>();
  private showSlots = true;
  private assisted = false;
  private finished = false;
  private checking = false;
  private checkedRound = -1;
  private hintStar?: Star;
  private hintObjs: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super("prayer-sky");
  }

  protected build() {
    makeSkyArt(this);
    this.stageInfo = skyStages(this.bridge.content)[this.bridge.stageIndex];
    this.prayer = this.bridge.content.prayers.find(
      (p) => p.id === this.stageInfo.prayerId,
    )!;
    this.required = rakahsOf(this.bridge.content, this.prayer.id);
    this.showSlots = this.stageInfo.mode === "guided";
    const r = this.bridge.restore;
    if (r) {
      this.collected = Math.min(r.collected, 4);
      this.scroll = r.scroll;
      this.checkedRound = Math.floor((r.scroll - ROUND_CHECK) / ROUND);
      this.target = {
        x: Phaser.Math.Clamp(r.x, 480, 880),
        y: Phaser.Math.Clamp(r.y, 110, H - 70),
      };
      this.score = this.bridge.restoreScore;
    }

    const [top, bottom] = SKY_COLORS[this.prayer.id] ?? [0x6cc4f2, 0xd9f1ff];
    this.add
      .graphics()
      .fillGradientStyle(top, top, bottom, bottom, 1)
      .fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) {
      const c = this.add
        .image(-200 - i * 300, 80 + i * 130, "cloud")
        .setAlpha(0.7)
        .setScale(0.9 + (i % 2) * 0.3);
      this.tweens.add({
        targets: c,
        x: W + 240,
        duration: 16000 + i * 3000,
        repeat: -1,
        delay: i * 2500,
      });
    }
    this.add
      .image(W / 2, H - 40, "mosque")
      .setScale(0.9)
      .setAlpha(0.35);
    this.balloon = this.add
      .image(this.target.x, this.target.y, "balloon")
      .setDepth(6);
    this.tweens.add({
      targets: this.balloon,
      angle: { from: -3, to: 3 },
      yoyo: true,
      repeat: -1,
      duration: 1400,
      ease: "Sine.inOut",
    });
    this.ensureStars();
    // Stars already behind the balloon after a restore are not collectable again.
    for (const s of this.stars) if (s.x < this.scroll + 60) this.take(s, false);

    this.enableKeys((c) => this.control(c));
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.pointTo(p));
    this.input.on(
      "pointermove",
      (p: Phaser.Input.Pointer) => p.isDown && this.pointTo(p),
    );
    this.intro();
    this.pushHud();
  }

  private pointTo(p: Phaser.Input.Pointer) {
    if (!this.bridge.active() || this.finished) return;
    this.interacted();
    this.target = {
      x: Phaser.Math.Clamp(p.x, 480, 880),
      y: Phaser.Math.Clamp(p.y, 110, H - 70),
    };
  }

  private intro() {
    const id = this.prayer.id;
    if (this.stageInfo.mode === "guided")
      this.bridge.say(
        `sky-intro-${id}`,
        `صلاة ${this.prayer.nameAr} ${this.prayer.countAr}. هيا نجمع ${this.prayer.starsAr}`,
        PRIORITY.task,
        "goal",
      );
    else
      this.bridge.say(
        `sky-ask-${id}`,
        `كم ركعة في صلاة ${this.prayer.nameAr}؟ اجمع نجمة لكل ركعة`,
        PRIORITY.task,
        "goal",
      );
  }

  private ensureStars() {
    const round = Math.floor(this.scroll / ROUND);
    for (const r of [round, round + 1]) {
      if (this.rounds.has(r)) continue;
      this.rounds.add(r);
      const extra = this.stageInfo.mode === "guided" ? 2 : 5 - this.required;
      for (const s of starField(
        `sky:${this.stageInfo.id}:${r}`,
        this.required,
        extra,
      )) {
        const x = r * ROUND + s.x;
        const obj = this.add.image(-100, s.y, "star").setDepth(4).setScale(0.9);
        this.tweens.add({
          targets: obj,
          scale: 1.05,
          yoyo: true,
          repeat: -1,
          duration: 600 + (s.id % 3) * 120,
        });
        this.stars.push({ id: `${r}:${s.id}`, x, y: s.y, obj, taken: false });
      }
    }
  }

  private pushHud() {
    this.bridge.hud({
      score: this.score,
      progress: Math.min(1, this.collected / this.required),
      goal: this.prayer.nameAr,
      slots: {
        filled: this.collected,
        total: this.showSlots ? this.required : Math.max(this.collected, 1),
      },
    });
  }

  protected control(c: Control) {
    if (this.finished) return;
    this.held = c === "release" || c === "action" ? null : c;
  }

  private take(s: Star, counts: boolean) {
    s.taken = true;
    if (!counts) {
      s.obj.setVisible(false);
      return;
    }
    this.tweens.killTweensOf(s.obj);
    this.tweens.add({
      targets: s.obj,
      x: W / 2,
      y: 30,
      scale: 0.4,
      alpha: 0,
      duration: 500,
      onComplete: () => s.obj.setVisible(false),
    });
  }

  protected tick(_time: number, delta: number) {
    if (this.finished || this.checking) return;
    const step = (delta / 1000) * 260;
    if (this.held === "up") this.target.y = Math.max(110, this.target.y - step);
    if (this.held === "down")
      this.target.y = Math.min(H - 70, this.target.y + step);
    if (this.held === "left")
      this.target.x = Math.max(480, this.target.x - step);
    if (this.held === "right")
      this.target.x = Math.min(880, this.target.x + step);
    this.balloon.x +=
      (this.target.x - this.balloon.x) * Math.min(1, delta / 160);
    this.balloon.y +=
      (this.target.y - this.balloon.y) * Math.min(1, delta / 160);

    this.scroll += (SPEED * delta) / 1000;
    this.ensureStars();
    for (const s of this.stars) {
      if (s.taken) continue;
      const x = BASE_X - (s.x - this.scroll);
      s.obj.setPosition(x, s.y).setVisible(x > -60 && x < W + 60);
      if (
        Math.abs(x - this.balloon.x) < 56 &&
        Math.abs(s.y - (this.balloon.y - 30)) < 70
      )
        this.collect(s);
      if (x > W + 80) s.taken = true;
    }
    if (this.hintStar && this.hintObjs[0])
      (this.hintObjs[0] as Phaser.GameObjects.Image).setPosition(
        this.hintStar.obj.x,
        this.hintStar.obj.y,
      );
    // Independent and mixed rounds are checked once each set of stars has passed the balloon.
    const round = Math.floor((this.scroll - ROUND_CHECK) / ROUND);
    if (!this.showSlots && round > this.checkedRound) {
      this.checkedRound = round;
      if (round >= 0) {
        if (this.collected > 0) this.check();
        else this.intro();
      }
    }
  }

  private collect(s: Star) {
    const cap = this.showSlots ? this.required : 4;
    const r = collectStar(this.collected, cap);
    if (!r.accepted) {
      s.taken = true;
      return;
    }
    this.take(s, true);
    this.collected = r.collected;
    this.score += GAME_SCORE.interaction;
    this.bridge.effect("chime");
    this.bridge.say(
      `sky-count-${this.collected}`,
      this.bridge.content.countingAr[this.collected - 1],
      PRIORITY.praise,
    );
    this.pushHud();
    if (this.showSlots && this.collected === this.required) this.complete();
    else
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        `prayer.rakahs.${this.prayer.id}`,
        [],
        true,
      );
  }

  private check() {
    if (this.collected === this.required) return this.complete();
    this.checking = true;
    this.bridge.objective(`prayer.rakahs.${this.prayer.id}`, "wrong");
    // Gentle correction with the reviewed count, then a guided try with the empty slots visible.
    this.bridge.say(
      `sky-fix-${this.prayer.id}`,
      `صلاة ${this.prayer.nameAr} ${this.prayer.countAr}. لنجمعها معًا`,
      PRIORITY.task,
      "goal",
    );
    this.collected = 0;
    this.showSlots = true;
    this.assisted = true;
    this.pushHud();
    this.time.delayedCall(1200, () => (this.checking = false));
  }

  private complete() {
    this.finished = true;
    this.score += GAME_SCORE.stage;
    this.bridge.objective(
      `prayer.rakahs.${this.prayer.id}`,
      this.assisted ? "assisted" : "success",
    );
    this.showSlots = true;
    this.pushHud();
    this.bridge.effect("sparkle");
    this.bridge.say(
      `sky-done-${this.prayer.id}`,
      `أحسنت! صلاة ${this.prayer.nameAr} ${this.prayer.countAr}`,
      PRIORITY.instruction,
    );
    this.tweens.add({
      targets: this.balloon,
      y: this.balloon.y - 40,
      yoyo: true,
      repeat: 2,
      duration: 400,
    });
    this.time.delayedCall(2600, () => this.bridge.stageComplete(this.score));
  }

  private saved(): Saved {
    return {
      collected: this.collected,
      x: Math.round(this.target.x),
      y: Math.round(this.target.y),
      scroll: Math.round(this.scroll),
    };
  }

  saveNow() {
    if (!this.finished)
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        `prayer.rakahs.${this.prayer.id}`,
        [],
      );
  }

  private nextStar() {
    return this.stars
      .filter(
        (s) => !s.taken && BASE_X - (s.x - this.scroll) < this.balloon.x + 40,
      )
      .sort((a, b) => b.x - a.x)
      .pop();
  }

  protected giveHint(level: 1 | 2 | 3) {
    if (this.finished) return;
    const s = this.nextStar();
    if (level === 1 && s) {
      this.hintStar = s;
      this.hintObjs.push(this.add.image(s.obj.x, s.obj.y, "glow").setDepth(3));
    }
    if (level === 2)
      this.bridge.say(
        "sky-hint",
        "حرّك المنطاد نحو النجمة اللامعة",
        PRIORITY.task,
        "goal",
      );
    if (level === 3 && s) {
      this.assisted = true;
      this.target.y = s.y + 30;
    }
  }

  protected clearHint() {
    for (const o of this.hintObjs) o.destroy();
    this.hintObjs = [];
    this.hintStar = undefined;
  }

  protected debugState() {
    return {
      collected: this.collected,
      required: this.required,
      mode: this.stageInfo.mode,
      prayer: this.prayer.id,
      scroll: this.scroll,
      balloon: { x: this.balloon.x, y: this.balloon.y },
      score: this.score,
      finished: this.finished,
      showSlots: this.showSlots,
      stars: this.stars
        .filter((s) => !s.taken)
        .map((s) => ({ x: BASE_X - (s.x - this.scroll), y: s.y })),
    };
  }
}
