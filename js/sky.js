/* Live pixel sky.
   Scene follows the local time in SITE.city; weather comes from Open-Meteo (free, no key).
   Rendered at low resolution on a canvas and scaled up with crisp pixels. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX;
  var P = 4;                 // CSS px per sky pixel
  var cv, ctx, W = 0, H = 0, bg, mask, clouds = [], stars = [], drops = [], birds = [];
  var t0 = performance.now(), last = 0, raf = 0, open = true, flash = 0, shoot = null;

  var Sky = {
    open: true,
    scene: "day",
    hour: 12,
    wx: null,        // {kind, temp, code, wind, cover}
    listeners: [],
    on: function (fn) { this.listeners.push(fn); },
    emit: function () { var self = this; this.listeners.forEach(function (f) { f(self); }); }
  };
  window.Sky = Sky;

  var SCENES = {
    morning: { top: "#9CCBF4", mid: "#CFE5F8", bot: "#EEF3F7", sun: true },
    day:     { top: "#8FC3F2", mid: "#C6E0F7", bot: "#EAF1F7", sun: true },
    dusk:    { top: "#5A5DA6", mid: "#E1958A", bot: "#F7D6AA", sun: true },
    night:   { top: "#121836", mid: "#2B3263", bot: "#555C8E", sun: false },
    dark:    { top: "#05071A", mid: "#0F1638", bot: "#1F2A5C", sun: false }
  };

  function cityHour() {
    try {
      var f = new Intl.DateTimeFormat("en-GB", { timeZone: S.geo.tz, hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      f.forEach(function (p) { if (p.type === "hour") h = +p.value; if (p.type === "minute") m = +p.value; });
      return (h % 24) + m / 60;
    } catch (e) { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  }
  function isDark() { return document.documentElement.classList.contains("dark"); }
  // dark mode always shows the night sky
  function sceneFor(h) { if (isDark()) return "night"; return h >= 5.5 && h < 10 ? "morning" : h >= 10 && h < 17 ? "day" : h >= 17 && h < 19.5 ? "dusk" : "night"; }

  function wxKind(code) {
    if (code == null) return "clear";
    if (code <= 1) return "clear";
    if (code <= 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if (code >= 95) return "storm";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    if (code >= 71 && code <= 77) return "snow";
    return "cloudy";
  }

  /* ---------------------------------------------------------- layers */
  function palette() {
    var sc = isDark() ? SCENES.dark : SCENES[Sky.scene], k = Sky.wx ? Sky.wx.kind : "clear";
    var top = X.hex(sc.top), mid = X.hex(sc.mid), bot = X.hex(sc.bot);
    if (k === "cloudy" || k === "rain" || k === "storm" || k === "fog") {
      var grey = X.hex(Sky.scene === "night" ? "#2E3242" : "#AEB8C4"), amt = k === "cloudy" ? .35 : .6;
      top = X.mix(top, grey, amt); mid = X.mix(mid, grey, amt * .8); bot = X.mix(bot, grey, amt * .5);
    }
    return [top, mid, bot];
  }

  function buildBg() {
    bg = document.createElement("canvas"); bg.width = W; bg.height = H;
    var b = bg.getContext("2d"), img = b.createImageData(W, H), d = img.data, pal = palette();
    var bands = 7;
    for (var y = 0; y < H; y++) {
      var t = Math.min(1, y / (H * .7));
      var q = t * bands, lo = Math.floor(q), fr = q - lo;
      for (var x = 0; x < W; x++) {
        var tt = (lo + (fr > X.bayer(x, y) ? 1 : 0)) / bands;
        var c = tt < .5 ? X.mix(pal[0], pal[1], tt * 2) : X.mix(pal[1], pal[2], (tt - .5) * 2);
        var i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    b.putImageData(img, 0, 0);

    // dissolve mask: pixels to erase at the bottom so the sky melts into the grid paper
    mask = document.createElement("canvas"); mask.width = W; mask.height = H;
    var m = mask.getContext("2d"), mi = m.createImageData(W, H), md = mi.data, start = H * .3;
    for (var yy = Math.floor(start); yy < H; yy++) {
      var a = 1 - (yy - start) / (H - start);       // 1 = keep, 0 = erase
      a = Math.pow(a, 1.25);
      for (var xx = 0; xx < W; xx++) {
        // coarse 2x2 blocks for a chunkier dither
        var keep = a > X.bayer(xx, yy);
        if (!keep) md[(yy * W + xx) * 4 + 3] = 255;
      }
    }
    m.putImageData(mi, 0, 0);
  }

  function makeCloud(r, x) {
    var w = 9 + (r() * 18 | 0), puffs = [], n = 3 + (w / 6 | 0);
    for (var i = 0; i < n; i++) {
      var px = (i / (n - 1)) * w, mid = 1 - Math.abs(px / w - .5) * 2;
      puffs.push({ dx: px, dy: -(mid * (2 + r() * 3)), r: 2 + mid * (1.5 + r() * 2.2) });
    }
    return { x: x, y: 6 + r() * (H * .3), w: w, puffs: puffs, v: .4 + r() * .6, depth: r() };
  }

  function seed() {
    var r = X.rng(1405 + W), k = Sky.wx ? Sky.wx.kind : "clear";
    var cover = Sky.wx && Sky.wx.cover != null ? Sky.wx.cover / 100 : (k === "clear" ? .25 : .7);
    var n = Math.round(2 + cover * 6 + W / 200);
    if (k === "rain" || k === "storm" || k === "fog") n += 4;
    clouds = [];
    for (var i = 0; i < n; i++) clouds.push(makeCloud(r, r() * (W + 60) - 30));
    clouds.sort(function (a, b) { return a.depth - b.depth; });
    stars = [];
    var ns = isDark() ? W * .42 : W * .18, tints = ["#FFFFFF", "#CFE0FF", "#FFF2C9", "#BFC6F0"];
    for (var j = 0; j < ns; j++) stars.push({ x: r() * W | 0, y: r() * H * (isDark() ? .7 : .55) | 0, p: r() * 6.28, sp: .8 + r() * 1.8, big: r() < .1, c: tints[(r() * tints.length) | 0] });
    shoot = null;
    drops = [];
    var nd = k === "rain" ? W * .5 : k === "storm" ? W * .8 : k === "snow" ? W * .3 : 0;
    for (var d = 0; d < nd; d++) drops.push({ x: r() * W, y: r() * H, v: .7 + r() * .6 });
    birds = [];
  }

  function circle(c, cx, cy, rad) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (var dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      var hw = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)) + .35);
      if (hw > 0 || Math.abs(dy) < rad) c.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
    }
  }

  /* ---------------------------------------------------------- frame */
  /* adv=false redraws without moving anything (used while the blind animates at 60fps,
     so clouds keep their slow pixel pace) */
  function draw(now, adv) {
    if (adv === undefined) adv = true;
    var t = (now - t0) / 1000, k = Sky.wx ? Sky.wx.kind : "clear", night = Sky.scene === "night";
    var wind = Sky.wx && Sky.wx.wind != null ? Math.min(3, .5 + Sky.wx.wind / 12) : 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0);

    if (night) {
      stars.forEach(function (s) {
        var tw = Math.sin(t * (s.sp || 1.6) + s.p);
        if (tw < -.6) return;
        ctx.fillStyle = tw > .7 ? "#FFFFFF" : (s.c || "#BFC6F0");
        ctx.fillRect(s.x, s.y, 1, 1);
        if (s.big && tw > .6) { ctx.fillRect(s.x - 1, s.y, 3, 1); ctx.fillRect(s.x, s.y - 1, 1, 3); }
      });
    }

    // sun / moon follows the hour
    var h = Sky.hour, frac, cx, cy;
    if (!night) {
      frac = Math.max(0, Math.min(1, (h - 6) / 13));
      cx = (W < 160 ? W * .36 : Math.max(10, W * .05)) + frac * Math.max(10, W * .12); cy = 22 - Math.sin(frac * Math.PI) * 9;
      var core = Sky.scene === "dusk" ? "#F59B57" : "#F6CF55", rim = Sky.scene === "dusk" ? "#F7B678" : "#F9DE86";
      if (k !== "rain" && k !== "storm") {
        ctx.fillStyle = rim; circle(ctx, cx, cy, 6.5);
        ctx.fillStyle = core; circle(ctx, cx, cy, 5);
        // sparkle pixels
        ctx.fillStyle = rim;
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * 6.283 + t * .25, on = Math.sin(t * 3 + i * 1.7) > .2;
          if (on) ctx.fillRect(Math.round(cx + Math.cos(a) * 10), Math.round(cy + Math.sin(a) * 10), 1, 1);
        }
      }
    } else {
      frac = isDark() && !(h >= 19.5 || h < 5.5) ? .35 : ((h + 24 - 19.5) % 24) / 10;
      cx = (W < 160 ? W * .36 : Math.max(10, W * .05)) + Math.min(1, frac) * Math.max(10, W * .12); cy = 20 - Math.sin(Math.min(1, frac) * Math.PI) * 8;
      // soft dithered glow around the moon
      for (var gy = -11; gy <= 11; gy++) for (var gx = -11; gx <= 11; gx++) {
        var dd = Math.sqrt(gx * gx + gy * gy); if (dd < 5.5 || dd > 11) continue;
        var ga = (1 - (dd - 5.5) / 5.5) * .55;
        if (ga > X.bayer(gx + 16, gy + 16)) { ctx.fillStyle = "rgba(200,210,255,.22)"; ctx.fillRect(Math.round(cx) + gx, Math.round(cy) + gy, 1, 1); }
      }
      ctx.fillStyle = "#F4F1D8"; circle(ctx, cx, cy, 5);
      ctx.fillStyle = "#E2DDBC"; ctx.fillRect(Math.round(cx) - 2, Math.round(cy) + 1, 2, 1); ctx.fillRect(Math.round(cx) + 1, Math.round(cy) - 3, 1, 1);
      ctx.fillStyle = X.rgb(palette()[0]); circle(ctx, cx + 2.5, cy - 1.5, 4.2);
      // shooting star every so often
      if (adv && !shoot && Math.random() < (isDark() ? .012 : .004)) shoot = { x: W * (.3 + Math.random() * .6), y: 2 + Math.random() * H * .25, l: 0 };
      if (shoot) {
        if (adv) shoot.l += 1.6;
        for (var q = 0; q < 7; q++) { var sx = Math.round(shoot.x - shoot.l + q), sy = Math.round(shoot.y + (shoot.l - q) * .45); ctx.fillStyle = q === 0 ? "#FFFFFF" : "rgba(220,230,255," + (.8 - q * .11) + ")"; ctx.fillRect(sx, sy, 1, 1); }
        if (shoot.l > 26) shoot = null;
      }
    }

    // birds (day only, every so often)
    if (adv && !night && k !== "storm" && Math.random() < .002 && birds.length < 2) birds.push({ x: -6, y: 10 + Math.random() * 20, v: .5 + Math.random() * .4 });
    ctx.fillStyle = "#3A3F55";
    birds = birds.filter(function (b) {
      if (adv) b.x += b.v; var up = Math.floor(t * 6 + b.y) % 2;
      var bx = Math.round(b.x), by = Math.round(b.y + Math.sin(t * 2 + b.y) * 1.5);
      ctx.fillRect(bx, by, 1, 1); ctx.fillRect(bx + 4, by, 1, 1); ctx.fillRect(bx + 2, by + 1, 1, 1);
      ctx.fillRect(bx + 1, by + (up ? -1 : 1), 1, 1); ctx.fillRect(bx + 3, by + (up ? -1 : 1), 1, 1);
      return b.x < W + 8;
    });

    // clouds
    var cWhite = night ? "#3E4570" : (k === "rain" || k === "storm") ? "#C9CFD8" : "#FFFFFF";
    var cShade = night ? "#2F355C" : (k === "rain" || k === "storm") ? "#A9B1BE" : "#DCE7F3";
    clouds.forEach(function (c) {
      if (adv) c.x += c.v * wind * .06 * (0.5 + c.depth);
      if (c.x > W + 10) c.x = -c.w - 14;
      var ox = Math.round(c.x), oy = Math.round(c.y);
      ctx.fillStyle = cShade;
      c.puffs.forEach(function (p) { circle(ctx, ox + p.dx, oy + p.dy + 1, p.r); });
      ctx.fillRect(ox - 1, oy, c.w + 2, 2);
      ctx.fillStyle = cWhite;
      c.puffs.forEach(function (p) { circle(ctx, ox + p.dx, oy + p.dy - .5, p.r - .6); });
    });

    // rain / snow
    if (drops.length) {
      ctx.fillStyle = k === "snow" ? "#FFFFFF" : night ? "#8C96C8" : "#7E9BC0";
      drops.forEach(function (d) {
        if (adv) { d.y += (k === "snow" ? .25 : 1.6) * d.v; d.x += k === "snow" ? Math.sin(t + d.v * 9) * .1 : .3; }
        if (d.y > H) { d.y = -2; d.x = Math.random() * W; }
        ctx.fillRect(Math.round(d.x) % W, Math.round(d.y), 1, k === "snow" ? 1 : 2);
      });
    }
    if (k === "storm") {
      if (flash <= 0 && Math.random() < .004) flash = 3;
      if (flash > 0) { ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(0, 0, W, H); flash--; }
    }
    if (k === "fog") {
      ctx.fillStyle = isDark() ? "rgba(14,17,32,.35)" : "rgba(242,241,238,.35)";
      for (var fy = 0; fy < H; fy += 3) ctx.fillRect(0, fy, W, 1);
    }

    // dissolve into the page
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    // the roller blind: a paper-coloured panel with slats rolls over the sky
    if (Sky.shade > 0) {
      var sh = Math.round(Sky.shade * H);
      ctx.fillStyle = BLIND.bg; ctx.fillRect(0, 0, W, sh);
      ctx.fillStyle = BLIND.slat;
      for (var sy = 2; sy < sh - 1; sy += 3) ctx.fillRect(0, sy, W, 1);
      ctx.fillStyle = BLIND.rail; ctx.fillRect(0, sh - 1, W, 1);
      if (sh < H) { ctx.fillStyle = BLIND.shadow; ctx.fillRect(0, sh, W, 1); }
    }
  }
  var BLIND_L = { bg: "#F2F1EE", slat: "rgba(22,23,26,.10)", rail: "rgba(22,23,26,.45)", shadow: "rgba(22,23,26,.08)" };
  var BLIND_D = { bg: "#0E1120", slat: "rgba(230,233,242,.07)", rail: "rgba(230,233,242,.35)", shadow: "rgba(0,0,0,.3)" };
  var BLIND = BLIND_L;

  /* ---------------------------------------------------------- blind */
  Sky.shade = 0; Sky.closing = false; var tw = null, skyEl;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function shadeTo(to, dur, delay) {
    if (X.reduced) { Sky.shade = to; finish(to); return; }
    tw = { from: Sky.shade, to: to, t0: performance.now() + (delay || 0), dur: Math.max(1, dur) };
  }
  function finish(to) {
    if (to === 1 && Sky.closing) { Sky.closing = false; open = Sky.open = false; Sky.shade = 0; skyEl.style.visibility = "hidden"; Sky.emit(); }
  }
  function step(now) {
    if (!tw) return false;
    var k = Math.min(1, Math.max(0, (now - tw.t0) / tw.dur));
    Sky.shade = tw.from + (tw.to - tw.from) * ease(k);
    if (k >= 1) { var to = tw.to; tw = null; Sky.shade = to; finish(to); }
    return true;
  }
  Sky.animating = function () { return !!tw; };
  Sky.toggle = function () {
    if (tw && tw.to !== .08 && tw.from !== .08) {  // pulled again mid-roll: reverse smoothly from where it is
      if (Sky.closing) { Sky.closing = false; shadeTo(0, 950 * Sky.shade); if (window.SFX) SFX.blind(true, 0, .95 * Sky.shade); }
      else { Sky.closing = true; shadeTo(1, 950 * (1 - Sky.shade)); if (window.SFX) SFX.blind(false, 0, .95 * (1 - Sky.shade)); }
      Sky.emit(); return;
    }
    if (Sky.open && !Sky.closing) {               // close: blind rolls down
      Sky.closing = true; shadeTo(1, 950);
      if (window.SFX) SFX.blind(false, 0, .95);
    } else {                                      // open: sky returns covered, blind rolls up
      Sky.closing = false; open = Sky.open = true; Sky.shade = 1;
      skyEl.style.visibility = "visible"; draw(performance.now(), false);
      shadeTo(0, 950, 380);
      if (window.SFX) SFX.blind(true, .38, .95);
    }
    Sky.emit();
  };
  Sky.peek = function (v) { if (Sky.open && !Sky.closing && !tw) shadeTo(v, 420); };
  Sky.unpeek = function () { if (Sky.open && !Sky.closing && Sky.shade > 0 && Sky.shade < .2 && (!tw || tw.to < .2)) shadeTo(0, 420); };

  function loop(now) {
    raf = requestAnimationFrame(loop);
    var moving = step(now);
    if (Sky.onframe && (moving || Sky.cordBusy)) Sky.onframe();
    if (!open || document.hidden) return;
    var adv = !X.reduced && now - last >= 1000 / 14;          // low frame rate suits the pixel look
    if (adv) last = now;
    if (adv || moving) draw(now, adv);
  }

  function resize() {
    var nw = Math.ceil(innerWidth / P), nh = Math.ceil(cv.parentNode.offsetHeight / P);
    if (nw === W && nh === H && bg) return;
    W = nw; H = nh; X.pixelCanvas(cv, W, H);
    buildBg(); seed(); draw(performance.now());
  }

  function refresh() {
    Sky.hour = cityHour();
    var sc = sceneFor(Sky.hour);
    var changed = sc !== Sky.scene;
    Sky.scene = sc;
    if (changed && W) { buildBg(); seed(); }
    Sky.emit();
  }

  function fetchWeather() {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + S.geo.lat + "&longitude=" + S.geo.lon +
      "&current=weather_code,is_day,temperature_2m,cloud_cover,wind_speed_10m&timezone=auto";
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 4000);
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
      clearTimeout(to);
      var c = d && d.current; if (!c) return;
      Sky.wx = { code: c.weather_code, kind: wxKind(c.weather_code), temp: Math.round(c.temperature_2m), wind: c.wind_speed_10m, cover: c.cloud_cover };
      if (W) { buildBg(); seed(); }
      Sky.emit();
    }).catch(function () { clearTimeout(to); });
  }

  /* instant set, no animation (used to restore the visitor's last choice) */
  Sky.setOpen = function (v) {
    open = Sky.open = v; Sky.closing = false; Sky.shade = 0; tw = null;
    skyEl.style.visibility = v ? "visible" : "hidden";
    if (v) draw(performance.now());
    Sky.emit();
  };

  /* called when the theme flips: rebuild the sky for day or night, redraw at once */
  Sky.setTheme = function () {
    BLIND = isDark() ? BLIND_D : BLIND_L;
    Sky.scene = sceneFor(Sky.hour);
    if (W) { buildBg(); seed(); draw(performance.now(), false); }
    Sky.emit();
  };

  Sky.describe = function () {
    var k = Sky.wx ? Sky.wx.kind : null, words = { clear: "clear skies", cloudy: "clouds rolling in", fog: "a foggy haze", rain: "rain", storm: "a thunderstorm", snow: "snow (really?)" };
    var hh = Math.floor(Sky.hour), mm = Math.round((Sky.hour - hh) * 60), ampm = hh >= 12 ? "pm" : "am", h12 = ((hh + 11) % 12) + 1;
    var time = h12 + ":" + (mm < 10 ? "0" : "") + mm + " " + ampm;
    if (Sky.wx) return "Live sky over " + S.city + ": <b>" + words[k] + ", " + Sky.wx.temp + "°C</b> at " + time + ".";
    return "This window shows " + S.city + "’s sky. It’s <b>" + time + "</b> there right now.";
  };

  Sky.init = function () {
    cv = document.getElementById("sky-cv"); skyEl = document.getElementById("sky");
    BLIND = isDark() ? BLIND_D : BLIND_L;
    ctx = cv.getContext("2d");
    Sky.hour = cityHour(); Sky.scene = sceneFor(Sky.hour);
    resize();
    addEventListener("resize", function () { clearTimeout(Sky._rz); Sky._rz = setTimeout(resize, 120); });
    raf = requestAnimationFrame(loop);
    fetchWeather();
    setInterval(refresh, 60000);
    setInterval(fetchWeather, 15 * 60000);
    Sky.emit();
  };
})();
