// Tiny WebAudio synth: no audio files, just oscillators with envelopes.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is decoration */ }
}
export const sfx = {
  play: () => tone(520, 0.12, "triangle", 0.1, 780),
  hit: () => tone(160, 0.16, "square", 0.1, 70),
  bigHit: () => { tone(110, 0.3, "sawtooth", 0.14, 45); tone(60, 0.35, "sine", 0.16, 35); },
  block: () => tone(300, 0.1, "triangle", 0.08, 240),
  draw: () => tone(700, 0.06, "sine", 0.05, 900),
  coin: () => { tone(990, 0.08, "square", 0.05); tone(1320, 0.14, "square", 0.05, null, 0.07); },
  hurt: () => tone(220, 0.2, "sawtooth", 0.1, 130),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, "triangle", 0.11, null, i * 0.13)),
  death: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.11, null, i * 0.2)),
  bell: () => { tone(880, 1.1, "sine", 0.12); tone(1318, 0.8, "sine", 0.05); },
};
