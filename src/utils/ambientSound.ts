class StudioAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private isPlaying = false;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.isPlaying || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.045, this.ctx.currentTime + 1.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, this.ctx.currentTime);
      filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

      filter.connect(master);
      master.connect(this.ctx.destination);

      // Warm editorial drone chord: C2, G2, Eb3, Bb3
      const freqs = [65.41, 98.0, 155.56, 233.08];
      const created: OscillatorNode[] = [];

      freqs.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.detune.setValueAtTime((i - 1.5) * 3.5, this.ctx.currentTime);
        voiceGain.gain.setValueAtTime(0.25 / freqs.length, this.ctx.currentTime);

        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start();
        created.push(osc);
      });

      this.masterGain = master;
      this.oscillators = created;
      this.isPlaying = true;
    } catch {
      this.isPlaying = false;
    }
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) {
      this.isPlaying = false;
      return;
    }

    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      const toStop = [...this.oscillators];
      setTimeout(() => {
        toStop.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // ignore already stopped oscillator
          }
        });
      }, 500);
    } catch {
      // ignore cleanup errors
    }

    this.oscillators = [];
    this.isPlaying = false;
  }
}

export const ambientEngine = new StudioAmbientEngine();
