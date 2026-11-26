class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(520, 0.055, 'triangle', 0.07, 0, 360);
  }

  public playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.13, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.12, 0.16);
  }

  public playCombo(combo: number) {
    const base = Math.min(880, 440 + combo * 65);
    this.playTone(base, 0.11, 'triangle', 0.12, 0);
    this.playTone(base * 1.25, 0.13, 'triangle', 0.13, 0.07);
    this.playTone(base * 1.5, 0.22, 'sine', 0.14, 0.14);
  }

  public playWrong() {
    this.playTone(210, 0.18, 'sawtooth', 0.09, 0, 140);
    this.playTone(150, 0.26, 'sawtooth', 0.09, 0.12, 95);
  }

  public playFreeze() {
    this.playTone(1046.5, 0.15, 'sine', 0.09, 0);
    this.playTone(1318.5, 0.18, 'sine', 0.09, 0.07);
    this.playTone(1567.98, 0.28, 'triangle', 0.08, 0.14);
  }

  public playFiftyFifty() {
    this.playTone(440, 0.09, 'sine', 0.09, 0, 660);
    this.playTone(660, 0.12, 'sine', 0.09, 0.08, 880);
  }

  public playHint() {
    this.playTone(587.33, 0.12, 'sine', 0.1, 0);
    this.playTone(880, 0.2, 'sine', 0.1, 0.09);
  }

  public playTick() {
    this.playTone(880, 0.04, 'sine', 0.04, 0);
  }

  public playFlip() {
    this.playTone(360, 0.08, 'sine', 0.07, 0, 540);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.42 : 0.15, 'triangle', 0.14, idx * 0.11);
    });
  }

  public playDefeat() {
    const notes = [329.63, 293.66, 261.63, 196.0];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.45 : 0.18, 'sawtooth', 0.08, idx * 0.14);
    });
  }
}

export const soundEngine = new SoundEngine();
