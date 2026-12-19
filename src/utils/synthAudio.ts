// Gentle built-in Web Audio API music-box / ambient lo-fi synthesizer
// Guarantees built-in tracks always play cleanly with zero external CORS or dead links.

type BuiltinKey = 'lotus-rain' | 'mint-musicbox' | 'evening-tea';

const MELODIES: Record<BuiltinKey, { notes: number[]; tempoMs: number; wave: OscillatorType; gain: number }> = {
  'lotus-rain': {
    // Soft pentatonic G major arpeggio
    notes: [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 329.63, 392.0, 493.88],
    tempoMs: 560,
    wave: 'sine',
    gain: 0.08,
  },
  'mint-musicbox': {
    // Bright C major music box
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 739.99, 880.0, 739.99, 523.25, 659.25, 783.99, 1046.5],
    tempoMs: 480,
    wave: 'triangle',
    gain: 0.065,
  },
  'evening-tea': {
    // Warm Fmaj7 chordal lullaby
    notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 493.88, 587.33, 493.88, 440.0, 349.23],
    tempoMs: 680,
    wave: 'sine',
    gain: 0.085,
  },
};

class SynthMusicPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private activeKey: BuiltinKey | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(key: string): void {
    const validKey: BuiltinKey =
      key === 'mint-musicbox' || key === 'evening-tea' ? key : 'lotus-rain';
    if (this.activeKey === validKey && this.timer !== null) return;
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.activeKey = validKey;
    const melody = MELODIES[validKey];
    this.step = 0;

    const triggerNote = () => {
      if (!this.ctx || !this.activeKey) return;
      const now = this.ctx.currentTime;
      const freq = melody.notes[this.step % melody.notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = melody.wave;
      osc.frequency.setValueAtTime(freq, now);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq / 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(melody.gain, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + melody.tempoMs / 1000 + 0.8);

      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.18, now);

      osc.connect(gain);
      sub.connect(subGain);
      subGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      sub.start(now);
      const stopAt = now + melody.tempoMs / 1000 + 0.9;
      osc.stop(stopAt);
      sub.stop(stopAt);
    };

    triggerNote();
    this.timer = window.setInterval(triggerNote, melody.tempoMs);
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.activeKey = null;
  }
}

export const synthMusicPlayer = new SynthMusicPlayer();
