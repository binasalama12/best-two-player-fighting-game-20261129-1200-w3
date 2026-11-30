// Procedural WebAudio effects: no audio files, just oscillators
// and filtered noise shaped into swings, thuds and chimes.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.35;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur);
  }

  noise(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  swing() { this.noise(0.08, 0.25, 1800); }
  hit() { this.noise(0.12, 0.5, 700); this.tone(140, 0.12, 'square', 0.3, 60); }
  block() { this.tone(320, 0.07, 'square', 0.22, 210); this.noise(0.05, 0.18, 2400); }
  jump() { this.tone(280, 0.16, 'sine', 0.2, 560); }
  special() { this.tone(180, 0.3, 'sawtooth', 0.25, 720); }
  ko() { this.tone(392, 0.5, 'triangle', 0.35, 98); this.noise(0.4, 0.4, 300); }
  land() { this.noise(0.06, 0.16, 420); }
  count() { this.tone(660, 0.09, 'sine', 0.25); }
  fight() { this.tone(880, 0.18, 'sine', 0.3, 990); }
}
