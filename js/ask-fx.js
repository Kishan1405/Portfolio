/* The visual layer of "Ask Kishan": a pixel mascot standing in a tiny scene above the
   chat, plus pixel particle bursts (hearts, stars, confetti) over the window.
   Everything is drawn in code. The scene follows the theme: a sunny meadow by day, a
   moonlit meadow at night (nightcap, fireflies, glowing eyes).

   API (used by js/ask.js):
     AskFX.init({ stage, fx, win })   mount
     AskFX.base(name)                 the steady mood: idle | listening | thinking | talking | sleepy
     AskFX.mood(name, ms)             a short mood on top: happy | surprised | glitch | dance
     AskFX.burst(kind, x, y)          heart | star | confetti, x/y in px inside the window
     AskFX.onMood(fn)                 called with the mood currently shown
     AskFX.poke()                     what happens when the mascot is clicked */
(function () {
  "use strict";
  var X = window.PX, S = window.SITE;
  var stage, cv, ctx, win, qEl, P = 4, W = 0, H = 0, GROUND = 0, BX = 0, BY = 0, bg = null;
  var stars = [], clouds = [], flies = [], flowers = [], notes = [], shoot = null;
  var baseMood = "idle", over = null, look = { x: 0, y: 0 }, moodCb = null, lastEff = "", started = false;
  var visible = false, raf = 0, lastDraw = 0, nextBlink = 2.5, blinkUntil = 0, nextWave = 6, waveUntil = 0, pokes = [], qTimer = 0, noteAt = 0;
  var fx, fctx, FW = 0, FH = 0, FS = 3, parts = [], fraf = 0;

  function dark() { return document.documentElement.classList.contains("dark"); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  var PD = { out: "#16171A", shell: "#E8ECF2", shade: "#B7BFCC", body: "#2563C9", led: "#9CC0F2", screen: "#121A2E", eye: "#39D5FF", ball: "#E0483E", cheek: "#FF8FB1" };
  var PN = { out: "#080B1E", shell: "#7480BC", shade: "#4C5688", body: "#33509F", led: "#FFD866", screen: "#080D1F", eye: "#7FE8FF", ball: "#FFD866", cheek: "#E58AB8" };

  /* ------------------------------------------------------------ the scene */
  function buildBg() {
    bg = document.createElement("canvas"); bg.width = W; bg.height = H;
    var b = bg.getContext("2d"), img = b.createImageData(W, H), d = img.data, dk = dark();
    var c0 = dk ? [5, 7, 26] : [143, 195, 242], c1 = dk ? [15, 22, 56] : [198, 224, 247], c2 = dk ? [34, 46, 98] : [234, 241, 247], bands = 6;
    for (var y = 0; y < H; y++) {
      var t = Math.min(1, y / GROUND), q = t * bands, lo = Math.floor(q), fr = q - lo;
      for (var x = 0; x < W; x++) {
        var tt = (lo + (fr > X.bayer(x, y) ? 1 : 0)) / bands, c = tt < .5 ? X.mix(c0, c1, tt * 2) : X.mix(c1, c2, (tt - .5) * 2), i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    b.putImageData(img, 0, 0);
  }

  function build() {
    if (!stage) return;
    P = innerWidth < 640 ? 3 : 4;
    var r = stage.getBoundingClientRect();
    W = Math.max(40, Math.ceil(r.width / P)); H = Math.max(26, Math.ceil(r.height / P));
    cv.width = W; cv.height = H; ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
    GROUND = H - 5; BY = GROUND - 1; BX = Math.round(W * (W < 120 ? .5 : .36));
    var rnd = X.rng(91 + W), i;
    stars = []; for (i = 0; i < W * .32; i++) stars.push({ x: rnd() * W | 0, y: rnd() * (GROUND - 6) | 0, p: rnd() * 6.28, s: .8 + rnd() * 2, big: rnd() < .12 });
    clouds = []; for (i = 0; i < 3; i++) clouds.push({ x: rnd() * W, y: 3 + rnd() * 9, w: 12 + (rnd() * 10 | 0), v: .006 + rnd() * .01 });
    flies = []; for (i = 0; i < 9; i++) flies.push({ x: rnd() * W, y: GROUND - 3 - rnd() * 14, p: rnd() * 6.28, s: .4 + rnd() * .7 });
    flowers = []; for (i = 0; i < Math.round(W / 16); i++) flowers.push({ x: 4 + rnd() * (W - 8) | 0, h: 2 + (rnd() * 3 | 0), c: ["#F28AB2", "#F08A3C", "#7CC8F2", "#F6C64F"][(rnd() * 4) | 0] });
    buildBg();
    if (qEl) { qEl.style.left = (BX * P + 62) + "px"; }
    fitFx();
    drawOnce();
  }

  function circle(c, cx, cy, rad) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (var dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      var hw = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)) + .35);
      if (hw > 0 || Math.abs(dy) < rad) { ctx.fillStyle = c; ctx.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1); }
    }
  }

  function eraseToSky(cx, cy, rad) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (var dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      var hw = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)) + .35);
      if (hw > 0 || Math.abs(dy) < rad) ctx.drawImage(bg, cx - hw, cy + dy, hw * 2 + 1, 1, cx - hw, cy + dy, hw * 2 + 1, 1);
    }
  }

  var FONT = { A: ["010", "101", "111", "101", "101"], S: ["011", "100", "010", "001", "110"], K: ["101", "101", "110", "101", "101"] };

  function scene(t, dk) {
    ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0);
    var sx = Math.round(W * .86), i;
    if (!dk) {                                               // sun, clouds, the odd bird
      circle("#F9DE86", sx, 9, 6); circle("#F6CF55", sx, 9, 4.6);
      for (i = 0; i < 6; i++) { var a = i / 6 * 6.283 + t * .25; if (Math.sin(t * 3 + i * 1.7) > .1) R(sx + Math.cos(a) * 9, 9 + Math.sin(a) * 9, 1, 1, "#F9DE86"); }
      clouds.forEach(function (c) {
        c.x += c.v; if (c.x > W + 4) c.x = -c.w - 4;
        R(c.x + 1, c.y + 2, c.w - 2, 2, "#FFFFFF"); R(c.x + 3, c.y, c.w - 6, 2, "#FFFFFF"); R(c.x, c.y + 3, c.w, 1, "#DCE7F3");
      });
    } else {                                                 // stars, moon with a glow, shooting star
      stars.forEach(function (s) {
        var tw = Math.sin(t * s.s + s.p); if (tw < -.5) return;
        ctx.fillStyle = tw > .6 ? "#FFFFFF" : "#BFC6F0"; ctx.fillRect(s.x, s.y, 1, 1);
        if (s.big && tw > .55) { ctx.fillRect(s.x - 1, s.y, 3, 1); ctx.fillRect(s.x, s.y - 1, 1, 3); }
      });
      for (var gy = -10; gy <= 10; gy++) for (var gx = -10; gx <= 10; gx++) {
        var dd = Math.sqrt(gx * gx + gy * gy); if (dd < 5 || dd > 10) continue;
        if ((1 - (dd - 5) / 5) * .55 > X.bayer(gx + 16, gy + 16)) { ctx.fillStyle = "rgba(200,210,255,.2)"; ctx.fillRect(sx + gx, 9 + gy, 1, 1); }
      }
      circle("#F4F1D8", sx, 9, 4.6); eraseToSky(sx + 2.4, 8, 4);          // crescent: cut a bite out with the sky behind it
      R(sx - 2, 10, 1, 1, "#DDD8B5");
      if (!shoot && Math.random() < .004) shoot = { x: W * (.3 + Math.random() * .6), y: 2 + Math.random() * 8, l: 0 };
      if (shoot) { shoot.l += 1.4; for (i = 0; i < 6; i++) R(shoot.x - shoot.l + i, shoot.y + (shoot.l - i) * .4, 1, 1, i === 0 ? "#FFFFFF" : "rgba(220,230,255," + (.8 - i * .12) + ")"); if (shoot.l > 22) shoot = null; }
    }

    // ground
    var g1 = dk ? "#2E6B3C" : "#6DB86A", g2 = dk ? "#3E8549" : "#8FCB7A", soil = dk ? "#3B2A20" : "#8A5E3F";
    R(0, GROUND, W, 5, g1); R(0, GROUND, W, 1, g2); R(0, H - 1, W, 1, soil);
    for (i = 0; i < W; i += 3) { var tuft = Math.sin(i * 12.9 + t * 1.5) > .6 ? 1 : 0; R(i + tuft, GROUND - 1, 1, 1, g2); }
    flowers.forEach(function (f) {                           // flowers by day, glowing mushrooms at night
      if (!dk) { R(f.x, GROUND - f.h, 1, f.h, "#5FAE5C"); R(f.x - 1, GROUND - f.h - 2, 3, 2, f.c); R(f.x, GROUND - f.h - 3, 1, 1, f.c); R(f.x, GROUND - f.h - 1, 1, 1, "#F6D25A"); }
      else { R(f.x, GROUND - 2, 1, 2, "#B9C6E8"); R(f.x - 1, GROUND - 4, 3, 2, "#6FE3FF"); R(f.x, GROUND - 5, 1, 1, "#6FE3FF"); if (Math.sin(t * 1.4 + f.x) > .2) { ctx.fillStyle = "rgba(111,227,255,.2)"; ctx.fillRect(f.x - 2, GROUND - 5, 5, 4); } }
    });
    var sg = Math.round(W * .12), board = dk ? "#4A3526" : "#F6E7B8", wood = dk ? "#2E2018" : "#8A5E3F", ink = dk ? "#FFE9A8" : "#16171A";   // sign: ASK
    R(sg + 6, GROUND - 7, 1, 7, wood); R(sg - 1, GROUND - 15, 15, 9, wood); R(sg, GROUND - 14, 13, 7, board);
    "ASK".split("").forEach(function (ch, k) { FONT[ch].forEach(function (row, y) { for (var x = 0; x < 3; x++) if (row[x] === "1") R(sg + 1 + k * 4 + x, GROUND - 13 + y, 1, 1, ink); }); });
    if (dk) flies.forEach(function (f) {
      var fx2 = f.x + Math.sin(t * f.s + f.p) * 6, fy2 = f.y + Math.cos(t * f.s * 1.3 + f.p) * 3, gl = Math.sin(t * 2.2 + f.p * 3);
      if (gl < -.2) return;
      if (gl > .5) { ctx.fillStyle = "rgba(230,255,140,.3)"; ctx.fillRect(fx2 - 1, fy2, 3, 1); ctx.fillRect(fx2, fy2 - 1, 1, 3); }
      R(fx2, fy2, 1, 1, gl > .5 ? "#F2FF9E" : "#B8D86A");
    });
  }

  /* ------------------------------------------------------------ the mascot */
  function effective(now) {
    if (over && now < over.until) return over.name;
    over = null; return baseMood;
  }

  function pose(eff, t, now) {
    var p = { dx: 0, dy: 0, bob: 0, headDy: 0, armL: 0, armR: 0, legL: 0, legR: 0, eye: "open", mouth: "smile", look: { x: look.x, y: look.y }, cheeks: false, glasses: false, gear: false, zzz: false, glitch: false, sparkle: false };
    var breathe = (Math.floor(t * 2.2) % 2) ? 1 : 0;
    if (eff === "idle" || eff === "listening" || eff === "talking") { p.bob = breathe; }
    if (t > nextBlink && eff !== "sleepy") { blinkUntil = t + .13; nextBlink = t + 2.4 + Math.random() * 3.2; }
    if (t < blinkUntil && eff !== "sleepy") p.eye = "blink";
    if (eff === "idle") {
      if (t > nextWave && !dark()) { waveUntil = t + 1.5; nextWave = t + 8 + Math.random() * 6; }
      if (t < waveUntil) { p.armR = 1; p.dx = 0; }
    } else if (eff === "listening") {
      p.look = { x: look.x * .5, y: 1 }; p.mouth = "flat";
    } else if (eff === "thinking") {
      p.look = { x: 1, y: -1 }; p.mouth = "flat"; p.gear = true; p.headDy = breathe ? 0 : 0;
    } else if (eff === "talking") {
      p.mouth = (Math.floor(t * 9) % 2) ? "open" : "smile"; p.look = { x: look.x * .4, y: 0 };
    } else if (eff === "happy") {
      var k = clamp((now - over.start) / (over.until - over.start), 0, 1);
      p.eye = "happy"; p.mouth = "smile"; p.cheeks = true; p.dy = -Math.round(3 * Math.sin(Math.PI * Math.min(1, k * 2.2))); p.armL = 1; p.armR = 1;
      if (!dark()) p.glasses = k > .25 && k < .85; else p.sparkle = true;
    } else if (eff === "surprised") {
      var k2 = clamp((now - over.start) / (over.until - over.start), 0, 1);
      p.eye = "wide"; p.mouth = "open"; p.dy = -Math.round(2 * Math.sin(Math.PI * Math.min(1, k2 * 2.5)));
    } else if (eff === "sleepy") {
      p.eye = "sleep"; p.mouth = "flat"; p.headDy = 1; p.zzz = true; p.bob = (Math.floor(t * .9) % 2);
    } else if (eff === "dance") {
      var beat = Math.floor(t * 4.5) % 2;
      p.eye = "happy"; p.mouth = (Math.floor(t * 2.2) % 2) ? "open" : "smile"; p.dx = beat ? 1 : -1; p.dy = beat ? -1 : 0;
      p.armL = beat ? 1 : 0; p.armR = beat ? 0 : 1; p.legL = beat ? 1 : 0; p.legR = beat ? 0 : 1; p.cheeks = true;
    } else if (eff === "nope") {
      var sh = Math.floor(t * 11) % 2;
      p.eye = "open"; p.mouth = "flat"; p.dx = sh ? 1 : -1; p.look = { x: sh ? -1 : 1, y: 0 };
    } else if (eff === "glitch") {
      p.eye = "glitch"; p.mouth = (Math.floor(t * 14) % 2) ? "open" : "flat"; p.glitch = true; p.dx = (Math.random() * 3 | 0) - 1;
    }
    return p;
  }

  function drawBot(p, dk, tint) {
    var c = tint ? { out: tint, shell: tint, shade: tint, body: tint, led: tint, screen: tint, eye: tint, ball: tint, cheek: tint } : (dk ? PN : PD);
    var bx = BX + p.dx, fy = BY + p.dy, legH = 2 + p.bob;
    var bodyBot = fy - legH, bodyTop = bodyBot - 5, headBot = bodyTop - 1, headTop = headBot - 9 + p.headDy, hx = bx - 7;
    var armTop = function (up) { return up ? bodyTop - 3 : bodyTop + 1; };
    var shapes = [
      [hx, headTop, 14, 10, c.shell],                                         // head
      [bx - 5, bodyTop, 10, 6, c.body],                                       // body
      [bx - 7, armTop(p.armL), 2, 4, c.shade], [bx + 5, armTop(p.armR), 2, 4, c.shade],   // arms
      [bx - 4, fy - legH + 1 - p.legL, 3, legH, c.shade], [bx + 1, fy - legH + 1 - p.legR, 3, legH, c.shade],   // legs
      [hx - 1, headTop + 3, 1, 4, c.shade], [hx + 14, headTop + 3, 1, 4, c.shade]       // ear bolts
    ];
    if (!dk) shapes.push([bx, headTop - 2, 1, 2, c.shade]);                   // antenna stem
    if (!tint) shapes.forEach(function (q) { R(q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2, c.out); });
    shapes.forEach(function (q) { R(q[0], q[1], q[2], q[3], q[4]); });
    if (!dk) { R(bx - 1, headTop - 5, 3, 3, c.ball); if (!tint) R(bx - 1, headTop - 5, 1, 1, "#FFB3AD"); }  // antenna ball
    R(hx, headTop, 14, 1, tint ? tint : (dk ? "#98A3D6" : "#FFFFFF"));                                     // rim light on top of the head
    // face screen
    R(hx + 1, headTop + 1, 12, 7, c.screen);
    var ey = headTop + 2 + Math.round(p.look.y), e1 = hx + 3 + Math.round(p.look.x), e2 = hx + 8 + Math.round(p.look.x), mr = headTop + 6;
    var ec = tint || c.eye;
    if (dk && !tint && (p.eye === "open" || p.eye === "wide" || p.eye === "happy")) { ctx.fillStyle = "rgba(127,232,255,.18)"; ctx.fillRect(e1 - 1, ey - 1, 5, 5); ctx.fillRect(e2 - 1, ey - 1, 5, 5); }
    if (p.glasses) { R(hx + 2, ey, 10, 2, "#06060A"); R(hx + 3, ey, 2, 1, "#6B7280"); R(hx + 8, ey, 2, 1, "#6B7280"); R(hx + 6, ey, 2, 1, "#06060A"); }
    else switch (p.eye) {
      case "blink": R(e1, ey + 1, 3, 1, ec); R(e2, ey + 1, 3, 1, ec); break;
      case "happy": [e1, e2].forEach(function (e) { R(e, ey + 2, 1, 1, ec); R(e + 1, ey + 1, 1, 1, ec); R(e + 2, ey + 2, 1, 1, ec); }); break;
      case "sleep": R(e1, ey + 2, 3, 1, ec); R(e2, ey + 2, 3, 1, ec); break;
      case "wide": R(e1, ey - 1, 3, 4, ec); R(e2, ey - 1, 3, 4, ec); R(e1 + 1, ey, 1, 1, "#FFFFFF"); R(e2 + 1, ey, 1, 1, "#FFFFFF"); break;
      case "glitch": ["#FF3BD4", "#39FFB0", "#FFE600", "#00E1FF"].forEach(function (col, i) { R(i % 2 ? e2 : e1, ey + (i > 1 ? 1 : 0), 3, 2, col); }); break;
      default: R(e1, ey, 3, 3, ec); R(e2, ey, 3, 3, ec); R(e1 + 2, ey, 1, 1, "#FFFFFF"); R(e2 + 2, ey, 1, 1, "#FFFFFF");
    }
    if (p.cheeks) { R(hx + 1, headTop + 5, 2, 1, c.cheek); R(hx + 11, headTop + 5, 2, 1, c.cheek); }
    var mc = tint || c.eye;
    if (p.mouth === "smile") { R(hx + 5, mr - 1, 1, 1, mc); R(hx + 6, mr, 2, 1, mc); R(hx + 8, mr - 1, 1, 1, mc); }
    else if (p.mouth === "open") R(hx + 6, mr - 1, 2, 2, mc);
    else R(hx + 5, mr, 4, 1, mc);
    // chest panel
    R(bx - 3, bodyTop + 2, 6, 3, c.screen);
    var lit = Math.floor(performance.now() / 400) % 3;
    for (var i = 0; i < 3; i++) R(bx - 2 + i * 2, bodyTop + 3, 1, 1, i === lit ? c.led : (dk ? "#30406E" : "#33405E"));
    // night: nightcap instead of the antenna
    if (dk) {
      var capY = headTop, lean = p.zzz ? 0 : 1;
      R(hx, capY - 1, 14, 1, "#FFFFFF"); R(hx + 1, capY - 2, 12, 1, "#E0483E");
      R(hx + 2, capY - 3, 10, 1, "#E0483E"); R(hx + 3 + lean, capY - 4, 8, 1, "#E0483E");
      R(hx + 5 + lean, capY - 5, 5, 1, "#E0483E");
      if (p.zzz) { R(hx + 10, capY - 4, 3, 1, "#E0483E"); R(hx + 13, capY - 3, 2, 1, "#E0483E"); R(hx + 14, capY - 1, 2, 2, "#FFFFFF"); }
      else { R(hx + 8 + lean, capY - 7, 2, 2, "#E0483E"); R(hx + 9 + lean, capY - 8, 2, 2, "#FFFFFF"); }
      R(hx + 4, capY - 3, 1, 1, "#FFD866");
    }
    return { headTop: headTop, hx: hx, bx: bx };
  }

  function drawMascot(t, now) {
    var dk = dark(), eff = effective(now), p = pose(eff, t, now);
    if (eff !== lastEff) { lastEff = eff; if (moodCb) moodCb(eff); }
    // ground shadow
    R(BX - 6 + p.dx, GROUND, 12, 1, dk ? "rgba(0,0,0,.35)" : "rgba(30,60,30,.25)");
    var pos;
    if (p.glitch) {
      ctx.globalAlpha = .7; var gp = JSON.parse(JSON.stringify(p));
      gp.dx = p.dx - 2; drawBot(gp, dk, "#FF3BD4"); gp.dx = p.dx + 2; drawBot(gp, dk, "#00E1FF"); ctx.globalAlpha = 1;
      pos = drawBot(p, dk);
      for (var i = 0; i < 3; i++) R(BX - 10, BY - 22 + Math.random() * 22, 22, 1, ["#FF3BD4", "#39FFB0", "#FFE600"][i % 3]);
    } else pos = drawBot(p, dk);
    // extras around the head
    var hy = pos.headTop, bx = pos.bx;
    if (p.gear) {
      var f = Math.floor(t * 6) % 2, gc = dk ? "#FFD866" : "#E0A82E", gx = bx + 8, gy = hy - (dk ? 8 : 6);
      R(gx + 2, gy + 2, 1, 1, gc);
      (f ? [[0, 0], [4, 0], [1, 1], [3, 1], [1, 3], [3, 3], [0, 4], [4, 4]] : [[2, 0], [2, 1], [0, 2], [1, 2], [3, 2], [4, 2], [2, 3], [2, 4]]).forEach(function (q) { R(gx + q[0], gy + q[1], 1, 1, gc); });
      R(gx - 5, gy + 4, 1, 1, gc); R(gx - 3, gy + 2, 1, 1, gc);
    }
    if (p.zzz) {
      for (var z = 0; z < 2; z++) {
        var ph = (t * .7 + z * .5) % 1, zx = bx + 8 + z * 3 + ph * 3, zy = hy - 3 - ph * 9;
        ctx.globalAlpha = 1 - ph;
        ["1111", "0010", "0100", "1111"].forEach(function (row, yy) { for (var xx = 0; xx < 4; xx++) if (row[xx] === "1") R(zx + xx, zy + yy, 1, 1, dk ? "#C9D2FF" : "#5C5F66"); });
        ctx.globalAlpha = 1;
      }
    }
    if (p.sparkle) for (var s = 0; s < 4; s++) { var a2 = t * 3 + s * 1.6; if (Math.sin(a2) > 0) { var sx2 = bx + Math.cos(s * 1.9 + t) * 11, sy2 = hy + 4 + Math.sin(s * 2.3 + t) * 9; R(sx2, sy2, 1, 1, "#FFE38A"); R(sx2 - 1, sy2, 3, 1, "#FFE38A"); R(sx2, sy2 - 1, 1, 3, "#FFE38A"); } }
    if (eff === "dance") {
      if (t > noteAt) { notes.push({ x: bx + (Math.random() * 16 - 8), y: hy - 2, v: .35 + Math.random() * .2, c: ["#E0483E", "#2563C9", "#F4C542", "#3E9A56"][(Math.random() * 4) | 0], l: 0 }); noteAt = t + .28; }
    }
    notes = notes.filter(function (n) { n.y -= n.v; n.l++; R(n.x + 2, n.y, 1, 3, n.c); R(n.x, n.y + 2, 2, 2, n.c); return n.l < 40 && n.y > -4; });
  }

  /* ------------------------------------------------------------ loop */
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (!document.documentElement.classList.contains("case-open") && now - lastDraw >= 48) {
      lastDraw = now; var t = now / 1000, dk = dark();
      scene(t, dk); drawMascot(t, now);
    }
    if (!X.reduced) raf = requestAnimationFrame(frame);
  }
  function drawOnce() { var now = performance.now(); scene(now / 1000, dark()); drawMascot(now / 1000, now); }
  function kick() { if (X.reduced) { drawOnce(); return; } if (!raf && visible) raf = requestAnimationFrame(frame); }

  function setBase(name) { baseMood = name; kick(); }
  function setMood(name, ms) { var now = performance.now(); over = { name: name, start: now, until: now + (ms || 1200) }; kick(); }

  /* ------------------------------------------------------------ poking the mascot */
  function quip(text) {
    if (!qEl) return;
    qEl.textContent = text; qEl.classList.add("on");
    clearTimeout(qTimer); qTimer = setTimeout(function () { qEl.classList.remove("on"); }, 2400);
  }
  function botPoint() { return { x: BX * P, y: stage.offsetTop + (BY - 18) * P }; }
  function poke() {
    var now = performance.now(), q = ((S.ask && S.ask.quips) || {})[dark() ? "night" : "day"] || ["Hey!"];
    pokes = pokes.filter(function (x) { return now - x < 5000; }); pokes.push(now);
    if (pokes.length >= 5) {
      pokes = []; setMood("dance", 4200); quip("Party mode!"); burst("confetti", botPoint().x, botPoint().y);
      if (window.SFX) SFX.party(); return;
    }
    setMood("surprised", 650); quip(q[(Math.random() * q.length) | 0]); burst("star", botPoint().x, botPoint().y);
    if (window.SFX) SFX.poke();
  }

  /* ------------------------------------------------------------ particles (hearts, stars, confetti) */
  var SHAPES = {
    heart: ["01010", "11111", "11111", "01110", "00100"],
    star: ["00100", "01110", "11111", "01110", "00100"],
    dot: ["11", "11"]
  };
  function fitFx() {
    if (!fx || !win) return;
    var r = win.getBoundingClientRect();
    FW = Math.ceil(r.width / FS); FH = Math.ceil(r.height / FS);
    if (fx.width !== FW || fx.height !== FH) { fx.width = FW; fx.height = FH; }
    fctx = fx.getContext("2d");
  }
  function burst(kind, x, y) {
    if (X.reduced || !fctx) return;
    fitFx();
    var n = kind === "confetti" ? 54 : kind === "star" ? 7 : 9, cols = kind === "heart" ? ["#E0483E", "#F28AB2", "#FF6B8A"] : kind === "star" ? ["#F4C542", "#FFE38A", "#FFFFFF"] : ["#E0483E", "#2563C9", "#F4C542", "#3E9A56", "#F28AB2", "#7DA6FF"];
    for (var i = 0; i < n; i++) {
      var ang = kind === "confetti" ? (Math.random() * Math.PI + Math.PI) : (-Math.PI / 2 + (Math.random() - .5) * 2.2), sp = kind === "confetti" ? 1.4 + Math.random() * 2.4 : .7 + Math.random() * 1.3;
      parts.push({ x: x / FS, y: y / FS, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: kind === "confetti" ? .09 : .02, life: 40 + (Math.random() * 28 | 0), s: kind === "confetti" ? "dot" : kind, c: cols[(Math.random() * cols.length) | 0] });
    }
    if (!fraf) fraf = requestAnimationFrame(fxTick);
  }
  function fxTick() {
    fraf = 0; fctx.clearRect(0, 0, FW, FH);
    parts = parts.filter(function (p) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life--;
      if (p.life <= 0 || p.y > FH + 4) return false;
      fctx.globalAlpha = p.life < 12 ? p.life / 12 : 1; fctx.fillStyle = p.c;
      SHAPES[p.s].forEach(function (row, yy) { for (var xx = 0; xx < row.length; xx++) if (row[xx] === "1") fctx.fillRect(Math.round(p.x) + xx, Math.round(p.y) + yy, 1, 1); });
      return true;
    });
    fctx.globalAlpha = 1;
    if (parts.length) fraf = requestAnimationFrame(fxTick); else fctx.clearRect(0, 0, FW, FH);
  }

  /* ------------------------------------------------------------ mount */
  function init(o) {
    if (started) return; started = true;
    stage = o.stage; fx = o.fx; win = o.win;
    cv = stage.querySelector("canvas"); qEl = stage.querySelector(".stage-q");
    build();
    addEventListener("resize", function () { clearTimeout(init._t); init._t = setTimeout(build, 150); });
    document.addEventListener("kv-theme", function () { buildBg(); drawOnce(); });
    addEventListener("pointermove", function (e) {
      if (!visible) return;
      var r = stage.getBoundingClientRect(), cx = r.left + BX * P, cy = r.top + (BY - 12) * P;
      look.x = clamp((e.clientX - cx) / 260, -1, 1); look.y = clamp((e.clientY - cy) / 200, -1, 1);
    }, { passive: true });
    stage.addEventListener("pointerdown", function (e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / P, y = (e.clientY - r.top) / P;
      if (Math.abs(x - BX) < 10 && y > BY - 24 && y < BY + 2) poke();
    });
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / P, y = (e.clientY - r.top) / P;
      stage.style.cursor = (Math.abs(x - BX) < 10 && y > BY - 24 && y < BY + 2) ? "pointer" : "default";
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: .05 }).observe(stage);
    else { visible = true; kick(); }
    document.addEventListener("visibilitychange", kick);
  }

  window.AskFX = {
    init: init,
    base: setBase,
    mood: setMood,
    burst: burst,
    botPoint: botPoint,
    poke: poke,
    quip: quip,
    onMood: function (fn) { moodCb = fn; }
  };
})();
