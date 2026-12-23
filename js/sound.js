/* sound.js — 音は WebAudio で その場で つくる(音の ファイルは つかわない) */
'use strict';
var SND = (function () {
  var ac = null, on = true;
  function ctx() {
    if (!on) return null;
    try {
      if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); }
      if (ac.state === 'suspended' && ac.resume) ac.resume();
    } catch (e) { return null; }
    return ac;
  }
  function tone(f, t0, dur, type, vol, f2) {
    var a = ctx(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
    } catch (e) {}
  }
  var P = {
    tap: function () { tone(880, 0, 0.06, 'triangle', 0.06); },
    pop: function () { tone(520, 0, 0.12, 'sine', 0.12, 1040); },
    eat: function () { tone(300, 0, 0.08, 'square', 0.05, 200); tone(320, 0.14, 0.08, 'square', 0.05, 210); tone(300, 0.28, 0.08, 'square', 0.05, 200); },
    happy: function () { tone(784, 0, 0.12, 'triangle', 0.09); tone(988, 0.1, 0.12, 'triangle', 0.09); tone(1319, 0.2, 0.2, 'triangle', 0.09); },
    coin: function () { tone(1320, 0, 0.07, 'square', 0.05); tone(1760, 0.07, 0.16, 'square', 0.05); },
    bad: function () { tone(220, 0, 0.25, 'sawtooth', 0.05, 140); },
    bubble: function () { for (var i = 0; i < 5; i++) tone(500 + Math.random() * 700, i * 0.07, 0.07, 'sine', 0.07, 900 + Math.random() * 600); },
    sweep: function () { tone(1800, 0, 0.18, 'triangle', 0.03, 600); },
    sleep: function () { tone(523, 0, 0.3, 'sine', 0.07); tone(392, 0.28, 0.4, 'sine', 0.07); },
    hatch: function () { tone(400, 0, 0.08, 'triangle', 0.08); tone(500, 0.1, 0.08, 'triangle', 0.08); [659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.3 + i * 0.1, 0.25, 'triangle', 0.09); }); },
    roll: function () { for (var i = 0; i < 10; i++) tone(300 + i * 40, i * 0.06, 0.05, 'square', 0.035); },
    rare: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.09, 0.22, 'triangle', 0.09); }); },
    level: function () { [659, 784, 988, 1319].forEach(function (f, i) { tone(f, i * 0.08, 0.2, 'square', 0.05); }); },
    miss: function () { tone(330, 0, 0.12, 'square', 0.05, 220); },
    get: function () { tone(988, 0, 0.06, 'sine', 0.1); tone(1480, 0.05, 0.1, 'sine', 0.1); },
    gero: function () { tone(260, 0, 0.35, 'sawtooth', 0.06, 70); tone(180, 0.3, 0.2, 'square', 0.04, 90); },
    onara: function () { for (var i = 0; i < 6; i++) tone(90 + Math.random() * 40, i * 0.05, 0.07, 'sawtooth', 0.06, 70); },
    kushami: function () { tone(600, 0, 0.18, 'triangle', 0.05, 900); tone(1600, 0.22, 0.12, 'sawtooth', 0.05, 300); },
    hon: function () { [1200, 900, 1500, 700, 1300].forEach(function (f, i) { tone(f, i * 0.05, 0.05, 'square', 0.035); }); },
    mib: function () { tone(660, 0, 0.35, 'sine', 0.08); tone(520, 0.38, 0.5, 'sine', 0.08); },
    ufo: function () { tone(400, 0, 0.5, 'sine', 0.06, 1200); }
  };
  return {
    play: function (n) { if (on && P[n]) try { P[n](); } catch (e) {} },
    setOn: function (v) { on = !!v; if (on) ctx(); },
    unlock: function () { ctx(); }
  };
})();
