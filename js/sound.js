/* Best Practice - synthesized interface sound. No audio files, WebAudio only.
   Everything is short, quiet and mechanical: a instrument panel, not a game. */

var BPSound = (function () {
  'use strict';

  var STORAGE_KEY = 'bp-bradley-sound';
  var MASTER = 0.16;

  var ctx = null;
  var master = null;
  var enabled = true;
  var lastHover = 0;

  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'off') enabled = false;
  } catch (e) { /* private mode */ }

  function ensureCtx() {
    if (!enabled) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = MASTER;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* one plucked partial */
  function tone(opts) {
    var c = ensureCtx();
    if (!c) return;
    var t0 = c.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.12;

    var osc = c.createOscillator();
    osc.type = opts.type || 'triangle';
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);

    var gain = c.createGain();
    var peak = opts.gain === undefined ? 0.5 : opts.gain;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.012, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = opts.cutoff || 4200;
    filter.Q.value = 0.7;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /* filtered noise burst: mechanical click, drawer, sweep */
  function noise(opts) {
    var c = ensureCtx();
    if (!c) return;
    var t0 = c.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.09;

    var frames = Math.max(1, Math.floor(c.sampleRate * dur));
    var buffer = c.createBuffer(1, frames, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }

    var src = c.createBufferSource();
    src.buffer = buffer;

    var filter = c.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1400, t0);
    if (opts.to) filter.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
    filter.Q.value = opts.q === undefined ? 1.4 : opts.q;

    var gain = c.createGain();
    var peak = opts.gain === undefined ? 0.3 : opts.gain;
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  var voices = {
    /* very quiet cursor tick, throttled by the caller */
    hover: function () {
      noise({ freq: 2600, dur: 0.03, gain: 0.075, q: 2.2 });
    },
    /* mechanical detent: moving between stages */
    tick: function () {
      noise({ freq: 1800, dur: 0.045, gain: 0.2, q: 1.8 });
      tone({ freq: 520, dur: 0.09, gain: 0.14, type: 'triangle', cutoff: 2400 });
    },
    /* an answer is picked */
    select: function () {
      tone({ freq: 659.25, dur: 0.1, gain: 0.22, type: 'triangle' });
      tone({ freq: 987.77, dur: 0.14, gain: 0.12, type: 'sine', delay: 0.045 });
    },
    /* stage opens */
    stage: function () {
      tone({ freq: 392, dur: 0.16, gain: 0.18, type: 'triangle', cutoff: 2600 });
      tone({ freq: 587.33, dur: 0.2, gain: 0.1, type: 'sine', delay: 0.05 });
      noise({ freq: 900, dur: 0.06, gain: 0.1, q: 1.1 });
    },
    /* a panel or the test opens */
    open: function () {
      noise({ freq: 420, to: 2400, dur: 0.22, gain: 0.16, q: 0.9 });
      tone({ freq: 329.63, to: 493.88, dur: 0.22, gain: 0.14, type: 'sine' });
    },
    close: function () {
      noise({ freq: 2200, to: 380, dur: 0.18, gain: 0.14, q: 0.9 });
      tone({ freq: 392, to: 261.63, dur: 0.18, gain: 0.12, type: 'sine' });
    },
    /* toggles */
    toggleOn: function () {
      tone({ freq: 587.33, dur: 0.08, gain: 0.16, type: 'triangle' });
      tone({ freq: 880, dur: 0.1, gain: 0.1, type: 'sine', delay: 0.04 });
    },
    toggleOff: function () {
      tone({ freq: 440, dur: 0.08, gain: 0.14, type: 'triangle' });
      tone({ freq: 293.66, dur: 0.11, gain: 0.09, type: 'sine', delay: 0.04 });
    },
    /* result screen */
    success: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone({ freq: f, dur: 0.26, gain: 0.14 - i * 0.015, type: 'triangle', delay: i * 0.075, cutoff: 5200 });
      });
    },
    /* something is missing */
    warn: function () {
      tone({ freq: 233.08, dur: 0.1, gain: 0.16, type: 'square', cutoff: 1200 });
      tone({ freq: 196, dur: 0.14, gain: 0.12, type: 'square', delay: 0.09, cutoff: 1100 });
    }
  };

  function play(name) {
    if (!enabled) return;
    var voice = voices[name];
    if (!voice) return;
    if (name === 'hover') {
      var now = Date.now();
      if (now - lastHover < 90) return;
      lastHover = now;
    }
    try { voice(); } catch (e) { /* audio unavailable */ }
  }

  function setEnabled(next) {
    enabled = !!next;
    try { localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off'); } catch (e) { /* private mode */ }
    if (enabled) {
      ensureCtx();
      play('toggleOn');
    } else if (ctx) {
      /* a short farewell has to bypass the flag */
      enabled = true;
      play('toggleOff');
      enabled = false;
    }
    return enabled;
  }

  return {
    play: play,
    isEnabled: function () { return enabled; },
    setEnabled: setEnabled,
    toggle: function () { return setEnabled(!enabled); },
    warmUp: function () { ensureCtx(); }
  };
})();
