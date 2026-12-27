// Web Audio API Sound Synthesizer for Bao Family Panda Game

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmOscillator = null;
    this.bgmPlaying = false;
    this.bgmInterval = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleSound() {
    this.muted = !this.muted;
    if (this.muted && this.bgmPlaying) {
      this.stopBGM();
    }
    return !this.muted;
  }

  // Play a soft pleasant tone
  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }

  // Panda Eating Bamboo Crunch
  playEating() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        this.playTone(300 + Math.random() * 200, 'triangle', 0.08, 0.12);
      }, i * 120);
    }
  }

  // Panda Petting / Squeak sound
  playPet() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.2); // A5

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Water Grooming / Splash sound
  playShower() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        this.playTone(600 + Math.random() * 400, 'sine', 0.05, 0.08);
      }, i * 80);
    }
  }

  // Level Up / Fanfare Sound
  playLevelUp() {
    if (this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.25, 0.15);
      }, idx * 100);
    });
  }

  // Coin Catch Sound
  playCoin() {
    if (this.muted) return;
    this.playTone(987.77, 'sine', 0.1, 0.12); // B5
    setTimeout(() => this.playTone(1318.51, 'sine', 0.15, 0.12), 80); // E6
  }

  // Hurt / Dodge sound
  playHurt() {
    if (this.muted) return;
    this.playTone(180, 'sawtooth', 0.2, 0.15);
  }

  // Ambient Soft Background Melody (Pentatonic Bamboo Tune)
  startBGM() {
    if (this.bgmPlaying || this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    this.bgmPlaying = true;
    const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C, D, E, G, A, C
    let step = 0;

    this.bgmInterval = setInterval(() => {
      if (!this.bgmPlaying || this.muted) return;
      const note = notes[Math.floor(Math.random() * notes.length)];
      this.playTone(note, 'sine', 0.4, 0.03);
      step++;
    }, 1600);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const soundMgr = new SoundManager();
