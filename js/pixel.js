/* Pixel helpers: sprite strings -> crisp SVG, Bayer dithering, seeded random. */
(function () {
  "use strict";

  var PAL = {
    k: "#16171A", // ink
    g: "#5C5F66", // grey
    l: "#B9BBC0", // light grey
    w: "#FFFFFF",
    b: "#2563C9", // accent blue
    B: "#9CC0F2", // light blue
    y: "#F4C542",
    o: "#F08A3C",
    r: "#E0483E",
    p: "#F28AB2",
    G: "#4DA35A",
    h: "#1B1B1F", // hair
    s: "#C98B62", // skin
    d: "#A66C49", // skin shadow
    e: "#1B1B1F",
    c: "#3A3D44", // suit
    t: "#24262B", // tie
    K: "#16171A", // ink that never flips with the theme
    W: "var(--paper)" // paper white (cream in dark mode)
  };

  function fillAttr(c) { return c.indexOf("var(") === 0 ? 'style="fill:' + c + '"' : 'fill="' + c + '"'; }

  /* rows: array of equal-length strings, "." = transparent. */
  function sprite(rows, pal, cls) {
    pal = pal || PAL;
    var h = rows.length, w = rows[0].length, out = "";
    for (var y = 0; y < h; y++) {
      var row = rows[y], x = 0;
      while (x < w) {
        var ch = row[x];
        if (ch === "." || ch === " ") { x++; continue; }
        var run = 1;
        while (x + run < w && row[x + run] === ch) run++;
        out += '<rect x="' + x + '" y="' + y + '" width="' + run + '" height="1" ' + fillAttr(ch === "k" ? "currentColor" : (pal[ch] || PAL[ch] || "#000")) + "/>";
        x += run;
      }
    }
    return '<svg class="' + (cls || "px") + '" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + out + "</svg>";
  }

  var ICONS = {
    avatar: [
      "................",
      ".....hhhhhh.....",
      "...hhhhhhhhhh...",
      "..hhhhhhhhhhhh..",
      "..hhssssssshhh..",
      "..hsssssrssssh..",
      "..hssessssessh..",
      "..dssssssssssd..",
      "...ssssddssss...",
      "...sssskkssss...",
      "....dssssssd....",
      ".....dddddd.....",
      "...ccwwttwwcc...",
      "..cccwwttwwccc..",
      ".ccccccttcccccc.",
      ".cccccccccccccc."
    ],
    clock: [
      "...kkkkkk...",
      "..k......k..",
      ".k...kk...k.",
      "k....kk....k",
      "k....kk....k",
      "k....kkkk..k",
      "k..........k",
      ".k........k.",
      "..k......k..",
      "...kkkkkk..."
    ],
    work: [
      "....kkkk....",
      "...k....k...",
      "kkkkkkkkkkkk",
      "k..........k",
      "k..........k",
      "kkkkk..kkkkk",
      "k...kkkk...k",
      "k..........k",
      "k..........k",
      "kkkkkkkkkkkk"
    ],
    trophy: [
      ".kkkkkkkkkk.",
      "kk.k....k.kk",
      "k..k....k..k",
      ".k.k....k.k.",
      "..kk....kk..",
      "...k....k...",
      "....kkkk....",
      ".....kk.....",
      "...kkkkkk...",
      "...kkkkkk..."
    ],
    smile: [
      "...kkkkkk...",
      "..k......k..",
      ".k........k.",
      "k..kk..kk..k",
      "k..........k",
      "k.k......k.k",
      "k..k....k..k",
      ".k..kkkk..k.",
      "..k......k..",
      "...kkkkkk..."
    ],
    film: [
      "kkkkkkkkkkkk",
      "k.k.k.k.k.kk",
      "kkkkkkkkkkkk",
      "k..........k",
      "k..........k",
      "k..........k",
      "kkkkkkkkkkkk",
      "k.k.k.k.k.kk",
      "kkkkkkkkkkkk"
    ],
    cert: [
      "kkkkkkkkkkkkkk",
      "k............k",
      "k.kkkkkkkkkk.k",
      "k............k",
      "k.kkkkkkk....k",
      "k............k",
      "k.kkkk...bb..k",
      "k.......bbbb.k",
      "kkkkkkkkbbbbkk",
      "........b..b..",
      "........b..b.."
    ],
    medal: [
      ".bb........bb.",
      "..bb......bb..",
      "...bb....bb...",
      "....bbbbbb....",
      "....kkkkkk....",
      "...k..yy..k...",
      "..k..yyyy..k..",
      "..k.yyyyyy.k..",
      "..k..yyyy..k..",
      "...k..yy..k...",
      "....kkkkkk...."
    ],
    badge: [
      "....kkkkkk....",
      "...k......k...",
      "..k..kkkk..k..",
      "..k.k....k.k..",
      "..k.k....k.k..",
      "..k..kkkk..k..",
      "..k........k..",
      "..k.kkkkkk.k..",
      "..k........k..",
      "...kkkkkkkk...",
      "....b....b....",
      "...bb....bb..."
    ],
    users: [
      "....kkk.......",
      "...k...k..kkk.",
      "...k...k.k...k",
      "...k...k.k...k",
      "....kkk...kkk.",
      "..kkkkkkk.....",
      ".k.......kkkk.",
      ".k.......k...k",
      ".k.......k...k",
      ".kkkkkkkkkkkkk"
    ],
    heart: [
      ".bb.bb.",
      "bbbbbbb",
      "bbbbbbb",
      ".bbbbb.",
      "..bbb..",
      "...b..."
    ],
    bot: [
      ".....kk.....",
      ".....kk.....",
      "kkkkkkkkkkkk",
      "k..........k",
      "k.bb....bb.k",
      "k.bb....bb.k",
      "k..........k",
      "k..kkkkkk..k",
      "kkkkkkkkkkkk"
    ],
    spark: [
      "...k...",
      "...k...",
      ".kkkkk.",
      "kkkkkkk",
      ".kkkkk.",
      "...k...",
      "...k..."
    ],
    gear: [
      "...k...",
      ".k.k.k.",
      "..kkk..",
      "kkk.kkk",
      "..kkk..",
      ".k.k.k.",
      "...k..."
    ],
    heartO: [
      ".kk.kk.",
      "k..k..k",
      "k.....k",
      ".k...k.",
      "..k.k..",
      "...k..."
    ],
    heartR: [
      ".rr.rr.",
      "rrrrrrr",
      "rrrrrrr",
      ".rrrrr.",
      "..rrr..",
      "...r..."
    ],
    sndOn: [
      "...k....k.",
      "..kk.k...k",
      "kkkk..k..k",
      "kkkk..k..k",
      "kkkk..k..k",
      "..kk.k...k",
      "...k....k."
    ],
    sndOff: [
      "...k......",
      "..kk......",
      "kkkk.k..k.",
      "kkkk..kk..",
      "kkkk..kk..",
      "..kk.k..k.",
      "...k......"
    ],
    trash: [
      "..kkkk..",
      "kkkkkkkk",
      ".k.kk.k.",
      ".k.kk.k.",
      ".k.kk.k.",
      ".k.kk.k.",
      ".kkkkkk."
    ],
    flag: [
      "kkkkkkkk....",
      "kbbbbbbkk...",
      "kbbbbbbbbk..",
      "kbbbbbbkk...",
      "kkkkkkkk....",
      "k...........",
      "k...........",
      "k...........",
      "k...........",
      "kkk........."
    ],
    cap: [
      ".....kk.....",
      "...kkkkkk...",
      ".kkkkkkkkkk.",
      "kkkkkkkkkkkk",
      ".kkkkkkkkkk.",
      "...kk..kk...",
      "...kkkkkk...",
      "....kkkk...."
    ],
    mic: [
      "....kkkk....",
      "...kbbbbk...",
      "...kbbbbk...",
      "...kbbbbk...",
      "...kbbbbk...",
      ".k..kkkk..k.",
      ".kk......kk.",
      "..kkkkkkkk..",
      ".....kk.....",
      "....kkkk...."
    ],
    mail: [
      "kkkkkkkkkkkk",
      "kk........kk",
      "k.kk....kk.k",
      "k...kkkk...k",
      "k..........k",
      "k..........k",
      "kkkkkkkkkkkk"
    ],
    phone: [
      "..kkkkkk..",
      "..k....k..",
      "..k....k..",
      "..k....k..",
      "..k....k..",
      "..k....k..",
      "..k.kk.k..",
      "..kkkkkk.."
    ],
    mailBig: [
      "KKKKKKKKKKKKKKKK",
      "KWWWWWWWWWWWWWWK",
      "KKWWWWWWWWWWWWKK",
      "KWKKWWWWWWWWKKWK",
      "KWWWKKWWWWKKWWWK",
      "KWWWWWKrrKWWWWWK",
      "KWWWWWWWWWWWWWWK",
      "KWWWWWWWWWWWWWWK",
      "KKKKKKKKKKKKKKKK"
    ],
    copy: [
      "kkkkkkk....",
      "k.....k....",
      "k..kkkkkkk.",
      "k..k.....k.",
      "k..k.....k.",
      "kkkk.....k.",
      "...k.....k.",
      "...k.....k.",
      "...kkkkkkk."
    ],
    check: [
      "........GG",
      ".......GGG",
      "G.....GGG.",
      "GG...GGG..",
      "GGG.GGG...",
      ".GGGGG....",
      "..GGG.....",
      "...G......"
    ],
    arrowL: [
      "...k....",
      "..kk....",
      ".kkkkkkk",
      "kkkkkkkk",
      ".kkkkkkk",
      "..kk....",
      "...k...."
    ],
    arrowR: [
      "....k...",
      "....kk..",
      "kkkkkkk.",
      "kkkkkkkk",
      "kkkkkkk.",
      "....kk..",
      "....k..."
    ],
    moon: [
      "...kkkk....",
      ".kkkk......",
      ".kkk.......",
      "kkk........",
      "kkk........",
      "kkk........",
      "kkkk.......",
      ".kkkk.....k",
      ".kkkkkkkkk.",
      "..kkkkkkk..",
      "....kkk...."
    ],
    sun: [
      ".....y.....",
      ".y...y...y.",
      "..y.....y..",
      "....yyy....",
      "...yyyyy...",
      "yy.yyyyy.yy",
      "...yyyyy...",
      "....yyy....",
      "..y.....y..",
      ".y...y...y.",
      ".....y....."
    ],
    knob: [
      "..bb..",
      ".bBBb.",
      "bBBBBb",
      "bBBBBb",
      ".bBBb.",
      "..bb.."
    ],
    record: [
      "...kkkkkk...",
      "..kggggggk..",
      ".kgkkkkkkgk.",
      "kgkk....kkgk",
      "kgk..bb..kgk",
      "kgk.bwwb.kgk",
      "kgk.bwwb.kgk",
      "kgk..bb..kgk",
      "kgkk....kkgk",
      ".kgkkkkkkgk.",
      "..kggggggk..",
      "...kkkkkk..."
    ],
    cursor: [
      "k.....",
      "kk....",
      "kwk...",
      "kwwk..",
      "kwwwk.",
      "kwwkk.",
      "k.kwk.",
      "...kk."
    ]
  };

  function icon(name, cls) { return sprite(ICONS[name], PAL, cls || "px px-" + name); }

  var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  }

  function hex(c) { c = c.replace("#", ""); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }

  /* Create a canvas that renders `w x h` logical pixels at `scale` CSS px each. */
  function pixelCanvas(cv, w, h) {
    cv.width = w; cv.height = h;
    var ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.PX = { PAL: PAL, sprite: sprite, icon: icon, ICONS: ICONS, bayer: bayer, rng: rng, hex: hex, mix: mix, rgb: rgb, pixelCanvas: pixelCanvas, reduced: reduced };
})();
