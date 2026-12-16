// audio.js — Lantern Row's little market band: every sound is synthesized
// with WebAudio oscillators, so the game ships no audio files at all.

let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A found difference: a bright pluck that climbs with the streak. */
export function chimeFound(streak = 0) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.34, "triangle", 0.2);
  tone(base * 1.5, 0.07, 0.4, "sine", 0.16);
  tone(base * 2, 0.14, 0.5, "sine", 0.1);
}
/** A wrong click: a soft wooden knock, never a buzzer. */
export function knockWrong() {
  tone(150, 0, 0.16, "square", 0.07);
  tone(96, 0.02, 0.22, "sine", 0.14);
}
/** Hint lantern lit: a slow shimmering arpeggio. */
export function shimmerHint() {
  [880, 1108, 1318, 1760].forEach((f, i) => tone(f, i * 0.09, 0.55, "sine", 0.09));
}
/** Stall cleared: a tiny festival fanfare. */
export function fanfareWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5, "triangle", 0.17));
  tone(1318, 0.82, 0.9, "sine", 0.14);
}
/** Clock ran out: two low, kind notes. */
export function sighLose() {
  tone(392, 0, 0.5, "triangle", 0.14);
  tone(311, 0.32, 0.8, "triangle", 0.14);
}
/** Last ten seconds: a tick each second. */
export function tickClock() {
  tone(1180, 0, 0.07, "sine", 0.06);
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }
