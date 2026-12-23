/* =========================================================
   flowers v2 — Zero-Dependency Web Audio API Ambient Chimes
   ========================================================= */

window.FlowersAudio = (function () {
    let ctx = null;
    let enabled = false;

    // Dreamy pentatonic scale (C5, D5, E5, G5, A5, C6, D6)
    const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function playNote(freq, delaySec = 0, duration = 1.6, volume = 0.08) {
        if (!enabled) return;
        const audio = ensureContext();
        if (!audio) return;

        const now = audio.currentTime + delaySec;
        const osc = audio.createOscillator();
        const gain = audio.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(audio.destination);

        osc.start(now);
        osc.stop(now + duration + 0.05);
    }

    function playBloomChime() {
        if (!enabled) return;
        const seq = [0, 2, 3, 5, 6];
        seq.forEach((nIdx, i) => {
            playNote(NOTES[nIdx], i * 0.22, 1.8, 0.07);
        });
    }

    function playSparkleNote() {
        if (!enabled) return;
        const freq = NOTES[Math.floor(Math.random() * NOTES.length)];
        playNote(freq, 0, 0.9, 0.05);
    }

    function toggle() {
        enabled = !enabled;
        if (enabled) {
            ensureContext();
            playBloomChime();
        }
        return enabled;
    }

    function isEnabled() {
        return enabled;
    }

    return { toggle, isEnabled, playBloomChime, playSparkleNote };
})();
