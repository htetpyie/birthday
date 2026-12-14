/**
 * Romantic Web Audio API music box & warm pad engine,
 * with seamless support for user-uploaded custom MP3 tracks.
 */
class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private isMuted = false;
  private loopTimer: number | null = null;
  private noteIndex = 0;

  private customAudio: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private customFileName: string | null = null;

  private voiceAudio: HTMLAudioElement | null = null;
  private voiceUrl: string | null = null;
  private voiceFileName: string | null = null;
  private isVoicePlaying = false;

  // Gentle romantic F major / D minor progression (frequencies in Hz)
  private readonly melody: Array<{ freq: number; bass?: number; dur: number }> = [
    { freq: 523.25, bass: 174.61, dur: 0.7 }, // C5 / F3
    { freq: 659.25, dur: 0.7 }, // E5
    { freq: 698.46, dur: 0.7 }, // F5
    { freq: 880.0, dur: 1.05 }, // A5
    { freq: 783.99, bass: 146.83, dur: 0.7 }, // G5 / D3
    { freq: 698.46, dur: 0.7 }, // F5
    { freq: 659.25, dur: 0.7 }, // E5
    { freq: 587.33, dur: 1.05 }, // D5
    { freq: 523.25, bass: 116.54, dur: 0.7 }, // C5 / Bb2
    { freq: 587.33, dur: 0.7 }, // D5
    { freq: 698.46, dur: 0.7 }, // F5
    { freq: 783.99, dur: 1.05 }, // G5
    { freq: 659.25, bass: 130.81, dur: 0.7 }, // E5 / C3
    { freq: 587.33, dur: 0.7 }, // D5
    { freq: 523.25, dur: 1.4 }, // C5
    { freq: 440.0, dur: 0.7 }, // A4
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

    // Soft music-box bell tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(step.freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + step.dur * 1.9);

    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + step.dur * 2);

    // Subtle shimmer overtone
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(step.freq * 2, now);
    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + step.dur * 1.2);
    overtone.connect(overtoneGain);
    overtoneGain.connect(master);
    overtone.start(now);
    overtone.stop(now + step.dur * 1.3);

    // Warm bass pad on chord changes
    if (step.bass) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(step.bass, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.16, now + 0.35);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      bassOsc.connect(bassGain);
      bassGain.connect(master);
      bassOsc.start(now);
      bassOsc.stop(now + 2.9);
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

  public getCustomFileName(): string | null {
    return this.customFileName;
  }

  public loadCustomMp3(file: File): string {
    this.stopSynth();
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
    }
    const url = URL.createObjectURL(file);
    this.customUrl = url;
    this.customFileName = file.name;

    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.65;
    audio.muted = this.isMuted;
    this.customAudio = audio;

    if (this.isPlaying) {
      void audio.play().catch(() => {});
    }
    return file.name;
  }

  public loadVoiceNote(file: File, onEnded?: () => void): string {
    if (this.voiceAudio) {
      this.voiceAudio.pause();
    }
    if (this.voiceUrl) {
      URL.revokeObjectURL(this.voiceUrl);
    }
    const url = URL.createObjectURL(file);
    this.voiceUrl = url;
    this.voiceFileName = file.name;

    const audio = new Audio(url);
    audio.volume = 1;
    audio.onended = () => {
      this.isVoicePlaying = false;
      this.duckBackground(false);
      onEnded?.();
    };
    this.voiceAudio = audio;
    return file.name;
  }

  public getVoiceFileName(): string | null {
    return this.voiceFileName;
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
}

export const audioEngine = new RomanticAudioEngine();
