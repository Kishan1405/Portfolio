/* Film reel: procedural pixel scenes on a strip that winds as you scroll past it. */
(function () {
  "use strict";
  var X = window.PX;
  var FW = 75, FH = 50; // logical pixels per frame (drawn at 2x)

  function person(R, x, y, o) {
    o = o || {};
    var rows = o.rows || [
      "..hhh..",
      ".hhhhh.",
      ".hsssh.",
      "..sss..",
      ".cwwwc.",
      "ccwtwcc",
      "ccwtwcc",
      "s.ccc.s",
      "..ccc..",
      "..c.c..",
      "..c.c..",
      "..k.k.."
    ];
    var pal = { h: "#1B1B1F", s: o.skin || "#C98B62", c: o.suit || "#3A3D44", w: "#F4F4F4", t: o.tie || "#B83A3A", k: "#16171A", b: "#F4C542" };
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== ".") R(x + i, y + j, 1, 1, pal[r[i]]); });
  }

  function heads(R, t, y, col, n, seed) {
    var r = X.rng(seed);
    for (var i = 0; i < n; i++) {
      var hx = Math.round(i * (FW / n) + r() * 3), bob = Math.sin(t * 2 + i) > .7 ? -1 : 0;
      R(hx + 1, y + bob, 3, 1, col); R(hx, y + 1 + bob, 5, 3, col); R(hx - 1, y + 4, 7, 6, col);
    }
  }

  var SCENES = {
    stage: function (R, t) {
      R(0, 0, FW, FH, "#5A2233");
      for (var i = 0; i < FW; i += 6) R(i, 0, 2, 38, "#4A1B2A");
      R(0, 0, FW, 4, "#7A2E42"); for (var j = 0; j < FW; j += 4) R(j, 4, 2, 2, "#7A2E42");
      R(0, 36, FW, 14, "#7A5232"); R(0, 36, FW, 1, "#9B6D45");
      // spotlight
      var on = Math.sin(t * .8) > -.6;
      if (on) for (var y = 6; y < 37; y++) { var w = 4 + (y - 6) * .45; for (var x = Math.round(37 - w); x < 37 + w; x++) if ((x + y) % 2) R(x, y, 1, 1, "rgba(255,240,190,.28)"); }
      R(14, 8, 46, 6, "#F4F4F4"); R(20, 10, 3, 2, "#4285F4"); R(26, 10, 3, 2, "#EA4335"); R(32, 10, 3, 2, "#FBBC05"); R(38, 10, 3, 2, "#34A853");
      R(44, 10, 12, 1, "#9AA0A6"); R(44, 12, 8, 1, "#C4C7CC");
      person(R, 34, 23);
      R(41, 27 + (Math.sin(t * 3) > 0 ? 0 : 1), 1, 3, "#16171A"); R(40, 26 + (Math.sin(t * 3) > 0 ? 0 : 1), 3, 2, "#5C5F66"); // mic
      heads(R, t, 41, "#2A1A16", 9, 7);
    },
    hack: function (R, t) {
      R(0, 0, FW, FH, "#1D2240");
      R(6, 5, 22, 16, "#0E1230"); R(5, 4, 24, 1, "#3A4170"); R(5, 21, 24, 1, "#3A4170"); R(5, 4, 1, 18, "#3A4170"); R(28, 4, 1, 18, "#3A4170"); R(16, 5, 1, 16, "#3A4170");
      R(22, 8, 3, 3, "#F1F0DA"); R(23, 8, 2, 2, "#0E1230");
      [[8, 7], [12, 14], [19, 17], [9, 18]].forEach(function (s, i) { if (Math.sin(t * 2 + i * 2) > -.3) R(s[0], s[1], 1, 1, "#C9D2FF"); });
      R(0, 34, FW, 16, "#6B4A30"); R(0, 34, FW, 2, "#87603F");
      // laptop
      R(34, 14, 28, 18, "#2C2F36"); R(36, 16, 24, 14, "#0D1117");
      var off = Math.floor(t * 4) % 6;
      for (var l = 0; l < 6; l++) { var ly = 17 + ((l + off) % 6) * 2, lw = [12, 8, 16, 6, 10, 14][l]; R(38 + (l % 3 === 1 ? 2 : 0), ly, lw, 1, ["#79B8FF", "#B392F0", "#85E89D", "#F97583", "#FFAB70", "#E1E4E8"][l]); }
      R(30, 32, 36, 2, "#9AA0A8"); R(29, 33, 38, 1, "#6E737B");
      // glow
      for (var y = 33; y < 40; y++) for (var x = 34; x < 62; x++) if ((x + y) % 3 === 0) R(x, y, 1, 1, "rgba(121,184,255,.18)");
      // chai glass + steam
      R(12, 28, 6, 6, "#E9E4D8"); R(13, 30, 4, 4, "#B9773C");
      var s = Math.floor(t * 3) % 2; R(14 + s, 25, 1, 2, "#D9D9E8"); R(15 - s, 22, 1, 2, "#B9BCD6");
      R(66, 26, 6, 8, "#F4C542"); R(66, 26, 6, 1, "#D9A928"); // sticky note
      R(67, 28, 4, 1, "#8A6A10"); R(67, 30, 3, 1, "#8A6A10");
    },
    f1: function (R, t) {
      R(0, 0, FW, 18, "#86BDF0"); R(0, 12, FW, 6, "#A9D0F5");
      R(0, 14, FW, 10, "#5D6470"); for (var i = 0; i < FW; i += 3) R(i, 15 + (i % 2), 2, 2, ["#E0483E", "#F4C542", "#4DA35A", "#F4F4F4", "#2563C9"][(i / 3) % 5 | 0]);
      R(0, 24, FW, 3, "#4DA35A");
      R(0, 27, FW, 16, "#3D4048"); for (var d = 0; d < FW; d += 10) R((d + Math.floor(t * 20)) % (FW + 10) - 5, 35, 5, 1, "#E8E8E8");
      for (var k = 0; k < FW; k += 4) R(k, 43, 2, 2, "#E0483E"), R(k + 2, 43, 2, 2, "#F4F4F4");
      R(0, 45, FW, 5, "#4DA35A");
      // start lights gantry
      R(46, 2, 26, 1, "#2B2D33"); R(48, 3, 22, 6, "#1B1C20");
      var phase = (t % 6);
      for (var L = 0; L < 5; L++) { var lit = phase < 3 && phase > L * .5; R(50 + L * 4, 5, 2, 2, lit ? "#FF3B30" : "#3A0E0C"); }
      // car
      var cx = Math.round(((t * 22) % (FW + 30)) - 26), cy = 31;
      R(cx + 2, cy + 3, 20, 3, "#D92A2A"); R(cx + 7, cy + 1, 7, 2, "#D92A2A"); R(cx + 9, cy, 3, 1, "#16171A");
      R(cx, cy + 2, 3, 4, "#16171A"); R(cx + 20, cy + 4, 4, 2, "#16171A"); R(cx + 1, cy + 1, 2, 1, "#D92A2A");
      R(cx + 3, cy + 5, 4, 3, "#16171A"); R(cx + 15, cy + 5, 4, 3, "#16171A"); R(cx + 4, cy + 6, 2, 1, "#6E737B"); R(cx + 16, cy + 6, 2, 1, "#6E737B");
      R(cx + 14, cy + 3, 4, 1, "#F4F4F4");
    },
    teach: function (R, t) {
      R(0, 0, FW, FH, "#E9E1D2"); R(0, 36, FW, 14, "#B9A88E");
      R(22, 4, 48, 28, "#FFFFFF"); R(22, 4, 48, 1, "#9AA0A6"); R(22, 31, 48, 1, "#9AA0A6");
      var cols = [[30, [10, 18, 26]], [46, [8, 16, 22, 28]], [62, [14, 22]]];
      for (var a = 0; a < 2; a++) cols[a][1].forEach(function (y1) { cols[a + 1][1].forEach(function (y2) {
        for (var s = 0; s <= 16; s++) { var x = cols[a][0] + s, y = Math.round(y1 + (y2 - y1) * s / 16); R(x, y, 1, 1, "#C8D6EE"); }
      }); });
      var pulse = Math.floor(t * 3) % 3;
      cols.forEach(function (c, ci) { c[1].forEach(function (y) { R(c[0] - 1, y - 1, 3, 3, ci === pulse ? "#2563C9" : "#16171A"); }); });
      R(24, 6, 10, 1, "#16171A");
      person(R, 8, 22, { suit: "#2F4A7A", tie: "#F4C542" });
      R(15, 26 + (Math.sin(t * 2) > 0 ? 0 : 1), 8, 1, "#5C5F66"); // pointer
      heads(R, t, 40, "#3B2F28", 8, 11);
    },
    chai: function (R, t) {
      R(0, 0, FW, FH, "#F2D8B5"); for (var i = 0; i < FW; i += 8) R(i, 0, 4, 30, "#EDCFA6");
      R(0, 30, FW, 20, "#8A5A3B"); R(0, 30, FW, 2, "#A6714C");
      // kettle
      R(48, 14, 18, 16, "#B9BEC6"); R(50, 12, 14, 2, "#9AA0A8"); R(55, 10, 4, 2, "#5C5F66"); R(66, 18, 5, 2, "#9AA0A8"); R(70, 16, 2, 3, "#9AA0A8");
      R(46, 17, 2, 8, "#5C5F66"); R(50, 20, 6, 4, "#D4D8DE");
      // glass
      R(20, 16, 14, 16, "#F4F1EA"); R(21, 18, 12, 13, "#B66E34"); R(21, 18, 12, 2, "#D49A62");
      for (var g = 0; g < 4; g++) R(21 + g * 3, 18, 1, 13, "rgba(255,255,255,.25)");
      R(19, 31, 16, 2, "#E2DCCF");
      // steam
      for (var s = 0; s < 3; s++) { var ph = t * 2 + s * 2.1; for (var y = 0; y < 8; y++) { var x = 23 + s * 4 + Math.round(Math.sin(ph + y * .7) * 1.5); if ((y + Math.floor(t * 6)) % 3) R(x, 14 - y, 1, 1, "rgba(255,255,255,.7)"); } }
      // biscuits
      R(4, 32, 12, 7, "#E7B54A"); R(5, 33, 10, 5, "#F0C766"); [[7, 34], [10, 34], [13, 34], [8, 36], [11, 36]].forEach(function (p) { R(p[0], p[1], 1, 1, "#C08A28"); });
      R(6, 38, 12, 6, "#E7B54A"); R(7, 39, 10, 4, "#F0C766");
    },
    kite: function (R, t) {
      for (var y = 0; y < 38; y++) R(0, y, FW, 1, y < 12 ? "#7DB7EE" : y < 24 ? "#9CCAF3" : "#BFDDF7");
      R(0, 38, FW, 12, "#D9CBB3"); R(0, 38, FW, 2, "#BFAF94"); R(4, 30, 12, 8, "#9AA0A8"); R(5, 28, 10, 2, "#7A8089");
      var kites = [[50, 8, "#E0483E", "#F4C542"], [26, 12, "#2563C9", "#F4F4F4"], [64, 20, "#4DA35A", "#F28AB2"], [12, 6, "#F08A3C", "#7A2E8E"]];
      kites.forEach(function (k, i) {
        var kx = k[0] + Math.round(Math.sin(t * 1.2 + i) * 2), ky = k[1] + Math.round(Math.cos(t * 1.5 + i * 2) * 1);
        for (var d = 0; d < 4; d++) { R(kx - d, ky + d, d * 2 + 1, 1, k[2]); R(kx - d, ky + 7 - d, d * 2 + 1, 1, k[2]); }
        R(kx, ky, 1, 8, k[3]); R(kx - 3, ky + 3, 7, 1, k[3]);
        for (var s = 0; s < 5; s++) R(kx + (s % 2), ky + 8 + s, 1, 1, k[3]);
        if (i === 0) for (var q = 0; q < 26; q++) R(Math.round(kx - q * .5), ky + 8 + q, 1, 1, "rgba(22,23,26,.35)");
      });
      person(R, 34, 26, { rows: ["..hhh..", ".hhhhh.", ".hsssh.", "..sss.s", ".bbbbbs", "sbbbbb.", "..bbb..", "..bbb..", "..c.c..", "..c.c..", "..k.k.."], suit: "#3A3D44" });
    }
  };
  var Reel = {};
  window.Reel = Reel;

  Reel.init = function () {
    var S = window.SITE, track = document.getElementById("track"), strip = document.getElementById("strip");
    var txt = document.getElementById("reel-txt"), def = txt.textContent, frames = [];
    S.reel.forEach(function (f, i) {
      var el = document.createElement("button");
      el.type = "button"; el.className = "frame"; el.setAttribute("aria-label", f.t + ". " + f.n);
      var cv = document.createElement("canvas"); el.appendChild(cv);
      var ctx = X.pixelCanvas(cv, FW, FH);
      var R = function (x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
      frames.push({ el: el, R: R, draw: SCENES[f.k] || SCENES.chai, ctx: ctx });
      var show = function () { txt.innerHTML = "<b>" + f.t + "</b> · " + f.s + ". " + f.n; track.classList.add("hovering"); };
      var hide = function () { txt.textContent = def; track.classList.remove("hovering"); };
      el.addEventListener("mouseenter", show); el.addEventListener("focus", show);
      el.addEventListener("mouseleave", hide); el.addEventListener("blur", hide);
      el.addEventListener("click", function () {
        frames.forEach(function (o) { o.el.classList.toggle("on", o.el === el && !el.classList.contains("on")); });
        el.classList.contains("on") ? show() : hide();
      });
      track.appendChild(el);
    });

    function paint(t) { frames.forEach(function (f) { f.ctx.clearRect(0, 0, FW, FH); f.draw(f.R, t); }); }
    paint(0);

    // ------- winding
    var cur = 0, target = 0, maxOff = 0, visible = false, lastTick = 0;
    function measure() { maxOff = Math.max(0, track.scrollWidth - strip.clientWidth + 24); target = Math.min(target, maxOff); }
    measure(); addEventListener("resize", measure);

    function inBand() {
      var r = strip.getBoundingClientRect(), vh = innerHeight;
      return r.top < vh * .78 && r.bottom > vh * .22;
    }
    addEventListener("wheel", function (e) {
      if (!maxOff || e.ctrlKey || document.documentElement.classList.contains("case-open") || !inBand()) return;
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 32;
      if ((d > 0 && target < maxOff) || (d < 0 && target > 0)) {
        e.preventDefault();
        target = Math.max(0, Math.min(maxOff, target + d * .9));
      }
    }, { passive: false });

    // drag / swipe on the strip itself
    var drag = null;
    strip.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, start: target, moved: false }; });
    addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      target = Math.max(0, Math.min(maxOff, drag.start - dx));
    });
    addEventListener("pointerup", function () { drag = null; });
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { target = Math.min(maxOff, target + 120); e.preventDefault(); }
      if (e.key === "ArrowLeft") { target = Math.max(0, target - 120); e.preventDefault(); }
    });

    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: "100px" }).observe(strip);
    else visible = true;

    var t0 = performance.now(), lastPaint = 0;
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible) return;
      cur += (target - cur) * (X.reduced ? 1 : .14);
      if (Math.abs(target - cur) < .2) cur = target;
      track.style.transform = "translate3d(" + (-Math.round(cur)) + "px,0,0)";
      if (Math.abs(cur - lastTick) > 70) { lastTick = cur; if (window.SFX) SFX.tick(); }
      if (!X.reduced && now - lastPaint > 110) { lastPaint = now; paint((now - t0) / 1000); }
    })(t0);
  };
})();
