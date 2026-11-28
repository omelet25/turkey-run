// audio.js — small synthesized sound effects with WebAudio.
// No audio files: every effect is a short oscillator / noise burst shaped
// by an envelope. The context is created lazily on the first user gesture,
// which keeps the browser autoplay policy happy.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noise(seconds, volume, delay = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + delay;
    const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    jump() {
      tone(420, 880, 0.14, 'square', 0.06);
    },
    duck() {
      tone(300, 160, 0.09, 'square', 0.04);
    },
    corn() {
      tone(980, 1320, 0.09, 'sine', 0.09);
      tone(1320, 1760, 0.12, 'sine', 0.07, 0.06);
    },
    hurt() {
      noise(0.18, 0.16);
      tone(220, 70, 0.22, 'sawtooth', 0.1);
    },
    spotted() {
      tone(1180, 1180, 0.09, 'square', 0.08);
      tone(1180, 1180, 0.12, 'square', 0.08, 0.13);
    },
    nearMiss() {
      tone(700, 1250, 0.1, 'triangle', 0.07);
    },
    stageUp() {
      tone(523, 523, 0.1, 'triangle', 0.08);
      tone(659, 659, 0.1, 'triangle', 0.08, 0.1);
      tone(784, 1046, 0.16, 'triangle', 0.09, 0.2);
    },
    caught() {
      tone(392, 392, 0.16, 'triangle', 0.1);
      tone(370, 370, 0.16, 'triangle', 0.1, 0.18);
      tone(349, 349, 0.16, 'triangle', 0.1, 0.36);
      tone(311, 233, 0.4, 'triangle', 0.11, 0.54);
    },
    escaped() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.09, i * 0.11));
    },
    setMuted(value) {
      muted = value;
    },
  };
}
