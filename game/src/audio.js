// audio.js — WebAudio synth sounds only: no audio files, no network. Every sound
// is a tiny oscillator/noise envelope built on first user gesture (browsers block
// audio before interaction, so the context is created lazily and resumed on input).
export function createAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(c.currentTime + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    const c = ensure();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = c.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(280, 0.16, 'square', 0.25, 620); },
    confirm() { tone(660, 0.08, 'triangle', 0.25); setTimeout(() => tone(990, 0.1, 'triangle', 0.25), 80); },
    dash() { noise(0.18, 0.5, 1800); tone(180, 0.14, 'sawtooth', 0.18, 90); },
    corn() { tone(880, 0.09, 'sine', 0.3); setTimeout(() => tone(1320, 0.12, 'sine', 0.3), 70); },
    hit() { noise(0.3, 0.7, 900); tone(140, 0.35, 'sawtooth', 0.35, 55); },
    nearMiss() { tone(1200, 0.08, 'sine', 0.2, 1800); },
    stage() { tone(523, 0.12, 'triangle', 0.3); setTimeout(() => tone(659, 0.12, 'triangle', 0.3), 110); setTimeout(() => tone(784, 0.2, 'triangle', 0.3), 220); },
    escape() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.32), i * 130)); },
    caught() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sawtooth', 0.25), i * 160)); },
    knife() { noise(0.22, 0.45, 3200); },
    pot() { tone(220, 0.2, 'square', 0.2, 110); },
  };
}
