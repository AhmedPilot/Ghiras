import * as Phaser from "phaser";
import type { MosqueMazeContent } from "@/content/schema";
import { GAME_SCORE } from "@/config/rewards";
import { PRIORITY } from "../services/audioQueue";
import { same, type Cell, type Dir } from "../logic/grid";
import {
  PRAYER_ORDER,
  buildMaze,
  hintPath,
  nextGoal,
  tryMove,
  type Maze,
} from "../logic/mosqueMaze";
import { makeTownArt } from "./art";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

type Saved = { pos: Cell; wuduDone: boolean; moves: number };

/** Sky and ground colours per prayer time: the passing of the day is shown by light, not by a clock. */
const SKY: Record<
  string,
  { top: number; bottom: number; ground: number; tint: number; night: boolean }
> = {
  dawn: {
    top: 0x3b4a8c,
    bottom: 0xf6b98a,
    ground: 0xb8d8b0,
    tint: 0xd9d4ff,
    night: false,
  },
  noon: {
    top: 0x6cc4f2,
    bottom: 0xd9f1ff,
    ground: 0xbfe6b8,
    tint: 0xffffff,
    night: false,
  },
  afternoon: {
    top: 0x8fc8e8,
    bottom: 0xffe2a8,
    ground: 0xc7e3a6,
    tint: 0xfff1d6,
    night: false,
  },
  sunset: {
    top: 0x7b4a9c,
    bottom: 0xff9f68,
    ground: 0xb7c99a,
    tint: 0xffd2b8,
    night: false,
  },
  night: {
    top: 0x1b2450,
    bottom: 0x3b4a8c,
    ground: 0x6f8f7a,
    tint: 0xaab4e8,
    night: true,
  },
};

export class MosqueMazeScene extends AdventureScene<MosqueMazeContent, Saved> {
  private maze!: Maze;
  private prayer!: MosqueMazeContent["prayers"][number];
  private pos!: Cell;
  private wuduDone = false;
  private moves = 0;
  private score = 0;
  private cell = 48;
  private ox = 0;
  private oy = 0;
  private kid!: Phaser.GameObjects.Image;
  private wuduObj?: Phaser.GameObjects.Container;
  private hintObjs: Phaser.GameObjects.GameObject[] = [];
  private mosqueGlow!: Phaser.GameObjects.Image;
  private assisted = false;
  private finished = false;
  private lastBump = 0;

  constructor() {
    super("mosque-maze");
  }

  private px(c: Cell) {
    return {
      x: this.ox + c.x * this.cell + this.cell / 2,
      y: this.oy + c.y * this.cell + this.cell / 2,
    };
  }

  protected build() {
    makeTownArt(this);
    const pi = Math.floor(this.bridge.stageIndex / 3);
    const level = this.bridge.stageIndex % 3;
    const prayerId = PRAYER_ORDER[pi];
    this.prayer = this.bridge.content.prayers.find((p) => p.id === prayerId)!;
    this.maze = buildMaze(prayerId, level, this.prayer.wudu);
    this.cell = Math.floor(
      Math.min((W - 40) / this.maze.w, (H - 40) / this.maze.h),
    );
    this.ox = Math.round((W - this.maze.w * this.cell) / 2);
    this.oy = Math.round((H - this.maze.h * this.cell) / 2);

    const r = this.bridge.restore;
    const valid = r && !this.maze.tiles[r.pos.y]?.[r.pos.x];
    this.pos = valid ? r.pos : this.maze.start;
    this.wuduDone = valid ? r.wuduDone : false;
    this.moves = valid ? r.moves : 0;
    this.score = valid ? this.bridge.restoreScore : 0;

    const sky = SKY[this.prayer.sky];
    const bg = this.add.graphics();
    bg.fillGradientStyle(sky.top, sky.top, sky.bottom, sky.bottom, 1).fillRect(
      0,
      0,
      W,
      H,
    );
    if (sky.night)
      for (let i = 0; i < 40; i++)
        this.add.circle(
          ((i * 197) % W) + 4,
          ((i * 89) % 200) + 6,
          2,
          0xffffff,
          0.8,
        );
    // Sun or moon, placed by time of day.
    const orb: Record<string, [number, number, number]> = {
      dawn: [120, 600, 0xffd2a0],
      noon: [480, 40, 0xffe27a],
      afternoon: [760, 140, 0xffd166],
      sunset: [860, 600, 0xff8c5a],
      night: [820, 70, 0xf4f1d0],
    };
    const [sx, sy, sc] = orb[this.prayer.sky];
    this.add.circle(sx, sy, 46, sc, 0.9);

    const field = this.add.graphics();
    field
      .fillStyle(sky.ground, 1)
      .fillRoundedRect(
        this.ox - 8,
        this.oy - 8,
        this.maze.w * this.cell + 16,
        this.maze.h * this.cell + 16,
        20,
      );
    for (let y = 0; y < this.maze.h; y++)
      for (let x = 0; x < this.maze.w; x++) {
        const p = this.px({ x, y });
        if (this.maze.tiles[y][x])
          this.add
            .image(p.x, p.y, "hedge")
            .setDisplaySize(this.cell + 2, this.cell + 2)
            .setTint(sky.tint);
        else
          this.add
            .image(p.x, p.y, "path")
            .setDisplaySize(this.cell, this.cell)
            .setTint(sky.tint);
      }
    const home = this.px(this.maze.start);
    this.add
      .image(home.x, home.y, "house")
      .setDisplaySize(this.cell * 1.1, this.cell * 1.1)
      .setAlpha(0.95)
      .setTint(sky.tint);
    const m = this.px(this.maze.mosque);
    this.mosqueGlow = this.add
      .image(m.x, m.y, "glow")
      .setScale((this.cell * 2.4) / 120)
      .setVisible(false);
    this.tweens.add({
      targets: this.mosqueGlow,
      alpha: 0.5,
      yoyo: true,
      repeat: -1,
      duration: 700,
    });
    this.add
      .image(m.x, m.y - this.cell * 0.2, "mosque")
      .setDisplaySize(this.cell * 1.6, this.cell * 1.6)
      .setDepth(3);
    if (this.maze.wudu && !this.wuduDone) this.drawWudu();

    const k = this.px(this.pos);
    this.kid = this.add
      .image(k.x, k.y, this.playerTexture())
      .setDisplaySize(this.cell * 0.85, this.cell * 1.05)
      .setDepth(5);
    this.enableKeys((c) => this.control(c));
    this.enableSwipe();
    this.bridge.hud({
      score: this.score,
      progress: this.progress(),
      goal: this.prayer.nameAr,
    });
    this.bridge.say(
      `mm-start-${this.prayer.id}`,
      this.goalLine(),
      PRIORITY.task,
      "goal",
    );
  }

  private drawWudu() {
    const w = this.px(this.maze.wudu!);
    this.wuduObj = this.add.container(w.x, w.y).setDepth(4);
    const glow = this.add.image(0, 0, "glow").setScale((this.cell * 1.6) / 120);
    this.tweens.add({
      targets: glow,
      alpha: 0.4,
      yoyo: true,
      repeat: -1,
      duration: 800,
    });
    this.wuduObj.add([
      glow,
      this.add
        .image(0, 0, "fountain")
        .setDisplaySize(this.cell * 0.95, this.cell * 0.95),
    ]);
  }

  private goalLine() {
    if (this.maze.wudu && !this.wuduDone)
      return `حان وقت صلاة ${this.prayer.nameAr}. لنذهب أولًا إلى مكان الوضوء`;
    return `حان وقت صلاة ${this.prayer.nameAr}. هيا نمشي إلى المسجد`;
  }

  private progress() {
    const total = this.maze.wudu ? 2 : 1;
    return (
      ((this.maze.wudu && this.wuduDone ? 1 : 0) + (this.finished ? 1 : 0)) /
      total
    );
  }

  protected control(c: Control) {
    if (this.finished) return;
    if (c !== "up" && c !== "down" && c !== "left" && c !== "right") return;
    const next = tryMove(this.maze, this.pos, c as Dir);
    if (same(next, this.pos)) {
      // A wall stops the child exactly on the current cell. The small bump always starts from the cell
      // centre and ends there, so held or repeated key presses can never drift the sprite into a hedge.
      if (this.time.now - this.lastBump < 180) return;
      this.lastBump = this.time.now;
      this.bridge.effect("soft");
      const home = this.px(this.pos);
      this.tweens.killTweensOf(this.kid);
      this.kid.setPosition(home.x, home.y);
      if (!this.bridge.reducedMotion)
        this.tweens.add({
          targets: this.kid,
          x: home.x + (c === "left" ? -6 : c === "right" ? 6 : 0),
          y: home.y + (c === "up" ? -6 : c === "down" ? 6 : 0),
          yoyo: true,
          duration: 80,
          onComplete: () => this.kid.setPosition(home.x, home.y),
        });
      return;
    }
    this.pos = next;
    this.moves++;
    this.kid.setFlipX(c === "left");
    this.bridge.effect("step");
    const p = this.px(next);
    if (this.bridge.reducedMotion) this.kid.setPosition(p.x, p.y);
    else {
      this.tweens.killTweensOf(this.kid);
      this.tweens.add({ targets: this.kid, x: p.x, y: p.y, duration: 120 });
    }
    if (this.hintObjs.length) this.clearHint();
    this.arrive();
  }

  private arrive() {
    if (this.maze.wudu && !this.wuduDone && same(this.pos, this.maze.wudu)) {
      this.wuduDone = true;
      this.score += GAME_SCORE.interaction;
      this.bridge.effect("water");
      this.bridge.objective(
        "prayer.times.wudu-before",
        this.assisted ? "assisted" : "success",
      );
      this.assisted = false;
      if (this.wuduObj)
        this.tweens.add({
          targets: this.wuduObj,
          scale: 1.3,
          alpha: 0,
          duration: 500,
          onComplete: () => this.wuduObj?.destroy(),
        });
      this.bridge.say(
        "mm-wudu",
        "أحسنت! توضأنا، والآن إلى المسجد",
        PRIORITY.praise,
      );
      this.bridge.hud({ score: this.score, progress: this.progress() });
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        `prayer.times.${this.prayer.id}`,
        ["prayer.times.wudu-before"],
        true,
      );
      return;
    }
    if (same(this.pos, this.maze.mosque)) {
      if (this.maze.wudu && !this.wuduDone) {
        this.bridge.say(
          "mm-wudu-first",
          "لنتوضأ أولًا، مكان الوضوء يلمع في الطريق",
          PRIORITY.task,
          "goal",
        );
        return;
      }
      this.finish();
    }
  }

  private finish() {
    this.finished = true;
    this.score += GAME_SCORE.stage;
    this.bridge.effect("chime");
    this.bridge.objective(
      `prayer.times.${this.prayer.id}`,
      this.assisted ? "assisted" : "success",
    );
    this.bridge.hud({ score: this.score, progress: 1 });
    this.mosqueGlow.setVisible(true);
    const m = this.px(this.maze.mosque);
    this.tweens.add({
      targets: this.kid,
      x: m.x,
      y: m.y + this.cell * 0.2,
      scale: this.kid.scale * 0.6,
      alpha: 0,
      duration: 700,
      delay: 200,
    });
    for (let i = 0; i < 10; i++) {
      const st = this.add.image(m.x, m.y, "star").setScale(0.25).setDepth(8);
      const a = (i / 10) * Math.PI * 2;
      this.tweens.add({
        targets: st,
        x: m.x + Math.cos(a) * 140,
        y: m.y + Math.sin(a) * 110,
        alpha: 0,
        duration: 1300,
      });
    }
    // The time fact comes from reviewed content; the Adhan is never synthesised (no licensed recording yet).
    this.bridge.say(
      `mm-done-${this.prayer.id}`,
      `وصلنا إلى المسجد. ${this.prayer.timeAr}`,
      PRIORITY.instruction,
    );
    this.time.delayedCall(2600, () => this.bridge.stageComplete(this.score));
  }

  private saved(): Saved {
    return { pos: this.pos, wuduDone: this.wuduDone, moves: this.moves };
  }

  saveNow() {
    if (!this.finished)
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        `prayer.times.${this.prayer.id}`,
        this.wuduDone ? ["prayer.times.wudu-before"] : [],
      );
  }

  protected giveHint(level: 1 | 2 | 3) {
    if (this.finished) return;
    const goal = nextGoal(this.maze, this.wuduDone);
    if (level === 1) {
      const g = this.px(goal);
      const ring = this.add
        .circle(g.x, g.y, this.cell * 0.7)
        .setStrokeStyle(5, 0xffd166)
        .setDepth(6);
      this.tweens.add({
        targets: ring,
        scale: 1.3,
        alpha: 0.3,
        yoyo: true,
        repeat: -1,
        duration: 600,
      });
      this.hintObjs.push(ring);
    }
    if (level === 2)
      this.bridge.say(
        `mm-hint-${this.prayer.id}`,
        this.maze.wudu && !this.wuduDone
          ? "مكان الوضوء يلمع، امشِ إليه"
          : "المسجد هناك، امشِ في الطريق إليه",
        PRIORITY.task,
        "goal",
      );
    if (level === 3) {
      this.assisted = true;
      hintPath(this.maze, this.pos, this.wuduDone)
        .slice(1)
        .forEach((c, i) => {
          const p = this.px(c);
          const dot = this.add
            .circle(p.x, p.y, Math.max(5, this.cell * 0.14), 0xffd166)
            .setDepth(4)
            .setAlpha(0);
          this.tweens.add({
            targets: dot,
            alpha: 0.95,
            delay: i * 50,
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

  protected tick() {}

  protected debugState() {
    return {
      sprite: { x: Math.round(this.kid.x), y: Math.round(this.kid.y) },
      cellCentre: this.px(this.pos),
      pos: this.pos,
      wuduDone: this.wuduDone,
      moves: this.moves,
      score: this.score,
      finished: this.finished,
      maze: this.maze,
      prayer: this.prayer.id,
      path: hintPath(this.maze, this.pos, this.wuduDone),
    };
  }
}
