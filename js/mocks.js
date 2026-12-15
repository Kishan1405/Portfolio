/* Animated project "screens": the PitWall agent pipeline and the F1 Apex streaming
   chat. Used by the work cards and by the case study pages. */
(function () {
  "use strict";
  var MOCKS = {
    pitwall: function () {
      var nodes = [["Scout", "web intel"], ["Writer", "drafts"], ["Synthesizer", "merges"], ["Strategist", "plans"], ["Fact Verifier", "checks"], ["Self-Improver", "learns"]];
      return '<div class="mk mk-pw" data-mock="pitwall"><div class="mk-bar"><i></i><i></i><i></i><span>pitwall · campaign run #<em class="pw-run" style="font-style:normal">482</em></span></div>' +
        '<div class="pw-grid">' + nodes.map(function (n) { return '<div class="pw-n"><i></i><b>' + n[0] + "</b>" + n[1] + "</div>"; }).join("") + "</div>" +
        '<div class="pw-dna"><b>STYLE DNA</b><span>tone <em>confident \u00b7 warm</em></span><span>vocabulary <em class="pw-voc">1,284 terms</em></span><span>banned <em>\u201cgame-changer\u201d, \u201csynergy\u201d</em></span></div>' +
        '<div class="pw-loopnote">\u21bb self-improver feeds the next run</div>' +
        '<div class="pw-meta"><div class="pw-q">quality <u></u><em class="pw-qv">0.71</em></div><div class="pw-log">waiting for brief</div></div></div>';
    },
    f1: function () {
      return '<div class="mk mk-f1" data-mock="f1"><div class="mk-bar"><i></i><i></i><i></i><span><b>F1</b> APEX · race intelligence</span></div>' +
        '<div class="f1-body"><div class="f1-q"></div><div class="f1-a done"></div><div class="f1-chips"></div><div class="f1-ctx"></div></div>' +
        '<div class="f1-in">Ask about any race, driver or season…</div></div>';
    }
  };

  function whenVisible(el, on, off) {
    if (!("IntersectionObserver" in window)) { on(); return; }
    new IntersectionObserver(function (es) { es[0].isIntersecting ? on() : off && off(); }, { threshold: .25 }).observe(el);
  }

  function runMock(el) {
    var kind = el.getAttribute("data-mock"), timer = 0;
    if (kind === "pitwall") {
      var nodes = el.querySelectorAll(".pw-n"), log = el.querySelector(".pw-log"), qv = el.querySelector(".pw-qv"), qbar = el.querySelector(".pw-q u"), runEl = el.querySelector(".pw-run");
      var voc = el.querySelector(".pw-voc"), vocN = 1284;
      var logs = [
        "scout: 14 sources pulled, trend found: “final-lap overtakes”",
        "writer: 3 drafts in Style DNA voice",
        "synthesizer: merged into 1 thread + 2 posts",
        "strategist: schedule Tue 7:30 pm on X + LinkedIn",
        "fact verifier: 6 claims checked, 0 flagged",
        "self-improver: tone +warm, vocab updated for next run"
      ];
      var qs = [.71, .76, .81, .86, .91, .94], i = 0, run = 482;
      var tick = function () {
        nodes.forEach(function (n, j) { n.classList.toggle("on", j === i); n.classList.toggle("done", j < i); });
        log.textContent = logs[i]; qv.textContent = qs[i].toFixed(2); qbar.style.setProperty("--q", (qs[i] * 100) + "%");
        i++;
        if (i >= nodes.length) { i = 0; run++; vocN += 7 + (Math.random() * 12 | 0); voc.textContent = vocN.toLocaleString("en-IN") + " terms"; setTimeout(function () { runEl.textContent = run; }, 1300); }
      };
      whenVisible(el, function () { if (!timer) { tick(); timer = setInterval(tick, 1500); } }, function () { clearInterval(timer); timer = 0; });
    }
    if (kind === "f1") {
      var q = el.querySelector(".f1-q"), a = el.querySelector(".f1-a"), chips = el.querySelector(".f1-chips"), ctxEl = el.querySelector(".f1-ctx");
      var convo = [
        { q: "Who won the 1988 Monaco GP?", a: "Alain Prost, for McLaren. Ayrton Senna was leading by almost a minute until he crashed at Portier on lap 67, handing Prost the win.", c: [["source · 1988 race archive"], ["pgvector · top-k 4"], ["cache miss · 820 ms"]], x: [["0.91", "Monaco GP 1988 · race report"], ["0.88", "Senna, lap 67 · Portier"], ["0.83", "McLaren MP4/4 · season notes"]] },
        { q: "And who won there in 1989?", a: "Ayrton Senna, also for McLaren, with Prost finishing second.", c: [["source · 1989 race archive"], ["cache hit · 14 ms", "hit"]], x: [["0.97", "semantic cache · near-duplicate query"], ["0.90", "Monaco GP 1989 · race report"]] }
      ], ci = 0, running = false, stopFlag = false;
      var play = function () {
        if (running) return; running = true; stopFlag = false;
        var c = convo[ci++ % convo.length], k = 0;
        q.textContent = c.q; a.textContent = ""; a.classList.remove("done"); chips.classList.remove("on"); ctxEl.classList.remove("on");
        ctxEl.innerHTML = "<div><i>sim</i>retrieved context</div>" + c.x.map(function (x) { return "<div><i>" + x[0] + "</i>" + x[1] + "</div>"; }).join("");
        chips.innerHTML = c.c.map(function (x) { return '<span class="' + (x[1] || "") + '">' + x[0] + "</span>"; }).join("");
        setTimeout(function () { ctxEl.classList.add("on"); }, 350);
        setTimeout(function stream() {
          if (stopFlag) { running = false; return; }
          k += 2 + (Math.random() * 3 | 0);
          a.textContent = c.a.slice(0, k);
          if (k < c.a.length) setTimeout(stream, 45);
          else { a.classList.add("done"); chips.classList.add("on"); ctxEl.classList.add("on"); setTimeout(function () { running = false; if (!stopFlag) play(); }, 3600); }
        }, 1100);
      };
      whenVisible(el, play, function () { stopFlag = true; });
    }
  }


  window.Mocks = {
    html: function (kind) { return MOCKS[kind] ? MOCKS[kind]() : ""; },
    run: runMock
  };
})();
