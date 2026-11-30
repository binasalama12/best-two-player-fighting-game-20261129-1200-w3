// Synthesized sound effects (WebAudio, no audio files): every sound is
// an oscillator/noise burst made at run time, so the game loads nothing.
let ctx = null;
let muted = false;
export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur, type, vol, slideTo) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, low) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 1300;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(ctx.destination);
  src.start(t0);
}
export const sfx = {
  jab() { noise(0.06, 0.5, 1900); tone(190, 0.08, 'square', 0.25, 95); },
  kick() { noise(0.13, 0.62, 950); tone(115, 0.15, 'square', 0.3, 48); },
  block() { tone(430, 0.06, 'triangle', 0.3, 300); noise(0.05, 0.25, 3100); },
  jump() { tone(290, 0.12, 'sine', 0.18, 540); },
  special() { noise(0.32, 0.42, 2600); tone(620, 0.3, 'sawtooth', 0.16, 180); },
  ko() { noise(0.55, 0.8, 520); tone(88, 0.55, 'sine', 0.5, 30); },
  bell() { tone(880, 0.5, 'sine', 0.32); tone(1320, 0.42, 'sine', 0.18); },
  round() { tone(660, 0.25, 'triangle', 0.3); tone(990, 0.3, 'triangle', 0.25); },
  select() { tone(530, 0.08, 'triangle', 0.25, 790); },
};
