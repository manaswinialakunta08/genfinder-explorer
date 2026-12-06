/**
 * Lightweight Web Audio API birthday chime synthesizer.
 * Plays an original gentle music-box melody with zero external audio assets.
 */
class BirthdayAudioPlayer {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timerIds = [];
    this.loopTimer = null;
  }

  playMelody() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    this.stop();
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.isPlaying = true;

    // Gentle celebratory birthday chime progression (Hz, duration in sec)
    const notes = [
      [261.63, 0.28], [261.63, 0.22], [293.66, 0.45], [261.63, 0.45], [349.23, 0.45], [329.63, 0.78],
      [261.63, 0.28], [261.63, 0.22], [293.66, 0.45], [261.63, 0.45], [392.00, 0.45], [349.23, 0.78],
      [261.63, 0.28], [261.63, 0.22], [523.25, 0.45], [440.00, 0.45], [349.23, 0.42], [329.63, 0.42], [293.66, 0.72],
      [466.16, 0.28], [466.16, 0.22], [440.00, 0.45], [349.23, 0.45], [392.00, 0.45], [349.23, 0.9],
    ];

    const schedulePass = () => {
      if (!this.isPlaying || !this.ctx) return;
      let offsetMs = 40;
      for (const [freq, dur] of notes) {
        const id = window.setTimeout(() => {
          if (!this.isPlaying || !this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.09, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.04);
        }, offsetMs);

        this.timerIds.push(id);
        offsetMs += dur * 1000;
      }

      this.loopTimer = window.setTimeout(schedulePass, offsetMs + 900);
    };

    schedulePass();
    return true;
  }

  stop() {
    this.isPlaying = false;
    for (const id of this.timerIds) {
      window.clearTimeout(id);
    }
    this.timerIds = [];
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

export const birthdayAudio = new BirthdayAudioPlayer();
