/* Pixel flower garden along the bottom edge. Flowers sway, lean away from the
   cursor, and a click plants a new one. */
(function () {
  "use strict";
  var X = window.PX, P = 4;
  var cv, ctx, W, H, GROUND, flowers = [], grass = [], haze, ptr = { x: -999, on: false }, visible = false;
  var PETALS = ["#F28AB2", "#F08A3C", "#7CC8F2", "#E85D8E", "#F4A7C6", "#FF9E5E", "#9AD4F5", "#F6C64F"];

  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  function flower(r, x, grown) {
    var tall = H * .55;
    return {
      x: x, h: 8 + r() * (tall - 8), type: r() < .45 ? 0 : r() < .7 ? 1 : 2,
      c: PETALS[(r() * PETALS.length) | 0], ph: r() * 6.28, bend: 0, g: grown ? 1 : 0, leaf: r() < .5 ? 1 : -1, sz: r() < .3 ? 2 : 1
    };
  }

  function build() {
    var rect = cv.getBoundingClientRect();
    W = Math.ceil(rect.width / P); H = Math.ceil(rect.height / P); GROUND = H - 5;
    X.pixelCanvas(cv, W, H);
    var r = X.rng(2005 + W);
    flowers = [];
    var n = Math.round(W / 5.2);
    for (var i = 0; i < n; i++) flowers.push(flower(r, (i / n) * W + r() * 3, true));
    flowers.sort(function (a, b) { return a.h - b.h; }).reverse();
    grass = [];
    for (var x = 0; x < W; x++) grass.push({ h: 1 + (r() * 4 | 0), c: r() < .5 ? "#6DB86A" : "#8FCB7A", ph: r() * 6 });

    // hazy back hedge, dithered so it melts upwards into the grid paper
    haze = document.createElement("canvas"); haze.width = W; haze.height = H;
    var hc = haze.getContext("2d"), top = GROUND - H * .55;
    for (var yy = Math.floor(top); yy < GROUND; yy++) {
      var a = (yy - top) / (GROUND - top);
      for (var xx = 0; xx < W; xx++) {
        var bump = Math.sin(xx * .21) * 2 + Math.sin(xx * .07 + 1) * 3;
        if (yy < top + 6 + bump) continue;
        if (a > X.bayer(xx >> 1, yy >> 1) * 1.1) { hc.fillStyle = a > .6 ? "#CFE6C4" : "#E2EED9"; hc.fillRect(xx, yy, 1, 1); }
      }
    }
  }

  function head(f, hx, hy) {
    var c = f.c, s = f.sz;
    if (f.type === 0) { // round bloom
      R(hx - 1 - s, hy - 2 - s, 3 + s * 2, 5 + s * 2 - 2, c); R(hx - 2 - s, hy - 1 - s, 5 + s * 2, 3 + s * 2, c);
      R(hx - s + 0, hy - s, 1 + s, 1 + s, "#F6D25A");
    } else if (f.type === 1) { // plus / daisy
      R(hx - 1, hy - 3, 3, 7, c); R(hx - 3, hy - 1, 7, 3, c); R(hx, hy, 1, 1, "#FFFFFF");
      if (s > 1) { R(hx - 2, hy - 2, 1, 1, c); R(hx + 2, hy - 2, 1, 1, c); R(hx - 2, hy + 2, 1, 1, c); R(hx + 2, hy + 2, 1, 1, c); }
    } else { // tulip
      R(hx - 2, hy - 2, 5, 4, c); R(hx - 2, hy - 3, 1, 1, c); R(hx, hy - 3, 1, 1, c); R(hx + 2, hy - 3, 1, 1, c);
      R(hx - 1, hy + 2, 3, 1, c);
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(haze, 0, 0);
    // sparkles drifting above the flowers
    for (var s = 0; s < W / 40; s++) {
      var sx = (s * 47 + Math.floor(t * 2)) % W, sy = GROUND - H * .45 + Math.sin(t + s) * 3;
      if (Math.sin(t * 2 + s * 3) > .3) { R(sx, Math.round(sy) - 1, 1, 3, "#F6D25A"); R(sx - 1, Math.round(sy), 3, 1, "#F6D25A"); }
    }
    flowers.forEach(function (f) {
      if (f.g < 1) f.g = Math.min(1, f.g + .04);
      var dx = f.x - ptr.x, near = ptr.on && Math.abs(dx) < 14 ? (1 - Math.abs(dx) / 14) * (dx > 0 ? 4 : -4) : 0;
      f.bend += (near - f.bend) * .2;
      var h = Math.max(1, Math.round(f.h * (f.g < 1 ? f.g : 1)));
      var sway = Math.sin(t * 1.4 + f.ph) * 1.3 + f.bend;
      var baseX = Math.round(f.x), lastX = baseX;
      for (var y = 0; y < h; y++) {
        var k = y / h, x = baseX + Math.round(sway * k * k);
        R(x, GROUND - y, 1, 1, "#5FAE5C");
        if (y === Math.round(h * .35)) { R(x + f.leaf, GROUND - y, 2 * f.leaf > 0 ? 2 : 1, 1, "#7CC46D"); R(x + f.leaf * 2, GROUND - y - 1, 1, 1, "#7CC46D"); }
        lastX = x;
      }
      if (f.g > .5) head(f, lastX, GROUND - h - 1);
    });
    // front grass
    for (var gx = 0; gx < W; gx++) {
      var g = grass[gx], lean = Math.sin(t * 2 + g.ph) > .6 ? 1 : 0;
      R(gx, GROUND - g.h + 1, 1, g.h, g.c);
      if (lean && g.h > 2) R(gx + 1, GROUND - g.h + 1, 1, 1, g.c);
    }
    // soil
    R(0, GROUND + 1, W, H - GROUND - 1, "#8A5E3F");
    for (var x = 0; x < W; x++) for (var y = GROUND + 1; y < H; y++) if (X.bayer(x, y) < .22) R(x, y, 1, 1, "#734C31");
    R(0, GROUND + 1, W, 1, "#5FAE5C");
  }

  var Garden = {};
  window.Garden = Garden;
  Garden.init = function () {
    cv = document.getElementById("garden-cv"); ctx = cv.getContext("2d");
    build(); draw(0);
    addEventListener("resize", function () { clearTimeout(Garden._t); Garden._t = setTimeout(function () { build(); draw(0); }, 150); });
    cv.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / P; ptr.on = true; });
    cv.addEventListener("pointerleave", function () { ptr.on = false; });
    cv.addEventListener("click", function (e) {
      var r = cv.getBoundingClientRect(), f = flower(X.rng(Date.now() & 0xffff), (e.clientX - r.left) / P, false);
      flowers.push(f);
      if (window.SFX) SFX.pop();
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    var t0 = performance.now(), last = 0;
    if (X.reduced) return;
    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || now - last < 80) return;
      last = now; draw((now - t0) / 1000);
    })(t0);
  };
})();
