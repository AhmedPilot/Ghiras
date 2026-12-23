import * as Phaser from "phaser";
import type { GoodDeedsContent } from "@/content/schema";
import { PRIORITY } from "../services/audioQueue";
import {
  LANES,
  RUNNER_SCORE,
  buildRunnerStage,
  dropOk,
  speedAt,
  type DropTarget,
  type Interaction,
  type RunnerStage,
} from "../logic/runner";
import { companions, hasChoice, kindPieces } from "../logic/kindWorld";
import { makeRng } from "../logic/rng";
import { makeRunnerArt } from "./art";
import { AdventureScene, H, W } from "./base";
import type { Control } from "./bridge";

type Saved = {
  distance: number;
  lane: number;
  speed: number;
  helped: string[];
  carrying: string | null;
  objective: string;
  chosen?: boolean;
};

const ICONS: Record<string, string> = {
  hands: "👐",
  walk: "🚶",
  water: "💧",
  ball: "⚽",
  books: "📚",
  recycle: "♻️",
  grass: "🌱",
  guard: "🤝",
  keep: "🎒",
};
type Entry = {
  o: Phaser.GameObjects.Container;
  at: number;
  lane: number;
  key?: string;
  /** Kindness scenes: the item the child can drag to where it belongs. */
  item?: Phaser.GameObjects.Image;
  offset?: { x: number; y: number };
  target?: DropTarget;
  dragging?: boolean;
};
type ChoiceOption = GoodDeedsContent["activities"][number]["choice"]["options"][number];

const LANE_X = [W / 2 - 170, W / 2, W / 2 + 170];
const KID_Y = H - 120;
const VIEW = KID_Y + 40;
const ikey = (i: Pick<Interaction, "activityId" | "part">) =>
  `${i.activityId}:${i.part}`;

/**
 * سباق الأخلاق: a calm three-lane run through the park. Obstacles are harmless (a bump only slows the
 * runner for a moment), and the world stops at every kindness scene until the child helps.
 */
export class RunnerScene extends AdventureScene<GoodDeedsContent, Saved> {
  private stage!: RunnerStage;
  private act!: GoodDeedsContent["activities"][number];
  private distance = 0;
  private lane = 1;
  private helped: string[] = [];
  private carrying: string | null = null;
  private score = 0;
  private jumpUntil = 0;
  private slideUntil = 0;
  private slowUntil = 0;
  private bumped = new Set<string>();
  private kid!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Ellipse;
  private objs: Entry[] = [];
  private hearts: {
    img: Phaser.GameObjects.Image;
    at: number;
    lane: number;
    taken: boolean;
  }[] = [];
  private guard?: { o: Phaser.GameObjects.Container; at: number; lane: number };
  private ground!: Phaser.GameObjects.TileSprite;
  private waitingAt: string | null = null;
  private hintObjs: Phaser.GameObjects.GameObject[] = [];
  private assisted = false;
  private finished = false;
  private level = 0;
  private chosen = false;
  private choice?: {
    it: Interaction;
    panel: Phaser.GameObjects.Container;
    buttons: { box: Phaser.GameObjects.Rectangle; opt: ChoiceOption; x: number }[];
    focus: number;
  };
  private friends: Phaser.GameObjects.Image[] = [];

  constructor() {
    super("good-deeds-runner");
  }

  protected build() {
    makeRunnerArt(this);
    const acts = this.bridge.content.activities;
    const level = Math.floor(this.bridge.stageIndex / acts.length);
    this.level = level;
    this.act = acts[this.bridge.stageIndex % acts.length];
    this.stage = buildRunnerStage(this.act.id, level);
    const r = this.bridge.restore;
    if (r) {
      this.distance = Math.min(r.distance, this.stage.length);
      this.lane = r.lane;
      this.helped = r.helped;
      this.carrying = r.carrying;
      this.chosen = !!r.chosen;
      this.score = this.bridge.restoreScore;
    }

    this.add.rectangle(W / 2, H / 2, W, H, 0x9fdcae);
    this.ground = this.add.tileSprite(W / 2, H / 2, 540, H, "path");
    for (const x of [LANE_X[0] + 85, LANE_X[1] + 85])
      this.add.rectangle(x, H / 2, 4, H, 0xffffff, 0.5);
    // Trees along both sides scroll with the world.
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? W - 110 : 110;
      const t = this.add
        .image(side, i * 90, i % 3 ? "tree" : "bush")
        .setScale(0.7)
        .setDepth(1);
      this.tweens.add({
        targets: t,
        y: { from: t.y - 40, to: H + 80 },
        duration: 6000,
        repeat: -1,
        delay: -i * 700,
      });
    }

    for (const seg of this.stage.segments)
      for (const ob of seg.obstacles) {
        const c = this.add
          .container(LANE_X[ob.lane], -100, [
            this.add
              .image(0, 0, ob.kind)
              .setScale(ob.kind === "rope" ? 1.1 : 0.9),
          ])
          .setDepth(3);
        c.setData("kind", ob.kind);
        // Boxes can be dragged off the road (drag and drop); ropes and puddles stay.
        if (ob.kind === "box")
          c.setSize(110, 100).setInteractive({
            draggable: true,
            useHandCursor: true,
          });
        this.objs.push({
          o: c,
          at: seg.at,
          lane: ob.lane,
          key: `${seg.at}:${ob.lane}`,
        });
      }
    for (const it of this.stage.interactions) {
      if (this.helped.includes(ikey(it))) continue;
      const sc = this.sceneFor(it);
      this.objs.push({
        o: sc.c,
        at: it.at,
        lane: it.lane,
        key: ikey(it),
        item: sc.img,
        offset: sc.offset,
        target: sc.target,
      });
    }
    for (const h of this.stage.hearts) {
      if (h.at <= this.distance) continue;
      const img = this.add.image(LANE_X[h.lane], -100, "heart").setDepth(3);
      this.hearts.push({ img, at: h.at, lane: h.lane, taken: false });
    }
    this.enableDrag();
    if (this.carrying) this.spawnGuard(this.distance + 260);

    this.shadow = this.add
      .ellipse(LANE_X[this.lane], KID_Y + 36, 54, 14, 0x000000, 0.18)
      .setDepth(4);
    this.kid = this.add
      .image(LANE_X[this.lane], KID_Y, this.playerTexture())
      .setScale(1.1)
      .setDepth(6);
    this.spawnFriends();
    this.enableKeys((c) => this.control(c));
    this.enableSwipe((x, y) => this.tap(x, y));
    this.bridge.say(
      `run-start-${this.act.id}`,
      this.friends.length
        ? "هيا نركض مع أصدقائنا، ونساعد من نقابله في الطريق"
        : `هيا نركض في الحديقة، ونساعد من نقابله في الطريق`,
      PRIORITY.task,
      "goal",
    );
    this.pushHud();
  }

  /** Friends helped in earlier runs (the cat, a school friend, a bird) run along on the grass and cheer. */
  private spawnFriends() {
    const pieces = kindPieces(
      this.bridge.content.activities,
      this.bridge.world?.completed ?? [],
    );
    const spots = [
      { x: 150, y: KID_Y + 10 },
      { x: W - 150, y: KID_Y + 10 },
      { x: 150, y: KID_Y - 150 },
    ];
    companions(pieces).forEach((f, i) => {
      const spot = spots[i];
      const img = this.add
        .image(
          spot.x,
          spot.y,
          f === "cat" ? "cat" : f === "bird" ? "bird" : "kid",
        )
        .setScale(f === "friend" ? 0.85 : 0.9)
        .setDepth(5);
      if (f === "friend") img.setTint(0xbfe3ff);
      img.setData("friend", f);
      if (!this.bridge.reducedMotion)
        this.tweens.add({
          targets: img,
          y: spot.y - (f === "bird" ? 14 : 8),
          yoyo: true,
          repeat: -1,
          duration: f === "bird" ? 380 : 260,
          ease: "Sine.inOut",
        });
      this.friends.push(img);
    });
  }

  private cheer() {
    for (const f of this.friends) {
      const h = this.add
        .text(f.x, f.y - 50, "💚", { fontSize: "34px" })
        .setOrigin(0.5)
        .setDepth(9);
      this.tweens.add({
        targets: h,
        y: f.y - 120,
        alpha: 0,
        duration: 1000,
        onComplete: () => h.destroy(),
      });
    }
  }

  /** Levels 2 and 3: pick the kind way to help first. Big buttons, spoken options, keyboard or touch. */
  private openChoice(it: Interaction) {
    const c = this.act.choice;
    const opts = makeRng(`choice:${this.bridge.stageId}`).shuffle(c.options);
    const panel = this.add.container(W / 2, 230).setDepth(20);
    panel.add(
      this.add
        .rectangle(0, 0, 600, 300, 0xffffff, 0.96)
        .setStrokeStyle(6, 0xffd166),
    );
    panel.add(this.label(0, -112, c.askAr, 28));
    // Arabic reads right to left: the first option sits on the right.
    const buttons = opts.map((opt, i) => {
      const x = i === 0 ? 140 : -140;
      const box = this.add
        .rectangle(x, 30, 250, 190, 0xf1fbf4)
        .setStrokeStyle(5, 0x9fdcae);
      panel.add([
        box,
        this.add
          .text(x, 0, ICONS[opt.icon] ?? "⭐", { fontSize: "72px" })
          .setOrigin(0.5),
        this.label(x, 92, opt.labelAr, 24),
      ]);
      return { box, opt, x };
    });
    this.choice = { it, panel, buttons, focus: 0 };
    this.focusChoice(0);
    this.bridge.say(
      `run-choice-${this.act.id}`,
      // Spoken in content order so the line is stable (and can be recorded once).
      `${c.askAr} ${c.options[0].labelAr}، أم ${c.options[1].labelAr}؟`,
      PRIORITY.task,
      "goal",
    );
  }

  private focusChoice(i: number) {
    if (!this.choice) return;
    this.choice.focus = i;
    this.choice.buttons.forEach((b, k) =>
      b.box.setStrokeStyle(k === i ? 9 : 5, k === i ? 0xe0a800 : 0x9fdcae),
    );
  }

  private pickChoice(i: number) {
    const ch = this.choice;
    if (!ch) return;
    const b = ch.buttons[i];
    this.clearHint();
    if (b.opt.right) {
      ch.panel.destroy();
      this.choice = undefined;
      this.chosen = true;
      this.help(ch.it);
      return;
    }
    // A gentle correction: no penalty, the kind way is shown and the child picks again.
    this.assisted = true;
    this.bridge.objective(this.act.objective, "wrong");
    this.bridge.effect("soft");
    this.bridge.say(
      `run-fix-${this.act.id}`,
      this.act.choice.fixAr,
      PRIORITY.task,
      "goal",
    );
    this.tweens.add({
      targets: b.box,
      angle: { from: -3, to: 3 },
      yoyo: true,
      repeat: 2,
      duration: 70,
      onComplete: () => b.box.setAngle(0),
    });
    const right = ch.buttons.findIndex((x) => x.opt.right);
    this.focusChoice(right);
  }

  /** The visible kindness scene for one interaction, plus the item the child can drag to help. */
  private sceneFor(it: Interaction) {
    const c = this.add.container(LANE_X[it.lane], -100).setDepth(3);
    const glow = this.add.image(0, 0, "glow").setScale(1.1);
    this.tweens.add({
      targets: glow,
      alpha: 0.45,
      yoyo: true,
      repeat: -1,
      duration: 650,
    });
    c.add(glow);
    const parts: Phaser.GameObjects.GameObject[] = [];
    let item: { key: string; x: number; y: number; scale: number };
    let target: DropTarget;
    switch (this.act.item) {
      case "branch":
        item = { key: "branch", x: 0, y: 0, scale: 1 };
        target = { kind: "offRoad" };
        break;
      case "water":
        parts.push(
          this.add.image(-20, 0, "cat"),
          this.add.image(30, 22, "bowl").setScale(0.8),
        );
        item = { key: "water", x: 84, y: -8, scale: 1 };
        target = { kind: "near", dx: 10, dy: 12, r: 85 };
        break;
      case "books":
        parts.push(
          this.add.image(-30, -6, "kid").setScale(0.8).setTint(0xffe3b0),
        );
        item = { key: "books", x: 36, y: 20, scale: 0.8 };
        target = { kind: "near", dx: -30, dy: -6, r: 80 };
        break;
      case "can": {
        const bx = LANE_X[it.lane] > W / 2 ? 110 : -110;
        parts.push(this.add.image(bx, -10, "bin").setScale(0.7));
        item = { key: "can", x: 0, y: 10, scale: 1 };
        target = { kind: "near", dx: bx, dy: -10, r: 80 };
        break;
      }
      default:
        item = { key: "bag", x: 0, y: 0, scale: 1 };
        target = { kind: "player", r: 110 };
    }
    c.add(parts);
    c.setData("interaction", it);
    c.setData("glow", glow);
    c.setSize(160, 120).setInteractive({ useHandCursor: true });
    const img = this.add
      .image(-200, -200, item.key)
      .setScale(item.scale)
      .setDepth(7);
    img.setInteractive({
      draggable: true,
      useHandCursor: true,
      hitArea: new Phaser.Geom.Rectangle(
        -28,
        -28,
        img.width + 56,
        img.height + 56,
      ),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    });
    return { c, img, offset: { x: item.x, y: item.y }, target };
  }

  /** Drag and drop: pick an item up and carry it where it belongs, or a box off the road. */
  private enableDrag() {
    const entryOf = (obj: Phaser.GameObjects.GameObject) =>
      this.objs.find((o) => o.item === obj || o.o === obj);
    this.input.on(
      "dragstart",
      (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        const e = entryOf(obj);
        if (!e || this.finished || this.choice || !this.bridge.active()) return;
        e.dragging = true;
        (obj as Phaser.GameObjects.Image).setDepth(14);
        this.interacted();
        this.bridge.effect("pop");
      },
    );
    this.input.on(
      "drag",
      (
        _p: Phaser.Input.Pointer,
        obj: Phaser.GameObjects.Image,
        x: number,
        y: number,
      ) => {
        if (entryOf(obj)?.dragging) obj.setPosition(x, y);
      },
    );
    this.input.on(
      "dragend",
      (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Image) => {
        const e = entryOf(obj);
        if (!e?.dragging) return;
        e.dragging = false;
        obj.setDepth(e.item === obj ? 7 : 3);
        this.drop(e, obj);
      },
    );
  }

  private drop(e: Entry, obj: Phaser.GameObjects.Image) {
    const at = { x: obj.x, y: obj.y };
    if (!e.item) {
      // A box carried off the road: the way is clear for everyone.
      if (at.x < 225 || at.x > 735) {
        this.bumped.add(e.key!);
        this.objs = this.objs.filter((o) => o !== e);
        this.score += RUNNER_SCORE.cleared;
        this.bridge.effect("chime");
        this.bridge.say("run-cleared", "أحسنت! أبعدت الأذى عن الطريق", PRIORITY.praise);
        this.tweens.add({
          targets: e.o,
          alpha: 0,
          scale: 0.5,
          duration: 300,
          onComplete: () => e.o.destroy(),
        });
        this.pushHud();
      }
      return;
    }
    const it = e.o.getData("interaction") as Interaction;
    if (this.helped.includes(ikey(it))) return;
    const ok = dropOk(e.target!, at, { x: e.o.x, y: e.o.y }, { x: this.kid.x, y: this.kid.y });
    if (!ok) {
      this.bridge.effect("soft");
      this.bridge.say(
        `run-drag-${e.target!.kind}`,
        e.target!.kind === "offRoad"
          ? "اسحبه إلى خارج الطريق"
          : e.target!.kind === "player"
            ? "اسحب الحقيبة إليك"
            : "اسحبه إلى المكان المضيء",
        PRIORITY.task,
        "goal",
      );
      return;
    }
    if (hasChoice(this.level, it.part) && !this.chosen) {
      this.openChoice(it);
      return;
    }
    this.help(it);
  }

  private spawnGuard(at: number) {
    const c = this.add.container(LANE_X[1], -100).setDepth(3);
    const glow = this.add.image(0, 0, "glow").setScale(1.1);
    this.tweens.add({
      targets: glow,
      alpha: 0.45,
      yoyo: true,
      repeat: -1,
      duration: 650,
    });
    c.add([
      glow,
      this.add.image(0, 0, "kid").setScale(1.2).setTint(0x9ad0a8),
      this.label(0, -64, "حارس", 22),
    ]);
    this.guard = { o: c, at, lane: 1 };
  }

  private pending() {
    return new Set(
      this.stage.interactions.map(ikey).filter((k) => !this.helped.includes(k)),
    );
  }

  private pushHud() {
    const total = this.stage.interactions.length;
    this.bridge.hud({
      score: this.score,
      progress: Math.min(
        1,
        (this.helped.length / total) * 0.5 +
          (this.distance / this.stage.length) * 0.5,
      ),
      goal: this.act.nameAr,
    });
  }

  protected control(c: Control) {
    if (this.finished) return;
    if (this.choice) {
      // Screen positions: the first option is on the right.
      if (c === "right") this.focusChoice(0);
      else if (c === "left") this.focusChoice(1);
      else if (c === "action") this.pickChoice(this.choice.focus);
      return;
    }
    const now = this.time.now;
    if (c === "left" && this.lane > 0) this.setLane(this.lane - 1);
    else if (c === "right" && this.lane < LANES - 1)
      this.setLane(this.lane + 1);
    else if (c === "up" && now > this.jumpUntil) {
      this.jumpUntil = now + 650;
      this.bridge.effect("whoosh");
      this.tweens.add({
        targets: this.kid,
        y: KID_Y - 60,
        scale: 1.3,
        yoyo: true,
        duration: 320,
        ease: "Sine.out",
      });
    } else if (c === "down" && now > this.slideUntil) {
      this.slideUntil = now + 650;
      this.bridge.effect("whoosh");
      this.tweens.add({
        targets: this.kid,
        scaleY: 0.6,
        yoyo: true,
        duration: 320,
        onComplete: () => this.kid.setScale(1.1),
      });
    } else if (c === "action") this.tryHelp();
  }

  private setLane(l: number) {
    this.lane = l;
    this.bridge.effect("step");
    this.tweens.add({
      targets: [this.kid, this.shadow],
      x: LANE_X[l],
      duration: this.bridge.reducedMotion ? 1 : 140,
    });
  }

  private tap(x: number, y: number) {
    if (this.choice) {
      const i = this.choice.buttons.findIndex(
        (b) => Math.abs(W / 2 + b.x - x) < 135 && Math.abs(230 + 30 - y) < 105,
      );
      if (i >= 0) this.pickChoice(i);
      return;
    }
    // Tapping the glowing scene helps (and moves the runner to its lane), so lane gestures are never required.
    const near = this.objs.find(
      (o) =>
        o.key &&
        o.o.getData("interaction") &&
        Math.abs(o.o.x - x) < 120 &&
        Math.abs(o.o.y - y) < 100,
    );
    if (near) {
      if (near.lane !== this.lane) this.setLane(near.lane);
      this.tryHelp(true);
      return;
    }
    if (
      this.guard &&
      Math.abs(this.guard.o.x - x) < 120 &&
      Math.abs(this.guard.o.y - y) < 120
    )
      return this.tryHelp(true);
    // Otherwise a tap on the left or right side changes lane.
    this.control(x < W / 2 ? "left" : "right");
  }

  /** Help if a kindness scene (or the park guard) is right in front of the runner. */
  private tryHelp(byTap = false) {
    // The guard stands in the middle path; any lane may hand over the bag.
    if (this.guard && Math.abs(this.guard.at - this.distance) < 90) {
      this.returnBag();
      return;
    }
    const it = this.stage.interactions.find(
      (i) =>
        !this.helped.includes(ikey(i)) && Math.abs(i.at - this.distance) < 90,
    );
    if (!it) return;
    if (it.lane !== this.lane && !byTap) {
      this.bridge.say(
        "run-lane",
        "تحرّك إلى الطريق المضيء ثم ساعد",
        PRIORITY.task,
        "goal",
      );
      return;
    }
    if (hasChoice(this.level, it.part) && !this.chosen) {
      this.openChoice(it);
      return;
    }
    this.help(it);
  }

  private help(it: Interaction) {
    const k = ikey(it);
    const entry = this.objs.find((o) => o.key === k);
    this.flyItem(entry);
    this.clearHint();
    this.waitingAt = null;
    this.bridge.cancelTopic("goal");
    if (this.act.item === "bag") {
      // Two steps: pick up the lost bag, then hand it to the park guard a little further on.
      this.carrying = "bag";
      entry?.o.destroy();
      this.objs = this.objs.filter((o) => o !== entry);
      this.helped = [...this.helped, k];
      this.bridge.effect("pop");
      this.bridge.say(
        "run-bag",
        "نحمل الحقيبة بأمانة، ونعطيها لحارس الحديقة",
        PRIORITY.task,
        "goal",
      );
      this.spawnGuard(this.distance + 260);
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        this.act.objective,
        this.helped,
        true,
      );
      return;
    }
    this.helped = [...this.helped, k];
    this.praise(entry?.o);
  }

  /** The helped item travels to where it belongs (the bin, the cat, the friend, off the road, or to the child). */
  private flyItem(e?: Entry) {
    const img = e?.item;
    if (!e || !img) return;
    e.item = undefined;
    const t = e.target!;
    const to =
      t.kind === "offRoad"
        ? { x: img.x < W / 2 ? 120 : W - 120, y: img.y }
        : t.kind === "player"
          ? { x: this.kid.x, y: this.kid.y }
          : { x: e.o.x + t.dx, y: e.o.y + t.dy };
    this.tweens.add({
      targets: img,
      x: to.x,
      y: to.y,
      scale: 0.4,
      alpha: 0,
      duration: 380,
      onComplete: () => img.destroy(),
    });
  }

  private returnBag() {
    if (!this.guard) return;
    this.carrying = null;
    const g = this.guard.o;
    this.guard = undefined;
    this.waitingAt = null;
    this.praise(g);
  }

  private praise(obj?: Phaser.GameObjects.Container) {
    this.score += RUNNER_SCORE.kindness;
    this.bridge.effect("chime");
    this.cheer();
    this.bridge.objective(
      this.act.objective,
      this.assisted ? "assisted" : "success",
    );
    this.assisted = false;
    this.bridge.say(
      `run-done-${this.act.id}`,
      this.act.doneAr,
      PRIORITY.praise,
    );
    if (obj) {
      (obj.getData("glow") as Phaser.GameObjects.Image | undefined)?.setVisible(
        false,
      );
      this.tweens.add({
        targets: obj,
        alpha: 0,
        scale: 0.6,
        duration: 700,
        delay: 300,
        onComplete: () => obj.destroy(),
      });
      this.objs = this.objs.filter((o) => o.o !== obj);
      for (let i = 0; i < 6; i++) {
        const h = this.add
          .image(obj.x, obj.y, "star")
          .setScale(0.25)
          .setDepth(8);
        this.tweens.add({
          targets: h,
          x: obj.x + (i - 2.5) * 30,
          y: obj.y - 90,
          alpha: 0,
          duration: 900,
        });
      }
    }
    this.pushHud();
    this.bridge.checkpoint(
      this.saved(),
      this.score,
      this.act.objective,
      this.helped,
      true,
    );
  }

  protected tick(time: number, delta: number) {
    if (this.finished) return;
    const pending = this.pending();
    let speed = speedAt(this.stage, this.distance, pending);
    if (time < this.slowUntil) speed *= 0.4;
    let next = this.distance + (speed * delta) / 1000;
    // The world waits at a kindness scene (or the guard) until the child helps.
    const stopAt = [
      ...this.stage.interactions
        .filter((i) => pending.has(ikey(i)))
        .map((i) => ({ at: i.at, key: ikey(i), ask: this.act.askAr })),
      ...(this.guard
        ? [
            {
              at: this.guard.at,
              key: "guard",
              ask: "أعطِ الحقيبة لحارس الحديقة",
            },
          ]
        : []),
    ]
      .filter((s) => s.at >= this.distance - 1)
      .sort((a, b) => a.at - b.at)[0];
    if (stopAt && next >= stopAt.at) {
      next = stopAt.at;
      if (this.waitingAt !== stopAt.key) {
        this.waitingAt = stopAt.key;
        this.bridge.say(
          `run-ask-${stopAt.key}`,
          stopAt.ask,
          PRIORITY.task,
          "goal",
        );
      }
    }
    this.distance = next;
    this.ground.tilePositionY = -this.distance;

    for (const h of this.hearts) {
      if (h.taken) continue;
      const y = KID_Y - (h.at - this.distance);
      h.img.setPosition(LANE_X[h.lane], y).setVisible(y > -60 && y < H + 60);
      if (h.lane === this.lane && Math.abs(h.at - this.distance) < 34) {
        h.taken = true;
        this.score += RUNNER_SCORE.heart;
        this.bridge.effect("pop");
        this.tweens.add({
          targets: h.img,
          y: 40,
          scale: 0.4,
          alpha: 0,
          duration: 450,
          onComplete: () => h.img.setVisible(false),
        });
      } else if (y > H + 60) h.taken = true;
    }
    for (const o of this.objs) {
      if (o.dragging && !o.item) continue;
      const y = KID_Y - (o.at - this.distance);
      o.o.setPosition(LANE_X[o.lane], y).setVisible(y > -120 && y < H + 120);
      if (o.item && o.offset && !o.dragging)
        o.item
          .setPosition(o.o.x + o.offset.x, o.o.y + o.offset.y)
          .setVisible(o.o.visible);
      const kind = o.o.getData("kind") as string | undefined;
      if (
        kind &&
        o.lane === this.lane &&
        Math.abs(o.at - this.distance) < 26 &&
        !this.bumped.has(o.key!)
      ) {
        const cleared =
          (kind === "rope" && time < this.slideUntil) ||
          ((kind === "box" || kind === "puddle") && time < this.jumpUntil);
        if (!cleared) {
          this.bumped.add(o.key!);
          this.slowUntil = time + 900;
          this.bridge.effect("soft");
          this.tweens.add({
            targets: this.kid,
            angle: { from: -8, to: 8 },
            yoyo: true,
            repeat: 1,
            duration: 90,
            onComplete: () => this.kid.setAngle(0),
          });
        }
      }
    }
    if (this.guard)
      this.guard.o.setPosition(
        LANE_X[this.guard.lane],
        KID_Y - (this.guard.at - this.distance) - 10,
      );

    if (this.distance >= this.stage.length && !pending.size && !this.guard)
      this.finish();
    else if (Math.floor(time / 500) !== Math.floor((time - delta) / 500))
      this.pushHud();
  }

  private finish() {
    this.finished = true;
    this.score += RUNNER_SCORE.stage;
    this.pushHud();
    this.bridge.effect("sparkle");
    this.bridge.say(
      `run-finish-${this.act.id}`,
      "وصلنا! أحسنت، ساعدت كل من قابلته",
      PRIORITY.instruction,
    );
    this.tweens.add({
      targets: this.kid,
      y: KID_Y - 40,
      yoyo: true,
      repeat: 2,
      duration: 260,
    });
    this.time.delayedCall(2200, () => this.bridge.stageComplete(this.score));
  }

  private saved(): Saved {
    return {
      distance: Math.round(this.distance),
      lane: this.lane,
      speed: this.stage.speed,
      helped: this.helped,
      carrying: this.carrying,
      objective: this.act.objective,
      chosen: this.chosen,
    };
  }

  saveNow() {
    if (!this.finished)
      this.bridge.checkpoint(
        this.saved(),
        this.score,
        this.act.objective,
        this.helped,
      );
  }

  protected giveHint(level: 1 | 2 | 3) {
    if (this.finished) return;
    if (this.choice) {
      const right = this.choice.buttons.find((b) => b.opt.right)!;
      const x = W / 2 + right.x;
      if (level === 2)
        this.bridge.say(
          `run-choice-${this.act.id}`,
          this.act.choice.askAr,
          PRIORITY.task,
          "goal",
        );
      if (level === 3) {
        this.assisted = true;
        this.focusChoice(this.choice.buttons.indexOf(right));
        const hand = this.add
          .text(x + 40, 330, "👆", { fontSize: "56px" })
          .setDepth(21);
        this.tweens.add({
          targets: hand,
          y: 300,
          yoyo: true,
          repeat: -1,
          duration: 500,
        });
        this.hintObjs.push(hand);
      }
      return;
    }
    if (!this.waitingAt) return;
    const target =
      this.waitingAt === "guard"
        ? this.guard?.o
        : this.objs.find((o) => o.key === this.waitingAt)?.o;
    if (!target) return;
    if (level === 1) {
      const ring = this.add
        .circle(target.x, target.y, 80)
        .setStrokeStyle(6, 0xffd166)
        .setDepth(7);
      this.tweens.add({
        targets: ring,
        scale: 1.2,
        yoyo: true,
        repeat: -1,
        duration: 500,
      });
      this.hintObjs.push(ring);
    }
    if (level === 2)
      this.bridge.say(
        `run-hint-${this.waitingAt}`,
        "اسحب الشيء المضيء أو اضغط عليه لتساعد",
        PRIORITY.task,
        "goal",
      );
    if (level === 3) {
      this.assisted = true;
      const hand = this.add
        .text(target.x + 40, target.y + 60, "👆", { fontSize: "56px" })
        .setDepth(9);
      this.tweens.add({
        targets: hand,
        y: target.y + 20,
        yoyo: true,
        repeat: -1,
        duration: 500,
      });
      this.hintObjs.push(hand);
    }
  }

  protected clearHint() {
    for (const o of this.hintObjs) o.destroy();
    this.hintObjs = [];
  }

  protected debugState() {
    return {
      distance: this.distance,
      lane: this.lane,
      helped: this.helped,
      carrying: this.carrying,
      score: this.score,
      finished: this.finished,
      waitingAt: this.waitingAt,
      stage: this.stage,
      guard: this.guard ? { at: this.guard.at } : null,
      choice: this.choice
        ? {
            options: this.choice.buttons.map((b) => ({
              right: b.opt.right,
              x: W / 2 + b.x,
              y: 260,
            })),
            focus: this.choice.focus,
          }
        : null,
      chosen: this.chosen,
      items: this.objs
        .filter((o) => o.item)
        .map((o) => ({
          key: o.key,
          x: o.item!.x,
          y: o.item!.y,
          scene: { x: o.o.x, y: o.o.y },
          target: o.target,
        })),
      boxes: this.objs
        .filter((o) => o.o.getData("kind") === "box" && o.o.visible)
        .map((o) => ({ key: o.key, x: o.o.x, y: o.o.y })),
      hearts: this.hearts.filter((h) => h.taken).length,
      friends: this.friends.map((f) => f.getData("friend") as string),
      view: VIEW,
    };
  }
}
