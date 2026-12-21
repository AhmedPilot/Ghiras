import * as Phaser from "phaser";
import type { PrayerSkyContent } from "@/content/schema";
import { GAME_SCORE } from "@/config/rewards";
import { PRIORITY } from "../services/audioQueue";
import {
  collectStar,
  isRightIsland,
  orderQuestions,
  quizQuestions,
  rakahsOf,
  skyStages,
  starField,
  type IslandQuestion,
  type SkyStage,
} from "../logic/prayerSky";
import { makeSkyArt } from "./art";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

type Saved = {
  collected: number;
  x: number;
  y: number;
  scroll: number;
  step?: number;
};
type Island = {
  c: Phaser.GameObjects.Container;
  option: string;
  x: number;
  y: number;
  lantern: Phaser.GameObjects.Image;
};
/** The time of day of each prayer (as in the reviewed mosque-maze skies: dawn, noon, afternoon, sunset, night). */
const TIME_ICON: Record<string, string> = {
  fajr: "🌅",
  dhuhr: "☀️",
  asr: "🌤️",
  maghrib: "🌇",
  isha: "🌙",
};
/** Islands stop here (screen x) and wait calmly for the child to fly in. */
const ISLAND_STOP = 560;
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
  private skyG!: Phaser.GameObjects.Graphics;
  private lantern!: Phaser.GameObjects.Image;
  /** Island stages (quiz, order) and the whole-day journey. */
  private step = 0;
  private questions: IslandQuestion[] = [];
  private islands: Island[] = [];
  private islandBusy = false;
  private activeQ?: IslandQuestion;
  private wrongCooldown = 0;
  private station?: {
    c: Phaser.GameObjects.Container;
    lantern: Phaser.GameObjects.Image;
    name: Phaser.GameObjects.Text;
  };

  private get islandMode() {
    return (
      this.stageInfo.mode === "quiz" || this.stageInfo.mode === "order"
    );
  }
  private nameOf(id: string) {
    return (
      this.bridge.content.prayers.find((p) => p.id === id)?.nameAr ?? id
    );
  }
  private paintSky(prayerId: string) {
    const [top, bottom] = SKY_COLORS[prayerId] ?? [0x6cc4f2, 0xd9f1ff];
    this.skyG
      .clear()
      .fillGradientStyle(top, top, bottom, bottom, 1)
      .fillRect(0, 0, W, H);
  }

  constructor() {
    super("prayer-sky");
  }

  protected build() {
    makeSkyArt(this);
    this.stageInfo = skyStages(this.bridge.content)[this.bridge.stageIndex];
    this.prayer = this.bridge.content.prayers.find(
      (p) => p.id === this.stageInfo.prayerId,
    )!;
    const mode = this.stageInfo.mode;
    if (mode === "quiz")
      this.questions = quizQuestions(this.bridge.content, this.prayer.id);
    if (mode === "order")
      this.questions = orderQuestions(
        this.bridge.content,
        this.stageInfo.id === "o-1" ? 2 : 3,
      );
    const r = this.bridge.restore;
    const maxStep =
      mode === "day"
        ? this.bridge.content.prayers.length - 1
        : Math.max(0, this.questions.length - 1);
    this.step = Math.min(r?.step ?? 0, maxStep);
    if (mode === "day") this.prayer = this.bridge.content.prayers[this.step];
    this.required = rakahsOf(this.bridge.content, this.prayer.id);
    this.showSlots = mode === "guided" || mode === "day";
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

    this.skyG = this.add.graphics();
    this.paintSky(
      mode === "order"
        ? (this.questions[this.step] as { afterId: string }).afterId
        : this.prayer.id,
    );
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
    // Its lantern lights up when the stage is done.
    this.lantern = this.add.image(W / 2 + 96, H - 70, "lantern").setDepth(2);
    if (mode === "day") this.makeStation();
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
    if (!this.islandMode) {
      this.ensureStars();
      // Stars already behind the balloon after a restore are not collectable again.
      for (const s of this.stars)
        if (s.x < this.scroll + 60) this.take(s, false);
    }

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

  /** Whole day: a cloud island with a mosque for the current prayer; its lantern lights when the stars are gathered. */
  private makeStation() {
    const c = this.add.container(170, 150).setDepth(3);
    const lantern = this.add.image(72, -6, "lantern").setScale(0.9);
    const name = this.label(0, 62, this.prayer.nameAr, 30, "#FFFFFF");
    name.setStroke("#14462F", 6);
    c.add([
      this.add.image(0, 24, "cloud").setScale(1.3),
      this.add.image(0, -14, "mosque").setScale(0.5),
      lantern,
      name,
    ]);
    this.station = { c, lantern, name };
  }

  private intro() {
    if (this.islandMode) return this.startQuestion();
    const id = this.prayer.id;
    if (this.stageInfo.mode === "guided" || this.stageInfo.mode === "day")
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
    if (this.islandMode) {
      this.bridge.hud({
        score: this.score,
        progress: Math.min(1, this.step / this.questions.length),
        goal:
          this.stageInfo.mode === "order" ? "ترتيب الصلوات" : this.prayer.nameAr,
        slots: { filled: this.step, total: this.questions.length },
      });
      return;
    }
    if (this.stageInfo.mode === "day") {
      const n = this.bridge.content.prayers.length;
      this.bridge.hud({
        score: this.score,
        progress: Math.min(1, (this.step + this.collected / this.required) / n),
        goal: this.prayer.nameAr,
        slots: { filled: this.collected, total: this.required },
      });
      return;
    }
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

    if (this.islandMode) return this.islandTick(delta);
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
    if (this.showSlots && this.collected === this.required) {
      if (this.stageInfo.mode === "day") this.stationDone();
      else this.complete();
    }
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

  // ---------- Island stages: fly into the right island ----------

  private startQuestion() {
    const q = this.questions[this.step];
    if (!q) return this.complete();
    this.activeQ = q;
    if (q.kind === "next") this.paintSky(q.afterId);
    const ys = q.options.length === 2 ? [210, 430] : [150, 320, 490];
    this.islands = q.options.map((opt, i) => {
      const c = this.add.container(-200, ys[i]).setDepth(5).setScale(1.12);
      c.add(this.add.image(0, 18, "cloud").setScale(1.2));
      if (q.kind === "count") {
        const n = Number(opt);
        for (let k = 0; k < n; k++)
          c.add(
            this.add
              .image((k - (n - 1) / 2) * 42, -8, "star")
              .setScale(0.6),
          );
        c.add(
          this.label(0, 50, this.bridge.content.countingAr[n - 1], 26),
        );
      } else {
        const [top] = SKY_COLORS[String(opt)] ?? [0x6cc4f2];
        c.add([
          this.add.circle(-62, 6, 26, top).setStrokeStyle(4, 0xffffff),
          this.add
            .text(-62, 6, TIME_ICON[String(opt)] ?? "", { fontSize: "30px" })
            .setOrigin(0.5),
          this.add.image(4, -10, "mosque").setScale(0.4),
          this.label(0, 50, this.nameOf(String(opt)), 28),
        ]);
      }
      const lantern = this.add.image(76, -8, "lantern").setScale(0.8);
      c.add(lantern);
      return {
        c,
        option: String(opt),
        x: this.scroll + BASE_X + 140,
        y: ys[i],
        lantern,
      };
    });
    this.islandBusy = false;
    this.bridge.say(
      `sky-q-${this.stageInfo.id}-${this.step}`,
      q.kind === "count"
        ? `كم ركعة في صلاة ${this.nameOf(q.prayerId)}؟ طِر إلى الجزيرة الصحيحة`
        : `بعد صلاة ${this.nameOf(q.afterId)}، أي صلاة تأتي؟ طِر إلى جزيرتها`,
      PRIORITY.task,
      "goal",
    );
    this.pushHud();
  }

  private islandTick(delta: number) {
    const lead = this.islands[0];
    // The sky travels until the islands reach the balloon's side, then waits for the child.
    if (lead && lead.x - this.scroll > BASE_X - ISLAND_STOP)
      this.scroll = Math.min(
        this.scroll + (SPEED * 2.2 * delta) / 1000,
        lead.x - (BASE_X - ISLAND_STOP),
      );
    for (const isl of this.islands)
      isl.c.setPosition(BASE_X - (isl.x - this.scroll), isl.y);
    if (this.islandBusy || this.time.now < this.wrongCooldown) return;
    let hit = -1;
    let best = 80;
    this.islands.forEach((isl, i) => {
      const dy = Math.abs(isl.y - this.balloon.y);
      if (Math.abs(isl.c.x - this.balloon.x) < 90 && dy < best) {
        best = dy;
        hit = i;
      }
    });
    if (hit >= 0) this.chooseIsland(hit);
  }

  private chooseIsland(i: number) {
    const q = this.activeQ;
    if (!q) return;
    const isl = this.islands[i];
    const objective =
      q.kind === "count" ? `prayer.rakahs.${q.prayerId}` : "prayer.order";
    const fix =
      q.kind === "count"
        ? `صلاة ${this.nameOf(q.prayerId)} ${
            this.bridge.content.prayers.find((p) => p.id === q.prayerId)
              ?.countAr ?? ""
          }`
        : `بعد صلاة ${this.nameOf(q.afterId)} تأتي صلاة ${this.nameOf(q.answer)}`;
    this.clearHint();
    if (!isRightIsland(q, isl.option)) {
      // Gentle correction: the right island glows and the balloon floats back a little.
      this.assisted = true;
      this.wrongCooldown = this.time.now + 1500;
      this.bridge.objective(objective, "wrong");
      this.bridge.effect("soft");
      this.bridge.say(`sky-fix-${this.stageInfo.id}-${this.step}`, fix, PRIORITY.task, "goal");
      this.tweens.add({
        targets: isl.c,
        angle: { from: -4, to: 4 },
        yoyo: true,
        repeat: 2,
        duration: 80,
        onComplete: () => isl.c.setAngle(0),
      });
      this.target = { x: 820, y: this.target.y };
      const right = this.islands.find((x) => isRightIsland(q, x.option));
      if (right) {
        const g = this.add.image(0, 0, "glow").setScale(1.6);
        right.c.addAt(g, 0);
        this.hintObjs.push(g);
      }
      return;
    }
    this.islandBusy = true;
    isl.lantern.setTexture("lantern-on");
    // Float back out so the next islands arrive in front of the balloon, not under it.
    this.target = { x: 820, y: this.target.y };
    this.score += GAME_SCORE.interaction;
    this.bridge.objective(objective, this.assisted ? "assisted" : "success");
    this.assisted = false;
    this.bridge.effect("chime");
    this.bridge.say(`sky-yes-${this.stageInfo.id}-${this.step}`, `أحسنت! ${fix}`, PRIORITY.praise);
    if (q.kind === "next") this.paintSky(q.answer);
    this.step += 1;
    this.pushHud();
    this.bridge.checkpoint(this.saved(), this.score, objective, [], true);
    this.time.delayedCall(1900, () => {
      for (const x of this.islands) x.c.destroy();
      this.islands = [];
      if (this.step >= this.questions.length) this.complete();
      else this.startQuestion();
    });
  }

  // ---------- The whole day: one prayer after another ----------

  private stationDone() {
    const p = this.prayer;
    this.checking = true;
    this.station?.lantern.setTexture("lantern-on");
    this.bridge.objective(`prayer.rakahs.${p.id}`, this.assisted ? "assisted" : "success");
    this.assisted = false;
    const prayers = this.bridge.content.prayers;
    if (this.step >= prayers.length - 1) return this.complete();
    this.bridge.effect("chime");
    this.bridge.say(`sky-day-${p.id}`, `أحسنت! صلاة ${p.nameAr} ${p.countAr}`, PRIORITY.praise);
    this.time.delayedCall(1800, () => {
      this.step += 1;
      this.prayer = prayers[this.step];
      this.required = this.prayer.rakahs;
      this.collected = 0;
      this.paintSky(this.prayer.id);
      this.station?.lantern.setTexture("lantern");
      this.station?.name.setText(this.prayer.nameAr);
      // Fresh stars for the next prayer, further along the sky.
      for (const s of this.stars) {
        s.taken = true;
        s.obj.setVisible(false);
      }
      this.rounds.clear();
      const round = Math.floor(this.scroll / ROUND) + 1;
      this.scroll = round * ROUND - 300;
      this.checking = false;
      this.intro();
      this.pushHud();
      this.bridge.checkpoint(this.saved(), this.score, `prayer.rakahs.${this.prayer.id}`, [], true);
    });
  }

  private complete() {
    this.finished = true;
    this.score += GAME_SCORE.stage;
    if (!this.islandMode && this.stageInfo.mode !== "day")
      this.bridge.objective(
        `prayer.rakahs.${this.prayer.id}`,
        this.assisted ? "assisted" : "success",
      );
    this.showSlots = true;
    this.pushHud();
    this.lantern.setTexture("lantern-on");
    this.bridge.effect("sparkle");
    if (this.stageInfo.mode === "day") {
      const moon = this.add.image(W / 2, 140, "crescent").setDepth(7).setAlpha(0);
      this.tweens.add({ targets: moon, alpha: 1, duration: 1200 });
    }
    this.bridge.say(
      `sky-done-${this.stageInfo.id}`,
      this.stageInfo.mode === "day"
        ? "أحسنت! طرت يومًا كاملًا من الفجر إلى العشاء"
        : this.islandMode
          ? "أحسنت! أضأت كل الفوانيس"
          : `أحسنت! صلاة ${this.prayer.nameAr} ${this.prayer.countAr}`,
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
      step: this.step,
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
    if (this.islandMode) {
      const q = this.activeQ;
      const right = this.islands.find((x) => q && isRightIsland(q, x.option));
      if (!right || this.islandBusy) return;
      if (level === 1) {
        const g = this.add.image(0, 0, "glow").setScale(1.6);
        right.c.addAt(g, 0);
        this.hintObjs.push(g);
      }
      if (level === 2) this.startQuestionAgain();
      if (level === 3) {
        this.assisted = true;
        this.target = { x: Phaser.Math.Clamp(right.c.x, 480, 880), y: right.y - 40 };
      }
      return;
    }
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

  private startQuestionAgain() {
    const q = this.questions[this.step];
    if (!q) return;
    this.bridge.say(
      "sky-hint-island",
      q.kind === "count"
        ? `كم ركعة في صلاة ${this.nameOf(q.prayerId)}؟`
        : `بعد صلاة ${this.nameOf(q.afterId)}، أي صلاة تأتي؟`,
      PRIORITY.task,
      "goal",
    );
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
      step: this.step,
      islands: this.islands.map((x) => ({
        x: x.c.x,
        y: x.y,
        right: !!this.activeQ && isRightIsland(this.activeQ, x.option),
      })),
      islandBusy: this.islandBusy,
      stars: this.stars
        .filter((s) => !s.taken)
        .map((s) => ({ x: BASE_X - (s.x - this.scroll), y: s.y })),
    };
  }
}
