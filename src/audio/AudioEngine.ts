/**
 * VOLTFORGE CINEMATIC WEB AUDIO ENGINE
 * 
 * High-performance, 100% synthesized procedural soundscape.
 * Features:
 * - Master bus with brickwall limiter / compressor
 * - Sub-buses: Master, Ambient, Music, SFX, UI
 * - Scroll-velocity-reactive dynamic ambient drone & wind layer
 * - Procedural chord music layer (off by default)
 * - Scene-by-scene audio cues with pitch randomization & anti-fatigue throttling
 * - Autoplay compliant unlock with iOS Safari compatibility
 * - Visibility change detection (auto-fade on tab blur)
 */

class VoltAudioEngine {
  private ctx: AudioContext | null = null;
  private isUnlocked = false;
  private isInitialized = false;

  // Mixer Buses
  private masterGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private ambientBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private uiBus: GainNode | null = null;

  // Volumes & State
  private masterVolume = 0.6;
  private isMuted = true;
  private musicEnabled = false;

  // Ambient Drone Nodes
  private ambientPlaying = false;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneSub: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;

  // Wind / Air Whoosh Nodes
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  // Music Pad Nodes
  private musicOscs: OscillatorNode[] = [];
  private musicGain: GainNode | null = null;
  private currentMusicChapter = -1;

  // Scroll Reactive State
  private smoothedVelocity = 0;
  private lastScrollTime = 0;
  private rafId: number | null = null;
  private prefersReducedMotion = false;

  // Throttling maps
  private lastTriggerTimes: Record<string, number> = {};

  // Slider glide sound nodes
  private glideOsc: OscillatorNode | null = null;
  private glideGain: GainNode | null = null;

  // Hold-to-Charge nodes
  private chargeOsc: OscillatorNode | null = null;
  private chargeGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      // Page visibility handling
      document.addEventListener('visibilitychange', () => {
        this.handleVisibilityChange(!document.hidden);
      });
    }
  }

  /**
   * Initializes AudioContext & Node Graph on first user interaction
   */
  public init(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (!this.isInitialized && this.ctx) {
      this.setupMixer();
      this.isInitialized = true;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        this.isUnlocked = true;
      }).catch(() => {});
    } else {
      this.isUnlocked = true;
    }

    return this.ctx;
  }

  /**
   * Unlocks iOS Safari and mobile browser audio
   */
  public unlock(): void {
    const ctx = this.init();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Play 1 silent buffer frame to break mobile audio gate
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      this.isUnlocked = true;
    } catch {
      // Ignored
    }
  }

  /**
   * Sets up 5-bus mixer with Master Limiter
   */
  private setupMixer(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // Master Limiter / Compressor prevents any clipping or harsh digital spikes
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.setValueAtTime(-4, ctx.currentTime);
    this.limiter.knee.setValueAtTime(10, ctx.currentTime);
    this.limiter.ratio.setValueAtTime(12, ctx.currentTime);
    this.limiter.attack.setValueAtTime(0.003, ctx.currentTime);
    this.limiter.release.setValueAtTime(0.12, ctx.currentTime);
    this.limiter.connect(ctx.destination);

    // Master Bus
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, ctx.currentTime);
    this.masterGain.connect(this.limiter);

    // Ambient Bus
    this.ambientBus = ctx.createGain();
    this.ambientBus.gain.setValueAtTime(0.65, ctx.currentTime);
    this.ambientBus.connect(this.masterGain);

    // Music Bus
    this.musicBus = ctx.createGain();
    this.musicBus.gain.setValueAtTime(0.35, ctx.currentTime);
    this.musicBus.connect(this.masterGain);

    // SFX Bus
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.setValueAtTime(0.75, ctx.currentTime);
    this.sfxBus.connect(this.masterGain);

    // UI Bus
    this.uiBus = ctx.createGain();
    this.uiBus.gain.setValueAtTime(0.45, ctx.currentTime);
    this.uiBus.connect(this.masterGain);
  }

  public setSoundEnabled(enabled: boolean): void {
    this.isMuted = !enabled;
    if (enabled) {
      this.unlock();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.08);
      }
      this.startAmbient();
      if (this.musicEnabled) {
        this.startMusic();
      }
    } else {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      }
      this.stopAmbient();
      this.stopMusic();
    }
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (!this.isMuted && this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled && !this.isMuted) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private handleVisibilityChange(visible: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    if (visible && !this.isMuted) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.12);
      this.startAmbient();
    } else {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
  }

  // ==========================================
  // SCROLL-REACTIVE AMBIENT DRONE & WIND WHOOSH
  // ==========================================

  public startAmbient(): void {
    if (this.ambientPlaying || this.isMuted || !this.ctx || !this.ambientBus) return;
    const ctx = this.ctx;

    try {
      // 1. Dual Detuned Saw/Triangle Oscillators (Low resonant electric hum)
      this.droneOsc1 = ctx.createOscillator();
      this.droneOsc2 = ctx.createOscillator();
      this.droneSub = ctx.createOscillator();

      this.droneOsc1.type = 'sawtooth';
      this.droneOsc1.frequency.setValueAtTime(55, ctx.currentTime); // A1 note
      this.droneOsc1.detune.setValueAtTime(-6, ctx.currentTime);

      this.droneOsc2.type = 'triangle';
      this.droneOsc2.frequency.setValueAtTime(55, ctx.currentTime);
      this.droneOsc2.detune.setValueAtTime(6, ctx.currentTime);

      this.droneSub.type = 'sine';
      this.droneSub.frequency.setValueAtTime(27.5, ctx.currentTime); // A0 Sub-bass

      // Filter: 24dB resonant lowpass
      this.droneFilter = ctx.createBiquadFilter();
      this.droneFilter.type = 'lowpass';
      this.droneFilter.frequency.setValueAtTime(160, ctx.currentTime);
      this.droneFilter.Q.setValueAtTime(2.8, ctx.currentTime);

      this.droneGain = ctx.createGain();
      this.droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.2);

      this.droneOsc1.connect(this.droneFilter);
      this.droneOsc2.connect(this.droneFilter);
      this.droneSub.connect(this.droneGain);
      this.droneFilter.connect(this.droneGain);
      this.droneGain.connect(this.ambientBus);

      this.droneOsc1.start();
      this.droneOsc2.start();
      this.droneSub.start();

      // 2. Filtered Wind / Air noise buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }

      this.windSource = ctx.createBufferSource();
      this.windSource.buffer = noiseBuffer;
      this.windSource.loop = true;

      this.windFilter = ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.setValueAtTime(320, ctx.currentTime);
      this.windFilter.Q.setValueAtTime(1.5, ctx.currentTime);

      this.windGain = ctx.createGain();
      this.windGain.gain.setValueAtTime(0.001, ctx.currentTime);

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ambientBus);

      this.windSource.start();

      this.ambientPlaying = true;
      this.startScrollLoop();
    } catch {
      // Audio node failure fallback
    }
  }

  public stopAmbient(): void {
    if (!this.ambientPlaying) return;
    this.ambientPlaying = false;

    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    try {
      this.droneOsc1?.stop();
      this.droneOsc2?.stop();
      this.droneSub?.stop();
      this.windSource?.stop();

      this.droneOsc1?.disconnect();
      this.droneOsc2?.disconnect();
      this.droneSub?.disconnect();
      this.droneFilter?.disconnect();
      this.droneGain?.disconnect();

      this.windSource?.disconnect();
      this.windFilter?.disconnect();
      this.windGain?.disconnect();
    } catch {
      // Clean disconnect
    }

    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneSub = null;
    this.droneFilter = null;
    this.droneGain = null;
    this.windSource = null;
    this.windFilter = null;
    this.windGain = null;
  }

  /**
   * Smoothly updates ambient pad & wind based on scroll velocity
   */
  public updateScroll(velocity: number, direction: number): void {
    if (!this.ambientPlaying || this.isMuted) return;
    const now = performance.now();
    this.lastScrollTime = now;

    // Dampen if user prefers reduced motion
    const motionFactor = this.prefersReducedMotion ? 0.35 : 1.0;
    const targetVel = Math.min(Math.abs(velocity) * motionFactor, 8.0);
    this.smoothedVelocity += (targetVel - this.smoothedVelocity) * 0.15;

    if (!this.ctx || !this.droneFilter || !this.windGain || !this.windFilter || !this.droneGain) return;
    const ctx = this.ctx;

    // Filter Cutoff: opens up from 160Hz up to 980Hz when scrolling fast
    const baseFreq = 160;
    const dynamicFreq = baseFreq + this.smoothedVelocity * 105;
    this.droneFilter.frequency.setTargetAtTime(Math.min(1100, dynamicFreq), ctx.currentTime, 0.05);

    // Subtle pitch shift on speed
    const pitchOffset = Math.min(80, this.smoothedVelocity * 10);
    this.droneOsc1?.detune.setTargetAtTime(-6 + pitchOffset, ctx.currentTime, 0.08);
    this.droneOsc2?.detune.setTargetAtTime(6 + pitchOffset, ctx.currentTime, 0.08);

    // Wind Gain & Frequency based on scroll speed & direction
    const windTargetGain = Math.min(0.28, this.smoothedVelocity * 0.045);
    this.windGain.gain.setTargetAtTime(windTargetGain, ctx.currentTime, 0.06);

    const windFreq = 300 + (direction > 0 ? 120 : 0) + this.smoothedVelocity * 75;
    this.windFilter.frequency.setTargetAtTime(windFreq, ctx.currentTime, 0.06);

    // Ambient gain increases slightly when moving
    const droneGainTarget = 0.25 + Math.min(0.12, this.smoothedVelocity * 0.02);
    this.droneGain.gain.setTargetAtTime(droneGainTarget, ctx.currentTime, 0.08);
  }

  private startScrollLoop(): void {
    const loop = () => {
      if (!this.ambientPlaying) return;

      // Exponential decay back to calm when scrolling stops
      const elapsed = performance.now() - this.lastScrollTime;
      if (elapsed > 40 && this.smoothedVelocity > 0.005) {
        this.smoothedVelocity *= 0.88;
        if (this.ctx && this.droneFilter && this.windGain && this.droneGain) {
          const ct = this.ctx.currentTime;
          this.droneFilter.frequency.setTargetAtTime(160 + this.smoothedVelocity * 105, ct, 0.06);
          this.windGain.gain.setTargetAtTime(Math.min(0.25, this.smoothedVelocity * 0.04), ct, 0.06);
          this.droneGain.gain.setTargetAtTime(0.25 + this.smoothedVelocity * 0.02, ct, 0.06);
        }
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  // ==========================================
  // PROCEDURAL MUSIC CHORD LAYER (OPTIONAL)
  // ==========================================

  public startMusic(): void {
    if (!this.ctx || !this.musicBus || this.isMuted) return;
    this.setMusicChapter(0);
  }

  public stopMusic(): void {
    this.musicOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Safe disconnect
      }
    });
    this.musicOscs = [];
    this.musicGain?.disconnect();
    this.musicGain = null;
    this.currentMusicChapter = -1;
  }

  public setMusicChapter(chapter: number): void {
    if (!this.musicEnabled || this.isMuted || !this.ctx || !this.musicBus) return;
    if (this.currentMusicChapter === chapter) return;
    this.currentMusicChapter = chapter;
    const ctx = this.ctx;

    // Fades previous chord out gently
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.8);
      const oldGain = this.musicGain;
      const oldOscs = [...this.musicOscs];
      setTimeout(() => {
        oldOscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {}
        });
        oldGain.disconnect();
      }, 1200);
    }

    // Chord progressions for each chapter:
    // Chapter 0: Fm9 (F2: 87.31, C3: 130.81, Eb3: 155.56, G3: 196.00, Ab3: 207.65)
    // Chapter 1: Dbmaj9 (Db2: 69.30, Ab2: 103.83, C3: 130.81, Eb3: 155.56, F3: 174.61)
    // Chapter 2: Bbm9 (Bb1: 58.27, F2: 87.31, Ab2: 103.83, C3: 130.81, Db3: 138.59)
    const chordFrequencies: Record<number, number[]> = {
      0: [87.31, 130.81, 155.56, 196.00],
      1: [69.30, 103.83, 130.81, 174.61],
      2: [58.27, 87.31, 103.83, 138.59],
    };

    const freqs = chordFrequencies[chapter] || chordFrequencies[0];
    const newGain = ctx.createGain();
    newGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    newGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 2.0); // Gentle 2s attack

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);

    const newOscs: OscillatorNode[] = [];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 5, ctx.currentTime);
      osc.connect(filter);
      osc.start();
      newOscs.push(osc);
    });

    filter.connect(newGain);
    newGain.connect(this.musicBus);

    this.musicGain = newGain;
    this.musicOscs = newOscs;
  }

  // ==========================================
  // PROCEDURAL SOUND EFFECT GENERATORS (SFX & UI)
  // ==========================================

  private throttle(key: string, intervalMs: number): boolean {
    const now = performance.now();
    const last = this.lastTriggerTimes[key] || 0;
    if (now - last < intervalMs) return false;
    this.lastTriggerTimes[key] = now;
    return true;
  }

  private randomize(val: number, spread = 0.08): number {
    return val * (1 + (Math.random() * 2 - 1) * spread);
  }

  /**
   * Preloader 0-100 Electric charge sound that sweeps up in pitch
   */
  public playPreloaderCharge(progress: number): void {
    if (this.isMuted || !this.throttle('charge', 80)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const p = Math.max(0, Math.min(1, progress / 100));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      const startFreq = 80 + p * 380;
      osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(startFreq + 50, ctx.currentTime + 0.08);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(startFreq * 1.5, ctx.currentTime);
      filter.Q.setValueAtTime(4.0, ctx.currentTime);

      const amp = 0.08 + p * 0.12;
      gain.gain.setValueAtTime(amp, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
      osc.onended = () => {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    } catch {}
  }

  /**
   * Preloader slam impact + sub boom on 100%
   */
  public playPreloaderSlam(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      // Sub boom
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(140, ctx.currentTime);
      subOsc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 0.55);

      subGain.gain.setValueAtTime(0.65, ctx.currentTime);
      subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);

      subOsc.connect(subGain);
      subGain.connect(this.sfxBus);
      subOsc.start();
      subOsc.stop(ctx.currentTime + 0.65);

      // Heavy metallic strike transient
      const hitOsc = ctx.createOscillator();
      const hitGain = ctx.createGain();
      hitOsc.type = 'triangle';
      hitOsc.frequency.setValueAtTime(320, ctx.currentTime);
      hitOsc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.18);

      hitGain.gain.setValueAtTime(0.45, ctx.currentTime);
      hitGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      hitOsc.connect(hitGain);
      hitGain.connect(this.sfxBus);
      hitOsc.start();
      hitOsc.stop(ctx.currentTime + 0.22);
    } catch {}
  }

  /**
   * Hero quiet electric hum
   */
  public playHeroHum(): void {
    if (this.isMuted || !this.throttle('heroHum', 800)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, ctx.currentTime); // 60Hz hum

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {}
  }

  /**
   * Hero subtle electric crackle for lightning arcs
   */
  public playLightningCrackle(): void {
    if (this.isMuted || !this.throttle('crackle', 180)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() > 0.85 ? (Math.random() * 2 - 1) * 0.7 : 0;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(this.randomize(1800), ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      noise.start();
      noise.stop(ctx.currentTime + 0.06);
    } catch {}
  }

  /**
   * Shimmer chord when headline reveals
   */
  public playShimmer(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const freqs = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.03);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.03);
        gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + i * 0.03 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6 + i * 0.08);

        osc.connect(gain);
        gain.connect(this.sfxBus!);
        osc.start(ctx.currentTime + i * 0.03);
        osc.stop(ctx.currentTime + 0.6 + i * 0.08);
      });
    } catch {}
  }

  /**
   * Chapter Transition sound based on chapter type
   * 0: Strength (heavy deep sub drop)
   * 1: Power (sharp metallic strike overtone)
   * 2: Endurance (pulsing rhythmic bass)
   */
  public playChapterTransition(chapterIndex: number): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    this.setMusicChapter(chapterIndex);

    try {
      if (chapterIndex === 0) {
        // Strength: Deep heavy sub-bass strike
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(85, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.5);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, ctx.currentTime);

        gain.gain.setValueAtTime(0.45, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxBus);
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
      } else if (chapterIndex === 1) {
        // Power: Sharp metallic clang + overtone
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'square';
        osc1.frequency.setValueAtTime(this.randomize(440), ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.25);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(this.randomize(880), ctx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.35);

        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.sfxBus);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.38);
        osc2.stop(ctx.currentTime + 0.38);
      } else {
        // Endurance: Pulsing rhythmic dual hit
        for (let i = 0; i < 3; i++) {
          const t = ctx.currentTime + i * 0.12;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(110 - i * 15, t);
          osc.frequency.exponentialRampToValueAtTime(45, t + 0.1);

          gain.gain.setValueAtTime(0.35 - i * 0.08, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

          osc.connect(gain);
          gain.connect(this.sfxBus);
          osc.start(t);
          osc.stop(t + 0.11);
        }
      }
    } catch {}
  }

  /**
   * Tunnel: light strip rush doppler pass
   */
  public playTunnelPass(): void {
    if (this.isMuted || !this.throttle('tunnelPass', 120)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(this.randomize(350), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(this.randomize(160), ctx.currentTime + 0.16);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch {}
  }

  /**
   * Programs: soft tick as card changes
   */
  public playProgramCardTick(): void {
    if (this.isMuted || !this.throttle('progTick', 80)) return;
    const ctx = this.init();
    if (!ctx || !this.uiBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.randomize(920), ctx.currentTime);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.uiBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {}
  }

  /**
   * Programs: unique sound on hover per program type
   */
  public playProgramHover(type: string): void {
    if (this.isMuted || !this.throttle('progHover', 100)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const lower = type.toLowerCase();
      if (lower.includes('hiit')) {
        // Quick high-energy double pulse
        for (let i = 0; i < 2; i++) {
          const t = ctx.currentTime + i * 0.06;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(740 + i * 160, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

          osc.connect(gain);
          gain.connect(this.sfxBus);
          osc.start(t);
          osc.stop(t + 0.05);
        }
      } else if (lower.includes('yoga') || lower.includes('mobility')) {
        // Soft airy singing bowl sine tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, ctx.currentTime); // 528Hz Solfeggio tone

        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);

        osc.connect(gain);
        gain.connect(this.sfxBus);
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
      } else if (lower.includes('boxing')) {
        // Punch thud
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.14);

        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

        osc.connect(gain);
        gain.connect(this.sfxBus);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
      } else {
        // Metallic iron plate clink (Strength, CrossFit, etc.)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.09);

        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.sfxBus);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch {}
  }

  /**
   * Power Numbers: rapid mechanical tick during roll
   */
  public playMechanicalTick(): void {
    if (this.isMuted || !this.throttle('mechTick', 45)) return;
    const ctx = this.init();
    if (!ctx || !this.uiBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.randomize(1400, 0.12), ctx.currentTime);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.uiBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    } catch {}
  }

  /**
   * Power Numbers: bright ding + spark when counter finishes
   */
  public playStatComplete(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      // Bell Ding
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1318.5, ctx.currentTime); // E6

      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);

      // Spark
      this.playSpark();
    } catch {}
  }

  /**
   * Trainers: soft light-sweep swoosh on hover
   */
  public playLightSweep(): void {
    if (this.isMuted || !this.throttle('lightSweep', 140)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);
      filter.Q.setValueAtTime(1.8, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {}
  }

  /**
   * Transformations: continuous slider glide sound
   */
  public startSliderGlide(percent: number): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      if (!this.glideOsc) {
        this.glideOsc = ctx.createOscillator();
        this.glideGain = ctx.createGain();

        this.glideOsc.type = 'sine';
        const freq = 220 + (percent / 100) * 330; // 220Hz - 550Hz
        this.glideOsc.frequency.setValueAtTime(freq, ctx.currentTime);

        this.glideGain.gain.setValueAtTime(0.001, ctx.currentTime);
        this.glideGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.05);

        this.glideOsc.connect(this.glideGain);
        this.glideGain.connect(this.sfxBus);
        this.glideOsc.start();
      } else {
        const freq = 220 + (percent / 100) * 330;
        this.glideOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.03);
      }
    } catch {}
  }

  public stopSliderGlide(): void {
    if (!this.glideOsc || !this.glideGain || !this.ctx) return;
    try {
      this.glideGain.gain.setTargetAtTime(0.001, this.ctx.currentTime, 0.04);
      const osc = this.glideOsc;
      const gain = this.glideGain;
      setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch {}
      }, 80);
    } catch {}
    this.glideOsc = null;
    this.glideGain = null;
    this.playClick();
  }

  /**
   * Membership: subtle metallic hover on cards
   */
  public playMetallicHover(): void {
    if (this.isMuted || !this.throttle('metalHover', 120)) return;
    const ctx = this.init();
    if (!ctx || !this.uiBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.randomize(620), ctx.currentTime);

      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(this.uiBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {}
  }

  /**
   * Membership: stronger power-up sound for featured Elite tier
   */
  public playPowerUp(): void {
    if (this.isMuted || !this.throttle('powerUp', 150)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + 0.22);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, ctx.currentTime);

      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    } catch {}
  }

  /**
   * Final CTA: deep rising swell as camera pulls back
   */
  public playFinalSwell(): void {
    if (this.isMuted || !this.throttle('finalSwell', 2000)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(45, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
    } catch {}
  }

  /**
   * Hold to Charge: rising pitch and voltage swell
   */
  public startHoldCharge(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      if (this.chargeOsc) {
        try {
          this.chargeOsc.stop();
          this.chargeOsc.disconnect();
        } catch {}
      }

      this.chargeOsc = ctx.createOscillator();
      this.chargeGain = ctx.createGain();

      this.chargeOsc.type = 'sawtooth';
      this.chargeOsc.frequency.setValueAtTime(95, ctx.currentTime);
      this.chargeOsc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 1.6);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(280, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 1.6);

      this.chargeGain.gain.setValueAtTime(0.01, ctx.currentTime);
      this.chargeGain.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 1.6);

      this.chargeOsc.connect(filter);
      filter.connect(this.chargeGain);
      this.chargeGain.connect(this.sfxBus);

      this.chargeOsc.start();
    } catch {}
  }

  public stopHoldCharge(fired: boolean): void {
    if (this.chargeGain && this.ctx) {
      this.chargeGain.gain.setTargetAtTime(0.001, this.ctx.currentTime, 0.05);
      const osc = this.chargeOsc;
      const gain = this.chargeGain;
      setTimeout(() => {
        try {
          osc?.stop();
          osc?.disconnect();
          gain?.disconnect();
        } catch {}
      }, 70);
    }
    this.chargeOsc = null;
    this.chargeGain = null;

    if (fired) {
      this.playShockwaveBoom();
      this.playSpark();
    }
  }

  /**
   * Logo Easter Egg: screen-wide lightning bolt and thunder sound
   */
  public playThunderEasterEgg(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.9);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);

      gain.gain.setValueAtTime(0.55, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      osc.start();
      osc.stop(ctx.currentTime + 0.95);

      this.playSpark();
    } catch {}
  }

  /**
   * Final CTA: big shockwave boom on CTA click
   */
  public playShockwaveBoom(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(26, ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.65, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);

      this.playSpark();
    } catch {}
  }

  /**
   * Final CTA: clean two-tone confirmation chime on form submit
   */
  public playSuccessChime(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const notes = [659.25, 1046.5]; // E5, C6
      notes.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);

        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

        osc.connect(gain);
        gain.connect(this.sfxBus!);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    } catch {}
  }

  /**
   * Back to Top: upward whoosh with rising pitch ending in flash
   */
  public playBackToTopWhoosh(): void {
    if (this.isMuted) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.35);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, ctx.currentTime);
      filter.Q.setValueAtTime(2.0, ctx.currentTime);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      osc.start();
      osc.stop(ctx.currentTime + 0.38);

      setTimeout(() => {
        this.playSpark();
      }, 350);
    } catch {}
  }

  /**
   * Global soft tactile button click
   */
  public playClick(): void {
    if (this.isMuted || !this.throttle('click', 40)) return;
    const ctx = this.init();
    if (!ctx || !this.uiBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.randomize(820), ctx.currentTime);

      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(this.uiBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {}
  }

  /**
   * Global tiny hover tick
   */
  public playHoverTick(): void {
    if (this.isMuted || !this.throttle('hoverTick', 60)) return;
    const ctx = this.init();
    if (!ctx || !this.uiBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.randomize(1200, 0.1), ctx.currentTime);

      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.015);

      osc.connect(gain);
      gain.connect(this.uiBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.015);
    } catch {}
  }

  /**
   * Standard legacy cues for backwards compatibility
   */
  public playBassHit(): void {
    this.playPreloaderSlam();
  }

  public playSpark(): void {
    if (this.isMuted || !this.throttle('spark', 60)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(this.randomize(1450), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {}
  }

  public playWhoosh(): void {
    if (this.isMuted || !this.throttle('whoosh', 100)) return;
    const ctx = this.init();
    if (!ctx || !this.sfxBus) return;

    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(260, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.1);
      filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.22);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      noise.start();
      noise.stop(ctx.currentTime + 0.22);
    } catch {}
  }
}

// Export singleton engine
export const audioEngine = new VoltAudioEngine();

