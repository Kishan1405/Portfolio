/* The journey: a pixel "level map" of the career. A path runs down the page, every
   stop is a card (work, community, education, certificate), and a little avatar of
   you walks the path as you scroll, lighting each stop as it passes. */
(function () {
  "use strict";
  var S = window.SITE, X = window.PX;
  var ICON = { work: "work", comm: "mic", edu: "cap", cert: "cert" };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function init() {
    var jr = document.getElementById("jr"), legend = document.getElementById("jr-legend");
    if (!jr || !S.journey) return;

    legend.innerHTML = Object.keys(S.kinds).map(function (k) {
      return '<li class="k-' + k + '"><i></i>' + esc(S.kinds[k]) + "</li>";
    }).join("");

    var html = '<div class="jr-track" aria-hidden="true"><i class="jr-base"></i><i class="jr-fill"></i>' +
      '<span class="jr-av"><img src="assets/avatar.png" alt="" width="36" height="36"></span></div><ol class="jr-list">';
    S.journey.forEach(function (it) {
      if (it.year) { html += '<li class="jr-year" aria-hidden="true"><span>' + esc(it.year) + "</span></li>"; return; }
      html += '<li class="jr-it k-' + it.kind + (it.now ? " is-now" : "") + '">' +
        '<span class="jr-pin" aria-hidden="true">' + X.icon(ICON[it.kind]) + "</span>" +
        '<div class="jr-card" data-rv>' +
          '<p class="jr-top"><span class="jr-kind">' + esc(S.kinds[it.kind]) + "</span>" + (it.now ? '<span class="jr-here">You are here</span>' : "") + "</p>" +
          '<p class="jr-date">' + esc(it.date) + "</p>" +
          "<h3>" + esc(it.title) + "</h3>" +
          '<p class="jr-org">' + esc(it.org) + "</p>" +
          "<ul>" + it.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
        "</div></li>";
    });
    jr.innerHTML = html + "</ol>";

    var list = jr.querySelector(".jr-list"), av = jr.querySelector(".jr-av"), fill = jr.querySelector(".jr-fill"), base = jr.querySelector(".jr-base");
    var items = [].slice.call(jr.querySelectorAll(".jr-it")), ys = [], y0 = 0, y1 = 0, cur = null, tgt = 0, raf = 0;

    function measure() {
      ys = items.map(function (li) {
        var pin = li.querySelector(".jr-pin");
        return list.offsetTop + li.offsetTop + pin.offsetTop + pin.offsetHeight / 2;
      });
      y0 = ys[0]; y1 = ys[ys.length - 1];
      base.style.top = y0 + "px"; base.style.height = (y1 - y0) + "px"; fill.style.top = y0 + "px";
      aim(); if (cur === null) cur = tgt; draw();
    }
    function aim() {
      var r = jr.getBoundingClientRect();
      tgt = Math.max(y0, Math.min(y1, innerHeight * .56 - r.top));
    }
    function draw() {
      raf = 0;
      cur += (tgt - cur) * (X.reduced ? 1 : .16);
      if (Math.abs(tgt - cur) < .4) cur = tgt;
      av.style.transform = "translateY(" + cur.toFixed(1) + "px)";
      fill.style.height = Math.max(0, cur - y0).toFixed(1) + "px";
      for (var i = 0; i < items.length; i++) items[i].classList.toggle("lit", ys[i] <= cur + 2);
      av.classList.toggle("end", cur >= y1 - 1);
      if (cur !== tgt) raf = requestAnimationFrame(draw);
    }
    function onScroll() { aim(); if (!raf) raf = requestAnimationFrame(draw); }

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(jr);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  }

  window.Journey = { init: init };
})();
