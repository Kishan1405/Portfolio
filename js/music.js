/* Generative lo-fi jazz, synthesised live with the Web Audio API (no audio files),
   plus tiny UI sound effects. */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, bus = null, noiseBuf = null;

  function ensure() {
    if (!AC) return null;
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    ctx = new AC();
    ctx.onstatechange = function () { if (window.Music && Music.onstate) Music.onstate(); };
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = .4; lp.connect(master);
    bus = lp;
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ------------------------------------------------------------ voices */
  function keys(m, t, dur, vel) {
    var g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
    var f = mtof(m) * (1 + (Math.random() - .5) * .002);
    o1.type = "sine"; o1.frequency.value = f;
    o2.type = "sine"; o2.frequency.value = f * 2; var g2 = ctx.createGain(); g2.gain.value = .18;
    o3.type = "triangle"; o3.frequency.value = f * 1.002; var g3 = ctx.createGain(); g3.gain.value = .12;
    o1.connect(g); o2.connect(g2).connect(g); o3.connect(g3).connect(g);
    g.connect(bus);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + .012);
    g.gain.exponentialRampToValueAtTime(vel * .35, t + .5);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    [o1, o2, o3].forEach(function (o) { o.start(t); o.stop(t + dur + .05); });
  }
  function bass(m, t, dur) {
    var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = "triangle"; o.frequency.value = mtof(m);
    f.type = "lowpass"; f.frequency.value = 500;
    o.connect(f).connect(g).connect(bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, type, freq, vol) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    s.connect(f).connect(g).connect(bus);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  function kick(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    o.connect(g).connect(bus);
    g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
    o.start(t); o.stop(t + .32);
  }

  /* ------------------------------------------------------------ song */
  // Fmaj9 . Dm9 . Gm9 . C13(b9-ish) : a lazy ii-V loop
  var CHORDS = [
    { root: 41, v: [57, 60, 64, 67] },
    { root: 38, v: [53, 57, 60, 64] },
    { root: 43, v: [53, 58, 62, 65] },
    { root: 36, v: [52, 58, 62, 69] }
  ];
  var SCALE = [65, 67, 69, 72, 74, 77, 79];
  var BPM = 74, beat = 60 / BPM, swing = .62;
  var playing = false, nextT = 0, step = 0, timer = 0, crackle = null;

  function schedule() {
    while (nextT < ctx.currentTime + .15) {
      var bar = Math.floor(step / 8) % CHORDS.length, s8 = step % 8, ch = CHORDS[bar];
      var t = nextT + (s8 % 2 ? (swing - .5) * beat : 0) + (Math.random() - .5) * .008;
      if (s8 === 0) ch.v.forEach(function (m, i) { keys(m, t + i * .018, beat * 3.2, .09); });
      if (s8 === 3 && Math.random() < .55) ch.v.slice(1).forEach(function (m) { keys(m, t, beat * 1.2, .05); });
      if (s8 === 0) bass(ch.root, t, beat * 1.6);
      if (s8 === 4) bass(ch.root + (Math.random() < .5 ? 7 : 12), t, beat * 1.2);
      if (s8 === 7 && Math.random() < .4) bass(ch.root + 5, t, beat * .45);
      if (s8 === 0 || (s8 === 5 && Math.random() < .5)) kick(t);
      if (s8 === 2 || s8 === 6) noise(t, .12, "bandpass", 1800, .16);
      noise(t, s8 % 2 ? .04 : .06, "highpass", 7000, s8 % 2 ? .035 : .06);
      if (Math.random() < .16) keys(SCALE[(Math.random() * SCALE.length) | 0] + 12, t, beat * 1.4, .045);
      nextT += beat / 2; step++;
    }
  }

  function startCrackle() {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = "highpass"; f.frequency.value = 3000; g.gain.value = .012;
    s.connect(f).connect(g).connect(master); s.start(); crackle = s;
  }

  var Music = {
    playing: function () { return playing; },
    locked: function () { return !!ctx && ctx.state !== "running"; },
    unlock: function () { return ctx && ctx.state !== "running" ? ctx.resume() : Promise.resolve(); },
    toggle: function () { return playing ? this.stop() : this.start(); },
    start: function () {
      if (!ensure()) return false;
      playing = true; nextT = ctx.currentTime + .08; step = 0;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(.5, ctx.currentTime, .4);
      startCrackle();
      timer = setInterval(schedule, 25); schedule();
      return true;
    },
    stop: function () {
      if (!ctx) return false;
      playing = false; clearInterval(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, .25);
      if (crackle) { try { crackle.stop(ctx.currentTime + 1); } catch (e) {} crackle = null; }
      return false;
    }
  };
  window.Music = Music;

  /* ------------------------------------------------------------ sfx */
  var sfxCtx = null, sfxOut = null, armed = false;
  addEventListener("pointerdown", function () { armed = true; }, { once: true });
  addEventListener("keydown", function () { armed = true; }, { once: true });
  function sctx() {
    if (!AC || !armed) return null;
    if (!sfxCtx) { sfxCtx = new AC(); sfxOut = sfxCtx.createGain(); sfxOut.gain.value = .3; sfxOut.connect(sfxCtx.destination); }
    return sfxCtx;
  }
  function blip(f1, f2, dur, type, vol) {
    var c = sctx(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type || "square"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || .15, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(sfxOut); o.start(t); o.stop(t + dur + .02);
  }
  /* the window blind: cord tug, slat clicks that follow the blind's speed
     (slow, fast, slow), a soft fabric whoosh, then a thud (closed) or a light click (open) */
  function nz(c, t, dur, type, freq, q, vol) {
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = sfxNoise(c); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.004, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(bOut(c)); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
    return g;
  }
  function tone(c, t, f0, f1, dur, vol) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(bOut(c)); o.start(t); o.stop(t + dur + .02);
  }
  var bo = null;
  function bOut(c) { if (!bo) { bo = c.createGain(); bo.gain.value = 1.8; bo.connect(sfxOut); } return bo; } // ~.55 overall
  var nbuf = null;
  function sfxNoise(c) {
    if (nbuf) return nbuf;
    nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return nbuf;
  }
  function blind(opening, delay, dur) {
    var c = sctx(); if (!c) return;
    if (c.state === "suspended") c.resume();
    var t0 = c.currentTime + .01;
    nz(c, t0, .035, "bandpass", 2400, 3, .35); tone(c, t0, 260, 140, .09, .18);          // cord tug
    var ts = t0 + delay, n = Math.round(dur * 34);
    for (var i = 0; i < n; i++) {                                                     // slats
      var u = i / n, tt = ts + dur * (u < .5 ? Math.cbrt(u / 4) : 1 - Math.cbrt((1 - u) / 4)), sp = Math.sin(Math.PI * u);
      nz(c, tt + Math.random() * .006, .018, "bandpass", (opening ? 3200 : 2600) + sp * 900, 6, .05 + .11 * sp);
    }
    var w = nz(c, ts, dur, "lowpass", 700, .7, .001);                                   // fabric whoosh
    w.gain.cancelScheduledValues(ts); w.gain.setValueAtTime(0, ts); w.gain.linearRampToValueAtTime(.09, ts + dur * .5); w.gain.linearRampToValueAtTime(0, ts + dur);
    var te = ts + dur;                                                                // landing
    if (opening) { nz(c, te, .03, "bandpass", 3000, 4, .18); tone(c, te, 520, 380, .07, .06); }
    else { tone(c, te, 120, 60, .16, .3); nz(c, te, .05, "lowpass", 900, 1, .2); }
  }

  window.SFX = {
    blind: blind,
    // little pixel "power on" arpeggio for the enter screen
    enter: function () {
      armed = true; var c = sctx(); if (!c) return;
      if (c.state === "suspended") c.resume();
      [523, 659, 784, 1047].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + .02 + i * .07;
        o.type = "square"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
        o.connect(g).connect(sfxOut); o.start(t); o.stop(t + .18);
      });
    },
    tick: function () { blip(1800, 1200, .025, "square", .04); },
    pop: function () { blip(520, 1040, .09, "square", .1); },
    click: function () { blip(900, 600, .05, "square", .08); },
    glitch: function () { blip(1400, 90, .22, "sawtooth", .08); setTimeout(function () { blip(300, 1600, .12, "square", .06); }, 90); },
    cord: function (open) { blip(open ? 300 : 500, open ? 700 : 220, .14, "triangle", .2); }
  };
})();
