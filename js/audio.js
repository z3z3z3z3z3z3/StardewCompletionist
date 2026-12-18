/* Audio feedback controller. State is injected so sound settings stay owned by the app. */
window.StardewWardrobeAudio = (() => {
  "use strict";
  function create(state) {
    let audioCtx = null;
    function playSfx(type) {
      if (!state.soundOn) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const t = audioCtx.currentTime;
        const tone = (freq1, freq2, dur, wave, gainVal, delay = 0) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(freq1, t + delay);
          if (freq2 !== freq1) osc.frequency.exponentialRampToValueAtTime(freq2, t + delay + dur);
          g.gain.setValueAtTime(gainVal, t + delay);
          g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(t + delay); osc.stop(t + delay + dur + 0.01);
        };
        if (type === "equip") tone(380, 540, 0.06, "triangle", 0.07);
        else if (type === "tab") tone(310, 230, 0.04, "sine", 0.045);
        else if (type === "step") tone(125, 78, 0.045, "triangle", 0.028);
        else if (type === "emote") { tone(520, 740, 0.07, "sine", 0.055); }
        else if (type === "sparkle") {
          [523, 659, 784, 1046].forEach((f, idx) => tone(f, f, 0.11, "triangle", 0.05, idx * 0.055));
        }
      } catch {}
    }
    return { playSfx };
  }
  return { create };
})();
