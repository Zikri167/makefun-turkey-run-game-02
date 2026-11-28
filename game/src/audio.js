// Gobble Dash — all sound is synthesized with WebAudio, no audio files.
// A tiny synth: short oscillator blips with an envelope, one per game event.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers only let audio start after a user gesture; call from the first
  // key press or click so later sounds are allowed to play.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One envelope-shaped tone. freqs is a list of [frequency, seconds] steps.
  tone(freqs, type, volume, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    let t = t0;
    osc.frequency.setValueAtTime(freqs[0][0], t);
    for (const [f, dur] of freqs) {
      t += dur;
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f), t);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t + 0.1);
  }

  jump() {
    this.tone([[280, 0.09], [620, 0.08]], 'sine', 0.5);
  }

  slide() {
    this.tone([[500, 0.12], [180, 0.1]], 'triangle', 0.3);
  }

  dash() {
    this.tone([[300, 0.06], [900, 0.1]], 'sawtooth', 0.25);
  }

  corn() {
    this.tone([[880, 0.05], [1320, 0.07]], 'sine', 0.45);
  }

  feather() {
    this.tone([[660, 0.06], [990, 0.06], [1320, 0.09]], 'sine', 0.5);
  }

  heart() {
    this.tone([[523, 0.08], [784, 0.12]], 'triangle', 0.5);
  }

  // The turkey's own gobble: two low square honks.
  gobble() {
    this.tone([[180, 0.07], [120, 0.07]], 'square', 0.35);
    this.tone([[200, 0.07], [130, 0.08]], 'square', 0.3, 0.14);
  }

  hide() {
    this.tone([[400, 0.1], [240, 0.14]], 'sine', 0.35);
  }

  hurt() {
    this.tone([[220, 0.12], [110, 0.18]], 'sawtooth', 0.5);
  }

  spotted() {
    this.tone([[1200, 0.05], [1200, 0.05]], 'square', 0.3);
    this.tone([[1200, 0.05], [1200, 0.05]], 'square', 0.3, 0.09);
  }

  stageClear() {
    this.tone([[523, 0.09], [659, 0.09], [784, 0.14]], 'triangle', 0.5);
  }

  caught() {
    // A sad little descending trombone.
    this.tone([[392, 0.22], [370, 0.22], [349, 0.22], [311, 0.4]], 'sawtooth', 0.4);
  }

  escaped() {
    // A happy little fanfare.
    this.tone([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]], 'triangle', 0.55);
    this.tone([[1047, 0.1], [1319, 0.18]], 'sine', 0.35, 0.42);
  }
}
