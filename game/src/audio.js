// Tiny synthesized sound effects: no audio files, everything is WebAudio.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFound(combo = 1) {
  const base = 660 + Math.min(combo, 8) * 45;
  tone(base, 0, 0.22, 'sine', 0.14);
  tone(base * 1.335, 0.07, 0.26, 'sine', 0.12);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.07);
}

export function playWrong() {
  tone(180, 0, 0.22, 'square', 0.05);
  tone(135, 0.08, 0.28, 'square', 0.045);
}

export function playHint() {
  tone(1180, 0, 0.18, 'triangle', 0.09);
  tone(1560, 0.1, 0.24, 'triangle', 0.08);
}

export function playClick() { tone(520, 0, 0.08, 'triangle', 0.06); }

export function playFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.12));
}

export function playTick() { tone(980, 0, 0.05, 'square', 0.025); }
