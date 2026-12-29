// Lightweight Web Audio + Soundtrack manager for tactile book & film sounds.
// To use a custom background song, place an MP3 at: public/audio/soundtrack.mp3

class SoundscapeEngine {
  constructor() {
    this.ctx = null;
    this.bgmAudio = null;
    this.bgmEnabled = false;
    this.bgmDuckCount = 0;
    this.ambientNodes = null;
    this.bgmChecked = false;
    this.hasCustomBgm = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Soft paper rustle for book cover & page turns
  playPageTurn() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = 0.42;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  // Subtle 35mm projector gate click
  playProjectorTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.035);

    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.045);
  }

  // Warm celebration chord for the 50th surprise finale
  playCelebrationChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [261.63, 329.63, 392.0, 493.88, 587.33]; // Cmaj9 warm chord
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.075;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 2.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 2.3);
    });
  }

  // Start or resume background music (/audio/soundtrack.mp3)
  startSoundtrack() {
    this.bgmEnabled = true;
    this.ensureContext();

    if (!this.bgmAudio) {
      this.bgmAudio = new Audio('/audio/soundtrack.mp3');
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0;
      this.bgmAudio.addEventListener('ended', () => {
        if (this.bgmEnabled && this.bgmAudio) {
          this.bgmAudio.currentTime = 0;
          this.bgmAudio.play().catch(() => {});
        }
      });
    }
    this.bgmAudio.play().catch(() => {});
    this.rampBgmVolume(this.bgmDuckCount > 0 ? 0.08 : 0.38);
  }

  stopSoundtrack() {
    this.bgmEnabled = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
    this.stopAmbientPad();
  }

  toggleSoundtrack() {
    if (this.bgmEnabled) {
      this.stopSoundtrack();
      return false;
    }
    this.startSoundtrack();
    return true;
  }

  duckForVoiceNote(isDucking) {
    this.bgmDuckCount = Math.max(0, this.bgmDuckCount + (isDucking ? 1 : -1));
    if (!this.bgmEnabled) return;
    if (this.bgmAudio) {
      this.rampBgmVolume(this.bgmDuckCount > 0 ? 0.07 : 0.32);
    }
    if (this.ambientNodes && this.ctx) {
      const target = this.bgmDuckCount > 0 ? 0.008 : 0.028;
      this.ambientNodes.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }

  rampBgmVolume(target) {
    if (!this.bgmAudio) return;
    const step = () => {
      if (!this.bgmAudio) return;
      const diff = target - this.bgmAudio.volume;
      if (Math.abs(diff) < 0.015) {
        this.bgmAudio.volume = target;
        return;
      }
      this.bgmAudio.volume += diff * 0.14;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Gentle warm fallback pad if public/audio/soundtrack.mp3 is not added yet
  startAmbientPad() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientNodes) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.setTargetAtTime(this.bgmDuckCount > 0 ? 0.008 : 0.028, ctx.currentTime, 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    filter.connect(master);
    master.connect(ctx.destination);

    const freqs = [130.81, 196.0, 246.94, 329.63]; // Warm Cmaj7 pad
    const oscs = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    this.ambientNodes = { master, oscs };
  }

  stopAmbientPad() {
    if (!this.ambientNodes || !this.ctx) return;
    const { master, oscs } = this.ambientNodes;
    master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    window.setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
    }, 350);
    this.ambientNodes = null;
  }
}

export const soundscape = new SoundscapeEngine();
