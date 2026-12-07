/**
 * Sintetizador de efectos de sonido con Web Audio API (sin dependencias externas).
 */
export function createSoundEngine() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0, endFreq = null) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignorar errores de reproducción si el navegador bloquea audio
    }
  }

  function playStart() {
    playTone(392, 0.11, 'triangle', 0.14, 0);
    playTone(523.25, 0.15, 'triangle', 0.15, 0.09);
  }

  function playCatch(streak = 1) {
    const boost = Math.min(streak - 1, 8) * 28;
    playTone(520 + boost, 0.11, 'triangle', 0.15, 0, 680 + boost);
    playTone(780 + boost, 0.14, 'sine', 0.12, 0.055);
  }

  function playMiss(points = 10) {
    const severity = Math.min(1, points / 25);
    const lowFreq = 160 - severity * 45;
    playTone(lowFreq, 0.22, 'sawtooth', 0.13 + severity * 0.05, 0, 65);
    playTone(lowFreq * 0.78, 0.2, 'square', 0.08, 0.04, 52);
  }

  function playGameOver() {
    playTone(330, 0.16, 'sawtooth', 0.12, 0, 280);
    playTone(260, 0.18, 'sawtooth', 0.12, 0.15, 210);
    playTone(175, 0.36, 'triangle', 0.16, 0.32, 95);
  }

  function playDogBark() {
    playTone(240, 0.08, 'sawtooth', 0.13, 0, 340);
    playTone(280, 0.1, 'sawtooth', 0.11, 0.09, 170);
  }

  function playDogScare() {
    playTone(620, 0.12, 'triangle', 0.14, 0, 960);
    playTone(840, 0.16, 'sine', 0.12, 0.08, 420);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    playStart,
    playCatch,
    playMiss,
    playGameOver,
    playDogBark,
    playDogScare,
    toggleMute,
    isMuted,
  };
}
