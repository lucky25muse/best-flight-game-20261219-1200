// Synthesised sound for SKYWARD (Web Audio, no audio files). Every cue is a couple of oscillators
// with a short envelope: a ring chime, a pickup blip, a crash thud, a victory flourish and a soft
// toggle for the mute key. Nothing plays until the first user gesture unlocks the context.

export function createAudio() {
  let context = null;
  let on = true;

  function ensure() {
    if (context === null) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone({ freq = 440, type = 'sine', dur = 0.2, gain = 0.15, slideTo = null, when = 0 }) {
    const ctx = ensure();
    if (!ctx || !on) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo != null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  return {
    unlock: () => {
      ensure();
    },
    toggle: () => {
      on = !on;
      if (on) tone({ freq: 660, type: 'sine', dur: 0.12, gain: 0.12 });
      return on;
    },
    isOn: () => on,
    ring: () => {
      tone({ freq: 880, type: 'triangle', dur: 0.18, gain: 0.16, slideTo: 1320 });
      tone({ freq: 1320, type: 'sine', dur: 0.22, gain: 0.09, when: 0.03 });
    },
    pickup: () => tone({ freq: 520, type: 'square', dur: 0.14, gain: 0.1, slideTo: 900 }),
    crash: () => {
      tone({ freq: 220, type: 'sawtooth', dur: 0.5, gain: 0.22, slideTo: 60 });
      tone({ freq: 90, type: 'sine', dur: 0.6, gain: 0.18 });
    },
    win: () => {
      [0, 0.12, 0.24, 0.4].forEach((when, i) => tone({ freq: [523, 659, 784, 1047][i], type: 'triangle', dur: 0.3, gain: 0.14, when }));
    },
    start: () => tone({ freq: 440, type: 'sine', dur: 0.25, gain: 0.12, slideTo: 720 }),
  };
}
