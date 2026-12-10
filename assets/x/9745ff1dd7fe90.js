
/* v31 (Index13)
   1. One continuous background behind every dark section: a single fixed canvas, so sections no longer start their own
      background and there are no seams. Each dark section asks for a mood (flow, quiet, grid, dots, spark, violet) and the
      canvas blends between moods as you scroll. Calmer than the v30 aura: contour lines that drift slower than the page
      (after 21st.dev "Luminous Topography"), a soft travelling light on a few of them, gentle nodes, and lines that lean
      towards the pointer and light up violet near it.
   2. Light blocks get an explicit paper background (they used to show the page colour through).
   3. Cards on dark: a short violet arc on the border turns towards the pointer (after 21st.dev "Glowing Effect").
   4. The invoice example: the before/after switch travels with the diagram and draws the eye to "after".
   No network calls. Reduced motion: the canvas draws a still frame that only follows scrolling. */
window.AMG_BG31 = 1; /* read by js30 when it boots, so the old per-section aura layer is not drawn */
(function(){
var doc = document, html = doc.documentElement, RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s, r){ return (r || doc).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
function page(){ return $(".lang-root:not([hidden]) .pv-page:not([hidden])"); }

/* ---------------------------------------------------------------- which blocks are dark, and which mood each one asks for */
var DARK = ".au30, .st26, .h22-calc";
var MOOD = [
  [".h22-svs", "flow"], [".st26", "quiet"], [".h22-calc", "grid"], [".h22-ex", "dots"], [".h22-phs", "flow"], [".hw25", "grid"],
  [".svcws", "flow"], [".s22-sp", "spark"],
  [".w22-paths", "flow"], [".j22", "quiet"], [".m22", "grid"],
  [".wk25", "quiet"],
  [".dx-hero", "flow"], [".dx29", "flow"],
  [".in22", "grid"],
  [".ab24-cap", "flow"], [".collab21", "violet"], ["#erfaring", "dots"], [".ab22-com", "violet"],
  [".ct22-g", "violet"], [".h22-close", "violet"]
];
function moodOf(el){ for (var i = 0; i < MOOD.length; i++) if (el.matches(MOOD[i][0])) return MOOD[i][1]; return "flow"; }
var units = [];
function transparent(cs){ return (cs.backgroundColor === "rgba(0, 0, 0, 0)" || cs.backgroundColor === "transparent") && cs.backgroundImage === "none"; }
function classify(){
  units = []; var pg = page(); pins = pg ? $$(".j22-track, .st26", pg) : []; if (!pg) return;
  var root = $("main", pg) || pg;
  function walk(el){
    if (/^(SCRIPT|STYLE|TEMPLATE|LINK)$/.test(el.tagName)) return;
    var cs = getComputedStyle(el); if (cs.position === "fixed" || cs.position === "absolute") return;
    if (el.matches(DARK)) { el.classList.add("d31"); el.setAttribute("data-bg31", moodOf(el)); units.push(el); return; }
    if ($(DARK, el)) { Array.prototype.forEach.call(el.children, walk); return; }
    if (!el.classList.contains("p31") && transparent(cs)) el.classList.add("p31");
  }
  Array.prototype.forEach.call(root.children, walk);
}

/* ---------------------------------------------------------------- the canvas */
var SC = {           /* v: violet tint, o: soft light, l: contour lines, b: travelling light, g: grid, d: dot field, n: nodes, r: pointer response */
  flow:   { v: 0,   o: .55, l: .75, b: .6,  g: .16, d: 0,   n: .35, r: .7 },
  quiet:  { v: 0,   o: .38, l: .26, b: .08, g: .08, d: 0,   n: .05, r: .35 },
  grid:   { v: 0,   o: .45, l: .4,  b: .3,  g: .55, d: 0,   n: .18, r: .6 },
  dots:   { v: .1,  o: .5,  l: .22, b: .12, g: 0,   d: .7,  n: .1,  r: .9 },
  spark:  { v: .7,  o: .75, l: .32, b: .25, g: 0,   d: .85, n: .15, r: 1 },
  violet: { v: 1,   o: .85, l: .55, b: .45, g: .12, d: 0,   n: .28, r: .7 }
};
var KEYS = ["v", "o", "l", "b", "g", "d", "n", "r"], cur = {}, tg = {};
KEYS.forEach(function(k){ cur[k] = SC.flow[k]; });
var wrap, cv, cx, gridC, W = 0, H = 0, DPR = 1, raf = 0, lastT = 0, lastDraw = 0, mx = -9999, my = -9999, px = -9999, py = -9999, started = false;
function seed(n){ var s = (n * 9301 + 49297) % 233280; if (s < 0) s += 233280; return function(){ s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function mix(a, b, t){ return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t) + ")"; }
function setup(){
  if (wrap) return;
  wrap = doc.createElement("div"); wrap.className = "bg31"; wrap.setAttribute("aria-hidden", "true");
  cv = doc.createElement("canvas"); wrap.appendChild(cv); doc.body.insertBefore(wrap, doc.body.firstChild);
  cx = cv.getContext("2d"); size();
  window.addEventListener("resize", function(){ size(); kick(); }, { passive: true });
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; kick(); }, { passive: true });
  doc.addEventListener("pointerleave", function(){ mx = my = -9999; });
  doc.addEventListener("visibilitychange", kick);
}
function size(){
  DPR = Math.min(window.devicePixelRatio || 1, 1.5); W = wrap.clientWidth || innerWidth; H = wrap.clientHeight || innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + "px"; cv.style.height = H + "px";
  /* the grid is drawn once, faded towards the edges, then moved with the page */
  gridC = doc.createElement("canvas"); gridC.width = cv.width; gridC.height = Math.round((H + 64) * DPR);
  var g = gridC.getContext("2d"); g.scale(DPR, DPR); g.strokeStyle = "rgba(255,255,255,.07)"; g.lineWidth = 1; g.beginPath();
  for (var x = 0.5; x < W; x += 64) { g.moveTo(x, 0); g.lineTo(x, H + 64); }
  for (var y = 0.5; y < H + 64; y += 64) { g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke(); g.globalCompositeOperation = "destination-in";
  var rg = g.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .62); rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg; g.fillRect(0, 0, W, H + 64);
}
function kick(){ if (!raf && cx) raf = requestAnimationFrame(frame); }
function frame(now){
  raf = 0; if (!cx) return;
  var dt = Math.min(120, now - (lastT || now)); lastT = now;
  var wsum = 0; KEYS.forEach(function(k){ tg[k] = 0; });
  for (var i = 0; i < units.length; i++) {
    var r = units[i].getBoundingClientRect(), vis = Math.min(H, r.bottom) - Math.max(0, r.top); if (vis <= 0 || !units[i].offsetParent) continue;
    var s = SC[units[i].getAttribute("data-bg31")] || SC.flow; wsum += vis; KEYS.forEach(function(k){ tg[k] += s[k] * vis; });
  }
  var active = wsum > 0 && !html.classList.contains("menu-open");
  if (wsum > 0) KEYS.forEach(function(k){ tg[k] /= wsum; }); else KEYS.forEach(function(k){ tg[k] = cur[k]; });
  var a = RM || !started ? 1 : 1 - Math.exp(-dt / 480); started = true;
  KEYS.forEach(function(k){ cur[k] += (tg[k] - cur[k]) * a; });
  px = mx < -999 ? -9999 : (px < -999 ? mx : px + (mx - px) * .22); py = my < -999 ? -9999 : (py < -999 ? my : py + (my - py) * .22);
  if ((active || !lastDraw) && (RM || now - lastDraw > 14)) { draw(RM ? 0 : now / 1000); lastDraw = now; }
  if (active && !RM && !doc.hidden) raf = requestAnimationFrame(frame);
}
/* while a pinned section (the five phases, the statement) is pinned, the background holds still; it moves on when the pin releases */
var pins = [];
function effScroll(){ var sy = window.scrollY || 0, vh = innerHeight, held = 0; for (var i = 0; i < pins.length; i++) { var r = pins[i].getBoundingClientRect(), span = r.height - vh; if (span > 0 && pins[i].offsetParent) held += Math.max(0, Math.min(-r.top, span)); } return sy - held; }
function lens(pts){ var L = [0]; for (var i = 1; i < pts.length; i++) { var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1]; L.push(L[i - 1] + Math.sqrt(dx * dx + dy * dy)); } pts.len = L; return pts; }
function at(pts, u){ var L = pts.len, n = L.length - 1, d = Math.max(0, Math.min(1, u)) * L[n], lo = 0, hi = n; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (L[mid] < d) lo = mid; else hi = mid; } var r = (d - L[lo]) / ((L[hi] - L[lo]) || 1); return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * r, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * r]; }
function draw(t){
  var sy = effScroll(), c = cx, v = cur.v;
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  c.fillStyle = mix([20, 18, 24], [32, 19, 54], v); c.fillRect(0, 0, W, H);
  /* soft light that drifts with time and wanders with scroll */
  function orb(x, y, rad, col, al){ if (al <= .01) return; var g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(" + col + "," + al.toFixed(3) + ")"); g.addColorStop(1, "rgba(" + col + ",0)"); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  var R = Math.max(W, H);
  orb(W * (.14 + .07 * Math.sin(t / 23 + sy / 1700)), H * (.12 + .14 * Math.cos(t / 29 + sy / 1300)), R * .55, "123,85,208", .34 * cur.o + .12 * v);
  orb(W * (.86 + .06 * Math.cos(t / 31 + sy / 2100)), H * (.9 + .1 * Math.sin(t / 37 + sy / 1500)), R * .5, "86,49,141", .42 * cur.o + .2 * v);
  orb(W * (.5 + .18 * Math.sin(t / 41 + sy / 2400)), H * (.48 + .2 * Math.cos(t / 33)), R * .3, "154,120,232", .16 * cur.o + .08 * v);
  /* grid, moving at half the speed of the page */
  if (cur.g > .02) { c.globalAlpha = Math.min(1, cur.g); c.drawImage(gridC, 0, -((sy * .5) % 64), W, H + 64); c.globalAlpha = 1; }
  /* dot field: a slow wave, brighter and violet near the pointer */
  if (cur.d > .02) {
    var S = 30, off = (sy * .5) % S, near = px > -999;
    c.fillStyle = "#C4B0F2";
    for (var y = -off; y < H; y += S) for (var x = (W % S) / 2; x < W; x += S) {
      var w = .5 + .5 * Math.sin((x * .6 + y + sy * .5) / 150 - t * .7), al = cur.d * (.07 + .12 * w);
      if (near) { var dx = x - px, dy = y - py, d2 = dx * dx + dy * dy; if (d2 < 48400) { var f = 1 - Math.sqrt(d2) / 220; al += cur.r * .75 * f * f; } }
      c.globalAlpha = Math.min(.9, al); c.fillRect(x - .8, y - .8, 1.7, 1.7);
    }
    c.globalAlpha = 1;
  }
  /* contour lines: bands of gentle curves placed down the page, drifting at a third of the scroll speed */
  if (cur.l > .02 || cur.b > .02) {
    var B = 260, top = sy * .33, n0 = Math.floor((top - 300) / B), n1 = Math.ceil((top + H + 300) / B), P = 46;
    var glow = px > -999 ? c.createRadialGradient(px, py, 0, px, py, 240) : null;
    if (glow) { glow.addColorStop(0, "rgba(196,176,242," + (.75 * cur.r).toFixed(3) + ")"); glow.addColorStop(1, "rgba(196,176,242,0)"); }
    for (var n = n0; n <= n1; n++) {
      var rr = seed(n * 7 + 3), y0 = n * B - top + rr() * B, y1 = y0 + (rr() - .5) * B * 1.4, a1 = (rr() - .5) * 320, a2 = (rr() - .5) * 320, k1 = .2 + rr() * .25, k2 = .55 + rr() * .25;
      var layers = 2 + Math.floor(rr() * 3), lit = rr() < .85, dur = 8 + rr() * 7, ph = rr(), node = rr() < .6, nu = .2 + rr() * .6, kk = 3 + Math.floor(rr() * 3);
      for (var L = 0; L < layers; L++) {
        var o = L * 16, pts = [];
        for (var q = 0; q <= P; q++) {
          var u = q / P, iu = 1 - u, bx = iu * iu * iu * -60 + 3 * iu * iu * u * (W * k1) + 3 * iu * u * u * (W * k2) + u * u * u * (W + 60);
          var by = iu * iu * iu * (y0 + o) + 3 * iu * iu * u * (y0 + o + a1) + 3 * iu * u * u * (y1 + o + a2) + u * u * u * (y1 + o);
          by += Math.sin(u * 6.28 + t * .12 + n) * 6;
          if (px > -999) { var ddx = px - bx, ddy = py - by, dd = Math.sqrt(ddx * ddx + ddy * ddy); if (dd < 220) { var pull = (1 - dd / 220); pull = pull * pull * .16 * cur.r; bx += ddx * pull; by += ddy * pull; } }
          pts.push([bx, by]);
        }
        if (pts[0][1] < -200 && pts[P][1] < -200 || pts[0][1] > H + 200 && pts[P][1] > H + 200) continue;
        lens(pts);
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var m = 1; m <= P; m++) c.lineTo(pts[m][0], pts[m][1]);
        c.lineWidth = 1; c.strokeStyle = "rgba(196,176,242," + (cur.l * (.17 - L * .035)).toFixed(3) + ")"; c.stroke();
        if (glow) { c.strokeStyle = glow; c.lineWidth = 1.3; c.stroke(); }
        /* streams of light: several pulses per line, moving smoothly (positions interpolated between samples), each with a fading tail */
        if (L < 2 && lit && cur.b > .02) {
          var np2 = L === 0 ? kk : 1, dimL = L === 0 ? 1 : .5;
          for (var pi = 0; pi < np2; pi++) {
            var hu = (t / (dur * (L ? 1.35 : 1)) + ph + pi / np2 + L * .37) % 1, tl = .075, steps = 12, prev = at(pts, hu - tl);
            for (var sI = 1; sI <= steps; sI++) {
              var uu = hu - tl + tl * sI / steps, cp = at(pts, uu), fa = sI / steps;
              if (uu < 0) { prev = cp; continue; }
              c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(cp[0], cp[1]);
              c.strokeStyle = "rgba(233,226,250," + Math.min(1, cur.b * 1.15 * dimL * fa * fa).toFixed(3) + ")"; c.lineWidth = 1.7; c.stroke(); prev = cp;
            }
            var hp = at(pts, hu), hg = c.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 11);
            hg.addColorStop(0, "rgba(196,176,242," + (cur.b * .55 * dimL).toFixed(3) + ")"); hg.addColorStop(1, "rgba(154,120,232,0)");
            c.fillStyle = hg; c.fillRect(hp[0] - 11, hp[1] - 11, 22, 22); orbDot(hp[0], hp[1], 2.1, Math.min(1, cur.b * 1.3 * dimL));
          }
        }
        if (L === 0 && node && cur.n > .02) {
          var np = pts[Math.round(nu * P)], br = .5 + .5 * Math.sin(t * 1.05 + ph * 6.28);
          var gg = c.createRadialGradient(np[0], np[1], 0, np[0], np[1], 16); gg.addColorStop(0, "rgba(196,176,242," + (cur.n * .55 * br).toFixed(3) + ")"); gg.addColorStop(1, "rgba(154,120,232,0)");
          c.fillStyle = gg; c.fillRect(np[0] - 16, np[1] - 16, 32, 32); orbDot(np[0], np[1], 2.2, cur.n * (.45 + .55 * br));
        }
      }
    }
  }
  function orbDot(x, y, r, al){ c.globalAlpha = Math.min(1, al); c.fillStyle = "#EFE9FC"; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.globalAlpha = 1; }
}

/* ---------------------------------------------------------------- cards on dark: a violet arc on the border turns towards the pointer */
var GLOW = ".d31 .h22-sv, .d31 .h22-ph, .d31 .s22-sp__l li, .d31 .hw26__c, .d31 .w23-route, .d31 .in22__l li, .d31 .expnode, .d31 .dx29__l li, .d31 .m22-tab, .d31 .s22-tab, .d31 .j22-p, .d31 .st8__c > div";
var gq = 0, gx = 0, gy = 0;
function glowFrame(){
  gq = 0;
  $$(GLOW, page() || doc).forEach(function(el){
    var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var cxm = r.left + r.width / 2, cym = r.top + r.height / 2, pad = 80;
    var inside = gx > r.left - pad && gx < r.right + pad && gy > r.top - pad && gy < r.bottom + pad;
    if (inside && !el._g31) { el._g31 = 1; if (getComputedStyle(el).position === "static") el.style.position = "relative"; var sp = doc.createElement("span"); sp.className = "g31"; sp.setAttribute("aria-hidden", "true"); el.appendChild(sp); }
    el.classList.toggle("g31-on", inside);
    if (inside) { el.style.setProperty("--gx", (gx - r.left).toFixed(0) + "px"); el.style.setProperty("--gy", (gy - r.top).toFixed(0) + "px"); }
  });
}
function glowInit(){
  if (glowInit._ || !window.matchMedia("(hover: hover)").matches) return; glowInit._ = 1;
  doc.addEventListener("pointermove", function(e){ gx = e.clientX; gy = e.clientY; if (!gq) gq = requestAnimationFrame(glowFrame); }, { passive: true });
  window.addEventListener("scroll", function(){ if (!gq && gx) gq = requestAnimationFrame(glowFrame); }, { passive: true });
}

/* ---------------------------------------------------------------- before/after examples on dark sections (Index14: everywhere, not only the invoice):
   the bar with the title and the I dag / Etter omlegging switch travels with the example, and "Etter omlegging" carries the
   travelling light and a pulsing dot whenever it is not the selected view */
function invoice(){
  $$(".pv-page .d31 [data-dg]").forEach(function(fig){
    if (fig._i31) return;
    var bar = $(".iv-bar", fig) || $(".fxf__bar", fig), aft = $('[data-dg-set="after"]', fig); if (!bar || !aft || !bar.contains(aft)) return;
    fig._i31 = 1; bar.classList.add("iv31-sticky"); fig.classList.add("ex32");
    var wipe = null, last = fig.getAttribute("data-state") || "before";
    function mark(){
      var st = fig.getAttribute("data-state") || "before", on = st !== "after"; aft.classList.toggle("bb29", on); aft.classList.toggle("iv31-cue", on);
      if (st !== last && !RM) { last = st;
        if (!wipe) { if (getComputedStyle(fig).position === "static") fig.style.position = "relative"; wipe = doc.createElement("span"); wipe.className = "w32"; wipe.setAttribute("aria-hidden", "true"); fig.appendChild(wipe); }
        wipe.classList.remove("run"); void wipe.offsetWidth; wipe.classList.add("run"); }
      last = st;
    }
    new MutationObserver(mark).observe(fig, { attributes: true, attributeFilter: ["data-state"] }); mark();
  });
}

/* ---------------------------------------------------------------- About: experience shows everyone together, no founder filter */
function experience(){
  $$(".pv-page [data-expfilter]").forEach(function(f){ var all = $('[data-filter="all"]', f); if (all && all.getAttribute("aria-pressed") !== "true") all.click(); f.hidden = true; f.setAttribute("data-off31", ""); });
}

/* ---------------------------------------------------------------- scroll-driven touches (21st.dev "Scroll Fill Headline" and "Container Scroll", toned down)
   - headings on paper fill word by word, from pale to ink, as they move up the screen
   - the services phone starts slightly tilted back and settles flat as it arrives */
var fills = [], settles = [], sraf = 0;
function prep(){
  fills = []; settles = []; var pg = page(); if (!pg || RM) return;
  var legal = /(personvern|vilkar|privacy|terms|404)\/$/.test(pg.id);
  $$(".p31 h2", pg).forEach(function(h){
    if (legal) return;
    if (!h._f31) { if (h.children.length || !h.textContent.trim() || h.closest(".menu,.drawer,.modal,.ct22__b")) return;
      var m = getComputedStyle(h).color.match(/\d+/g); if (!m || +m[0] + +m[1] + +m[2] > 300) return; h._f31 = 1; h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = h.textContent.trim().split(/\s+/).map(function(w){ return '<span class="f31" aria-hidden="true">' + w + "</span>"; }).join(" "); }
    fills.push(h);
  });
  $$(".p30-dev", pg).forEach(function(d){ settles.push(d); });
  scrollFx();
}
function cl(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
function scrollFx(){
  sraf = 0; var vh = innerHeight;
  fills.forEach(function(h){ var r = h.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    var p = cl((vh * .9 - r.top) / (vh * .45)), ws = h.children, n = ws.length;
    for (var i = 0; i < n; i++) ws[i].style.setProperty("--f", cl(p * (n + 2) / n - i / n).toFixed(3)); });
  settles.forEach(function(d){ var r = d.getBoundingClientRect(); d.style.setProperty("--s31", (1 - cl((vh - r.top) / (vh * .55))).toFixed(3)); });
}
window.addEventListener("scroll", function(){ if (!sraf && (fills.length || settles.length)) sraf = requestAnimationFrame(scrollFx); }, { passive: true });

function boot(){
  window.AMG_BG31 = 1; setup(); classify(); glowInit(); invoice(); experience(); prep(); kick();
}
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
doc.addEventListener("amg:route", function(){ setTimeout(function(){ classify(); invoice(); experience(); prep(); started = false; kick(); }, 40); });
new MutationObserver(function(){ kick(); }).observe(html, { attributes: true, attributeFilter: ["class"] });
})();
