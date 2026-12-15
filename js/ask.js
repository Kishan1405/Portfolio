/* "Ask Kishan": a small pixel chat window with a mascot (see js/ask-fx.js).
   - The suggested questions (chips) have premade answers: instant and free.
   - Typed fun commands (/joke, /dance, /hallucinate ...) are premade too.
   - Anything else goes to /api/ask (see api/ask.js), which answers only from facts
     about Kishan. If that is unavailable, the closest premade answer is used.
   Content (chips, answers, commands, limits, messages) lives in SITE.ask in js/data.js. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX, A = S.ask;
  var $ = function (id) { return document.getElementById(id); };
  var win, log, input, sendBtn, chipsEl, tryEl, moodEl, sndBtn, hintEl;
  var history = [], busy = false, turns = 0, showAll = false, interacted = false, lastTopic = null, inited = false;
  var soundOn = true, lastAct = Date.now(), thinkTimer = 0, phTimer = 0, phIdx = 0, cmds = [];
  try { soundOn = localStorage.getItem("kv-ask-snd") !== "off"; } catch (e) {}

  function today() { return new Date().toISOString().slice(0, 10); }
  function quota() {
    try { var o = JSON.parse(localStorage.getItem("kv-ask") || "{}"); return o.d === today() ? o : { d: today(), n: 0 }; } catch (e) { return { d: today(), n: 0 }; }
  }
  function bump() { var o = quota(); o.n++; try { localStorage.setItem("kv-ask", JSON.stringify(o)); } catch (e) {} }
  function norm(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, "").replace(/\s+/g, " ").trim(); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, X.reduced ? 0 : ms); }); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function night() { return document.documentElement.classList.contains("dark"); }
  function toBottom() { log.scrollTop = log.scrollHeight; }
  function fx(name) { return window.AskFX ? AskFX[name] : null; }
  function base(m) { if (window.AskFX) AskFX.base(m); }
  function mood(m, ms) { if (window.AskFX) AskFX.mood(m, ms); }
  function sfx(n, a) { if (soundOn && window.SFX && SFX[n]) SFX[n](a); }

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
  function typing(on, labels) {
    clearInterval(thinkTimer);
    if (on) {
      if (!typingRow) {
        typingRow = row("a"); typingRow.classList.add("typing");
        typingRow.querySelector(".bub").innerHTML = '<span class="gear" aria-hidden="true">' + X.icon("gear") + '</span><span class="tl"></span><i></i><i></i><i></i>';
        typingRow.querySelector(".bub").setAttribute("aria-label", "Thinking");
      }
      var tl = typingRow.querySelector(".tl"), i = 0, list = labels && labels.length ? labels : A.thinking;
      tl.textContent = list[0];
      if (list.length > 1) thinkTimer = setInterval(function () { i = (i + 1) % list.length; tl.textContent = list[i]; }, 1100);
      base("thinking"); toBottom();
    } else if (typingRow) { typingRow.remove(); typingRow = null; base("idle"); }
  }

  function typeOut(bub, text) {
    return new Promise(function (done) {
      if (X.reduced) { bub.textContent = text; toBottom(); done(); return; }
      var i = 0, skip = false, n = 0;
      base("talking");
      function stop() { skip = true; }
      log.addEventListener("pointerdown", stop, { once: true });
      (function step() {
        if (skip || i >= text.length) { bub.textContent = text; toBottom(); log.removeEventListener("pointerdown", stop); base("idle"); done(); return; }
        var from = i; i = Math.min(text.length, i + 2);
        bub.textContent = text.slice(0, i); toBottom();
        if (++n % 3 === 0 && /\S/.test(text.slice(from, i))) sfx("talk", night());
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
      else if (c.email) { a.href = "mailto:" + S.links.email + "?subject=" + encodeURIComponent(S.links.mailSubject) + "&body=" + encodeURIComponent(S.links.mailBody); a.addEventListener("click", function (ev) { if (window.openMail) { ev.preventDefault(); window.openMail(); } }); a.className += " pri"; }
      else { a.href = c.href; if (/^https?:/.test(c.href)) { a.target = "_blank"; a.rel = "noopener"; a.textContent = c.label + " ↗"; } }
      w.appendChild(a);
    });
    r.querySelector(".col").appendChild(w);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:-100px;opacity:0";
      document.body.appendChild(t); t.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(); } t.remove();
    });
  }

  function reactions(r, text) {
    var w = document.createElement("div"); w.className = "ask-react";
    var heart = document.createElement("button"); heart.type = "button"; heart.className = "ask-rb"; heart.setAttribute("aria-label", "Like this answer");
    heart.innerHTML = X.icon("heartO") + "<span>Nice</span>";
    heart.addEventListener("click", function () {
      var on = heart.classList.toggle("on");
      heart.innerHTML = X.icon(on ? "heartR" : "heartO") + "<span>" + (on ? "Thanks!" : "Nice") + "</span>";
      heart.setAttribute("aria-pressed", on);
      if (on && window.AskFX) {
        var hb = heart.getBoundingClientRect(), wb = win.getBoundingClientRect();
        AskFX.burst("heart", hb.left - wb.left + hb.width / 2 - 4, hb.top - wb.top);
        mood("happy", 1500); sfx("heart");
      }
    });
    var copy = document.createElement("button"); copy.type = "button"; copy.className = "ask-rb"; copy.setAttribute("aria-label", "Copy this answer");
    copy.innerHTML = X.icon("copy") + "<span>Copy</span>";
    copy.addEventListener("click", function () {
      copyText(text).then(function () {
        copy.innerHTML = X.icon("check") + "<span>Copied</span>";
        setTimeout(function () { copy.innerHTML = X.icon("copy") + "<span>Copy</span>"; }, 1600);
      }, function () {});
    });
    w.appendChild(heart); w.appendChild(copy);
    r.querySelector(".col").appendChild(w);
  }

  function reply(text, ctas, o) {
    o = o || {};
    var wantsEmail = /\[\[email\]\]/i.test(text);
    text = text.replace(/\s*\[\[email\]\]\s*/gi, " ").trim();
    var r = row("a"), list = (ctas || []).slice(), bub = r.querySelector(".bub");
    if (wantsEmail && !list.some(function (c) { return c.email; })) list.push({ label: "Email Kishan", email: true });
    if (o.glitch) { bub.classList.add("glitchy"); if (o.ref) o.ref.bub = bub; else setTimeout(function () { bub.classList.remove("glitchy"); }, 1900); }
    return typeOut(bub, text).then(function () {
      ctaLinks(r, list);
      if (!o.bare) reactions(r, text);
      if (!o.keep) mood("happy", 1100);
      toBottom(); return text;
    });
  }

  /* ------------------------------------------------------------ choosing an answer */
  function chipFor(text) {
    var n = norm(text);
    for (var i = 0; i < A.chips.length; i++) if (norm(A.chips[i].q) === n) return A.chips[i];
    return null;
  }
  function cmdFor(text) {
    var t = String(text).toLowerCase().replace(/[!?.]+$/g, "").trim();
    for (var i = 0; i < cmds.length; i++) if (cmds[i].re.test(t)) return cmds[i];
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
  function fallback(text) {
    var c = bestChip(text);
    var lead = c ? "My AI brain is offline right now, but this should help. " : A.lines.offline;
    return reply(lead + (c ? c.a : ""), c ? (c.ctas || []) : [{ label: "Email Kishan", email: true }]).then(function () { lastTopic = c; });
  }

  function setBusy(b) {
    busy = b; input.disabled = b; sendBtn.disabled = b;
    chipsEl.classList.toggle("busy", b);
  }
  function activity() { lastAct = Date.now(); if (win && win.classList.contains("snooze")) wake(); }
  function wake() { win.classList.remove("snooze"); base(busy ? "thinking" : "idle"); mood("surprised", 520); }

  function afterAnswer() { renderChips(); }

  function runCmd(c) {
    if (c.mood === "dance") { mood("dance", c.ms || 3800); if (window.AskFX) AskFX.burst("confetti", win.clientWidth / 2, 70); sfx("party"); }
    if (c.mood === "glitch") { mood("glitch", c.ms || 1900); sfx("glitch"); }
    var text = pick(c.say), opts = { keep: c.mood === "dance" || c.mood === "glitch" };
    if (c.glitch) {
      var ref = {};      // the nonsense stays glitchy until the bot "recovers" in its next message
      return reply(pick(c.glitch), null, { glitch: true, bare: true, keep: true, ref: ref }).then(function () { return wait(1500); })
        .then(function () { if (ref.bub) ref.bub.classList.remove("glitchy"); return reply(text, c.ctas, opts); });
    }
    return reply(text, c.ctas, opts).then(function () {
      if (c.mood && !opts.keep) mood(c.mood, 1200);
      if (c.fx && window.AskFX) AskFX.burst(c.fx, win.clientWidth / 2, 70);
    });
  }

  function ask(raw, chip) {
    if (busy) return Promise.resolve();
    var text = String(raw).replace(/\s+/g, " ").trim().slice(0, 300);
    if (!text) return Promise.resolve();
    activity();
    chip = chip || chipFor(text);
    var cmd = chip ? null : cmdFor(text);
    say("u", text); input.value = ""; turns++; interacted = true;
    sfx("send"); if (sendBtn) { sendBtn.classList.remove("fly"); void sendBtn.offsetWidth; sendBtn.classList.add("fly"); }
    setBusy(true);
    var done = function () { setBusy(false); afterAnswer(); if (!matchMedia("(hover: none)").matches) input.focus({ preventScroll: true }); };

    if (cmd) { typing(true, ["one sec"]); return wait(450).then(function () { typing(false); return runCmd(cmd); }).then(done, done); }
    if (chip) {                                   // premade: instant and free
      chip.used = true; lastTopic = chip;
      typing(true, ["looking that up"]);
      return wait(560).then(function () { typing(false); return reply(chip.a, chip.ctas); }).then(function (a) { remember(chip.q, a); }).then(done, done);
    }
    if (turns > 14) { typing(true, ["one sec"]); return wait(400).then(function () { typing(false); return reply(A.lines.long, [{ label: "Email Kishan", email: true }]); }).then(done, done); }
    if (quota().n >= A.dailyLimit) { typing(true, ["one sec"]); return wait(400).then(function () { typing(false); return reply(A.lines.limit, [{ label: "Email Kishan", email: true }]); }).then(done, done); }

    typing(true);
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    return fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, h: history }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (res) {
        clearTimeout(timer); typing(false);
        if (res.s === 200 && res.j && res.j.off) {          // off-topic: politely declined, no credits used, not counted
          turns--; mood("nope", 1000); sfx("nope"); lastTopic = null;
          return reply(res.j.a, null, { bare: true, keep: true });
        }
        if (res.s === 200 && res.j && res.j.a) { bump(); return reply(res.j.a).then(function (a) { remember(text, a); lastTopic = bestChip(text + " " + a); }); }
        if (res.s === 429) return reply(res.j && res.j.error === "cooldown" ? A.lines.cooldown : A.lines.rate, [{ label: "Email Kishan", email: true }]);
        return fallback(text);
      })
      .catch(function () { clearTimeout(timer); typing(false); return fallback(text); })
      .then(done, done);
  }

  /* ------------------------------------------------------------ chips: suggestions that follow the conversation */
  function suggestions() {
    var out = [], seen = [];
    var order = (lastTopic && lastTopic.next ? lastTopic.next.map(function (i) { return A.chips[i]; }) : []).concat(A.chips);
    order.forEach(function (c) { if (!c || c.used || seen.indexOf(c) >= 0) return; seen.push(c); if (out.length < 4) out.push(c); });
    return out;
  }
  function renderChips() {
    chipsEl.innerHTML = "";
    var list, label, toggle = null;
    if (showAll) { list = A.chips; label = "All questions"; toggle = "Fewer −"; }
    else if (!interacted) { list = A.chips.slice(0, A.shown); label = "Try asking"; toggle = A.chips.length > A.shown ? "More questions +" : null; }
    else { list = suggestions(); label = list.length ? "Try next" : "That's everything"; toggle = "All questions +"; }
    tryEl.textContent = label;
    list.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chipq" + (c.used ? " used" : ""); b.textContent = c.q;
      b.addEventListener("click", function () { ask(c.q, c); });
      chipsEl.appendChild(b);
    });
    if (toggle) {
      var m = document.createElement("button");
      m.type = "button"; m.className = "chipq more"; m.textContent = toggle;
      m.addEventListener("click", function () { showAll = !showAll; renderChips(); });
      chipsEl.appendChild(m);
    }
  }

  /* ------------------------------------------------------------ mood text, sleeping, placeholders */
  var MOOD_TXT = { idle: "online", listening: "listening…", thinking: "thinking…", talking: "typing…", sleepy: "zzz…", happy: "happy", surprised: "whoa!", glitch: "ERR0R?!", dance: "vibing", nope: "nope" };
  function setPlaceholder() {
    if (document.activeElement === input || input.value) return;
    input.placeholder = A.placeholders[phIdx++ % A.placeholders.length];
  }

  /* ------------------------------------------------------------ build */
  function build() {
    win = $("ask-win");
    win.innerHTML =
      '<div class="ask-bar"><i></i><i></i><i></i><span class="ask-t">kishan-assistant</span>' +
      '<span class="ask-st"><span class="ask-mood" id="ask-mood">online</span><b class="ask-ai">AI</b><span class="led" aria-hidden="true"></span>' +
      '<button type="button" class="ask-ib" id="ask-snd"></button>' +
      '<button type="button" class="ask-ib" id="ask-clr" aria-label="Clear the conversation" title="Clear the conversation">' + X.icon("trash") + "</button></span></div>" +
      '<div class="ask-stage" id="ask-stage"><canvas aria-hidden="true"></canvas><div class="stage-q" aria-hidden="true"></div></div>' +
      '<div class="ask-log" id="ask-log" role="log" aria-live="polite" aria-label="Conversation with Kishan’s assistant"></div>' +
      '<p class="ask-try" id="ask-try"></p><div class="ask-chips" id="ask-chips"></div>' +
      '<p class="ask-hint" id="ask-hint"></p>' +
      '<form class="ask-form" id="ask-form" autocomplete="off"><label class="sr" for="ask-in">Ask a question about Kishan</label>' +
      '<input id="ask-in" type="text" maxlength="300" placeholder="Ask anything about Kishan…" enterkeyhint="send">' +
      '<button type="submit" class="ask-send" id="ask-send"><span>Send</span><span class="ask-sendi">' + X.icon("arrowR") + "</span></button></form>" +
      '<canvas class="ask-fx" id="ask-fx" aria-hidden="true"></canvas>';
    $("ask-note").textContent = A.note;
    log = $("ask-log"); input = $("ask-in"); sendBtn = $("ask-send"); chipsEl = $("ask-chips"); tryEl = $("ask-try"); moodEl = $("ask-mood"); sndBtn = $("ask-snd"); hintEl = $("ask-hint");

    // commands
    cmds = (A.commands || []).map(function (c) { c.re = new RegExp(c.re, "i"); return c; });
    hintEl.innerHTML = 'Psst, try <button type="button" class="hint-cmd">/joke</button> <button type="button" class="hint-cmd">/dance</button> <button type="button" class="hint-cmd">/hallucinate</button> or click the robot.';
    [].forEach.call(hintEl.querySelectorAll(".hint-cmd"), function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });

    // sound toggle
    function paintSnd() {
      sndBtn.innerHTML = X.icon(soundOn ? "sndOn" : "sndOff");
      sndBtn.setAttribute("aria-label", soundOn ? "Mute the assistant's voice" : "Unmute the assistant's voice");
      sndBtn.title = soundOn ? "Voice on" : "Voice off";
      sndBtn.setAttribute("aria-pressed", soundOn);
    }
    paintSnd();
    sndBtn.addEventListener("click", function () { soundOn = !soundOn; try { localStorage.setItem("kv-ask-snd", soundOn ? "on" : "off"); } catch (e) {} paintSnd(); if (soundOn) sfx("poke"); });
    $("ask-clr").addEventListener("click", reset);

    $("ask-form").addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
    input.addEventListener("focus", function () { activity(); if (!busy) base("listening"); });
    input.addEventListener("input", function () { activity(); if (!busy) base(input.value ? "listening" : "idle"); });
    input.addEventListener("blur", function () { if (!busy) base("idle"); });
    ["pointerdown", "keydown"].forEach(function (ev) { win.addEventListener(ev, activity); });

    if (window.AskFX) {
      AskFX.init({ stage: $("ask-stage"), fx: $("ask-fx"), win: win });
      AskFX.onMood(function (m) { moodEl.textContent = MOOD_TXT[m] || "online"; win.classList.toggle("glitching", m === "glitch"); });
    }
    greet();
    renderChips();
    ["ask-win", "ask-note"].forEach(function (id) { $(id).setAttribute("data-rv", ""); });

    setInterval(function () {                       // the mascot dozes off when nobody is around
      if (!busy && !win.classList.contains("snooze") && Date.now() - lastAct > 45000 && document.activeElement !== input) { win.classList.add("snooze"); base("sleepy"); }
    }, 5000);
    phTimer = setInterval(setPlaceholder, 4200);
  }

  function greet() { say("a", A.greet); }
  function reset() {
    log.innerHTML = ""; history = []; turns = 0; interacted = false; showAll = false; lastTopic = null; typingRow = null;
    A.chips.forEach(function (c) { c.used = false; });
    greet(); renderChips(); activity(); mood("surprised", 600); sfx("poke");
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
