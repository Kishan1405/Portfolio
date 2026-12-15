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

  /* ------------------------------------------------------------ day voices */
  // plucked string: bright saw through a closing filter
  function pluck(m, t, vol) {
    var o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = mtof(m);
    f.type = "lowpass"; f.Q.value = 2; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + .25);
    o.connect(f).connect(g).connect(bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .55);
    o.start(t); o.stop(t + .6);
  }
  // woody marimba
  function marimba(m, t, vol) {
    var g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o1.type = "sine"; o1.frequency.value = mtof(m);
    o2.type = "sine"; o2.frequency.value = mtof(m) * 3.93; g2.gain.value = .25;
    o1.connect(g); o2.connect(g2).connect(g); g.connect(bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    g2.gain.setValueAtTime(.25, t); g2.gain.exponentialRampToValueAtTime(.001, t + .12);
    [o1, o2].forEach(function (o) { o.start(t); o.stop(t + .75); });
  }
  // two little bird chirps
  function birds(t) {
    for (var i = 0; i < 2; i++) {
      var o = ctx.createOscillator(), g = ctx.createGain(), tt = t + i * .13, f0 = 2600 + Math.random() * 600;
      o.type = "sine"; o.frequency.setValueAtTime(f0, tt); o.frequency.exponentialRampToValueAtTime(f0 * 1.6, tt + .07);
      o.connect(g); g.connect(bus);
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.02, tt + .01); g.gain.exponentialRampToValueAtTime(.0001, tt + .09);
      o.start(tt); o.stop(tt + .1);
    }
  }

  /* ------------------------------------------------------------ night voices */
  // soft detuned pad with a slow swell
  function pad(m, t, dur, vol) {
    var f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "lowpass"; f.frequency.value = 900; f.Q.value = .3;
    f.connect(g); g.connect(bus);
    [-6, 5].forEach(function (cents) {
      var o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(m); o.detune.value = cents;
      o.connect(f); o.start(t); o.stop(t + dur + 1.6);
    });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.1);
    g.gain.setValueAtTime(vol, t + dur - .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur + 1.5);
  }
  // music-box / celesta bell with a long tail
  function bell(m, t, vol) {
    var g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o1.type = "sine"; o1.frequency.value = mtof(m);
    o2.type = "sine"; o2.frequency.value = mtof(m) * 4.01; g2.gain.value = .12;
    o1.connect(g); o2.connect(g2).connect(g); g.connect(bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
    [o1, o2].forEach(function (o) { o.start(t); o.stop(t + 2.7); });
  }
  // a cricket somewhere in the garden
  function cricket(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.value = 4300 + Math.random() * 500; o.connect(g); g.connect(bus);
    g.gain.setValueAtTime(0, t);
    for (var i = 0; i < 3; i++) { var tt = t + i * .055; g.gain.linearRampToValueAtTime(.018, tt + .01); g.gain.linearRampToValueAtTime(0, tt + .035); }
    o.start(t); o.stop(t + .2);
  }

  /* ------------------------------------------------------------ tracks */
  var TRACKS = {
    // DAY "Sunny side": bright chillhop in D major, Dmaj9 . Bm9 . Gmaj9 . A6/9,
    // plucked arpeggios, marimba hooks, boom-bap drums, shaker and birdsong
    day: {
      label: "Sunny side", bpm: 88, swing: .58,
      chords: [
        { root: 38, v: [62, 66, 69, 73, 76] },
        { root: 35, v: [59, 62, 66, 69, 73] },
        { root: 43, v: [55, 59, 62, 66, 69] },
        { root: 45, v: [57, 61, 64, 66, 71] }
      ],
      scale: [74, 76, 78, 81, 83, 86],
      arp: [0, 2, 1, 3, 2, 4, 3, 1],
      last: 2,
      play: function (s8, t, ch, beat, bar) {
        if (s8 === 0) ch.v.slice(0, 4).forEach(function (m) { keys(m - 12, t, beat * 3.6, .035); });   // warm bed
        pluck(ch.v[this.arp[s8] % ch.v.length], t, s8 % 2 ? .05 : .07);                                     // arpeggio
        if (s8 === 0) bass(ch.root, t, beat * 1.4);
        if (s8 === 3) bass(ch.root, t, beat * .45);
        if (s8 === 4) bass(ch.root + 7, t, beat * 1.1);
        if (s8 === 7 && Math.random() < .5) bass(ch.root + 12, t, beat * .4);
        if (s8 === 0 || s8 === 3 || (s8 === 5 && Math.random() < .35)) kick(t);                            // boom
        if (s8 === 2 || s8 === 6) { noise(t, .14, "bandpass", 2200, .2); noise(t, .05, "highpass", 5000, .06); } // bap
        noise(t, .05, "highpass", 7500, s8 % 2 ? .03 : .05);                                                // hats
        noise(t + beat / 4, .03, "highpass", 9000, .018);                                                   // shaker 16ths
        // a short marimba hook now and then, stepping through the pentatonic
        if ((bar % 2 === 1 && (s8 === 0 || s8 === 2 || s8 === 3 || s8 === 5)) || Math.random() < .07) {
          this.last = Math.max(0, Math.min(this.scale.length - 1, this.last + ((Math.random() * 3) | 0) - 1));
          marimba(this.scale[this.last], t, .07);
        }
        if (Math.random() < .03) birds(t + Math.random() * .3);
      }
    },
    // NIGHT "Moonlit lo-fi": Am9 . Fmaj9 . Cmaj7 . Em7, slow, dreamy pads,
    // music-box melody, brushed snare, faint heartbeat kick, crickets
    night: {
      label: "Moonlit lo-fi", bpm: 60, swing: .56,
      chords: [
        { root: 45, v: [57, 60, 64, 67, 71] },
        { root: 41, v: [57, 60, 64, 67] },
        { root: 36, v: [55, 59, 60, 64] },
        { root: 40, v: [52, 55, 59, 62] }
      ],
      scale: [69, 72, 74, 76, 79, 81, 84],
      last: 2,
      play: function (s8, t, ch, beat, bar) {
        if (s8 === 0) { ch.v.forEach(function (m) { pad(m, t, beat * 4, .045); }); bass(ch.root, t, beat * 3); }
        if (s8 === 6 && Math.random() < .5) bass(ch.root + 7, t, beat * 1.2);
        if (s8 === 0 && bar % 2 === 0) kick(t);
        if (s8 === 4) noise(t, .32, "bandpass", 1300, .05);                       // brushed snare
        if (s8 % 2) noise(t, .03, "highpass", 8000, .014);                        // whisper hats
        // a wandering music-box line: small steps through the minor pentatonic
        if (Math.random() < (s8 % 2 ? .16 : .3)) {
          this.last = Math.max(0, Math.min(this.scale.length - 1, this.last + ((Math.random() * 5) | 0) - 2));
          bell(this.scale[this.last], t, .05);
        }
        if (Math.random() < .045) cricket(t + Math.random() * .2);
      }
    }
  };
  var track = TRACKS.day, pending = null, pendingAt = 0;
  var playing = false, nextT = 0, step = 0, timer = 0;

  function schedule() {
    while (nextT < ctx.currentTime + .15) {
      // switch once the volume has dipped, starting the new track on its first bar
      if (pending && nextT >= pendingAt) { track = pending; pending = null; step = 0; }
      var s8 = step % 8;
      var beat = 60 / track.bpm, bar = Math.floor(step / 8), ch = track.chords[bar % track.chords.length];
      var t = nextT + (s8 % 2 ? (track.swing - .5) * beat : 0) + (Math.random() - .5) * .008;
      track.play(s8, t, ch, beat, bar);
      nextT += beat / 2; step++;
    }
  }

  var Music = {
    playing: function () { return playing; },
    locked: function () { return !!ctx && ctx.state !== "running"; },
    unlock: function () { return ctx && ctx.state !== "running" ? ctx.resume() : Promise.resolve(); },
    toggle: function () { return playing ? this.stop() : this.start(); },
    label: function () { return (pending || track).label; },
    /* day or night: crossfades into the other track at the next bar */
    setTrack: function (name) {
      var tr = TRACKS[name]; if (!tr || tr === (pending || track)) return;
      if (!playing || !ctx) { track = tr; pending = null; return; }
      pending = tr;
      var now = ctx.currentTime; pendingAt = now + .7;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(.14, now, .35);                 // dip...
      master.gain.setTargetAtTime(.5, now + 1.4, .6);             // ...and swell back in on the new track
    },
    start: function () {
      if (!ensure()) return false;
      playing = true; nextT = ctx.currentTime + .08; step = 0;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(.5, ctx.currentTime, .4);
      timer = setInterval(schedule, 25); schedule();
      return true;
    },
    stop: function () {
      if (!ctx) return false;
      playing = false; clearInterval(timer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, .25);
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

  /* assistant voice: a tiny blip per few letters (higher by day, softer and lower at night) */
  var DAY_V = [523, 587, 659, 698, 784], NIGHT_V = [330, 392, 440, 494, 523];
  function talk(night) {
    var c = sctx(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime, v = night ? NIGHT_V : DAY_V;
    o.type = night ? "triangle" : "square"; o.frequency.setValueAtTime(v[(Math.random() * v.length) | 0], t);
    g.gain.setValueAtTime(night ? .05 : .03, t); g.gain.exponentialRampToValueAtTime(.0001, t + .055);
    o.connect(g).connect(sfxOut); o.start(t); o.stop(t + .07);
  }
  function arp(freqs, step, type, vol) {
    var c = sctx(); if (!c) return;
    freqs.forEach(function (f, i) {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * step;
      o.type = type || "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .08, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + step * 1.6);
      o.connect(g).connect(sfxOut); o.start(t); o.stop(t + step * 1.7);
    });
  }

  window.SFX = {
    blind: blind,
    talk: talk,
    send: function () { arp([440, 660], .05, "square", .06); },
    heart: function () { arp([659, 784, 988, 1319], .06, "triangle", .09); },
    poke: function () { arp([880, 1175], .04, "square", .06); },
    nope: function () { arp([330, 247], .08, "square", .06); },
    party: function () { arp([523, 659, 784, 1047, 784, 1047, 1319], .09, "square", .06); },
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
