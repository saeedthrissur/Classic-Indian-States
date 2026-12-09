class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;
  public musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    const ctx = this.getOrCreateContext();
    if (ctx && this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.muted = !enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.getOrCreateContext();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  private startMusicLoop() {
    if (typeof window === 'undefined' || !this.musicEnabled || this.musicTimer !== null) return;
    // Soft ambient pentatonic drone & calm pulse (C4-D4-E4-G4-A4 scale)
    const melody = [261.63, 329.63, 392.0, 293.66, 329.63, 440.0, 392.0, 261.63];

    const playMusicTick = () => {
      if (!this.musicEnabled || typeof document === 'undefined' || document.hidden) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const note = melody[this.musicStep % melody.length];
      this.musicStep++;

      // Warm soft pad note
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.6);

      // Gentle low bass root on every 4th beat
      if ((this.musicStep - 1) % 4 === 0) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(130.81, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.022, now + 0.5);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
        bass.connect(bGain);
        bGain.connect(ctx.destination);
        bass.start(now);
        bass.stop(now + 2.9);
      }
    };

    playMusicTick();
    this.musicTimer = window.setInterval(playMusicTick, 1650);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    if (this.muted) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDispatch(multiCount = 1) {
    const base = 360 + Math.min(multiCount, 5) * 35;
    this.playTone(base, base * 1.35, 0.09, 'triangle', 0.07);
  }

  playCapture(byPlayer: boolean) {
    if (byPlayer) {
      this.playTone(523.25, 659.25, 0.14, 'triangle', 0.09);
      this.playTone(783.99, 783.99, 0.18, 'sine', 0.07, 0.07);
    } else {
      this.playTone(220, 146.83, 0.18, 'sawtooth', 0.05);
    }
  }

  playBoost() {
    this.playTone(440, 880, 0.22, 'triangle', 0.08);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.26, 'triangle', 0.09, idx * 0.09);
    });
  }

  playDefeat() {
    const notes = [329.63, 293.66, 246.94, 196.0];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.28, 'sawtooth', 0.05, idx * 0.11);
    });
  }
}

export const soundFX = new SoundManager();
