/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Browser-Native Web Audio API 2D Anime Sound Effect Trigger System
 * Zero external audio assets — pure procedural synthesis for DBZ / Solo Leveling aesthetic.
 */

const SFX_STORAGE_KEY = 'appix_sfx_enabled_v1';
export const SFX_TOGGLED_EVENT = 'appix_sfx_toggled';

class AnimeSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(SFX_STORAGE_KEY);
        if (saved !== null) {
          this.enabled = saved === 'true';
        }
      } catch {
        this.enabled = true;
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(SFX_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage quota issues
      }
      window.dispatchEvent(new CustomEvent(SFX_TOGGLED_EVENT, { detail: { enabled: next } }));
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playPinToggle(true);
    }
    return next;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /**
   * 1. CORRECT MCQ ANSWER — Crisp DBZ Metallic Clash
   * Layered inharmonic metallic partials + high-Q bandpass clang + subtle bright ring.
   */
  public playMetallicClash(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.22, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      master.connect(ctx.destination);

      // Metallic blade/ki clash partials (inharmonic clang ratios)
      const freqs = [1180, 1790, 2640, 3520];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const partialGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.28);

        partialGain.gain.setValueAtTime(idx === 0 ? 0.42 : 0.22 / (idx + 0.4), now);
        partialGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24 + idx * 0.03);

        osc.connect(partialGain);
        partialGain.connect(master);
        osc.start(now);
        osc.stop(now + 0.34);
      });

      // Short metallic spark transient (bandpass-filtered white noise burst)
      const bufferSize = Math.floor(ctx.sampleRate * 0.08);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.Q.setValueAtTime(3.5, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.32, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(master);
      noise.start(now);
    } catch {
      // Audio failure must never interrupt study flow
    }
  }

  /**
   * 2. TRAP HIT (WRONG MCQ ANSWER) — Low-Frequency Dull Thud
   * Rapid pitch-dropping low sine sub-impact + muffled lowpass thump.
   */
  public playTrapHitThud(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Primary low-frequency dull body thud
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(118, now);
      subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.22);

      subGain.gain.setValueAtTime(0.36, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now);
      subOsc.stop(now + 0.28);

      // Dull muted secondary triangle punch through lowpass filter
      const bodyOsc = ctx.createOscillator();
      const lowpass = ctx.createBiquadFilter();
      const bodyGain = ctx.createGain();

      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(86, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(180, now);

      bodyGain.gain.setValueAtTime(0.24, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      bodyOsc.connect(lowpass);
      lowpass.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.2);
    } catch {
      // Safe no-op
    }
  }

  /**
   * 3. FULL BATTLE DAY COMPLETE / FLOOR CLEARED — Upbeat Heroic Anime Chime
   * Crisp ascending major-pentatonic chime arpeggio with sparkling bell overtone.
   */
  public playBattleDayChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // C5 -> E5 -> G5 -> A5 -> C6 heroic upbeat progression
      const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];

      notes.forEach((freq, idx) => {
        const startTime = now + idx * 0.085;
        const duration = idx === notes.length - 1 ? 0.55 : 0.26;

        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(freq * 2, startTime);

        const shimmerGain = ctx.createGain();
        shimmerGain.gain.setValueAtTime(0.08, startTime);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.7);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.18, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        shimmer.start(startTime);
        osc.stop(startTime + duration + 0.02);
        shimmer.stop(startTime + duration + 0.02);
      });
    } catch {
      // Safe no-op
    }
  }

  /** Subtle tactical guard / fold swoosh */
  public playDisciplinedFold(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // Safe no-op
    }
  }

  /** Subtle tactile star/pin click */
  public playPinToggle(pinned: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pinned ? 740 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(pinned ? 1120 : 360, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch {
      // Safe no-op
    }
  }
}

export const animeSoundFX = new AnimeSoundEngine();
