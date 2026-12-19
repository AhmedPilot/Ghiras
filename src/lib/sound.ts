/**
 * Optional, gentle sound effects synthesised with WebAudio (no audio files,
 * no music). Disabled by default; only plays when the user enables sounds.
 */
let ctx: AudioContext | null = null;

type Tone = "success" | "tap" | "try" | "celebrate";

const TONES: Record<Tone, [number, number][]> = {
  tap: [[660, 0.06]],
  success: [
    [523, 0.09],
    [784, 0.14],
  ],
  try: [[392, 0.12]],
  celebrate: [
    [523, 0.08],
    [659, 0.08],
    [784, 0.08],
    [1047, 0.18],
  ],
};

export function playTone(tone: Tone, enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    let t = ctx.currentTime;
    for (const [freq, dur] of TONES[tone]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur * 0.9;
    }
  } catch {
    /* sound is optional */
  }
}
