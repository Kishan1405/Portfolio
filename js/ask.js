/* "Ask Kishan": a small pixel chat window.
   - The suggested questions (chips) have premade answers: instant and free.
   - Anything typed goes to /api/ask (see api/ask.js), which answers only from facts
     about Kishan. If that is unavailable, the closest premade answer is used instead.
   Content (chips, answers, limits, messages) lives in SITE.ask in js/data.js. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX, A = S.ask;
  var $ = function (id) { return document.getElementById(id); };
  var log, input, sendBtn, chipsEl, history = [], busy = false, turns = 0, showMore = false, inited = false;

  function today() { return new Date().toISOString().slice(0, 10); }
  function quota() {
    try { var o = JSON.parse(localStorage.getItem("kv-ask") || "{}"); return o.d === today() ? o : { d: today(), n: 0 }; } catch (e) { return { d: today(), n: 0 }; }
  }
  function bump() { var o = quota(); o.n++; try { localStorage.setItem("kv-ask", JSON.stringify(o)); } catch (e) {} }
  function norm(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, "").replace(/\s+/g, " ").trim(); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, X.reduced ? 0 : ms); }); }
  function toBottom() { log.scrollTop = log.scrollHeight; }

  /* ------------------------------------------------------------ messages */
  function row(role) {
    var r = document.createElement("div");
    r.className = "msg " + role;
    r.innerHTML = (role === "a" ? '<span class="av" aria-hidden="true">' + X.icon("bot") + "</span>" : "") + '<div class="col"><div class="bub"></div></div>';
    log.appendChild(r);
    return r;
  }
  function say(role, text) { var r = row(role); r.querySelector(".bub").textContent = text; toBottom(); return r; }

  var typingRow = null;
  function typing(on) {
    if (on && !typingRow) {
      typingRow = row("a"); typingRow.classList.add("typing");
      typingRow.querySelector(".bub").innerHTML = "<i></i><i></i><i></i>";
      typingRow.querySelector(".bub").setAttribute("aria-label", "Typing");
      toBottom();
    } else if (!on && typingRow) { typingRow.remove(); typingRow = null; }
  }

  function typeOut(bub, text) {
    return new Promise(function (done) {
      if (X.reduced) { bub.textContent = text; toBottom(); done(); return; }
      var i = 0, skip = false;
      function stop() { skip = true; }
      log.addEventListener("pointerdown", stop, { once: true });
      (function step() {
        if (skip || i >= text.length) { bub.textContent = text; toBottom(); log.removeEventListener("pointerdown", stop); done(); return; }
        i = Math.min(text.length, i + 2);
        bub.textContent = text.slice(0, i); toBottom();
        setTimeout(step, 17);
      })();
    });
  }

  function ctaLinks(r, list) {
    if (!list || !list.length) return;
    var w = document.createElement("div"); w.className = "ask-ctas";
    list.forEach(function (c) {
      var a = document.createElement("a"); a.className = "ask-cta"; a.textContent = c.label + (c.email ? "" : " →");
      if (c.c) { a.href = "#/work/" + c.c; a.setAttribute("data-case", c.c); }
      else if (c.email) { a.href = "mailto:" + S.links.email + "?subject=" + encodeURIComponent("Hello from your portfolio"); a.className += " pri"; }
      else { a.href = c.href; if (/^https?:/.test(c.href)) { a.target = "_blank"; a.rel = "noopener"; a.textContent = c.label + " ↗"; } }
      w.appendChild(a);
    });
    r.querySelector(".col").appendChild(w);
  }

  function reply(text, ctas) {
    var wantsEmail = /\[\[email\]\]/i.test(text);
    text = text.replace(/\s*\[\[email\]\]\s*/gi, " ").trim();
    var r = row("a"), list = (ctas || []).slice();
    if (wantsEmail && !list.some(function (c) { return c.email; })) list.push({ label: "Email Kishan", email: true });
    if (window.SFX) SFX.pop();
    return typeOut(r.querySelector(".bub"), text).then(function () { ctaLinks(r, list); toBottom(); return text; });
  }

  /* ------------------------------------------------------------ choosing an answer */
  function chipFor(text) {
    var n = norm(text);
    for (var i = 0; i < A.chips.length; i++) if (norm(A.chips[i].q) === n) return A.chips[i];
    return null;
  }
  function bestChip(text) {
    var t = " " + norm(text) + " ", best = null, top = 0;
    A.chips.forEach(function (c) {
      var s = 0; c.kw.forEach(function (k) { if (t.indexOf(" " + k + " ") >= 0 || t.indexOf(k) >= 0) s++; });
      if (s > top) { top = s; best = c; }
    });
    return best;
  }
  function remember(q, a) {
    history.push({ r: "u", t: q }, { r: "a", t: a.replace(/\[\[email\]\]/gi, "").trim() });
    history = history.slice(-6);
  }

  function fallback(text, line) {
    var c = bestChip(text);
    var lead = c ? "My AI brain is offline right now, but this should help. " : (line || A.lines.offline);
    var ctas = c ? (c.ctas || []) : [{ label: "Email Kishan", email: true }];
    return reply(lead + (c ? c.a : ""), ctas);
  }

  function setBusy(b) {
    busy = b; input.disabled = b; sendBtn.disabled = b;
    chipsEl.classList.toggle("busy", b);
  }

  function ask(raw, chip) {
    if (busy) return Promise.resolve();
    var text = String(raw).replace(/\s+/g, " ").trim().slice(0, 300);
    if (!text) return Promise.resolve();
    chip = chip || chipFor(text);
    say("u", text); input.value = ""; turns++;
    if (window.SFX) SFX.click();
    setBusy(true);
    var done = function () { setBusy(false); if (!matchMedia("(hover: none)").matches) input.focus({ preventScroll: true }); };

    if (chip) {                                   // premade: instant and free
      markUsed(chip);
      typing(true);
      return wait(520).then(function () { typing(false); return reply(chip.a, chip.ctas); }).then(function (a) { remember(chip.q, a); }).then(done, done);
    }
    if (turns > 14) { typing(true); return wait(400).then(function () { typing(false); return reply(A.lines.long, [{ label: "Email Kishan", email: true }]); }).then(done, done); }
    if (quota().n >= A.dailyLimit) { typing(true); return wait(400).then(function () { typing(false); return reply(A.lines.limit, [{ label: "Email Kishan", email: true }]); }).then(done, done); }

    typing(true);
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    return fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, h: history }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (res) {
        clearTimeout(timer); typing(false);
        if (res.s === 200 && res.j && res.j.a) { bump(); return reply(res.j.a).then(function (a) { remember(text, a); }); }
        if (res.s === 429) return reply(A.lines.rate, [{ label: "Email Kishan", email: true }]);
        return fallback(text);
      })
      .catch(function () { clearTimeout(timer); typing(false); return fallback(text); })
      .then(done, done);
  }

  /* ------------------------------------------------------------ chips */
  function markUsed(chip) { chip.used = true; renderChips(); }
  function renderChips() {
    chipsEl.innerHTML = "";
    A.chips.forEach(function (c, i) {
      if (i >= A.shown && !showMore) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "chipq" + (c.used ? " used" : ""); b.textContent = c.q;
      b.addEventListener("click", function () { ask(c.q, c); });
      chipsEl.appendChild(b);
    });
    if (!showMore && A.chips.length > A.shown) {
      var m = document.createElement("button");
      m.type = "button"; m.className = "chipq more"; m.textContent = "More questions +";
      m.addEventListener("click", function () { showMore = true; renderChips(); });
      chipsEl.appendChild(m);
    }
  }

  /* ------------------------------------------------------------ build */
  function build() {
    $("ask-win").innerHTML =
      '<div class="ask-bar"><i></i><i></i><i></i><span class="ask-t">kishan-assistant</span>' +
      '<span class="ask-st"><b class="ask-ai">AI</b><span class="led" aria-hidden="true"></span>online</span></div>' +
      '<div class="ask-log" id="ask-log" role="log" aria-live="polite" aria-label="Conversation with Kishan’s assistant"></div>' +
      '<div class="ask-chips" id="ask-chips"></div>' +
      '<form class="ask-form" id="ask-form" autocomplete="off"><label class="sr" for="ask-in">Ask a question about Kishan</label>' +
      '<input id="ask-in" type="text" maxlength="300" placeholder="Ask anything about Kishan…" enterkeyhint="send">' +
      '<button type="submit" class="ask-send" id="ask-send"><span>Send</span><span class="ask-sendi">' + X.icon("arrowR") + "</span></button></form>";
    $("ask-note").textContent = A.note;
    log = $("ask-log"); input = $("ask-in"); sendBtn = $("ask-send"); chipsEl = $("ask-chips");
    $("ask-form").addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    say("a", A.greet);
    renderChips();
    ["ask-win", "ask-note"].forEach(function (id) { $(id).setAttribute("data-rv", ""); });
  }

  /* floating pill so the assistant is reachable from anywhere on the page */
  function fab() {
    var a = document.createElement("a");
    a.className = "ask-fab"; a.id = "ask-fab"; a.href = "#ask";
    a.innerHTML = '<span class="fi">' + X.icon("spark") + "</span><span>Ask Kishan</span>";
    document.body.appendChild(a);
    var section = $("ask"), inView = false, ready = false;
    function sync() { a.classList.toggle("on", ready && !inView); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; sync(); }, { threshold: .15 }).observe(section);
    var go = function () { setTimeout(function () { ready = true; sync(); }, 3500); };
    window.Enter ? Enter.on(go) : go();
  }

  function focusSoon() { if (!matchMedia("(hover: none)").matches) setTimeout(function () { input.focus({ preventScroll: true }); }, 650); }

  function init() {
    if (inited || !$("ask-win")) return; inited = true;
    build(); fab();
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href="#ask"]');
      if (a) focusSoon();
    });
  }

  window.Ask = { init: init };
})();
