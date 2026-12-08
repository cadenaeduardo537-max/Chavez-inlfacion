import type { MusicId } from './types';

class ChiptuneAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private currentTrack: MusicId = 'joropo';
  private loopTimer: number | null = null;
  private step = 0;
  private musicActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop();
    } else if (this.musicActive) {
      this.startMusicLoop(this.currentTrack);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setTrack(track: MusicId) {
    this.currentTrack = track;
    if (this.musicActive && !this.muted) {
      this.startMusicLoop(track);
    }
  }

  public startMusic(track: MusicId) {
    this.currentTrack = track;
    this.musicActive = true;
    if (!this.muted) {
      this.startMusicLoop(track);
    }
  }

  public stopMusic() {
    this.musicActive = false;
    this.stopMusicLoop();
  }

  private stopMusicLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideToFreq?: number,
    delay = 0
  ) {
    if (this.muted || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, highpass = 2400) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  public playClick() {
    this.playTone(620, 0.055, 'square', 0.05, 840);
  }

  public playJump() {
    this.playTone(260, 0.14, 'square', 0.08, 640);
  }

  public playDuck() {
    this.playTone(210, 0.07, 'triangle', 0.06, 130);
  }

  public playCollect(isArepa: boolean) {
    if (isArepa) {
      this.playTone(523.25, 0.08, 'square', 0.08);
      this.playTone(659.25, 0.08, 'square', 0.08, undefined, 0.06);
      this.playTone(783.99, 0.14, 'square', 0.08, undefined, 0.12);
    } else {
      this.playTone(740, 0.07, 'square', 0.07);
      this.playTone(987.77, 0.12, 'square', 0.07, undefined, 0.055);
    }
  }

  public playMilestone() {
    this.playTone(440, 0.08, 'square', 0.08);
    this.playTone(554.37, 0.08, 'square', 0.08, undefined, 0.08);
    this.playTone(659.25, 0.09, 'square', 0.08, undefined, 0.16);
    this.playTone(880, 0.2, 'square', 0.09, undefined, 0.24);
  }

  public playCrash() {
    this.playNoise(0.24, 0.16, 400);
    this.playTone(240, 0.22, 'sawtooth', 0.11, 55);
    this.playTone(150, 0.3, 'square', 0.09, 45, 0.08);
  }

  private startMusicLoop(track: MusicId) {
    this.stopMusicLoop();
    if (track === 'none' || this.muted) return;

    this.step = 0;

    // 6/8 Joropo arpeggio (D minor / A7)
    const joropoLead = [
      587.33, 440.0, 349.23, 587.33, 440.0, 349.23,
      659.25, 523.25, 440.0, 659.25, 523.25, 440.0,
      698.46, 587.33, 440.0, 698.46, 587.33, 440.0,
      659.25, 554.37, 440.0, 554.37, 659.25, 880.0,
    ];
    const joropoBass = [
      146.83, 0, 0, 110.0, 0, 0,
      130.81, 0, 0, 98.0, 0, 0,
      116.54, 0, 0, 146.83, 0, 0,
      110.0, 0, 110.0, 138.59, 0, 110.0,
    ];

    // Salsa montuno & tumbao
    const salsaLead = [
      523.25, 0, 659.25, 783.99, 0, 659.25, 587.33, 0,
      587.33, 0, 698.46, 880.0, 0, 783.99, 659.25, 0,
      523.25, 659.25, 783.99, 0, 880.0, 0, 783.99, 659.25,
      587.33, 0, 493.88, 587.33, 659.25, 0, 523.25, 0,
    ];
    const salsaBass = [
      130.81, 0, 0, 196.0, 0, 0, 174.61, 0,
      146.83, 0, 0, 196.0, 0, 0, 164.81, 0,
      130.81, 0, 0, 196.0, 0, 0, 174.61, 0,
      196.0, 0, 146.83, 0, 130.81, 0, 98.0, 0,
    ];

    // Festive Gaita Zuliana synth
    const gaitaLead = [
      392.0, 493.88, 587.33, 587.33, 659.25, 587.33, 493.88, 392.0,
      440.0, 523.25, 659.25, 659.25, 587.33, 523.25, 440.0, 0,
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 523.25, 493.88,
      440.0, 493.88, 523.25, 587.33, 493.88, 0, 392.0, 0,
    ];
    const gaitaBass = [
      196.0, 0, 146.83, 0, 196.0, 0, 146.83, 0,
      174.61, 0, 130.81, 0, 146.83, 0, 110.0, 0,
      196.0, 0, 146.83, 0, 130.81, 0, 196.0, 0,
      146.83, 0, 196.0, 0, 196.0, 0, 146.83, 0,
    ];

    const intervalMs = track === 'joropo' ? 125 : track === 'salsa' ? 140 : 145;

    this.loopTimer = window.setInterval(() => {
      if (this.muted || !this.musicActive) return;

      if (track === 'joropo') {
        const idx = this.step % joropoLead.length;
        this.playTone(joropoLead[idx], 0.095, 'triangle', 0.045);
        if (joropoBass[idx] > 0) {
          this.playTone(joropoBass[idx], 0.14, 'square', 0.032);
        }
        if (this.step % 3 === 1 || this.step % 3 === 2) {
          this.playNoise(0.035, 0.02, 5200);
        }
      } else if (track === 'salsa') {
        const idx = this.step % salsaLead.length;
        if (salsaLead[idx] > 0) {
          this.playTone(salsaLead[idx], 0.11, 'square', 0.032);
        }
        if (salsaBass[idx] > 0) {
          this.playTone(salsaBass[idx], 0.15, 'triangle', 0.052);
        }
        // Clave 3-2 pattern on 16-step grid
        const claveStep = this.step % 16;
        if ([0, 3, 6, 10, 12].includes(claveStep)) {
          this.playTone(1350, 0.028, 'sine', 0.028);
        }
      } else if (track === 'gaita') {
        const idx = this.step % gaitaLead.length;
        if (gaitaLead[idx] > 0) {
          this.playTone(gaitaLead[idx], 0.11, 'square', 0.035);
        }
        if (gaitaBass[idx] > 0) {
          this.playTone(gaitaBass[idx], 0.13, 'triangle', 0.055, gaitaBass[idx] * 0.78);
        }
        if (this.step % 4 === 2) {
          this.playNoise(0.045, 0.025, 3600);
        }
      }

      this.step++;
    }, intervalMs);
  }
}

export const soundEngine = new ChiptuneAudioEngine();
