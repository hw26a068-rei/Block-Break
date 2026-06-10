/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  private isEnabled: boolean = true;
  private masterVolume: number = 0.5;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleSound(): boolean {
    this.isEnabled = !this.isEnabled;
    if (this.isEnabled) {
      this.init();
    }
    return this.isEnabled;
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  public setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  private createOscillator(
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    gainStart: number
  ) {
    if (!this.isEnabled) return;
    try {
      this.init();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, this.ctx.currentTime);
      
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + duration);
      }

      gainNode.gain.setValueAtTime(gainStart * this.masterVolume, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }

  public playPaddleHit() {
    this.createOscillator('triangle', 250, 220, 0.10, 0.35);
  }

  public playWallBounce() {
    this.createOscillator('sine', 520, 500, 0.05, 0.22);
  }

  public playBrickHit(maxHits: number = 1) {
    // Normal bricks emit crisp sound, harder bricks emit more metallic/solid sound
    const pitch = 220 + maxHits * 120;
    this.createOscillator('square', pitch, pitch, 0.08, 0.2);
  }

  public playBrickDestroy(isExploding: boolean = false) {
    if (isExploding) {
      // Big white noise / low rumbling pitch explosion
      this.createOscillator('sawtooth', 120, 20, 0.45, 0.5);
    } else {
      // Satisfying pop/tinkle sound
      this.createOscillator('sine', 580, 880, 0.12, 0.25);
    }
  }

  public playPowerUpSpawn() {
    // Cyber-synth sparkle
    this.createOscillator('sine', 600, 1200, 0.2, 0.15);
  }

  public playPowerUpCollect() {
    // Pleasant golden arpeggio (C Major chord quick play)
    if (!this.isEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        try {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gainNode = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
          gainNode.gain.setValueAtTime(0.15 * this.masterVolume, this.ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
          osc.connect(gainNode);
          gainNode.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + 0.25);
        } catch (_) {}
      }, idx * 60);
    });
  }

  public playShootLaser() {
    // Up-to-down sliding frequency for laser bolts
    this.createOscillator('sawtooth', 880, 220, 0.12, 0.25);
  }

  public playBallLost() {
    // Downwards mournful sound
    this.createOscillator('square', 300, 70, 0.4, 0.4);
  }

  public playStageClear() {
    // Victorious 8-bit fanfare
    if (!this.isEnabled) return;
    this.init();
    if (!this.ctx) return;

    const notes = [
      { f: 523.25, d: 100 }, // C5
      { f: 587.33, d: 100 }, // D5
      { f: 659.25, d: 100 }, // E5
      { f: 783.99, d: 150 }, // G5
      { f: 659.25, d: 100 }, // E5
      { f: 783.99, d: 350 }, // G5
    ];
    let timeAccumulator = 0;
    notes.forEach((note) => {
      setTimeout(() => {
        try {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gainNode = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(note.f, this.ctx.currentTime);
          gainNode.gain.setValueAtTime(0.2 * this.masterVolume, this.ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + note.d / 1000);
          osc.connect(gainNode);
          gainNode.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + note.d / 1000);
        } catch (_) {}
      }, timeAccumulator);
      timeAccumulator += note.d * 1.1;
    });
  }

  public playGameOver() {
    // Sad 8-bit doom sequence
    if (!this.isEnabled) return;
    this.init();
    if (!this.ctx) return;

    const notes = [
      { f: 392.00, d: 200 }, // G4
      { f: 369.99, d: 200 }, // F#4
      { f: 349.23, d: 200 }, // F4
      { f: 311.13, d: 400 }, // Eb4
    ];
    let timeAccumulator = 0;
    notes.forEach((note) => {
      setTimeout(() => {
        try {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gainNode = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(note.f, this.ctx.currentTime);
          gainNode.gain.setValueAtTime(0.25 * this.masterVolume, this.ctx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + note.d / 1000);
          osc.connect(gainNode);
          gainNode.connect(this.ctx.destination);
          osc.start();
          osc.stop(this.ctx.currentTime + note.d / 1000);
        } catch (_) {}
      }, timeAccumulator);
      timeAccumulator += note.d * 1.15;
    });
  }
}

export const audio = new AudioSynth();
