/* Pixel "click to enter" screen. Its one job: get the visitor's first click or key
   press before the site starts, so the music can play from the very first second
   (browsers block audio until then). Leaves with a pixel-dissolve. */
(function () {
  "use strict";
  var X = window.PX, S = window.SITE, waiting = [], done = false;
  window.Enter = {
    done: function () { return done; },
    on: function (fn) { done ? fn() : waiting.push(fn); }
  };

  var LINES = [
    ["loading agents", "ok"],
    ["warming up the GPUs", "ok"],
    ["grounding the LLMs", "ok"],
    ["brewing cutting chai", "ok"]
  ];

  function build() {
    var touch = window.matchMedia && matchMedia("(hover: none)").matches;
    var el = document.createElement("div");
    el.className = "enter"; el.id = "enter";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Welcome. Click or press any key to enter.");
    el.innerHTML =
      '<canvas class="enter-cv" aria-hidden="true"></canvas>' +
      '<div class="enter-in">' +
        '<div class="enter-av"><img src="assets/avatar.png" alt="" width="120" height="120"></div>' +
        '<p class="enter-nm">' + S.name + "</p>" +
        '<p class="enter-role">' + S.role + " · " + S.city + "</p>" +
        '<pre class="enter-log" aria-hidden="true"></pre>' +
        '<div class="enter-bar" aria-hidden="true"><i></i></div>' +
        '<button type="button" class="enter-btn"><span class="enter-arrow">▶</span> ' + (touch ? "Tap" : "Click") + ' to enter</button>' +
        '<p class="enter-hint">♪ sound on · or press any key</p>' +
      "</div>";
    return el;
  }

  function init() {
    var el = build(), html = document.documentElement;
    document.body.appendChild(el);
    html.classList.add("entering");
    var log = el.querySelector(".enter-log"), bar = el.querySelector(".enter-bar i"), btn = el.querySelector(".enter-btn");
    setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) {} }, 50);

    // fake boot log, purely for fun; the visitor can enter at any time
    var li = 0, out = "";
    (function line() {
      if (done || li >= LINES.length) { bar.style.width = "100%"; el.classList.add("ready"); return; }
      var l = LINES[li++], dots = new Array(Math.max(2, 24 - l[0].length)).join(".");
      out += "> " + l[0] + " " + dots + " " + l[1] + "\n"; log.textContent = out;
      bar.style.width = (li / LINES.length * 100) + "%";
      setTimeout(line, X.reduced ? 0 : 260 + Math.random() * 160);
    })();

    function go(e) {
      if (done) return;
      if (e && e.type === "keydown" && (e.metaKey || e.ctrlKey || e.altKey || e.key === "Tab" || e.key === "Shift")) return;
      if (e && e.type === "keydown") { e.preventDefault(); e.stopImmediatePropagation(); }
      done = true;
      if (window.Music) { try { if (!Music.playing()) Music.start(); Music.unlock(); } catch (err) {} }
      if (window.SFX) SFX.enter();
      removeEventListener("keydown", go, true);
      leave(el, function () {
        html.classList.remove("entering");
        el.remove();
        waiting.forEach(function (fn) { fn(); }); waiting = [];
      });
    }
    el.addEventListener("pointerdown", go);
    addEventListener("keydown", go, true);
  }

  /* pixel dissolve: the screen breaks into blocks that blink out in a dithered order */
  function leave(el, cb) {
    var inner = el.querySelector(".enter-in"), cv = el.querySelector(".enter-cv");
    inner.classList.add("out");
    if (X.reduced) { cb(); return; }
    var B = 16, w = Math.ceil(innerWidth / B), h = Math.ceil(innerHeight / B), ctx = X.pixelCanvas(cv, w, h);
    var bg = getComputedStyle(document.body).backgroundColor || "#F2F1EE";
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    el.classList.add("dissolve");                 // the overlay itself turns transparent; the canvas carries the colour
    var t0 = performance.now(), dur = 650, order = new Float32Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) order[y * w + x] = (X.bayer(x, y) * .7 + Math.random() * .3);
    (function frame(now) {
      var k = Math.min(1, (now - t0) / dur);
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = bg;
      for (var i = 0; i < order.length; i++) if (order[i] > k) ctx.fillRect(i % w, (i / w) | 0, 1, 1);
      if (k < 1) requestAnimationFrame(frame); else cb();
    })(t0);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
