import * as Phaser from "phaser";
import { HINT_TIMES, type Bridge, type Control } from "./bridge";

export const W = 960;
export const H = 640;

/**
 * Shared scene behaviour: idle hints (5 s visual, 10 s spoken, 15 s demonstration, once each per idle
 * spell), React control events, and a debug state for automated tests (test builds only).
 */
export abstract class AdventureScene<
  C = unknown,
  S extends Record<string, unknown> = Record<string, unknown>,
>
  extends Phaser.Scene
{
  protected bridge!: Bridge<C, S>;
  private idleSince = 0;
  private hintLevel = 0;

  init(data: { bridge: Bridge<C, S> }) {
    this.bridge = data.bridge;
    this.idleSince = 0;
    this.hintLevel = 0;
  }

  preload() {
    if (this.bridge.avatarUrl && !this.textures.exists("avatar-face"))
      this.load.image("avatar-face", this.bridge.avatarUrl);
  }

  /**
   * The walking child: the drawn body with the child's chosen portrait as the face, when the profile
   * uses a portrait avatar. Never used for worship poses (the wudu figure stays faceless).
   */
  protected playerTexture(): string {
    if (!this.textures.exists("avatar-face") || !this.textures.exists("kid"))
      return "kid";
    if (this.textures.exists("kid-portrait")) return "kid-portrait";
    const canvas = this.textures.createCanvas("kid-portrait", 64, 80);
    const face = this.textures
      .get("avatar-face")
      .getSourceImage() as CanvasImageSource;
    const body = this.textures.get("kid").getSourceImage() as CanvasImageSource;
    if (!canvas) return "kid";
    const ctx = canvas.getContext();
    ctx.drawImage(body, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(32, 21, 19, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(face, 13, 2, 38, 38);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(32, 21, 19, 0, Math.PI * 2);
    ctx.stroke();
    canvas.refresh();
    return "kid-portrait";
  }

  create() {
    this.idleSince = this.time.now;
    const onControl = (c: Control) => {
      if (!this.bridge.active()) return;
      this.interacted();
      this.control(c);
    };
    this.game.events.on("control", onControl);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.game.events.off("control", onControl),
    );
    if (process.env.NEXT_PUBLIC_TEST_HOOKS === "1")
      (window as unknown as { __adventure?: unknown }).__adventure = {
        state: () => this.debugState(),
        scene: this,
      };
    this.build();
  }

  update(time: number, delta: number) {
    if (!this.bridge.active()) {
      this.idleSince = time;
      return;
    }
    const idle = time - this.idleSince;
    if (this.hintLevel === 0 && idle > HINT_TIMES.visual)
      this.giveHint((this.hintLevel = 1));
    else if (this.hintLevel === 1 && idle > HINT_TIMES.audio)
      this.giveHint((this.hintLevel = 2));
    else if (this.hintLevel === 2 && idle > HINT_TIMES.demo)
      this.giveHint((this.hintLevel = 3));
    this.tick(time, Math.min(delta, 100));
  }

  private gestureIsDrag = false;

  /** Any meaningful action resets the hint timers. */
  protected interacted() {
    this.idleSince = this.time.now;
    if (this.hintLevel) this.clearHint();
    this.hintLevel = 0;
  }

  protected abstract build(): void;
  protected abstract tick(time: number, delta: number): void;
  protected abstract control(c: Control): void;
  /** 1 = glow, 2 = short spoken hint, 3 = demonstrate. Never completes the task for the child. */
  protected abstract giveHint(level: 1 | 2 | 3): void;
  protected abstract clearHint(): void;
  protected abstract debugState(): unknown;

  /** Swipe on the canvas -> direction controls (keeps the page from scrolling during play). */
  protected enableSwipe(onTap?: (x: number, y: number) => void) {
    let sx = 0;
    let sy = 0;
    let st = 0;
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      sx = p.x;
      sy = p.y;
      st = this.time.now;
      this.gestureIsDrag = false;
    });
    // Dragging an object (drag and drop) is not a swipe or a tap.
    this.input.on("dragstart", () => (this.gestureIsDrag = true));
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (!this.bridge.active() || this.gestureIsDrag) return;
      const dx = p.x - sx;
      const dy = p.y - sy;
      this.interacted();
      if (Math.hypot(dx, dy) < 30 || this.time.now - st > 900)
        return onTap?.(p.x, p.y);
      this.control(
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "right"
            : "left"
          : dy > 0
            ? "down"
            : "up",
      );
    });
  }

  /** Arrow keys and WASD. */
  protected enableKeys(onDir: (c: Control) => void) {
    const map: Record<string, Control> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      KeyW: "up",
      KeyS: "down",
      KeyA: "left",
      KeyD: "right",
      Space: "action",
      Enter: "action",
    };
    const kb = this.input.keyboard;
    if (!kb) return;
    const handler = (e: KeyboardEvent) => {
      const c = map[e.code];
      if (!c || !this.bridge.active()) return;
      e.preventDefault();
      this.interacted();
      onDir(c);
    };
    // Letting go of a key ends a held movement (the balloon, the wash button).
    const up = (e: KeyboardEvent) => {
      if (map[e.code] && this.bridge.active()) onDir("release");
    };
    kb.on("keydown", handler);
    kb.on("keyup", up);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      kb.off("keydown", handler);
      kb.off("keyup", up);
    });
  }

  /** A soft round-cornered label (numbers on flowers, etc.). */
  protected label(
    x: number,
    y: number,
    text: string,
    size = 28,
    color = "#14462F",
  ) {
    return this.add
      .text(x, y, text, {
        fontFamily: "Cairo, Tajawal, sans-serif",
        fontSize: `${size}px`,
        fontStyle: "800",
        color,
        align: "center",
      })
      .setOrigin(0.5);
  }
}
