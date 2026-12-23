"use client";
/**
 * GameAudioService: one shared AudioContext and one voice at a time for all movement games.
 *
 * Voice: recorded Arabic narration files are used when they exist (see GAME_AUDIO_MANIFEST.json);
 * until then instructional lines use the device's Arabic speech voice as a fallback, and every line is
 * also shown as a picture/caption. Quran recitation and the Adhan are NEVER synthesised: the Adhan
 * plays only from a verified human recording, and is unavailable while no licensed recording exists.
 * No background music. Effects are short synthesised sounds (water, pop, chime, steps).
 */
import { AudioQueue, PRIORITY, type Line, type Priority } from "./audioQueue";
import recordedJson from "./recorded.json";

type Effect =
  "pop" | "chime" | "soft" | "step" | "water" | "whoosh" | "sparkle" | "bird";

export type CaptionListener = (line: Line | null) => void;

/**
 * Recorded narration keyed by the exact spoken text (filled from recordings made with
 * docs/games/ARABIC_VOICE_RECORDING_SCRIPT.csv). Empty until recordings exist.
 */
const RECORDED: Record<string, string> = recordedJson;

/** Prefers natural/neural Arabic voices (Google, Microsoft, Apple enhanced), then any Arabic voice. */
function bestArabicVoice(): SpeechSynthesisVoice | undefined {
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|online|premium|enhanced|google/i.test(v.name) ? 10 : 0) +
    (/salma|zariyah|laila|mariam|hoda|amina|fatima|sana|female/i.test(v.name)
      ? 3
      : 0) +
    (/ar-(eg|sa)/i.test(v.lang) ? 1 : 0);
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("ar"))
    .sort((a, b) => score(b) - score(a))[0];
}
/** Verified, licensed human Adhan recordings (none yet: listed as a release dependency). */
export const ADHAN_RECORDINGS: Partial<Record<"fajr" | "standard", string>> =
  {};

class GameAudioService {
  private ctx: AudioContext | null = null;
  private queue: AudioQueue;
  private captionListeners = new Set<CaptionListener>();
  private voiceOn = true;
  private effectsOn = true;
  private el: HTMLAudioElement | null = null;
  private waterNode: { stop: () => void } | null = null;
  private hidden = false;
  private token = 0;
  private music: { timer: number; gain: GainNode; next: number; step: number; bar: number } | null = null;
  private noise: AudioBuffer | null = null;

  constructor() {
    this.queue = new AudioQueue({
      play: (line, done) => this.playLine(line, done),
      stop: () => this.stopVoice(),
    });
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        this.hidden = document.hidden;
        if (document.hidden) this.pauseAll();
        else void this.ctx?.resume().catch(() => undefined);
      });
    }
  }

  configure(opts: { voice: boolean; effects: boolean }) {
    this.voiceOn = opts.voice;
    this.effectsOn = opts.effects;
    if (!opts.voice) this.queue.stopAll();
    if (!opts.effects) this.stopWater();
  }

  /** Must be called from a user gesture (tap on «العب الآن») so iOS Safari and Chrome allow sound. */
  unlock() {
    if (typeof window === "undefined") return;
    try {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AC && !this.ctx) this.ctx = new AC();
      void this.ctx?.resume().catch(() => undefined);
      // A silent utterance primes speech on iOS.
      if ("speechSynthesis" in window && !window.speechSynthesis.speaking) {
        const u = new SpeechSynthesisUtterance(" ");
        u.volume = 0;
        window.speechSynthesis.speak(u);
      }
    } catch {
      /* audio stays optional; captions still show */
    }
  }

  onCaption(fn: CaptionListener) {
    this.captionListeners.add(fn);
    return () => {
      this.captionListeners.delete(fn);
    };
  }

  say(
    id: string,
    text: string,
    priority: Priority = PRIORITY.task,
    topic?: string,
  ) {
    this.queue.say({ id, text, priority, topic });
  }
  cancelTopic(topic: string) {
    this.queue.cancelTopic(topic);
  }
  get speaking() {
    return this.queue.playing;
  }

  /** True when an Arabic voice (recorded or device) can speak. Captions are always shown regardless. */
  voiceAvailable() {
    if (typeof window === "undefined" || !("speechSynthesis" in window))
      return Object.keys(RECORDED).length > 0;
    return (
      window.speechSynthesis
        .getVoices()
        .some((v) => v.lang.toLowerCase().startsWith("ar")) ||
      Object.keys(RECORDED).length > 0
    );
  }

  adhanAvailable(prayer: string) {
    return !!(prayer === "fajr"
      ? ADHAN_RECORDINGS.fajr
      : ADHAN_RECORDINGS.standard);
  }

  /** Plays a verified Adhan recording; everything else stops. Returns false when no recording exists. */
  playAdhan(prayer: string, onEnd: () => void): boolean {
    const src =
      prayer === "fajr" ? ADHAN_RECORDINGS.fajr : ADHAN_RECORDINGS.standard;
    if (!src) return false;
    this.stopWater();
    this.queue.stopAll();
    this.queue.say({
      id: `adhan-${prayer}`,
      text: "",
      priority: PRIORITY.adhan,
    });
    const a = new Audio(src);
    this.el = a;
    a.onended = () => {
      this.queue.endAdhan();
      onEnd();
    };
    void a.play().catch(() => {
      this.queue.endAdhan();
      onEnd();
    });
    return true;
  }
  stopAdhan() {
    this.el?.pause();
    this.el = null;
    this.queue.endAdhan();
  }

  effect(name: Effect) {
    if (!this.effectsOn || this.hidden || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes: Record<
      Exclude<Effect, "water">,
      [number, number, OscillatorType][]
    > = {
      pop: [[520, 0.07, "sine"]],
      chime: [
        [660, 0.1, "sine"],
        [990, 0.18, "sine"],
      ],
      soft: [[330, 0.14, "triangle"]],
      step: [[180, 0.04, "triangle"]],
      whoosh: [[240, 0.12, "sine"]],
      sparkle: [
        [880, 0.06, "sine"],
        [1175, 0.06, "sine"],
        [1568, 0.12, "sine"],
      ],
      bird: [
        [2200, 0.05, "sine"],
        [2600, 0.05, "sine"],
      ],
    };
    if (name === "water") return this.startWater();
    let at = t;
    for (const [f, d, type] of notes[name]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.07, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(ctx.destination);
      o.start(at);
      o.stop(at + d + 0.03);
      at += d * 0.85;
    }
  }

  /** Soft running-water noise while the tap is open. */
  startWater() {
    if (!this.effectsOn || !this.ctx || this.waterNode) return;
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.value = 0.035;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start();
    this.waterNode = { stop: () => src.stop() };
  }
  stopWater() {
    try {
      this.waterNode?.stop();
    } catch {
      /* already stopped */
    }
    this.waterNode = null;
  }

  /**
   * A quiet, lively daf rhythm (frame drum and its jingles, no melodic instruments), synthesised
   * on the fly: nothing to download. It ducks under every spoken line. Only سباق الأخلاق uses it.
   */
  startMusic() {
    if (!this.ctx || this.music || this.hidden) return;
    const ctx = this.ctx;
    if (!this.noise) {
      this.noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    gain.connect(ctx.destination);
    const m = { timer: 0, gain, next: ctx.currentTime + 0.1, step: 0, bar: 0 };
    // Maqsum-like 8-step bar (D = dum, T = tak); every fourth bar ends in a little roll.
    const BAR = "DT.TD.T.";
    const ROLL = "DT.TD.TT";
    const STEP = 60 / 132 / 2;
    m.timer = window.setInterval(() => {
      if (!this.ctx) return;
      // Duck while a line is spoken, so the voice is always clear.
      gain.gain.setTargetAtTime(this.queue.playing ? 0.15 : 0.5, this.ctx.currentTime, 0.08);
      while (m.next < this.ctx.currentTime + 0.15) {
        const hit = (m.bar % 4 === 3 ? ROLL : BAR)[m.step];
        if (hit === "D") this.dum(m.next, gain);
        if (hit === "T") this.tak(m.next, gain, m.step % 2 === 1);
        m.next += STEP;
        m.step = (m.step + 1) % 8;
        if (m.step === 0) m.bar++;
      }
    }, 25);
    this.music = m;
  }

  stopMusic() {
    if (!this.music) return;
    window.clearInterval(this.music.timer);
    const g = this.music.gain;
    try {
      g.gain.setTargetAtTime(0, this.ctx?.currentTime ?? 0, 0.05);
      window.setTimeout(() => g.disconnect(), 400);
    } catch {
      /* already gone */
    }
    this.music = null;
  }

  get musicPlaying() {
    return !!this.music;
  }

  private dum(t: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.4);
  }

  private tak(t: number, out: AudioNode, soft: boolean) {
    const ctx = this.ctx!;
    // The skin's slap...
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2200;
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(soft ? 0.09 : 0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    src.connect(bp).connect(g).connect(out);
    src.start(t);
    src.stop(t + 0.08);
    // ...and the frame's jingles.
    const j = ctx.createBufferSource();
    j.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const jg = ctx.createGain();
    jg.gain.setValueAtTime(soft ? 0.025 : 0.045, t);
    jg.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    j.connect(hp).connect(jg).connect(out);
    j.start(t, 0.1);
    j.stop(t + 0.2);
  }

  pauseAll() {
    this.stopMusic();
    this.queue.stopAll();
    this.stopWater();
    this.el?.pause();
  }

  /** Called when a game page unmounts: nothing may keep playing after leaving. */
  stopAll() {
    this.pauseAll();
    this.el = null;
    this.emit(null);
  }

  private emit(line: Line | null) {
    for (const fn of this.captionListeners) fn(line);
  }

  private playLine(line: Line, done: () => void) {
    const token = ++this.token;
    this.emit(line);
    const finish = () => {
      if (token !== this.token) return;
      this.emit(null);
      done();
    };
    const recorded = RECORDED[line.text];
    if (recorded && this.voiceOn) {
      const a = new Audio(recorded);
      this.el = a;
      a.onended = finish;
      void a.play().catch(finish);
      return;
    }
    // The device voice is only a fallback for guidance (instructions, the current task, resuming).
    // Never for the Adhan or Quran; praise and ambient lines stay as captions plus a sound effect.
    const ttsAllowed =
      line.priority === PRIORITY.instruction ||
      line.priority === PRIORITY.task ||
      line.priority === PRIORITY.resume;
    if (
      !ttsAllowed ||
      !this.voiceOn ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !line.text
    ) {
      // Muted or no voice: keep the caption on screen briefly so the child can still follow the picture.
      window.setTimeout(finish, Math.min(3500, 900 + line.text.length * 45));
      return;
    }
    const u = new SpeechSynthesisUtterance(line.text);
    u.lang = "ar-SA";
    const voice = bestArabicVoice();
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    // Slower and a little higher: clearer for young children.
    u.rate = 0.78;
    u.pitch = 1.3;
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      finish();
    };
    u.onend = end;
    u.onerror = end;
    // Some engines never fire onend; never let a stuck line block the queue.
    window.setTimeout(end, 1500 + line.text.length * 120);
    window.speechSynthesis.speak(u);
  }

  private stopVoice() {
    this.token++;
    if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
    if (this.el) {
      this.el.pause();
      this.el = null;
    }
    this.emit(null);
  }
}

let instance: GameAudioService | null = null;
/** One service for the whole app: no duplicate audio contexts. */
export function gameAudio(): GameAudioService {
  instance ??= new GameAudioService();
  return instance;
}
export { PRIORITY };
