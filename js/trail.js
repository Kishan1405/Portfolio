/* Data-bit cursor trail: tiny pixel 0s and 1s fall off the cursor and fade.
   Mouse only. Off over the garden (the data bucket takes over there). */
(function () {
  "use strict";
  var X = window.PX;
  if (X.reduced || !window.matchMedia || !matchMedia("(pointer: fine)").matches) return;

  var GLYPH = {
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"]
  };
  var COLORS = ["#2563C9", "#2563C9", "#5A8EE0"], COLORS_D = ["#7DA6FF", "#7DA6FF", "#B9CEFF"];
  var PS = 3; // CSS px per glyph pixel
  var cv = document.createElement("canvas"), ctx, dpr = 1, parts = [], raf = 0, last = { x: -99, y: -99 };
  cv.className = "trail"; cv.setAttribute("aria-hidden", "true");

  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.ceil(innerWidth * dpr); cv.height = Math.ceil(innerHeight * dpr);
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y) {
    parts.push({
      x: Math.round((x + (Math.random() * 10 - 5)) / PS) * PS,
      y: Math.round((y + 8) / PS) * PS,
      vy: .2 + Math.random() * .4, vx: (Math.random() - .5) * .3,
      g: Math.random() < .5 ? "0" : "1", c: (document.documentElement.classList.contains("dark") ? COLORS_D : COLORS)[(Math.random() * COLORS.length) | 0], t: 0, life: 38 + (Math.random() * 18 | 0)
    });
    if (parts.length > 60) parts.shift();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    raf = 0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(function (p) {
      p.t++; p.vy += .05; p.y += p.vy; p.x += p.vx;
      var a = 1 - p.t / p.life;
      if (a <= 0) return false;
      ctx.globalAlpha = Math.ceil(a * 4) / 4; // stepped fade
      ctx.fillStyle = p.c;
      var rows = GLYPH[p.g], px = Math.round(p.x / PS) * PS, py = Math.round(p.y / PS) * PS;
      for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (rows[j][i] === "1") ctx.fillRect(px + i * PS, py + j * PS, PS, PS);
      return true;
    });
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(tick);
  }

  addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    if (e.target && e.target.closest && e.target.closest(".garden")) return;
    var dx = e.clientX - last.x, dy = e.clientY - last.y;
    if (dx * dx + dy * dy < 144) return; // one bit every ~12px of travel
    last.x = e.clientX; last.y = e.clientY;
    spawn(e.clientX, e.clientY);
  }, { passive: true });

  function init() { document.body.appendChild(cv); size(); addEventListener("resize", size); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
