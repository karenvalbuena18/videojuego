window.Tejedora = window.Tejedora || {};

Tejedora.Audio = {
  ctx: null,
  masterGain: null,
  musicGain: null,
  sfxGain: null,
  enabled: true,
  musicVolume: 0.28,
  sfxVolume: 0.45,
  _loopTimer: null,
  _step: 0,
  _started: false,

  // Gentle original pastoral melody (frequencies in Hz, F major / D minor cozy waltz)
  _melody: [
    349.23, 440.00, 523.25, 440.00, 587.33, 523.25, 440.00, 392.00,
    349.23, 392.00, 440.00, 349.23, 329.63, 293.66, 329.63, 0,
    440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00, 440.00,
    349.23, 329.63, 293.66, 349.23, 392.00, 440.00, 349.23, 0
  ],
  _bass: [
    174.61, 0, 220.00, 0, 146.83, 0, 196.00, 0,
    174.61, 0, 196.00, 0, 130.81, 0, 146.83, 0,
    220.00, 0, 261.63, 0, 196.00, 0, 174.61, 0,
    146.83, 0, 196.00, 0, 174.61, 0, 174.61, 0
  ],

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.musicGain.gain.value = this.enabled ? this.musicVolume : 0;
    this.sfxGain.gain.value = this.enabled ? this.sfxVolume : 0;

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  },

  unlockAndStart() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._started) {
      this._started = true;
      this._startMusicLoop();
    }
  },

  toggleMusic() {
    this.enabled = !this.enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.enabled ? this.musicVolume : 0, this.ctx.currentTime, 0.08);
      this.sfxGain.gain.setTargetAtTime(this.enabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.08);
    }
    return this.enabled;
  },

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain && this.ctx && this.enabled) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
    }
  },

  _startMusicLoop() {
    if (this._loopTimer) clearInterval(this._loopTimer);
    this._loopTimer = setInterval(() => {
      if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
      const idx = this._step % this._melody.length;
      const melFreq = this._melody[idx];
      const bassFreq = this._bass[idx];
      const isNight = Tejedora.State && Tejedora.State.timeMinutes >= 20 * 60;
      const tempoScale = isNight ? 0.88 : 1.0;

      if (melFreq > 0) {
        this._playTone(melFreq * tempoScale, 0.36, 'triangle', 0.14, this.musicGain);
      }
      if (bassFreq > 0) {
        this._playTone(bassFreq * tempoScale, 0.5, 'sine', 0.12, this.musicGain);
      }
      this._step++;
    }, 430);
  },

  _playTone(freq, dur, type, vol, destNode) {
    if (!this.ctx || !destNode) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(destNode);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  },

  playSfx(kind) {
    if (!this.enabled) return;
    this.unlockAndStart();
    if (!this.ctx || this.ctx.state !== 'running') return;

    switch (kind) {
      case 'coin':
        this._playTone(784, 0.09, 'square', 0.12, this.sfxGain);
        setTimeout(() => this._playTone(1046.5, 0.18, 'square', 0.12, this.sfxGain), 70);
        break;
      case 'shear':
        this._playTone(520, 0.06, 'triangle', 0.15, this.sfxGain);
        setTimeout(() => this._playTone(660, 0.08, 'triangle', 0.14, this.sfxGain), 65);
        break;
      case 'shake':
        this._playTone(150, 0.12, 'triangle', 0.22, this.sfxGain);
        setTimeout(() => this._playTone(220, 0.1, 'sine', 0.15, this.sfxGain), 60);
        break;
      case 'pickup':
        this._playTone(587.3, 0.08, 'sine', 0.18, this.sfxGain);
        setTimeout(() => this._playTone(784, 0.11, 'sine', 0.16, this.sfxGain), 55);
        break;
      case 'water':
        this._playTone(440, 0.09, 'sine', 0.14, this.sfxGain);
        setTimeout(() => this._playTone(554, 0.12, 'sine', 0.14, this.sfxGain), 70);
        break;
      case 'craft':
        [440, 554.37, 659.25].forEach((f, i) => {
          setTimeout(() => this._playTone(f, 0.14, 'triangle', 0.16, this.sfxGain), i * 80);
        });
        break;
      case 'levelup':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          setTimeout(() => this._playTone(f, 0.22, 'triangle', 0.18, this.sfxGain), i * 95);
        });
        break;
      case 'talk':
        this._playTone(480 + Math.random() * 80, 0.05, 'sine', 0.1, this.sfxGain);
        break;
      case 'sleep':
        [392, 349.23, 293.66].forEach((f, i) => {
          setTimeout(() => this._playTone(f, 0.35, 'sine', 0.14, this.sfxGain), i * 180);
        });
        break;
      case 'error':
        this._playTone(190, 0.14, 'sawtooth', 0.09, this.sfxGain);
        break;
    }
  }
};
