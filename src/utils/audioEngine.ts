/**
 * Romantic "Happy Birthday to You" Music-Box & Warm Pad Synthesizer (F Major, gentle 3/4 waltz),
 * with seamless support for user-uploaded custom MP3 tracks and personal Voice Notes.
 */
class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private loopTimer: number | null = null;
  private noteIndex = 0;

  private customAudio: HTMLAudioElement | null = null;
  private bundledBgmChecked = false;

  private voiceAudio: HTMLAudioElement | null = null;
  private isVoicePlaying = false;
  private hasBundledVoice = false;

  // Romantic slow music-box arrangement of "Happy Birthday to You" in F Major
  // (C5=523.25, D5=587.33, E5=659.25, F5=698.46, G5=783.99, A5=880.00, Bb5=932.33, C6=1046.50)
  // Warm bass pads: F3=174.61, C3=130.81, Bb2=116.54, A2=110.00, D3=146.83
  private readonly melody: Array<{
    freq: number;
    harmony?: number;
    bass?: number;
    dur: number;
  }> = [
    // "Hap-py Birth-day to you" (F -> C7)
    { freq: 523.25, dur: 0.42 }, // C5 (Hap-)
    { freq: 523.25, dur: 0.24 }, // C5 (-py)
    { freq: 587.33, harmony: 440.0, bass: 174.61, dur: 0.68 }, // D5 / F3 (Birth-)
    { freq: 523.25, harmony: 349.23, dur: 0.68 }, // C5 (-day)
    { freq: 698.46, harmony: 440.0, dur: 0.68 }, // F5 (to)
    { freq: 659.25, harmony: 392.0, bass: 130.81, dur: 1.32 }, // E5 / C3 (you)

    // "Hap-py Birth-day to you" (C7 -> F)
    { freq: 523.25, dur: 0.42 }, // C5 (Hap-)
    { freq: 523.25, dur: 0.24 }, // C5 (-py)
    { freq: 587.33, harmony: 392.0, bass: 130.81, dur: 0.68 }, // D5 / C3 (Birth-)
    { freq: 523.25, harmony: 329.63, dur: 0.68 }, // C5 (-day)
    { freq: 783.99, harmony: 523.25, dur: 0.68 }, // G5 (to)
    { freq: 698.46, harmony: 440.0, bass: 174.61, dur: 1.32 }, // F5 / F3 (you)

    // "Hap-py Birth-day dear Thiri..." (F -> Bb)
    { freq: 523.25, dur: 0.42 }, // C5 (Hap-)
    { freq: 523.25, dur: 0.24 }, // C5 (-py)
    { freq: 1046.5, harmony: 698.46, bass: 174.61, dur: 0.72 }, // C6 / F3 (Birth-)
    { freq: 880.0, harmony: 523.25, dur: 0.68 }, // A5 (-day)
    { freq: 698.46, harmony: 466.16, bass: 116.54, dur: 0.68 }, // F5 / Bb2 (dear)
    { freq: 659.25, harmony: 440.0, bass: 146.83, dur: 0.68 }, // E5 / D3 (The...)
    { freq: 587.33, harmony: 349.23, bass: 116.54, dur: 1.28 }, // D5 / Bb2 (...the lay)

    // "Hap-py Birth-day to you" (Bb -> F/C -> C7 -> F)
    { freq: 932.33, dur: 0.42 }, // Bb5 (Hap-)
    { freq: 932.33, dur: 0.24 }, // Bb5 (-py)
    { freq: 880.0, harmony: 523.25, bass: 174.61, dur: 0.72 }, // A5 / F3 (Birth-)
    { freq: 698.46, harmony: 440.0, dur: 0.68 }, // F5 (-day)
    { freq: 783.99, harmony: 523.25, bass: 130.81, dur: 0.72 }, // G5 / C3 (to)
    { freq: 698.46, harmony: 440.0, bass: 174.61, dur: 1.85 }, // F5 / F3 (you...)
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(): void {
    this.isPlaying = true;
    if (this.customAudio) {
      this.customAudio.muted = this.isMuted;
      void this.customAudio.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.loopTimer !== null) return;
    this.scheduleNextNote();
  }

  private scheduleNextNote(): void {
    if (!this.isPlaying || this.customAudio) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const step = this.melody[this.noteIndex % this.melody.length];
    this.noteIndex += 1;

    const now = ctx.currentTime;

    // Warm celesta / music-box lead tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(step.freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.95, step.dur * 2.1));

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + Math.max(1.0, step.dur * 2.2));

    // Gentle crystal music-box overtone
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(step.freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.6, step.dur * 1.25));
    overtone.connect(overtoneGain);
    overtoneGain.connect(master);
    overtone.start(now);
    overtone.stop(now + Math.max(0.65, step.dur * 1.3));

    // Soft romantic inner harmony note
    if (step.harmony) {
      const harmOsc = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harmOsc.type = 'sine';
      harmOsc.frequency.setValueAtTime(step.harmony, now);
      harmGain.gain.setValueAtTime(0.0001, now);
      harmGain.gain.exponentialRampToValueAtTime(0.095, now + 0.06);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      harmOsc.connect(harmGain);
      harmGain.connect(master);
      harmOsc.start(now);
      harmOsc.stop(now + 1.5);
    }

    // Lush warm bass pad on phrase chords
    if (step.bass) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(step.bass, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.15, now + 0.25);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bassOsc.connect(bassGain);
      bassGain.connect(master);
      bassOsc.start(now);
      bassOsc.stop(now + 2.5);
    }

    this.loopTimer = window.setTimeout(() => {
      this.loopTimer = null;
      this.scheduleNextNote();
    }, step.dur * 1000);
  }

  public stopSynth(): void {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.28, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.muted = this.isMuted;
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public async initBundledAudio(): Promise<{ hasVoice: boolean }> {
    if (!this.bundledBgmChecked) {
      this.bundledBgmChecked = true;
      try {
        const bgmRes = await fetch('/audio/bgm.mp3', { method: 'HEAD' });
        const bgmType = bgmRes.headers.get('content-type') || '';
        if (bgmRes.ok && !bgmType.includes('text/html')) {
          const audio = new Audio('/audio/bgm.mp3');
          audio.loop = true;
          audio.volume = 0.65;
          audio.muted = this.isMuted;
          this.customAudio = audio;
        }
      } catch {
        // Fall back to romantic Happy Birthday music-box synth
      }

      try {
        const voiceRes = await fetch('/audio/voice.mp3', { method: 'HEAD' });
        const voiceType = voiceRes.headers.get('content-type') || '';
        if (voiceRes.ok && !voiceType.includes('text/html')) {
          const voice = new Audio('/audio/voice.mp3');
          voice.volume = 1;
          this.voiceAudio = voice;
          this.hasBundledVoice = true;
        }
      } catch {
        this.hasBundledVoice = false;
      }
    }
    return { hasVoice: this.hasBundledVoice };
  }

  public hasVoiceNote(): boolean {
    return this.hasBundledVoice;
  }

  public onVoiceEnded(cb: () => void): void {
    if (!this.voiceAudio) return;
    this.voiceAudio.onended = () => {
      this.isVoicePlaying = false;
      this.duckBackground(false);
      cb();
    };
  }

  private duckBackground(duck: boolean): void {
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(duck ? 0.06 : 0.28, this.ctx.currentTime, 0.2);
    }
    if (this.customAudio) {
      this.customAudio.volume = duck ? 0.14 : 0.65;
    }
  }

  public toggleVoiceNote(): boolean {
    if (!this.voiceAudio) return false;
    if (this.isVoicePlaying) {
      this.voiceAudio.pause();
      this.isVoicePlaying = false;
      this.duckBackground(false);
    } else {
      this.voiceAudio.currentTime = 0;
      this.isVoicePlaying = true;
      this.duckBackground(true);
      void this.voiceAudio.play().catch(() => {
        this.isVoicePlaying = false;
        this.duckBackground(false);
      });
    }
    return this.isVoicePlaying;
  }

  public playSparkChime(pitchMultiplier = 1): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880 * pitchMultiplier, now);
    osc.frequency.exponentialRampToValueAtTime(1318.5 * pitchMultiplier, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  /** Soft golden Myanmar temple bell (ကြေးစည် / ခေါင်းလောင်း) harmonic shimmer */
  public playTempleBell(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const partials = [
      { freq: 528, amp: 0.22, decay: 2.2 },
      { freq: 1056, amp: 0.1, decay: 1.6 },
      { freq: 1589, amp: 0.055, decay: 1.1 },
    ];
    partials.forEach(({ freq, amp, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(amp, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  /** Gentle warm major-9th wish chord shimmer when the birthday candle is blown out */
  public playWishChord(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 659.25, 783.99]; // Fmaj9
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.85);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.9);
    });
  }

  /** Magical ascending harp glissando when untying the golden mystery present ribbon */
  public playHarpGlissando(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const notes = [523.25, 587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66, 1396.91];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }
}

export const audioEngine = new RomanticAudioEngine();
