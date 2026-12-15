/* Case study pages.
   A full-screen reader that opens over the page at #/work/<id>, so the music, the
   sky and the theme carry on without a reload. Content lives in SITE.cases. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX;
  var html = document.documentElement;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var root, inner, scroller, prog, crumb, current = null, trigger = null, ownEntry = false, busy = false, baseTitle = document.title, io = null, flows = [];

  /* ------------------------------------------------------------ pixel wipe
     Blocks of page colour sweep across the screen, the content swaps while it is
     covered, then the blocks blink away in the same order. */
  function wipe(mid, done) {
    if (X.reduced) { mid(); if (done) done(); return; }
    var cv = document.createElement("canvas");
    cv.className = "wipe"; cv.setAttribute("aria-hidden", "true");
    var B = 22, w = Math.ceil(innerWidth / B), h = Math.ceil(innerHeight / B), ctx = X.pixelCanvas(cv, w, h);
    var bg = getComputedStyle(document.body).backgroundColor, order = new Float32Array(w * h), i;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) order[y * w + x] = (x / w) * .55 + X.bayer(x, y) * .45;
    document.body.appendChild(cv);
    function paint(k, cover) {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = bg;
      for (i = 0; i < order.length; i++) if (cover ? order[i] <= k : order[i] > k) ctx.fillRect(i % w, (i / w) | 0, 1, 1);
    }
    function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    var t0 = performance.now();
    (function cover(now) {
      var k = Math.min(1, (now - t0) / 420);
      paint(ease(k) * 1.001, true);
      if (k < 1) { requestAnimationFrame(cover); return; }
      mid();
      var t1 = performance.now();
      (function reveal(now2) {
        var k2 = Math.min(1, (now2 - t1) / 520);
        paint(ease(k2) * 1.001, false);
        if (k2 < 1) { requestAnimationFrame(reveal); return; }
        cv.remove(); if (done) done();
      })(t1);
    })(t0);
  }

  /* ------------------------------------------------------------ shell */
  function build() {
    root = document.createElement("div");
    root.className = "case"; root.id = "case"; root.hidden = true; root.tabIndex = -1;
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "case-t");
    root.innerHTML =
      '<div class="case-bar"><div class="case-bar-in wrap">' +
        '<button type="button" class="case-back"><span class="cb-i">' + X.icon("arrowL") + '</span><span>Back to work</span></button>' +
        '<span class="case-crumb"></span>' +
      '</div><i class="case-prog" aria-hidden="true"><b></b></i></div>' +
      '<article class="case-in wrap"></article>';
    document.body.appendChild(root);
    inner = root.querySelector(".case-in"); prog = root.querySelector(".case-prog b"); crumb = root.querySelector(".case-crumb");
    root.querySelector(".case-back").addEventListener("click", function () { close(); });

    if (window.Theme) {                                  // dark mode switch for the reader (the page header is hidden)
      var tb = document.createElement("button");
      tb.type = "button"; tb.className = "mode case-mode";
      var paintTb = function () {
        var dark = html.classList.contains("dark");
        tb.innerHTML = X.icon(dark ? "sun" : "moon");
        tb.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      };
      tb.addEventListener("click", function (e) { Theme.toggle(e); });
      document.addEventListener("kv-theme", paintTb); paintTb();
      root.querySelector(".case-bar-in").appendChild(tb);
    }

    var ticking = false;
    root.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = root.scrollHeight - root.clientHeight;
        prog.style.width = (max > 0 ? Math.min(100, root.scrollTop / max * 100) : 0).toFixed(1) + "%";
      });
    }, { passive: true });
  }

  /* ------------------------------------------------------------ content */
  function workFor(id) { for (var i = 0; i < S.work.length; i++) if (S.work[i]["case"] === id) return i; return -1; }

  function flowHTML(f, id) {
    var cols = 0, n = 0, flat = [];
    f.lanes.forEach(function (l) { cols = Math.max(cols, l.length); });
    var out = '<div class="fl" data-flow="' + id + '" style="--cols:' + cols + '">';
    if (f.paths.length > 1) {
      out += '<div class="fl-tabs" role="tablist" aria-label="Request path">' + f.paths.map(function (p, i) {
        return '<button type="button" role="tab" class="fl-tab" data-p="' + i + '" aria-selected="' + (i === 0) + '">' + esc(p.label.split(":")[0]) + "</button>";
      }).join("") + "</div>";
    }
    f.lanes.forEach(function (lane, li) {
      out += '<div class="fl-lane" style="--n:' + lane.length + '">';
      lane.forEach(function (nd, i) {
        n++; flat.push(nd);
        out += '<button type="button" class="fl-n" data-id="' + nd.id + '"><i class="fl-no">' + n + "</i><b>" + esc(nd.t) + "</b><span>" + esc(nd.s) + "</span></button>";
        if (i < lane.length - 1) out += '<span class="fl-ar" aria-hidden="true" data-from="' + nd.id + '" data-to="' + lane[i + 1].id + '"></span>';
      });
      out += "</div>";
      if (li < f.lanes.length - 1) out += '<div class="fl-turn" aria-hidden="true" data-lane="' + (li + 1) + '"></div>';
    });
    if (f.stores && f.stores.length) {
      out += '<div class="fl-stores">' + f.stores.map(function (s, i) {
        return '<div class="fl-store" data-s="' + i + '"><b>' + esc(s.t) + "</b><span>" + esc(s.s) + "</span><em>idle</em></div>";
      }).join("") + "</div>";
    }
    out += '<div class="fl-cap" aria-live="polite"><p class="fl-cap-top"><b class="fl-path"></b><span class="fl-step"></span></p><p class="fl-desc"></p></div></div>';
    return out;
  }

  function render(id) {
    var c = S.cases[id], wi = workFor(id), w = S.work[wi], nx = S.work[(wi + 1) % S.work.length];
    var parts = w.title.split(": "), head = esc(parts[0]), sub = parts[1] ? '<span class="cs-sub">: ' + esc(parts.slice(1).join(": ")) + "</span>" : "";
    var n = 0, sec = function (label) { n++; return '<h2 class="sh cs-sh" data-rv><span class="sh-n">0' + n + "</span><span>" + label + "</span></h2>"; };
    var h = '<header class="cs-head">' +
      '<p class="cs-kick">' + esc(c.kicker) + "</p>" +
      '<h1 class="cs-title" id="case-t">' + head + sub + "</h1>" +
      '<p class="cs-line">' + esc(w.line) + "</p>" +
      '<dl class="cs-meta">' + c.meta.map(function (m) { return "<div><dt>" + esc(m[0]) + "</dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl></header>" +
      '<figure class="cs-hero" data-rv><span class="tape" aria-hidden="true"></span><div class="cs-media">' + (window.Mocks ? Mocks.html(c.mock) : "") + "</div></figure>";
    if (c.shots && c.shots.length) {
      h += '<div class="cs-shots">' + c.shots.map(function (s) {
        return '<figure data-rv><img loading="lazy" src="' + esc(s.src) + '" alt="' + esc(s.alt || "") + '">' + (s.cap ? "<figcaption>" + esc(s.cap) + "</figcaption>" : "") + "</figure>";
      }).join("") + "</div>";
    }
    h += '<section class="cs-sec">' + sec("Overview") + '<div class="cs-body" data-rv>' + c.overview.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></section>";
    h += '<section class="cs-sec">' + sec("The problem") + '<div class="cs-body" data-rv>' + c.problem.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></section>";
    h += '<section class="cs-sec">' + sec("How it works") + '<p class="cs-cap" data-rv>' + esc(c.flow.title) + ". Hover or tap a step to read what it does.</p>" + '<div data-rv>' + flowHTML(c.flow, id) + "</div></section>";
    h += '<section class="cs-sec">' + sec("Key decisions") + '<div class="dcs">' + c.decisions.map(function (d, i) {
      return '<article class="dc" data-rv style="transition-delay:' + (i % 2) * 90 + 'ms"><i class="dc-n">0' + (i + 1) + "</i><h3>" + esc(d.t) + "</h3><p>" + esc(d.d) + "</p></article>";
    }).join("") + "</div></section>";
    if (c.learned && c.learned.length) {
      h += '<section class="cs-sec">' + sec("What I learned") + '<div class="cs-body learned" data-rv>' + c.learned.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></section>";
    }
    h += '<section class="cs-sec">' + sec("By the numbers") + '<div class="rss">' + c.results.map(function (r, i) {
      var cu = /^\d+/.test(r.big);
      return '<div class="rs" data-rv style="transition-delay:' + i * 90 + 'ms"><span class="rs-big"' + (cu ? ' data-cu="' + esc(r.big) + '"' : "") + ">" + esc(r.big) + '</span><span class="rs-l">' + esc(r.label) + "</span></div>";
    }).join("") + "</div></section>";
    h += '<section class="cs-sec">' + sec("Built with") + '<ul class="chips" data-rv>' + c.stack.map(function (s) { return '<li class="chip">' + esc(s) + "</li>"; }).join("") + "</ul></section>";
    h += '<footer class="cs-foot">' + (c.note ? '<p class="cs-note" data-rv>' + esc(c.note) + "</p>" : "") + '<div class="cs-links" data-rv>' + (c.links || []).map(function (l) {
      return '<a class="btn pri" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + " ↗</a>";
    }).join("") + '<button type="button" class="btn case-close">' + X.icon("arrowL", "px") + " Back to work</button></div>" +
      '<a class="cs-next" data-rv href="#/work/' + esc(nx["case"]) + '" data-case="' + esc(nx["case"]) + '"><span class="cs-next-k">Next case study</span><b>' + esc(nx.title) + "</b><i>" + esc(nx.line) + '</i><span class="ar">' + X.icon("arrowR") + "</span></a></footer>";
    return h;
  }

  /* ------------------------------------------------------------ flow diagram */
  function mountFlow(el, f) {
    var nodes = {}, info = {}, order = [];
    f.lanes.forEach(function (l) { l.forEach(function (nd) { info[nd.id] = nd; order.push(nd.id); }); });
    [].forEach.call(el.querySelectorAll(".fl-n"), function (b) { nodes[b.getAttribute("data-id")] = b; });
    var arrows = [].slice.call(el.querySelectorAll(".fl-ar")), turns = [].slice.call(el.querySelectorAll(".fl-turn")), stores = [].slice.call(el.querySelectorAll(".fl-store"));
    var tabs = [].slice.call(el.querySelectorAll(".fl-tab")), cPath = el.querySelector(".fl-path"), cStep = el.querySelector(".fl-step"), cDesc = el.querySelector(".fl-desc");
    var pi = 0, si = -1, hover = null, locked = null, pinned = false, vis = false, timer = 0;

    function idx(ids, id) { return ids.indexOf(id); }
    function paint() {
      var p = f.paths[pi], ids = p.ids, len = ids.length, act = locked || hover || (si >= 0 && si < len ? ids[si] : null);
      order.forEach(function (id) {
        var i = idx(ids, id), b = nodes[id];
        b.classList.toggle("on", id === act);
        b.classList.toggle("done", i >= 0 && i < si && id !== act);
        b.classList.toggle("fl-skip", i < 0 && id !== act);
      });
      arrows.forEach(function (a) {
        var from = a.getAttribute("data-from"), to = a.getAttribute("data-to"), fi = idx(ids, from), ti = idx(ids, to);
        a.classList.toggle("on", fi >= 0 && ti >= 0 && ti === fi + 1 && si > fi);
      });
      turns.forEach(function (t) {
        var lane = +t.getAttribute("data-lane"), reached = false;
        f.lanes.forEach(function (l, li) { if (li >= lane) l.forEach(function (nd) { var i = idx(ids, nd.id); if (i >= 0 && si >= i) reached = true; }); });
        t.classList.toggle("on", reached);
      });
      stores.forEach(function (el2, k) {
        var s = f.stores[k], mode = "";
        if (act && s.uses.indexOf(act) >= 0) mode = "read"; else if (act && s.writes.indexOf(act) >= 0) mode = "write";
        el2.classList.toggle("read", mode === "read"); el2.classList.toggle("write", mode === "write");
        el2.querySelector("em").textContent = mode === "read" ? "reading" : mode === "write" ? "updating" : "idle";
      });
      cPath.textContent = p.label;
      var ai = act ? idx(ids, act) : -1;
      cStep.textContent = act ? (ai >= 0 ? "Step " + (ai + 1) + " of " + len : "Not used on this path") : si >= len ? "Complete" : "";
      cDesc.textContent = act ? ((p.over && p.over[act]) || info[act].d) : si >= len ? (p.done || "Run complete.") : "Hover or tap a step to see what it does.";
    }
    function tick() {
      if (!vis || hover || locked) return;
      var len = f.paths[pi].ids.length;
      si++;
      if (si > len) { si = 0; if (!pinned && f.paths.length > 1) { pi = (pi + 1) % f.paths.length; syncTabs(); } }
      paint();
    }
    function syncTabs() { tabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === pi); }); }
    function start() { if (X.reduced || timer) return; if (si < 0) si = 0; paint(); timer = setInterval(tick, 1500); }
    function stop() { clearInterval(timer); timer = 0; }

    order.forEach(function (id) {
      var b = nodes[id];
      b.addEventListener("mouseenter", function () { hover = id; paint(); });
      b.addEventListener("mouseleave", function () { hover = null; paint(); });
      b.addEventListener("focus", function () { hover = id; paint(); });
      b.addEventListener("blur", function () { hover = null; paint(); });
      b.addEventListener("click", function () { locked = locked === id ? null : id; paint(); if (window.SFX) SFX.click(); });
    });
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pi = i; si = 0; pinned = true; locked = null; syncTabs(); paint(); if (window.SFX) SFX.click(); });
    });
    if (X.reduced) { si = f.paths[0].ids.length; }
    paint();
    var o = null;
    if ("IntersectionObserver" in window) {
      o = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; vis ? start() : stop(); }, { threshold: .3 });
      o.observe(el);
    } else { vis = true; start(); }
    flows.push({ disconnect: function () { if (o) o.disconnect(); stop(); } });
  }

  function countUp(el) {
    var m = /^(\d+)(.*)$/.exec(el.getAttribute("data-cu") || "");
    if (!m || X.reduced) return;
    var n = +m[1], suf = m[2], i = 0, steps = 14; el.textContent = "0" + suf;
    (function t() { i++; el.textContent = Math.round(n * i / steps) + suf; if (i < steps) setTimeout(t, 48); })();
  }

  function mount(id) {
    var c = S.cases[id];
    inner.innerHTML = render(id);
    crumb.textContent = "Work / " + S.work[workFor(id)].title.split(": ")[0];
    root.scrollTop = 0; prog.style.width = "0%";
    flows.forEach(function (o) { o.disconnect(); }); flows = [];
    if (io) io.disconnect();
    var els = inner.querySelectorAll("[data-rv]");
    if (!("IntersectionObserver" in window) || X.reduced) {
      [].forEach.call(els, function (e) { e.classList.add("in"); });
    } else {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("in"); io.unobserve(e.target);
          var cu = e.target.querySelector && e.target.querySelector("[data-cu]"); if (cu) countUp(cu);
        });
      }, { rootMargin: "0px 0px -8% 0px" });
      [].forEach.call(els, function (e) { io.observe(e); });
    }
    if (window.Mocks) [].forEach.call(inner.querySelectorAll("[data-mock]"), Mocks.run);
    mountFlow(inner.querySelector(".fl"), c.flow);
    inner.querySelector(".case-close").addEventListener("click", function () { close(); });
    document.title = S.work[workFor(id)].title.split(": ")[0] + " · case study · " + S.name;
  }

  /* ------------------------------------------------------------ open, close, route */
  function show(id, o) {
    o = o || {};
    if (!S.cases[id] || busy) return;
    var swap = !!current;
    if (!swap && !o.instant) trigger = o.from || null;
    function finish() {
      if (!swap) { root.hidden = false; html.classList.add("case-open"); }
      mount(id); current = id;
      root.focus({ preventScroll: true });
      document.dispatchEvent(new Event("kv-case"));
    }
    if (o.push) {
      var url = "#/work/" + id;
      if (swap) history.replaceState({ case: id }, "", url); else { history.pushState({ case: id }, "", url); ownEntry = true; }
    } else if (!swap) ownEntry = !!(history.state && history.state.case);
    if (o.instant) { finish(); return; }
    busy = true;
    wipe(finish, function () { busy = false; });
  }

  function hide(o) {
    o = o || {};
    if (!current || busy) return;
    function finish() {
      root.hidden = true; html.classList.remove("case-open"); inner.innerHTML = ""; current = null;
      flows.forEach(function (x) { x.disconnect(); }); flows = [];
      document.title = baseTitle;
      document.dispatchEvent(new Event("kv-case"));
      var t = trigger && document.body.contains(trigger) ? trigger : document.querySelector(".card-ttl");
      if (t) { if (!t.hasAttribute("tabindex") && t.tagName !== "A" && t.tagName !== "BUTTON") t.tabIndex = -1; try { t.focus({ preventScroll: true }); } catch (e) {} }
    }
    busy = true;
    wipe(finish, function () { busy = false; });
  }

  function close() {
    if (!current || busy) return;
    if (ownEntry) { ownEntry = false; history.back(); }                 // popstate hides it
    else { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} hide(); }
  }

  function parse() { var m = /^#\/work\/([a-z0-9-]+)$/.exec(location.hash || ""); return m && S.cases[m[1]] ? m[1] : null; }

  function init() {
    build();
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-case]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); show(a.getAttribute("data-case"), { push: true, from: a });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current) { e.preventDefault(); close(); }
    });
    addEventListener("popstate", function () {
      var id = parse();
      if (id) { if (current && current !== id) show(id, {}); else if (!current) show(id, {}); }
      else if (current) { ownEntry = false; hide(); }
    });
    var first = parse();
    if (first) {
      var go = function () { show(first, { instant: true }); };
      window.Enter ? Enter.on(go) : go();
    }
  }

  window.Cases = { init: init, open: function (id) { show(id, { push: true }); }, close: close };
})();
