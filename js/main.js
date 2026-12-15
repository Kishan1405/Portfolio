/* Renders the page from SITE (js/data.js) and wires up every interaction. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ------------------------------------------------------------ toast */
  var toastT = 0;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  /* ------------------------------------------------------------ header */
  function header() {
    $("brand-av").innerHTML = '<img src="assets/avatar.png" alt="" width="36" height="36">';
    $("brand-nm").textContent = S.name;
    var L = S.links;
    $("toplinks").innerHTML =
      '<a class="opt" href="#ask">Ask AI</a>' +
      '<a data-mail href="mailto:' + esc(L.email) + '">Email</a>' +
      '<a href="' + esc(L.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' +
      '<a class="opt" href="' + esc(L.github) + '" target="_blank" rel="noopener">GitHub ↗</a>' +
      '<a href="' + esc(L.resume) + '" target="_blank" rel="noopener">Resume</a>';
    document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = X.icon(el.getAttribute("data-icon")); });
  }

  /* ------------------------------------------------------------ hero */
  function words(text, startIdx) {
    var out = "", i = startIdx;
    text.split(/(\s+)/).forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { out += w; return; }
      out += '<span class="w" style="transition-delay:' + (i++ * 38) + 'ms">' + esc(w) + "</span>";
    });
    return { html: out, i: i };
  }
  function hero() {
    var html = "", i = 0;
    S.headline.forEach(function (seg) {
      if (typeof seg === "string") { var r = words(seg, i); html += r.html; i = r.i; return; }
      var w = words(seg.i, i); i = w.i;
      if (seg.tip) html += '<em class="term" tabindex="0" data-tip="' + esc(seg.tip) + '">' + w.html + "</em>";
      else html += "<em>" + w.html + "</em>";
    });
    $("h1").innerHTML = html;

    $("sub").innerHTML = esc(S.sub.lead) + ' <span class="span-rule">' + esc(S.sub.span) + '<span class="rule" aria-hidden="true"><i>' + esc(S.sub.years) + "</i></span></span>.";
    $("sub2").textContent = S.sub2;

    var ul = $("tags"), r = X.rng(77);
    S.traits.forEach(function (t) {
      var li = document.createElement("li");
      var b = document.createElement("span");
      b.className = "tag"; b.textContent = t; b.tabIndex = 0;
      b.style.setProperty("--r", ((r() * 4 - 2).toFixed(2)) + "deg");
      li.appendChild(b); ul.appendChild(li);
      dragTag(b);
    });
  }

  /* stickers can be peeled off and moved around */
  function dragTag(el) {
    var st = null, dx = 0, dy = 0;
    el.addEventListener("pointerdown", function (e) {
      st = { x: e.clientX - dx, y: e.clientY - dy, moved: false }; el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", function (e) {
      if (!st) return;
      var nx = e.clientX - st.x, ny = e.clientY - st.y;
      if (!st.moved && Math.hypot(nx - dx, ny - dy) < 3) return;
      st.moved = true; el.classList.add("drag");
      dx = nx; dy = ny; el.style.setProperty("--dx", dx + "px"); el.style.setProperty("--dy", dy + "px");
    });
    function end() {
      if (!st) return;
      var moved = st.moved; st = null; el.classList.remove("drag");
      if (!moved) { el.classList.remove("stamp"); void el.offsetWidth; el.classList.add("stamp"); if (window.SFX) SFX.pop(); }
    }
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    el.addEventListener("dblclick", function () { dx = dy = 0; el.style.setProperty("--dx", "0px"); el.style.setProperty("--dy", "0px"); });
  }

  /* greeting typewriter */
  function greet() {
    var el = $("greet"), from = $("greet-from");
    from.textContent = "from " + (S.greetFrom || S.city);
    function finalGreeting() {
      var h = window.Sky ? Sky.hour : new Date().getHours();
      return h >= 5 && h < 12 ? "Good Morning" : h >= 12 && h < 17 ? "Good Afternoon" : "Good Evening";
    }
    if (X.reduced) { el.textContent = finalGreeting(); return; }
    var queue = S.hellos.slice(), cur = "";
    function type(word, cb) {
      var i = 0;
      (function t() { if (i <= word.length) { el.textContent = word.slice(0, i++); setTimeout(t, 75 + Math.random() * 50); } else cb(); })();
    }
    function erase(cb) {
      (function e() { var s = el.textContent; if (s.length) { el.textContent = s.slice(0, -1); setTimeout(e, 38); } else cb(); })();
    }
    function next() {
      if (!queue.length) { type(finalGreeting(), function () {}); return; }
      cur = queue.shift();
      type(cur, function () { setTimeout(function () { erase(function () { setTimeout(next, 220); }); }, 900); });
    }
    setTimeout(next, 500);
  }

  /* ------------------------------------------------------------ now */
  function now() {
    $("now-list").innerHTML = S.now.map(function (n) {
      return '<dt class="' + (n.hl ? "hl" : "") + '">' + esc(n.k) + "</dt><dd>" + esc(n.v) + "</dd>";
    }).join("");
    $("now-list").setAttribute("data-rv", "");
  }

  /* ------------------------------------------------------------ work */
  function work() {
    var r = X.rng(9);
    $("cards").innerHTML = S.work.map(function (w, i) {
      var rot = (i % 2 ? .5 : -.55), tx = 30 + r() * 30;
      return '<article class="card" data-rv style="--r:' + rot + 'deg">' +
        '<span class="tape" style="--tx:' + tx.toFixed(0) + '%;--tr:' + (r() * 6 - 3).toFixed(1) + 'deg" aria-hidden="true"></span>' +
        '<div class="card-media">' + (w.img ? '<img src="' + esc(w.img) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">' : (window.Mocks ? Mocks.html(w.mock) : "")) + "</div>" +
        '<div class="card-body"><span class="card-tag">' + esc(w.tag) + '</span><h3 class="card-ttl">' + esc(w.title) + '</h3><p class="card-line">' + esc(w.line) + '</p><p class="card-desc">' + esc(w.desc) + "</p>" +
        '<div class="card-ctas">' + (w["case"]
          ? '<a class="cta cta-case" href="#/work/' + esc(w["case"]) + '" data-case="' + esc(w["case"]) + '">' + esc(w.cta || "View case study") + " <span>→</span></a>" +
            (w.link ? '<a class="cta2" href="' + esc(w.link) + '" target="_blank" rel="noopener">GitHub ↗</a>' : (w.note ? '<span class="cta-note">' + esc(w.note) + "</span>" : ""))
          : '<a class="cta" href="' + esc(w.link) + '" target="_blank" rel="noopener">' + esc(w.cta || "View project") + " <span>→</span></a>") +
        "</div></div></article>";
    }).join("");
    $("arch").innerHTML = S.archives.map(function (a, i) {
      return '<article class="ac" data-rv style="transition-delay:' + i * 90 + 'ms"><span class="tape" style="--tr:' + (i % 2 ? 2 : -2) + 'deg" aria-hidden="true"></span>' +
        '<span class="ac-n">' + esc(a.n) + " · " + esc(a.tag) + '</span><h4 class="ac-t">' + esc(a.title) + '</h4><p class="ac-d">' + esc(a.desc) + "</p>" +
        '<a class="cta" href="' + esc(a.link) + '" target="_blank" rel="noopener">View more <span>→</span></a></article>';
    }).join("");
    if (window.Mocks) document.querySelectorAll("[data-mock]").forEach(Mocks.run);
  }

  /* ------------------------------------------------------------ recognition */
  function recognition() {
    $("rec").innerHTML = S.recognition.map(function (r, i) {
      return '<li data-rv style="transition-delay:' + i * 80 + 'ms"><span class="ri">' + X.icon(r.icon) + "</span><b>" + esc(r.title) + "</b><small>" + esc(r.meta) + "</small></li>";
    }).join("");
    $("more-n").textContent = S.otherRecognition.length;
    var list = $("more-list"), btn = $("more");
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open);
      if (open) {
        list.innerHTML = S.otherRecognition.map(function (o, i) { return '<li style="animation-delay:' + i * 60 + 'ms"><b>' + esc(o.title) + "</b><small>" + esc(o.meta) + "</small></li>"; }).join("");
        list.hidden = false;
      } else list.hidden = true;
      if (window.SFX) SFX.click();
    });
  }

  /* ------------------------------------------------------------ me */
  function me() {
    var m = S.me;
    $("me-txt").innerHTML = '<p class="lead">' + esc(m.lead) + "</p>" + m.paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    $("me-txt").setAttribute("data-rv", "");
    $("pol").setAttribute("data-rv", "");
    var img = $("pol-img"), cv = $("pol-cv"), pol = $("pol"), cap = $("pol-cap"), hint = $("pol-hint"), btn = $("pol-btn"), busy = false, px = true;
    function label() {
      cap.textContent = px ? m.capPx : m.cap;
      hint.textContent = px ? "Click to reveal" : "Click to pixelate";
      btn.setAttribute("aria-label", px ? "Click to reveal the full photo" : "Click to switch back to pixel art");
    }
    pol.classList.add("pxl"); label();      // pixel art by default
    img.addEventListener("load", function () { if (px && !busy) frame("d"); });
    img.src = m.photo;
    if (img.complete && img.naturalWidth) frame("d");

    var dith = null;
    /* pixel version: downsample, build a small palette with k-means, map with a light ordered dither */
    function dithered() {
      if (dith) return dith;
      var w = 44, h = 55, c = document.createElement("canvas"); c.width = w; c.height = h;
      var g = c.getContext("2d"); g.imageSmoothingEnabled = true; g.drawImage(img, 0, 0, w, h);
      var d = g.getImageData(0, 0, w, h), a = d.data, n = w * h, K = 12, pal = [], i, k, j;
      for (k = 0; k < K; k++) { j = Math.floor((k + .5) / K * n) * 4; pal.push([a[j], a[j + 1], a[j + 2]]); }
      var lab = new Uint8Array(n);
      for (var it = 0; it < 8; it++) {
        var sum = pal.map(function () { return [0, 0, 0, 0]; });
        for (i = 0; i < n; i++) {
          var best = 0, bd = 1e9;
          for (k = 0; k < K; k++) { var dr = a[i * 4] - pal[k][0], dg = a[i * 4 + 1] - pal[k][1], db = a[i * 4 + 2] - pal[k][2], dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; best = k; } }
          lab[i] = best; sum[best][0] += a[i * 4]; sum[best][1] += a[i * 4 + 1]; sum[best][2] += a[i * 4 + 2]; sum[best][3]++;
        }
        pal = pal.map(function (p, q) { var s = sum[q]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : p; });
      }
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        i = y * w + x;
        var off = (X.bayer(x, y) - .5) * 26, r0 = a[i * 4] + off, g0 = a[i * 4 + 1] + off, b0 = a[i * 4 + 2] + off, bi = 0, bv = 1e9;
        for (k = 0; k < K; k++) { var e1 = r0 - pal[k][0], e2 = g0 - pal[k][1], e3 = b0 - pal[k][2], ev = e1 * e1 + e2 * e2 + e3 * e3; if (ev < bv) { bv = ev; bi = k; } }
        a[i * 4] = pal[bi][0]; a[i * 4 + 1] = pal[bi][1]; a[i * 4 + 2] = pal[bi][2];
      }
      g.putImageData(d, 0, 0);
      return (dith = c);
    }
    function frame(b) {
      var ctx;
      if (b === "d") { var s = dithered(); cv.width = s.width; cv.height = s.height; ctx = cv.getContext("2d"); ctx.drawImage(s, 0, 0); return; }
      cv.width = Math.max(4, Math.round(640 / b)); cv.height = Math.max(5, Math.round(800 / b));
      ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, cv.width, cv.height);
    }
    function toggle() {
      if (busy || !img.complete) return; busy = true;
      var seq = px ? ["d", 12, 8, 5, 3, 2] : [2, 3, 5, 8, 12, "d"];
      if (X.reduced) seq = px ? [] : ["d"];
      pol.classList.add("pxl");
      var i = 0;
      (function step() {
        if (i < seq.length) { frame(seq[i++]); setTimeout(step, 70); return; }
        px = !px; busy = false;
        if (!px) pol.classList.remove("pxl");
        label();
        if (window.SFX) SFX.pop();
      })();
    }
    $("pol-btn").addEventListener("click", toggle);
  }

  /* ------------------------------------------------------------ footer */
  function footer() {
    var F = S.footer, L = S.links;
    $("f-with").innerHTML = esc(F.madeWith[0]) + "<br>" + esc(F.madeWith[1]) + ' <span class="hrt">' + X.icon("heart") + "</span>";
    $("f-in").innerHTML = esc(F.madeIn[0]) + "<br>" + esc(F.madeIn[1]);
    $("f-find").innerHTML = '<a href="' + esc(L.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a> · <a data-mail href="mailto:' + esc(L.email) + '">Email</a> · <a href="' + esc(L.github) + '" target="_blank" rel="noopener">GitHub</a><br>' +
      '<a href="' + esc(L.resume) + '" target="_blank" rel="noopener">Resume</a> · <a href="#top">Back to top ↑</a>';
    $("f-credit").innerHTML = "Press <kbd>D</kbd> for dark mode, <kbd>B</kbd> for blueprint, <kbd>M</kbd> for music, <kbd>S</kbd> for sky. Hover the garden to water the bots with data (do not overfeed them).<br><span class=\"by\">" + esc(F.credit) + "</span>";
    $("foot").setAttribute("data-rv", "");
  }

  /* ------------------------------------------------------------ tooltips */
  function tips() {
    var tip = $("tip"), cur = null;
    function show(el) {
      cur = el; tip.textContent = el.getAttribute("data-tip"); tip.hidden = false;
      var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var x = Math.max(10, Math.min(innerWidth - tw - 10, r.left + r.width / 2 - tw / 2)), y = r.top - th - 10;
      if (y < 10) y = r.bottom + 10;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    }
    function hide() { cur = null; tip.hidden = true; }
    document.querySelectorAll("[data-tip]").forEach(function (el) {
      el.addEventListener("mouseenter", function () { show(el); });
      el.addEventListener("mouseleave", hide);
      el.addEventListener("focus", function () { show(el); });
      el.addEventListener("blur", hide);
      el.addEventListener("click", function () { cur === el ? hide() : show(el); });
    });
    addEventListener("scroll", function () { if (cur) hide(); }, { passive: true });
  }

  /* ------------------------------------------------------------ rail + reveal */
  function rail() {
    var links = document.querySelectorAll(".rail a");
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-s") === e.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["now", "work", "journey", "recognition", "me", "ask", "contact"].forEach(function (id) { io.observe($(id)); });
    var heroIo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) links.forEach(function (a) { a.classList.remove("on"); }); }, { rootMargin: "-40% 0px -55% 0px" });
    heroIo.observe(document.querySelector(".hero"));
  }
  function reveal() {
    document.querySelectorAll(".sh, .reel").forEach(function (el) { el.setAttribute("data-rv", ""); });
    var els = document.querySelectorAll("[data-rv]");
    if (!("IntersectionObserver" in window) || X.reduced) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------------------ cord */
  /* The pull cord rides the bottom rail of the window blind. Pull it (or click)
     to roll the blind down over the sky, or back up. */
  function cord() {
    var el = $("cord"), lbl = el.querySelector(".cord-lbl"), tipEl = $("cord-tip"), skyEl = $("sky");
    el.querySelector(".cord-knob").innerHTML = X.icon("knob");
    var REST = 78, x = 0, v = 0, pull = 0, hov = 0, held = false, used = false, raf = 0, y0 = null, dy = 0;
    function rest() { REST = parseFloat(getComputedStyle(el).getPropertyValue("--rest")) || 78; sync(); }
    addEventListener("resize", rest);
    function target() { return (Sky.open ? Sky.shade * skyEl.offsetHeight : 0) + pull + hov; }
    function tick() {
      raf = 0;
      var tg = target();
      if (X.reduced || held) { x = tg; v = 0; } else { v = (v + (tg - x) * .08) * .66; x += v; }
      el.style.setProperty("--cy", (REST + x).toFixed(1) + "px");
      if (Math.abs(tg - x) > .25 || Math.abs(v) > .25 || Sky.animating()) raf = requestAnimationFrame(tick);
      else { x = tg; el.style.setProperty("--cy", (REST + tg).toFixed(1) + "px"); }
    }
    function sync() { if (!raf) raf = requestAnimationFrame(tick); }
    Sky.onframe = sync;
    function labels() {
      var open = Sky.open && !Sky.closing;
      el.setAttribute("aria-pressed", open);
      el.setAttribute("aria-label", open ? "Close the window: hide the live sky" : "Open the window: show the live sky");
      lbl.textContent = open ? "Close window" : "Open window";
      tipEl.innerHTML = Sky.describe() + "<br>Pull the cord to " + (open ? "close" : "open") + " the window.";
    }
    function toggle() {
      used = true;
      el.classList.add("hush");                 // tooltip steps aside while the blind moves
      Sky.toggle();
      store.set("kv-sky", Sky.open && !Sky.closing ? "on" : "off");
      labels(); sync();
    }
    // idle hint: every so often the cord dips, as if a breeze caught it (until it's been used)
    setTimeout(function nudge() {
      if (!used && !held && !hov && !Sky.animating() && !document.hidden && !X.reduced) {
        pull = 7; sync(); setTimeout(function () { if (!held) { pull = 0; sync(); } }, 170);
      }
      if (!used) setTimeout(nudge, 7000);
    }, 3200);

    el.addEventListener("pointerdown", function (e) { y0 = e.clientY; dy = 0; held = true; try { el.setPointerCapture(e.pointerId); } catch (err) {} });
    el.addEventListener("pointermove", function (e) {
      if (y0 == null) return;
      dy = Math.max(0, e.clientY - y0); pull = 50 * (1 - Math.exp(-dy / 50)); sync();
    });
    function up() {
      if (y0 == null) return;
      y0 = null; held = false; pull = 0; sync();
      if (dy > 16 || dy < 6) toggle();          // a real pull, or a plain click
    }
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", function () { y0 = null; held = false; pull = 0; sync(); });
    el.addEventListener("click", function (e) { if (e.detail === 0) toggle(); }); // keyboard
    // hover: the cord dips and the blind peeks down a little
    el.addEventListener("pointerenter", function () { hov = 6; sync(); Sky.peek(.08); labels(); });
    el.addEventListener("pointerleave", function () { hov = 0; sync(); Sky.unpeek(); el.classList.remove("hush"); });
    el.addEventListener("blur", function () { el.classList.remove("hush"); });
    Sky.on(labels);
    if (store.get("kv-sky") === "off") Sky.setOpen(false);
    rest(); labels();
    return toggle;
  }

  /* ------------------------------------------------------------ music */
  /* Music plays on every visit. Browsers keep all website audio muted until the
     visitor's first click, tap or key press (no site can bypass this), so the
     player starts right away and the sound comes in on that first interaction.
     Until then a small bubble invites them to tap. */
  function music() {
    var b = $("tune"), s = $("tune-s"), l = $("tune-l"), skip = false;
    $("tune-i").innerHTML = X.icon("record");
    function ui(on) {
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", on ? "Pause lo-fi music" : "Play lo-fi music");
      s.textContent = on ? "Pause" : "Play";
      var locked = on && Music.locked();
      l.textContent = Music.label();
      b.classList.toggle("locked", locked);
    }
    function toggle() {
      var on = Music.toggle();
      ui(on);
    }
    b.addEventListener("click", function () { if (skip) { skip = false; return; } toggle(); });

    // stay clear of the garden: lift the player above it while it's on screen
    var garden = $("garden"), queued = false;
    function lift() {
      queued = false;
      var over = document.documentElement.classList.contains("case-open") ? 0 : Math.max(0, innerHeight - garden.getBoundingClientRect().top);
      b.style.setProperty("--lift", Math.round(over) + "px");
      var fab = $("ask-fab"); if (fab) fab.style.setProperty("--lift", Math.round(over) + "px");
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(lift); } }
    addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); document.addEventListener("kv-case", queue); lift();

    var evs = ["pointerdown", "mousedown", "touchend", "keydown", "click"];
    function done() { evs.forEach(function (ev) { removeEventListener(ev, unlock, true); }); }
    function unlock(e) {
      done();
      if (!Music.playing() || !Music.locked()) return;
      if (b.contains(e.target)) skip = true;   // first click on the player only unmutes it
      Music.unlock().then(function () { ui(Music.playing()); });
    }
    Music.onstate = function () { ui(Music.playing()); };
    try { localStorage.removeItem("kv-music"); } catch (e) {}   // old builds remembered a pause
    Music.setTrack(document.documentElement.classList.contains("dark") ? "night" : "day");
    Music.onlabel = function () { l.textContent = Music.label(); };
    if (Music.start()) {
      ui(true);
      if (Music.locked()) evs.forEach(function (ev) { addEventListener(ev, unlock, true); });
    } else ui(false);
    return toggle;
  }

  /* ------------------------------------------------------------ theme */
  /* Light or dark. The choice is remembered; with no choice the site follows the
     system setting. Switching reveals the new theme in a stepped pixel circle
     that grows from the toggle (View Transitions where supported). */
  function theme() {
    var html = document.documentElement, nav = $("toplinks");
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "mode"; nav.appendChild(btn);
    function paint() {
      var dark = html.classList.contains("dark");
      btn.innerHTML = X.icon(dark ? "sun" : "moon");
      btn.classList.remove("spin"); void btn.offsetWidth; btn.classList.add("spin");
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      btn.title = dark ? "Light mode (D)" : "Dark mode (D)";
      var meta = $("theme-color"); if (meta) meta.content = dark ? "#0E1120" : "#F2F1EE";
    }
    function apply(dark) {
      html.classList.add("theming");                // snap colours, no fades, so the reveal stays crisp
      html.classList.toggle("dark", dark);
      paint();
      document.dispatchEvent(new Event("kv-theme"));
      if (window.Sky && Sky.setTheme) Sky.setTheme();
      if (window.Garden && Garden.setTheme) Garden.setTheme();
      if (window.Music) { Music.setTrack(dark ? "night" : "day"); if (Music.onlabel) Music.onlabel(); }
      void html.offsetWidth;
      setTimeout(function () { html.classList.remove("theming"); }, 1150);
    }
    function set(dark, fromX, fromY) {
      store.set("kv-theme", dark ? "dark" : "light");
      if (window.SFX) SFX.click();
      if (!document.startViewTransition || X.reduced) { apply(dark); return; }
      var r = Math.hypot(Math.max(fromX, innerWidth - fromX), Math.max(fromY, innerHeight - fromY));
      var vt = document.startViewTransition(function () { apply(dark); });
      vt.ready.then(function () {
        var ease = "cubic-bezier(.76, 0, .24, 1)";
        html.animate({ clipPath: ["circle(0px at " + fromX + "px " + fromY + "px)", "circle(" + r + "px at " + fromX + "px " + fromY + "px)"] },
          { duration: 1100, easing: ease, pseudoElement: "::view-transition-new(root)" });
        html.animate({ filter: ["brightness(1)", "brightness(.78)"] },
          { duration: 1100, easing: ease, pseudoElement: "::view-transition-old(root)" });
      }).catch(function () {});
    }
    function toggle(e) {
      var b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (e && e.clientX) { x = e.clientX; y = e.clientY; }
      set(!html.classList.contains("dark"), x, y);
    }
    btn.addEventListener("click", toggle);
    // follow the system setting live, until the visitor picks one
    if (window.matchMedia) {
      var mq = matchMedia("(prefers-color-scheme: dark)");
      var follow = function (ev) { if (!store.get("kv-theme")) apply(ev.matches); };
      if (mq.addEventListener) mq.addEventListener("change", follow); else if (mq.addListener) mq.addListener(follow);
    }
    paint();
    window.Theme = { toggle: toggle };
    return toggle;
  }

  /* ------------------------------------------------------------ contact */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:-100px;opacity:0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(); } t.remove();
    });
  }
  // Prefilled draft. Used by every "Email" button so a click opens a ready-to-send message.
  function mailParams() { var L = S.links; return "subject=" + encodeURIComponent(L.mailSubject) + "&body=" + encodeURIComponent(L.mailBody); }
  function mailtoUrl() { return "mailto:" + S.links.email + "?" + mailParams(); }
  function gmailUrl() { var L = S.links; return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(L.email) + "&su=" + encodeURIComponent(L.mailSubject) + "&body=" + encodeURIComponent(L.mailBody); }
  function outlookUrl() { var L = S.links; return "https://outlook.live.com/mail/0/deeplink/compose?to=" + encodeURIComponent(L.email) + "&subject=" + encodeURIComponent(L.mailSubject) + "&body=" + encodeURIComponent(L.mailBody); }
  // Try the visitor's mail app. If nothing takes over the window (no mail app set up), the page stays
  // visible and focused, so offer web mail and copy instead.
  function openMail(onFail) {
    var left = false, t;
    function gone() { left = true; }
    window.addEventListener("blur", gone); document.addEventListener("visibilitychange", gone);
    window.addEventListener("pagehide", gone);
    t = setTimeout(function () {
      window.removeEventListener("blur", gone); document.removeEventListener("visibilitychange", gone); window.removeEventListener("pagehide", gone);
      if (!left && !document.hidden && onFail) onFail();
    }, 1400);
    window.location.href = mailtoUrl();
  }
  function wireMail() {
    document.querySelectorAll("a[data-mail]").forEach(function (a) {
      a.setAttribute("href", mailtoUrl());
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (window.SFX) SFX.click();
        openMail(function () { showMailFallback(); });
      });
    });
  }
  function showMailFallback() {
    var box = $("ct-fb");
    if (!box) { toast("No mail app found. Email: " + S.links.email); return; }
    box.hidden = false;
    var c = $("ct"); if (c && c.scrollIntoView) { var r = box.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) box.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  window.openMail = function () { openMail(showMailFallback); };

  function contact() {
    var C = S.contact, L = S.links;
    var st = $("ct-status");
    if (C.open) st.innerHTML = '<i class="led" aria-hidden="true"></i><span>' + esc(C.status) + "</span>"; else st.hidden = true;
    $("ct-h").innerHTML = C.title.map(function (p) { return typeof p === "string" ? esc(p) : "<em>" + esc(p.i) + "</em>"; }).join("");
    $("ct-p").textContent = C.blurb;
    $("ct-mail").innerHTML = X.icon("mailBig");
    $("ct-btns").innerHTML =
      '<button type="button" class="btn pri" id="ct-copy"><span class="bi">' + X.icon("copy") + '</span><span class="bl">Copy email</span></button>' +
      '<a class="btn" data-act="mail" data-mail href="mailto:' + esc(L.email) + '"><span class="bi">' + X.icon("mail") + '</span><span>Email me</span></a>' +
      '<a class="btn" data-act="call" data-tel href="tel:' + esc(L.phoneTel) + '"><span class="bi">' + X.icon("phone") + '</span><span>Call ' + esc(L.phone) + '</span></a>';
    $("ct-fb").innerHTML =
      '<span>No mail app opened? Write it here instead:</span>' +
      '<a href="' + esc(gmailUrl()) + '" target="_blank" rel="noopener">Gmail ↗</a>' +
      '<a href="' + esc(outlookUrl()) + '" target="_blank" rel="noopener">Outlook ↗</a>' +
      '<button type="button" id="ct-fb-copy">Copy address</button>';
    $("ct-fb-copy").addEventListener("click", function () {
      copyText(L.email).then(function () { toast("Email copied to clipboard"); if (window.SFX) SFX.pop(); }, function () { toast("Email: " + L.email); });
    });
    // phones dial; computers usually can't, so copy the number instead
    $("ct-btns").querySelector("[data-tel]").addEventListener("click", function (e) {
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
        e.preventDefault();
        copyText(L.phone).then(function () { toast("Number copied: " + L.phone); if (window.SFX) SFX.pop(); }, function () { toast("Call Kishan: " + L.phone); });
      }
    });
    $("ct-links").innerHTML =
      '<a href="' + esc(L.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' +
      '<a href="' + esc(L.github) + '" target="_blank" rel="noopener">GitHub ↗</a>' +
      '<a href="' + esc(L.resume) + '" target="_blank" rel="noopener">Resume ↓</a>';
    wireMail();
    ["ct-status", "ct-h", "ct-p", "ct-btns", "ct-links", "ct-meta"].forEach(function (id) { $(id).setAttribute("data-rv", ""); });

    var btn = $("ct-copy"), bl = btn.querySelector(".bl"), bi = btn.querySelector(".bi"), tm = 0;
    btn.addEventListener("click", function () {
      function done(ok) {
        clearTimeout(tm);
        btn.classList.toggle("ok", ok);
        bl.textContent = ok ? "Copied" : "Copy failed";
        bi.innerHTML = ok ? X.icon("check") : X.icon("copy");
        toast(ok ? "Email copied to clipboard" : "Could not copy. Use the Email me button instead.");
        if (ok && window.SFX) SFX.pop();
        tm = setTimeout(function () { btn.classList.remove("ok"); bl.textContent = "Copy email"; bi.innerHTML = X.icon("copy"); }, 2200);
      }
      copyText(L.email).then(function () { done(true); }, function () { done(false); });
    });

    var meta = $("ct-meta");
    function clock() {
      var t = "";
      try { t = new Intl.DateTimeFormat("en-IN", { timeZone: S.geo.tz, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()).toLowerCase(); } catch (e) {}
      meta.textContent = S.city + ", India" + (t ? " · " + t + " " + (S.geo.tzLabel || "") : "");
    }
    clock(); setInterval(clock, 20000);
  }

  /* ------------------------------------------------------------ blueprint */
  function blueprint() {
    var on = document.documentElement.classList.toggle("bp");
    document.querySelectorAll(".sec, .hero, .card, .ac, .pol, .foot").forEach(function (el) {
      if (on) el.setAttribute("data-bp", Math.round(el.offsetWidth) + " × " + Math.round(el.offsetHeight));
      else el.removeAttribute("data-bp");
    });
    toast(on ? "Blueprint mode on · press B to exit" : "Blueprint mode off");
  }

  /* ------------------------------------------------------------ boot */
  function boot() {
    header(); hero(); now(); work(); recognition(); me(); footer();
    if (window.Journey) Journey.init();
    if (window.Ask) Ask.init();
    contact();
    Sky.init();
    var toggleSky = cord(), toggleMusic = music(), toggleTheme = theme();
    Enter.on(greet); tips(); rail(); reveal();
    Reel.init(); Garden.init();
    if (window.Cases) Cases.init();

    var go = function () { document.querySelector(".hero").classList.add("in"); $("h1").classList.add("in"); };
    Enter.on(function () {
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { requestAnimationFrame(go); });
      setTimeout(go, 1200);
    });

    addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
      var k = e.key.toLowerCase();
      if (k === "b") blueprint();
      else if (k === "m") toggleMusic();
      else if (k === "d") toggleTheme();
      else if (k === "s") { toggleSky(); toast(Sky.open && !Sky.closing ? "Window opening" : "Window closing"); }
    });

    if (!/^#/.test(location.hash)) scrollTo(0, 0);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
