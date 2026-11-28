// Feather Frenzy — sound. Every noise is synthesized with WebAudio: no audio
// files, no network. A tiny oscillator toolkit plays gobbles, squawks, dings
// and jingles, and a slow two-oscillator loop hums a barnyard bassline under
// the run. Browsers require a user gesture before audio, so the context is
// created lazily on the first click or keypress.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  /** Creates the context on first use; safe to call on every input event. */
  unlock() {
    if (this.ctx === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.ctx = new AudioCtor();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    return this.muted;
  }

  /** One oscillator blip with an envelope. */
  blip(freqFrom, freqTo, seconds, type = 'square', volume = 0.12, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  /** A short burst of filtered noise, for flaps, thuds and sizzles. */
  noise(seconds, volume = 0.1, when = 0, freq = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  gobble() {
    // A turkey's gobble: a fast wobble of low square blips.
    for (let i = 0; i < 5; i++) this.blip(300 + (i % 2) * 90, 180, 0.07, 'square', 0.1, i * 0.07);
  }

  jump() { this.blip(300, 640, 0.14, 'square', 0.07); this.noise(0.08, 0.05, 0, 2400); }
  dash() { this.noise(0.18, 0.09, 0, 900); }
  corn() { this.blip(880, 1320, 0.1, 'sine', 0.12); this.blip(1320, 1760, 0.12, 'sine', 0.1, 0.07); }
  golden() { [660, 880, 1100, 1480].forEach((f, i) => this.blip(f, f, 0.12, 'triangle', 0.12, i * 0.08)); }
  squawk() { this.blip(900, 220, 0.28, 'sawtooth', 0.14); this.noise(0.2, 0.1, 0, 1800); }
  splash() { this.noise(0.25, 0.12, 0, 500); }
  alarm() { this.blip(1180, 1180, 0.09, 'square', 0.06); this.blip(1180, 1180, 0.09, 'square', 0.06, 0.13); }
  caughtJingle() { [392, 370, 349, 311].forEach((f, i) => this.blip(f, f * 0.97, 0.24, 'triangle', 0.13, i * 0.22)); }
  winJingle() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.blip(f, f, 0.16, 'triangle', 0.12, i * 0.13)); }

  /** A slow I–V bassline in G, two bars, looped while a run is on. */
  startMusic() {
    if (!this.ctx || this.muted || this.musicTimer !== null) return;
    const bass = [98, 98, 147, 98, 131, 131, 147, 196];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.muted) return;
      const f = bass[this.musicStep % bass.length];
      this.blip(f, f, 0.22, 'triangle', 0.055);
      if (this.musicStep % 2 === 0) this.blip(f * 2, f * 2, 0.1, 'sine', 0.02);
      this.musicStep += 1;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
