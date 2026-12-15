/* The AI garden. Little pixel bots, LLM chat bubbles, brains, GPU chips and AI
   sparkles grow where flowers would. Hover with the mouse and the cursor turns
   into a bucket of DATA; the bits pour onto the bots, which wake up, light up,
   grow and talk. Overfeed one and it hallucinates. */
(function () {
  "use strict";
  var X = window.PX, P = 4;
  var cv, ctx, W, H, GROUND, bots = [], drops = [], splash = [], grass = [], haze, bucketSpr, spout;
  var ptr = { x: -999, y: -999, on: false, down: false, touch: false }, visible = false, wrap, bubbles = [];

  var C = {
    k: "#16171A", m: "#D5DAE1", d: "#9AA3B0", w: "#FFFFFF", b: "#2563C9", B: "#9CC0F2",
    eye: "#39D5FF", sleep: "#16171A", stem: "#5FAE5C", leaf: "#7CC46D",
    pink: "#F28AB2", pinkD: "#D9688F", chip: "#2B2F37", gold: "#E0B44A", star: "#F4C542", starL: "#FFE38A", red: "#E0483E"
  };
  var GLITCH = ["#FF3BD4", "#39FFB0", "#FFE600", "#00E1FF", "#FF5A36", "#9D5CFF"];
  var FED = ["more tokens pls", "thank u for the context", "loss going down ✓", "yum, fresh data", "fine-tuned ✓", "ground truth, finally", "context window: full", "epoch complete!"];
  var HAL = ["?!", "the moon is made of cheese", "I am 110% sure", "citation: trust me", "2 + 2 = 5", "I can see sound", "I am a toaster"];
  var TYPES = ["robot", "chat", "brain", "chip", "star", "net"];
  var DC = [], flies = [];
  function isDark() { return document.documentElement.classList.contains("dark"); }
  // ground palettes: day and night
  var GD = { g1: "#6DB86A", g2: "#8FCB7A", h1: "#CFE6C4", h2: "#E2EED9", soil: "#8A5E3F", soil2: "#734C31", stem: "#5FAE5C", leaf: "#7CC46D" };
  var GN = { g1: "#2E6B3C", g2: "#3E8549", h1: "#16302A", h2: "#122421", soil: "#3B2A20", soil2: "#2C1F17", stem: "#3F8A4A", leaf: "#55A862" };
  var G = GD;
  var GL = { D: ["110", "101", "101", "101", "110"], C: ["011", "100", "100", "100", "011"] };

  /* a little pixel data centre: sign, roof fans, racks of blinking LEDs, cable into the ground */
  function datacentre(d, t) {
    var x = d.x, w = d.w, h = d.h, top = GROUND - h + 1, small = w < 20, i, j;
    R(x, top, w, h, C.k);                                   // outline
    R(x + 1, top + 1, w - 2, h - 1, "#3A3F4A");              // body
    R(x + 1, top + 1, w - 2, 1, "#5C6370");                  // roof edge
    // roof fans
    var fans = small ? 1 : 2, spin = (t * 8 | 0) % 2;
    for (i = 0; i < fans; i++) {
      var fx = x + Math.round(w * (i + 1) / (fans + 1)) - 2, fy = top - 3;
      R(fx, fy, 5, 3, C.k); R(fx + 1, fy, 3, 3, "#6E7682");
      if (spin) { R(fx + 2, fy, 1, 3, "#C9CED6"); } else { R(fx + 1, fy + 1, 3, 1, "#C9CED6"); }
    }
    // sign "DC"
    var sx = x + Math.floor(w / 2) - 4, sy = top + 3;
    R(sx - 1, sy - 1, 9, 7, C.b);
    ["D", "C"].forEach(function (ch, k) { var g = GL[ch]; for (j = 0; j < 5; j++) for (i = 0; i < 3; i++) if (g[j][i] === "1") R(sx + k * 4 + i, sy + j, 1, 1, C.w); });
    // racks
    var cols = small ? 2 : 3, rw = Math.floor((w - 2 - (cols + 1)) / cols), ry = sy + 8, rh = GROUND - ry - 1, li = 0;
    for (var c2 = 0; c2 < cols; c2++) {
      var rx = x + 2 + c2 * (rw + 1);
      R(rx, ry, rw, rh, "#1E2128");
      for (var u = ry + 1; u < ry + rh - 1; u += 2) {
        R(rx + 1, u, rw - 2, 1, "#2B2F37");
        var L = d.leds[li++ % d.leds.length], on = Math.sin(t * L.s * (d.hot > 0 ? 4 : 1) + L.p) > -.2;
        if (on) R(rx + rw - 2, u, 1, 1, d.hot > 0 && Math.random() < .3 ? C.w : L.c);
        if (Math.sin(t * L.s * .7 + L.p * 2) > .5) R(rx + rw - 4, u, 1, 1, L.c);
      }
    }
    if (d.hot > 0) d.hot--;
  }
  function cables(t) {
    DC.forEach(function (d) {
      var from = d.flip ? d.x - 1 : d.x + d.w, len = Math.min(40, Math.floor(W * .18)), dir = d.flip ? -1 : 1;
      for (var i = 0; i < len; i++) R(from + dir * i, GROUND + 2, 1, 1, "#4A3A5E");
      for (var p = 0; p < 3; p++) { var k = Math.floor(((t * 14) + p * len / 3) % len); R(from + dir * k, GROUND + 2, 1, 1, C.eye); }
    });
  }

  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

  /* -------------------------------------------------------------- bucket */
  var BUCKET = [
    "...kkkkkk...",
    "..k......k..",
    ".k........k.",
    "kkkkkkkkkkkk",
    "kBbBbBbBbBbk",
    "kmmmmmmmmddk",
    "kmwbbbbbbddk",
    "kmwbwbbwbddk",
    "kmwbbbbbbddk",
    ".kmmmmmmddk.",
    ".kmmmmmmddk.",
    "..kkkkkkkk.."
  ];
  // rotate the sprite pixel by pixel (nearest neighbour) so it stays crisp
  function buildBucket() {
    var a = -0.75, sw = 12, sh = 12, size = 18, c = document.createElement("canvas");
    c.width = size; c.height = size;
    var g = c.getContext("2d"), cx = sw / 2, cy = sh / 2, ox = size / 2, oy = size / 2, cos = Math.cos(a), sin = Math.sin(a);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var dx = x - ox + .5, dy = y - oy + .5;
      var sx = Math.floor(cos * dx + sin * dy + cx), sy = Math.floor(-sin * dx + cos * dy + cy);
      if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) continue;
      var ch = BUCKET[sy][sx]; if (ch === ".") continue;
      g.fillStyle = C[ch]; g.fillRect(x, y, 1, 1);
    }
    // spout = rotated left end of the rim (sprite 0,4)
    var px = 0 - cx, py = 4 - cy;
    spout = { x: Math.round(cos * px - sin * py + ox), y: Math.round(sin * px + cos * py + oy) };
    bucketSpr = c;
  }

  /* -------------------------------------------------------------- bots */
  function makeBot(r, x) {
    return {
      x: x, base: 7 + r() * (H * .3), h: 0, type: TYPES[(r() * TYPES.length) | 0], ph: r() * 6.28,
      e: .05 + r() * .12,   // energy: 0 sleepy, 1 full, >1.15 hallucinates
      hal: 0, leaf: r() < .5 ? 1 : -1, batt: r() < .18, blink: 0, said: 0, alt: r() < .5
    };
  }

  function eyes(x, y, b, gap) {
    var lit = b.e > .3, col = b.hal ? GLITCH[(Date.now() / 90 | 0) % GLITCH.length] : lit ? C.eye : C.sleep;
    if (!lit && !b.hal) { R(x, y + 1, 2, 1, col); R(x + gap, y + 1, 2, 1, col); return; } // half-closed
    if (b.blink > 0) { R(x, y + 1, 2, 1, col); R(x + gap, y + 1, 2, 1, col); return; }
    R(x, y, 2, 2, col); R(x + gap, y, 2, 2, col);
  }

  // draw the head with its bottom-centre at (cx, cy)
  function head(b, cx, cy, t) {
    var x, y, on = b.e > .3;
    switch (b.type) {
      case "robot":
        x = cx - 4; y = cy - 8;
        R(x, y, 9, 8, C.k); R(x + 1, y + 1, 7, 6, C.m); R(x + 6, y + 1, 2, 6, C.d);
        eyes(x + 2, y + 3, b, 3);
        R(cx, y - 3, 1, 3, C.k); R(cx - 1, y - 4, 3, 1, on && (t * 4 | 0) % 2 ? C.red : C.d);
        R(x - 1, y + 3, 1, 3, C.d); R(x + 9, y + 3, 1, 3, C.d);
        break;
      case "chat":
        x = cx - 5; y = cy - 8;
        R(x + 1, y, 9, 1, C.k); R(x, y + 1, 11, 5, C.k); R(x + 1, y + 6, 9, 1, C.k);
        R(x + 1, y + 1, 9, 5, C.w);
        if (on && !b.hal) { var d = (t * 3 | 0) % 3; for (var i = 0; i < 3; i++) R(x + 3 + i * 2, y + 3, 1, 1, i === d ? C.b : C.B); }
        else eyes(x + 3, y + 2, b, 3);
        R(x + 2, y + 7, 2, 1, C.k); R(x + 2, y + 8, 1, 1, C.k);
        break;
      case "brain":
        x = cx - 4; y = cy - 7;
        R(x + 1, y, 7, 1, C.pinkD); R(x, y + 1, 9, 5, C.pinkD); R(x + 1, y + 6, 7, 1, C.pinkD);
        R(x + 1, y + 1, 7, 5, C.pink); R(cx, y + 1, 1, 5, C.pinkD); R(x + 2, y + 3, 2, 1, C.pinkD); R(x + 5, y + 2, 2, 1, C.pinkD);
        if (on) { R(x + 2, y + 1, 1, 1, C.w); if ((t * 5 | 0) % 3 === 0) R(x + 6, y + 4, 1, 1, C.eye); }
        else eyes(x + 2, y + 2, b, 3);
        break;
      case "chip":
        x = cx - 4; y = cy - 8;
        for (var p = 0; p < 3; p++) { R(x - 1, y + 2 + p * 2, 1, 1, C.gold); R(x + 9, y + 2 + p * 2, 1, 1, C.gold); R(x + 2 + p * 2, y - 1, 1, 1, C.gold); }
        R(x, y, 9, 8, C.chip); R(x + 2, y + 2, 5, 4, on ? (b.hal ? GLITCH[(t * 10 | 0) % 6] : C.b) : "#3A3F4A");
        if (on && (t * 6 | 0) % 2) R(x + 3, y + 3, 1, 1, C.eye);
        if (!on) R(x + 3, y + 4, 3, 1, C.sleep);
        break;
      case "star":
        var s = on ? C.star : "#C9B169", l = on ? C.starL : "#D8CC9A";
        R(cx, cy - 9, 1, 9, s); R(cx - 4, cy - 5, 9, 1, s); R(cx - 1, cy - 7, 3, 5, s); R(cx - 2, cy - 6, 5, 3, s);
        R(cx, cy - 6, 1, 1, l);
        if (on && (t * 2 + b.ph | 0) % 3 === 0) { R(cx + 4, cy - 9, 1, 1, l); R(cx - 4, cy - 2, 1, 1, l); }
        break;
      case "net":
        var nodes = [[cx - 3, cy - 2], [cx + 3, cy - 2], [cx, cy - 6], [cx - 3, cy - 9], [cx + 3, cy - 9]];
        [[0, 2], [1, 2], [2, 3], [2, 4]].forEach(function (e) {
          var a = nodes[e[0]], c2 = nodes[e[1]];
          for (var s2 = 0; s2 <= 4; s2++) R(Math.round(a[0] + (c2[0] - a[0]) * s2 / 4), Math.round(a[1] + (c2[1] - a[1]) * s2 / 4), 1, 1, C.d);
        });
        var pulse = (t * 3 | 0) % 3;
        nodes.forEach(function (n, i) { R(n[0] - 1, n[1] - 1, 2, 2, on ? ((i === 2 && pulse === 0) || (i > 2 && pulse === 1) || (i < 2 && pulse === 2) ? C.eye : C.b) : C.k); });
        break;
    }
    // sleepy extras
    if (!on && !b.hal) {
      if (b.batt) { var bx = cx - 3, by = cy - 15; R(bx, by, 6, 3, C.k); R(bx + 6, by + 1, 1, 1, C.k); R(bx + 1, by + 1, 4, 1, C.w); R(bx + 1, by + 1, 1, 1, C.red); }
      else if (((t * .8 + b.ph) % 3) < 1.6) { var zy = cy - 13 - Math.round(((t * .8 + b.ph) % 3) * 2); R(cx + 3, zy, 4, 1, C.d); R(cx + 5, zy + 1, 1, 1, C.d); R(cx + 4, zy + 2, 1, 1, C.d); R(cx + 3, zy + 3, 4, 1, C.d); }
    }
  }

  /* -------------------------------------------------------------- speech */
  function say(b, text, hal) {
    if (bubbles.length >= 3) return;
    var el = document.createElement("span");
    // sit beside the head, on the side away from the bucket, so the bucket stays visible
    var side = ptr.on || ptr.down ? (ptr.x > b._hx ? "l" : "r") : "";
    el.className = "gbub" + (hal ? " hal" : "") + (side ? " " + side : ""); el.textContent = text;
    el.style.left = ((b._hx + (side === "l" ? -6 : side === "r" ? 6 : 0)) * P) + "px";
    el.style.bottom = ((H - b._hy + (side ? 4 : 12)) * P) + "px";
    wrap.appendChild(el); bubbles.push(el);
    setTimeout(function () { el.classList.add("out"); }, 1700);
    setTimeout(function () { el.remove(); bubbles.splice(bubbles.indexOf(el), 1); }, 2000);
  }

  function feed(b) {
    var before = b.e;
    b.e += .0035;
    if (b.hal) return;
    if (b.e > 1.15) { b.hal = 70; say(b, HAL[(Math.random() * HAL.length) | 0], true); if (window.SFX) SFX.glitch(); return; }
    if (before <= .3 && b.e > .3) { say(b, FED[(Math.random() * FED.length) | 0]); if (window.SFX) SFX.pop(); }
    else if (b.e > .6 && Date.now() - b.said > 4000 && Math.random() < .08) { b.said = Date.now(); say(b, FED[(Math.random() * FED.length) | 0]); }
  }

  /* -------------------------------------------------------------- layout */
  function build() {
    var rect = cv.getBoundingClientRect();
    W = Math.ceil(rect.width / P); H = Math.ceil(rect.height / P); GROUND = H - 5;
    X.pixelCanvas(cv, W, H);
    var r = X.rng(2005 + W);
    bots = [];
    // data centres on both ends; the bots fill everything in between
    var dw = W < 170 ? 15 : 26, dh = W < 170 ? 24 : 34;
    DC = [{ x: 1, w: dw, h: dh, flip: false }, { x: W - dw - 1, w: dw, h: dh, flip: true }];
    DC.forEach(function (d) { d.leds = []; for (var q = 0; q < 40; q++) d.leds.push({ p: r() * 6.28, s: .6 + r() * 2.4, c: r() < .7 ? "#4DFF88" : r() < .7 ? C.eye : "#FFB547" }); d.hot = 0; });
    var x0 = dw + 5, x1 = W - dw - 5, n = Math.max(6, Math.round((x1 - x0) / 5.2));
    for (var i = 0; i < n; i++) bots.push(makeBot(r, x0 + (i / (n - 1)) * (x1 - x0) + (r() * 3 - 1.5)));
    bots.sort(function (a, b) { return b.base - a.base; });
    bots.forEach(function (b) { b.h = b.base * (.75 + .4 * b.e); });
    grass = [];
    G = isDark() ? GN : GD; C.stem = G.stem; C.leaf = G.leaf;
    for (var x = 0; x < W; x++) grass.push({ h: 1 + (r() * 4 | 0), c: r() < .5 ? G.g1 : G.g2, ph: r() * 6 });
    flies = [];
    for (var f = 0; f < Math.round(W / 9); f++) flies.push({ x: r() * W, y: GROUND - 4 - r() * H * .55, p: r() * 6.28, s: .4 + r() * .8 });
    haze = document.createElement("canvas"); haze.width = W; haze.height = H;
    var hc = haze.getContext("2d"), top = GROUND - H * .55;
    for (var yy = Math.floor(top); yy < GROUND; yy++) {
      var a = (yy - top) / (GROUND - top);
      for (var xx = 0; xx < W; xx++) {
        var bump = Math.sin(xx * .21) * 2 + Math.sin(xx * .07 + 1) * 3;
        if (yy < top + 6 + bump) continue;
        if (a > X.bayer(xx >> 1, yy >> 1) * 1.1) { hc.fillStyle = a > .6 ? G.h1 : G.h2; hc.fillRect(xx, yy, 1, 1); }
      }
    }
  }

  /* -------------------------------------------------------------- frame */
  function pour() {
    if (!(ptr.on || ptr.down)) return;
    var sx = Math.round(ptr.x) - 9 + spout.x, sy = Math.round(ptr.y) - 9 + spout.y;
    for (var i = 0; i < 2; i++) {
      var big = Math.random() < .12;
      drops.push({ x: sx + Math.random() * 1.5, y: sy, vx: -.25 - Math.random() * .35, vy: .1 + Math.random() * .2, c: Math.random() < .5 ? C.b : Math.random() < .6 ? C.B : C.w, big: big, db: !big && Math.random() < .04 });
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(haze, 0, 0);

    // bots: stems + heads
    bots.forEach(function (b) {
      b.e = Math.max(.05, b.e - .0006);        // slowly gets sleepy again
      if (b.hal > 0 && --b.hal === 0) b.e = .75;
      if (b.blink > 0) b.blink--; else if (b.e > .3 && Math.random() < .01) b.blink = 2;
      var target = b.base * (.75 + .4 * Math.min(1.1, b.e));
      b.h += (target - b.h) * .08;
      var h = Math.round(b.h), droop = b.e <= .3 ? 1.6 : 0;
      var sway = Math.sin(t * (b.e > .3 ? 2.2 : 1) + b.ph) * (b.e > .3 ? 1.4 : .7) + droop;
      var jit = b.hal ? (Math.random() * 3 | 0) - 1 : 0;
      var baseX = Math.round(b.x), topX = baseX;
      for (var y = 0; y < h; y++) {
        var k = y / h, x = baseX + Math.round(sway * k * k);
        R(x, GROUND - y, 1, 1, C.stem);
        if (y === Math.round(h * .35)) { R(x + b.leaf, GROUND - y, b.leaf > 0 ? 2 : 1, 1, C.leaf); R(x + b.leaf * 2, GROUND - y - 1, 1, 1, C.leaf); }
        topX = x;
      }
      var hy = GROUND - h + (b.e <= .3 ? 1 : 0);
      if (b.hal) { // chromatic split behind the head
        ctx.globalAlpha = .55; var save = C.k;
        C.k = "#FF3BD4"; head(b, topX - 1 + jit, hy, t);
        C.k = "#00E1FF"; head(b, topX + 1 + jit, hy, t);
        C.k = save; ctx.globalAlpha = 1;
      }
      head(b, topX + jit, hy, t);
      b._hx = topX; b._hy = hy;
    });

    // data drops
    pour();
    drops = drops.filter(function (d) {
      d.vy += .09; d.x += d.vx; d.y += d.vy;
      // hit a bot head?
      for (var i = 0; i < bots.length; i++) {
        var b = bots[i];
        if (Math.abs(d.x - b._hx) < 5 && d.y > b._hy - 10 && d.y < b._hy) { feed(b); spl(d.x, d.y, d.c); return false; }
      }
      for (var q = 0; q < DC.length; q++) { var dc = DC[q]; if (d.x >= dc.x && d.x < dc.x + dc.w && d.y >= GROUND - dc.h - 2) { dc.hot = 20; spl(d.x, GROUND - dc.h - 2, d.c); return false; } }
      if (d.y >= GROUND) { spl(d.x, GROUND, d.c); return false; }
      if (d.db) { R(Math.round(d.x) - 1, Math.round(d.y), 3, 1, C.B); R(Math.round(d.x) - 1, Math.round(d.y) + 1, 3, 2, C.b); }
      else R(Math.round(d.x), Math.round(d.y), d.big ? 2 : 1, d.big ? 2 : 2, d.c);
      return d.x > -4 && d.x < W + 4;
    });
    splash = splash.filter(function (s) {
      s.t++; s.x += s.vx; s.y += s.vy; s.vy += .12;
      if (s.t > 7) return false;
      R(Math.round(s.x), Math.round(s.y), 1, 1, s.c);
      return true;
    });

    DC.forEach(function (d) { datacentre(d, t); });

    // front grass + soil
    for (var gx = 0; gx < W; gx++) {
      var g = grass[gx], lean = Math.sin(t * 2 + g.ph) > .6 ? 1 : 0;
      R(gx, GROUND - g.h + 1, 1, g.h, g.c);
      if (lean && g.h > 2) R(gx + 1, GROUND - g.h + 1, 1, 1, g.c);
    }
    R(0, GROUND + 1, W, H - GROUND - 1, G.soil);
    for (var x2 = 0; x2 < W; x2++) for (var y2 = GROUND + 1; y2 < H; y2++) if (X.bayer(x2, y2) < .22) R(x2, y2, 1, 1, G.soil2);
    // fireflies at night
    if (G === GN) flies.forEach(function (f) {
      var fx = Math.round(f.x + Math.sin(t * f.s + f.p) * 6), fy = Math.round(f.y + Math.cos(t * f.s * 1.3 + f.p) * 3), glow = Math.sin(t * 2.2 + f.p * 3);
      if (glow < -.2) return;
      if (glow > .55) { ctx.fillStyle = "rgba(230,255,140,.28)"; ctx.fillRect(fx - 1, fy, 3, 1); ctx.fillRect(fx, fy - 1, 1, 3); }
      R(fx, fy, 1, 1, glow > .55 ? "#F2FF9E" : "#B8D86A");
    });
    R(0, GROUND + 1, W, 1, C.stem);
    cables(t);

    // the bucket replaces the cursor
    if (ptr.on || ptr.down) ctx.drawImage(bucketSpr, Math.round(ptr.x) - 9, Math.round(ptr.y) - 9);
  }
  function spl(x, y, c) { for (var i = 0; i < 3; i++) splash.push({ x: x, y: y - 1, vx: (Math.random() - .5) * 1.2, vy: -.6 - Math.random() * .6, c: c, t: 0 }); }

  /* -------------------------------------------------------------- init */
  var Garden = {};
  window.Garden = Garden;
  Garden.setTheme = function () { if (cv) { build(); draw((performance.now()) / 1000); } };
  Garden.init = function () {
    cv = document.getElementById("garden-cv"); ctx = cv.getContext("2d"); wrap = document.getElementById("garden");
    buildBucket(); build(); draw(0);
    var hint = wrap.querySelector(".garden-hint");
    if (hint && window.matchMedia && matchMedia("(hover: none)").matches) hint.innerHTML = "touch &amp; hold to water the bots with data &darr;";
    addEventListener("resize", function () { clearTimeout(Garden._t); Garden._t = setTimeout(function () { build(); draw(0); }, 150); });
    function pos(e) { var r = cv.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / P; ptr.y = (e.clientY - r.top) / P; }
    cv.addEventListener("pointermove", function (e) { pos(e); if (e.pointerType === "mouse") ptr.on = true; });
    cv.addEventListener("pointerenter", function (e) { pos(e); if (e.pointerType === "mouse") ptr.on = true; });
    cv.addEventListener("pointerleave", function () { ptr.on = false; ptr.down = false; });
    cv.addEventListener("pointerdown", function (e) { pos(e); ptr.down = true; if (e.pointerType !== "mouse") cv.setPointerCapture(e.pointerId); });
    addEventListener("pointerup", function () { ptr.down = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    var t0 = performance.now(), last = 0;
    if (X.reduced) return;
    (function loop(now) {
      requestAnimationFrame(loop);
      var pouring = ptr.on || ptr.down || drops.length;
      if (!visible || now - last < (pouring ? 33 : 80)) return;
      last = now; draw((now - t0) / 1000);
    })(t0);
  };
})();
