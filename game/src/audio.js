// audio.js — every sound is synthesized with WebAudio, so the game ships no
// audio files and plays offline. A gobble is a fast falling sawtooth wobble;
// the rest are short blips. M toggles mute.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function gobble() {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    // Three quick descending chirps, like a turkey clearing its throat.
    [0, 0.09, 0.18].forEach((delay, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      const t = ac.currentTime + delay;
      osc.frequency.setValueAtTime(420 - i * 70, t);
      osc.frequency.exponentialRampToValueAtTime(180 - i * 30, t + 0.08);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  return {
    unlock: ensure,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(300, 0.12, 'sine', 0.15, 620);
    },
    dash() {
      tone(900, 0.1, 'square', 0.06, 300);
    },
    pickup() {
      tone(660, 0.08, 'sine', 0.14, 990);
      setTimeout(() => tone(990, 0.1, 'sine', 0.12, 1320), 60);
    },
    feather() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.12), i * 55));
    },
    stumble() {
      tone(160, 0.25, 'sawtooth', 0.2, 60);
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.16), i * 160));
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.15), i * 110));
    },
    gobble,
  };
}
