
/* v26 second layer: the invoice example as a running system, the statement told while scrolling, and the process models told as stories. */
(function(){
"use strict";
var doc = document, RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s, r){ return (r || doc).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
function cl(t){ return t < 0 ? 0 : t > 1 ? 1 : t; }
function ease(t){ t = cl(t); return 1 - Math.pow(1 - t, 3); }
function isEn(el){ var p = el.closest(".pv-page"); return !!(p && /^pv-en/.test(p.id)); }
function visible(el, cb){ if (!("IntersectionObserver" in window)) { cb(true); return; } new IntersectionObserver(function(es){ cb(es[0].isIntersecting); }, { threshold: .25 }).observe(el); }

/* ======================================================= invoice example: both states read like a live system */
function initInvoice(fig){
  if (fig._iv) return; fig._iv = 1;
  var cv = $(".iv-cv", fig); if (!cv) return;
  var E = isEn(fig), nf = new Intl.NumberFormat(E ? "en-GB" : "nb-NO");
  beams(fig, cv, E);
  var b = doc.createElement("div"); b.className = "iv26 iv26--b"; b.setAttribute("aria-hidden", "true");
  b.innerHTML = "<header><b>" + (E ? "Invoice inbox" : "Fakturainnboksen") + "</b><span><i></i>" + (E ? "Queue growing" : "Køen vokser") + "</span></header><dl><div><dt>" + (E ? "Waiting for approval" : "Venter på godkjenning") + '</dt><dd class="hot" data-q>31</dd></div><div><dt>' + (E ? "Oldest invoice" : "Eldste faktura") + "</dt><dd data-old>9 " + (E ? "days" : "dager") + "</dd></div><div><dt>" + (E ? "Reminders sent today" : "Purringer sendt i dag") + "</dt><dd data-rem>4</dd></div></dl><small>" + (E ? "Illustration" : "Illustrasjon") + "</small>";
  var a = doc.createElement("div"); a.className = "iv26 iv26--a"; a.setAttribute("aria-hidden", "true");
  var chk = E ? ["Amount", "Supplier", "Order", "Account"] : ["Beløp", "Leverandør", "Bestilling", "Konto"];
  a.innerHTML = "<header><b>" + (E ? "Invoice intake" : "Fakturamottak") + "</b><span><i></i>" + (E ? "Running" : "Kjører") + "</span></header><dl><div><dt>" + (E ? "Checked automatically today" : "Kontrollert automatisk i dag") + '</dt><dd class="v" data-auto>212</dd></div><div><dt>' + (E ? "Posted without anyone touching them" : "Bokført uten at noen rørte dem") + "</dt><dd data-post>203</dd></div><div><dt>" + (E ? "Exceptions in the queue, with an owner" : "Avvik i kø, med eier") + '</dt><dd data-exc>3</dd></div></dl><div class="iv26__chk">' + chk.map(function(c){ return "<span>" + c + "</span>"; }).join("") + "</div><small>" + (E ? "Illustration of a common pattern" : "Illustrasjon av et vanlig mønster") + "</small>";
  cv.parentNode.insertBefore(b, cv.nextSibling); cv.parentNode.insertBefore(a, b.nextSibling);
  if (RM) return;
  var on = false, q = 31, old = 9, rem = 4, au = 212, po = 203, ex = 3, k = 0, t = 0;
  visible(fig, function(v){ on = v; });
  setInterval(function(){
    if (!on || doc.hidden) return; t++;
    if (fig.getAttribute("data-state") === "before") {
      if (t % 2 === 0) { q++; $("[data-q]", b).textContent = nf.format(q); }
      if (t % 9 === 0) { rem++; $("[data-rem]", b).textContent = rem; }
      if (t % 17 === 0) { old++; $("[data-old]", b).textContent = old + (E ? " days" : " dager"); }
      if (q > 58) { q = 31; old = 9; rem = 4; }
    } else {
      var sp = $$(".iv26__chk span", a); sp.forEach(function(s, i){ s.classList.toggle("on", i <= k % 5 - 1); }); k++;
      if (k % 5 === 0) { au++; if (au % 24 === 0) { ex++; if (ex > 5) ex = 2; } else po++; $("[data-auto]", a).textContent = nf.format(au); $("[data-post]", a).textContent = nf.format(po); $("[data-exc]", a).textContent = ex; }
    }
  }, 360);
}


/* ======================================================= the invoice example as animated beams: 400 invoices a month, before and after */
var BM = {
  no: { sup: "Leverandører", n400: "400 fakturaer i måneden", inbox: "Felles innboks", duty: "Den som har vakt", dutyS: "leser og videresender", appr: "Godkjenner", apprS: "her blir de liggende", post: "Bokført", loop: "omarbeid",
    hub: "Automatisk kontroll", posted: "Bokført automatisk", exc: "Avvik, én eier", excS: "rundt én av tjue", after: "Bokført etter avklaring", chk: ["Beløp", "Leverandør", "Bestilling", "Konto"] },
  en: { sup: "Suppliers", n400: "400 invoices a month", inbox: "Shared inbox", duty: "Whoever is on duty", dutyS: "reads and forwards", appr: "Approver", apprS: "this is where they wait", post: "Posted", loop: "rework",
    hub: "Automatic check", posted: "Posted automatically", exc: "Exceptions, one owner", excS: "about one in twenty", after: "Posted once cleared", chk: ["Amount", "Supplier", "Order", "Account"] }
};
var BMN = 0;
function beams(fig, cv, E){
  var GID = "bm" + (E ? "e" : "n") + (++BMN), L = BM[E ? "en" : "no"], box = doc.createElement("div"); box.className = "bm7"; box.setAttribute("aria-hidden", "true"); cv.appendChild(box); cv.classList.add("has-bm7");
  var SUP = [[70, 70], [70, 130], [70, 190], [70, 250], [70, 310], [70, 370]];
  function curve(a, b){ var mx = (a[0] + b[0]) / 2; return "M" + a[0] + " " + a[1] + " C" + mx + " " + a[1] + " " + mx + " " + b[1] + " " + b[0] + " " + b[1]; }
  function beam(d, cls, dur, n, col, r, begin){
    var id = "b" + Math.random().toString(36).slice(2, 8), o = '<path d="' + d + '" class="bm7-l ' + (cls || "") + '"/><path d="' + d + '" class="bm7-s ' + (cls || "") + '" style="animation-duration:' + (dur * .9) + 's"/>';
    for (var k = 0; k < n; k++) o += '<circle r="' + (r || 3.2) + '" class="bm7-p" fill="' + (col || "#E6DBFF") + '"><animateMotion dur="' + dur + 's" begin="' + ((begin || 0) - k * dur / n).toFixed(2) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
    return o;
  }
  function node(x, y, r, cls, icon, label, sub, anchor){
    var ty = y + r + 22, an = anchor || "middle";
    return '<g class="bm7-n ' + (cls || "") + '">' + (cls === "ok" ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 16) + '" class="bm7-halo"/><circle cx="' + x + '" cy="' + y + '" r="' + (r + 9) + '" class="bm7-ring"/>' : "") + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="bm7-c"/>' + (icon ? '<g transform="translate(' + (x - 12) + "," + (y - 12) + ')" class="bm7-i">' + icon + "</g>" : "") +
      '<text x="' + x + '" y="' + ty + '" text-anchor="' + an + '" class="bm7-t">' + label + "</text>" + (sub ? '<text x="' + x + '" y="' + (ty + 18) + '" text-anchor="' + an + '" class="bm7-u">' + sub + "</text>" : "") + "</g>";
  }
  var I = { doc: '<path d="M6 3.5h9l3 3V20.5H6zM15 3.5v3h3M9 11h6M9 14h6M9 17h3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', mail: '<path d="M3.5 6h17v12h-17zM3.5 6l8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    user: '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c1-4 4-6 7.5-6s6.5 2 7.5 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' };
  var defs = '<defs><radialGradient id="' + GID + 'G" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#EFE7FF"/><stop offset=".5" stop-color="#9A78E8"/><stop offset="1" stop-color="#3B2166"/></radialGradient>' +
    '<radialGradient id="' + GID + 'R" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E35D50" stop-opacity=".55"/><stop offset="1" stop-color="#E35D50" stop-opacity="0"/></radialGradient></defs>';
  function before(){
    var IN = [330, 220], DU = [560, 220], AP = [800, 220], PO = [1090, 220], o = defs + '<text x="70" y="30" class="bm7-h">' + L.n400 + "</text>";
    SUP.forEach(function(p, k){ o += beam(curve([p[0] + 20, p[1]], [IN[0] - 34, IN[1]]), "", 4.2 + k * .3, 2, "#CFCAD9"); });
    o += beam("M" + (IN[0] + 34) + " 220 H" + (DU[0] - 30), "", 3.4, 3, "#CFCAD9") + beam("M" + (DU[0] + 30) + " 220 H" + (AP[0] - 30), "", 3.8, 3, "#CFCAD9") + beam("M" + (AP[0] + 30) + " 220 H" + (PO[0] - 30), "slow", 7, 1, "#CFCAD9");
    o += beam("M" + AP[0] + " 250 C" + AP[0] + " 320 " + DU[0] + " 320 " + DU[0] + " 250", "loop", 5, 1, "#F0A04B");
    o += '<text x="' + ((AP[0] + DU[0]) / 2) + '" y="336" text-anchor="middle" class="bm7-u lp">' + L.loop + "</text>";
    o += '<circle cx="' + AP[0] + '" cy="220" r="70" fill="url(#' + GID + 'R)" class="bm7-hot"/>';
    SUP.forEach(function(p){ o += node(p[0], p[1], 20, "s", I.doc, "", ""); });
    o += '<text x="70" y="410" text-anchor="middle" class="bm7-u">' + L.sup + "</text>";
    o += node(IN[0], IN[1], 34, "g", I.mail, L.inbox, "") + node(DU[0], DU[1], 30, "g", I.user, L.duty, L.dutyS) + node(AP[0], AP[1], 30, "hot", I.user, L.appr, L.apprS) + node(PO[0], PO[1], 30, "g", I.ok, L.post, "");
    o += '<g class="bm7-pile">' + [0, 1, 2, 3, 4, 5, 6].map(function(k){ return '<rect x="' + (AP[0] - 16) + '" y="' + (176 - k * 7) + '" width="32" height="5" rx="1.5" style="animation-delay:' + (k * .5) + 's"/>'; }).join("") + "</g>";
    return o;
  }
  function after(){
    var HB = [440, 220], PO = [1010, 140], EX = [760, 330], PA = [1010, 330], o = defs + '<text x="70" y="30" class="bm7-h">' + L.n400 + "</text>";
    SUP.forEach(function(p, k){ o += beam(curve([p[0] + 20, p[1]], [HB[0] - 46, HB[1]]), "v", 2 + k * .15, 3, "#E6DBFF"); });
    o += beam(curve([HB[0] + 46, HB[1] - 10], [PO[0] - 34, PO[1]]), "v hi", 1.6, 9, "#ffffff", 3.6) + beam(curve([HB[0] + 40, HB[1] + 22], [EX[0] - 28, EX[1]]), "amb", 4.5, 1, "#F0A04B") + beam("M" + (EX[0] + 28) + " " + EX[1] + " H" + (PA[0] - 30), "amb", 3.5, 1, "#F0A04B");
    SUP.forEach(function(p){ o += node(p[0], p[1], 20, "s", I.doc, "", ""); });
    o += '<text x="70" y="410" text-anchor="middle" class="bm7-u">' + L.sup + "</text>";
    o += '<circle cx="' + HB[0] + '" cy="' + HB[1] + '" r="64" class="bm7-scan"/><circle cx="' + HB[0] + '" cy="' + HB[1] + '" r="60" class="bm7-halo"/><circle cx="' + HB[0] + '" cy="' + HB[1] + '" r="46" class="bm7-orb"/>';
    o += '<g transform="translate(' + (HB[0] - 12) + "," + (HB[1] - 12) + ')" class="bm7-i w">' + I.bolt + "</g>" + '<text x="' + HB[0] + '" y="' + (HB[1] + 88) + '" text-anchor="middle" class="bm7-t">' + L.hub + "</text>";
    L.chk.forEach(function(c, k){ var x = HB[0] + (k - 1.5) * 92, y = HB[1] - 104;
      o += '<g class="bm7-chk" style="animation-delay:' + (k * .5) + 's"><rect x="' + (x - 42) + '" y="' + (y - 13) + '" width="84" height="26" rx="13"/><text x="' + x + '" y="' + (y + 4.5) + '" text-anchor="middle">' + c + "</text></g>"; });
    o += node(PO[0], PO[1], 34, "ok", I.ok, L.posted, "") + node(EX[0], EX[1], 28, "amb", I.user, L.exc, L.excS) + node(PA[0], PA[1], 28, "g", I.ok, L.after, "");
    return o;
  }
  function draw(){ var st = fig.getAttribute("data-state") || "before"; if (box._st === st) return; box._st = st; box.innerHTML = '<svg viewBox="0 0 1200 440" class="bm7-svg ' + st + '">' + (st === "after" ? after() : before()) + "</svg>"; }
  new MutationObserver(draw).observe(fig, { attributes: true, attributeFilter: ["data-state"] });
  draw();
}

/* ======================================================= the statement, told while scrolling */
function initStatement(st){
  if (st._s || !st.closest(".pv-page")) return; st._s = 1;
  var pg = st.closest(".pv-page"), E = isEn(st), say = $(".h22-st__say", st), after = $(".h22-st__after", st);
  var wrap = doc.createElement("div"); wrap.className = "st26"; st.parentNode.insertBefore(wrap, st); wrap.appendChild(st);
  var words = say.textContent.trim().split(/\s+/);
  var bg = doc.createElement("span"); bg.className = "st26__bg"; bg.setAttribute("aria-hidden", "true"); st.insertBefore(bg, st.firstChild);
  var box = doc.createElement("div"); box.className = "st26__in"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<p class="st26__say">' + words.map(function(w, i){ return '<span class="' + (i === words.length - 1 ? "em" : "") + '">' + w + "</span>"; }).join(" ") + "</p>" +
    '<div class="st26__num"><small data-l1></small><b data-n>0</b><p data-l2></p></div><p class="st26__after">' + after.textContent + "<small>" + (E ? "The figures come from the calculator below. Change them yourself." : "Tallene kommer fra kalkulatoren under. Endre dem selv.") + '</small></p><span class="st26__line"></span>';
  st.appendChild(box);
  var spans = $$(".st26__say span", box), n = $("[data-n]", box), l1 = $("[data-l1]", box), l2 = $("[data-l2]", box);
  function val(k){ var e = $('.h22-calc [data-key="' + k + '"]', pg); return e ? +e.value : 0; }
  function out(k){ var e = $('.h22-calc [data-out="' + k + '"]', pg); return e ? e.textContent.trim() : ""; }
  function hoursNum(){ return parseInt(out("hours").replace(/[^\d]/g, ""), 10) || val("people") * val("hours") * 46; }
  var nf = new Intl.NumberFormat(E ? "en-GB" : "nb-NO"), raf = 0;
  function paint(){
    raf = 0; if (!wrap.offsetParent) return;
    var r = wrap.getBoundingClientRect(), P = RM ? 1 : cl(-r.top / Math.max(1, r.height - innerHeight));
    var N = spans.length; spans.forEach(function(s, i){ var st0 = .02 + i * (.2 / N); s.style.setProperty("--w", ease((P - st0) / .07).toFixed(3)); });
    var H = hoursNum(), cnt = Math.round(H * ease((P - .38) / .15));
    l1.textContent = E ? val("people") + " people, " + val("hours") + " hours a week each" : val("people") + " personer, " + val("hours") + " timer i uka hver";
    n.textContent = nf.format(RM ? H : cnt);
    l2.innerHTML = (E ? "hours a year. That is <strong>" : "timer i året. Det er <strong>") + out("cost") + "</strong>.";
    var v = { u: ease((P - .23) / .06), a: ease((P - .3) / .12), b: ease((P - .35) / .08), d: ease((P - .54) / .06), e: ease((P - .64) / .07), z: ease((P - .8) / .08), c: ease((P - .86) / .14) };
    if (RM) for (var k in v) v[k] = k === "z" || k === "c" || k === "a" ? 0 : 1;
    for (var k2 in v) st.style.setProperty("--" + k2, v[k2].toFixed(3));
  }
  function kick(){ if (!raf) raf = requestAnimationFrame(paint); }
  window.addEventListener("scroll", kick, { passive: true }); window.addEventListener("resize", kick); pg.addEventListener("input", kick);
  paint();
}

/* ======================================================= process models told as stories */
var ICON = {
  in: '<path d="M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5"/>',
  manual: '<path d="M3 17h18M5 17V7h14v10M8 20h8M9 10h6M9 13h4"/>',
  auto: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  decision: '<path d="M12 3l9 9-9 9-9-9zM12 8v5M12 16h.01"/>',
  exc: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  human: '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6M15 7l1.5 1.5L19 6"/>',
  out: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
};
var LANEC = ["#56318D", "#2E6E8E", "#8E5A2E", "#3C7A55", "#7A3B5E", "#4E4A8E"];
function T(E){ return E ? {
    step: "Step {i} of {n}", play: "Play", pause: "Pause", prev: "Previous", next: "Next",
    kind: { in: "Here the case starts.", manual: "Done by hand.", auto: "Happens automatically. Nobody has to do anything.", decision: "A rule decides the way forward.", exc: "Exceptions are set aside with one owner.", human: "A person makes the call.", out: "Here the case ends." },
    mode: { in: "In", manual: "Manual", auto: "Automatic", decision: "Rule", exc: "Exception", human: "Person decides", out: "Result" },
    warn: "The flow stops here", loop: "The case goes back", exc: "Set aside",
    endB: "Today's flow", endBs: ["manual steps", "places where work waits", "loops back"], seeA: "See it after the redesign", endA: "After the redesign", colA: "Automatic", colM: "With a person", again: "Play again", story: "Story", diag: "Diagram"
  } : {
    step: "Steg {i} av {n}", play: "Spill av", pause: "Pause", prev: "Forrige", next: "Neste",
    kind: { in: "Her starter saken.", manual: "Gjøres for hånd.", auto: "Skjer automatisk. Ingen må gjøre noe.", decision: "En regel avgjør veien videre.", exc: "Avvik legges til side, med én eier.", human: "En person tar avgjørelsen.", out: "Her ender saken." },
    mode: { in: "Inn", manual: "Manuelt", auto: "Automatisk", decision: "Regel", exc: "Avvik", human: "Person vurderer", out: "Resultat" },
    warn: "Her stopper flyten opp", loop: "Saken går tilbake", exc: "Legges til side",
    endB: "Dagens flyt", endBs: ["manuelle steg", "steder der arbeidet venter", "sløyfer tilbake"], seeA: "Se den etter omlegging", endA: "Etter omlegging", colA: "Automatisk", colM: "Hos en person", again: "Spill av igjen", story: "Historie", diag: "Diagram"
  }; }
function parse(view){
  return $$(".fxl-i", view).map(function(li){
    var kind = (li.className.match(/fxl-i--(\w+)/) || [])[1] || "manual", k = $$(".fxl-k span", li), x = $(".fxl-x", li);
    return { kind: kind, lane: k[0] ? k[0].textContent.trim() : "", mode: k[1] ? k[1].textContent.trim() : "", b: ($("b", li) || {}).textContent || "", small: ($("small", li) || {}).textContent || "",
      x: x ? { c: (x.className.match(/fxl-x--(\w+)/) || [])[1], t: x.textContent.trim() } : null };
  });
}
function T8(E){ return E ? {
    today: "Today", after: "After the redesign", step: "Step {i} of {n}",
    c: ["Manual steps", "Places work waits", "Loops back", "Runs by itself"], was: "today {n}",
    warn: "The case is left waiting", loop: "The case goes back and is done again", exc: "Only exceptions go this way", onlyExc: "only exceptions",
    sumB: "That is the flow today", sumBt: "{m} manual steps, {w} place where the case is left waiting and {l} loop back. Every invoice, every month.",
    next: "Now: the same case after the redesign", sumA: "After the redesign", sumAt: "What is the same every time runs by itself. A person only sees what needs judgement.",
    again: "Play again", play: "Play", pause: "Pause", wait: "waiting"
  } : {
    today: "I dag", after: "Etter omlegging", step: "Steg {i} av {n}",
    c: ["Manuelle steg", "Steder saken venter", "Sløyfer tilbake", "Går av seg selv"], was: "i dag {n}",
    warn: "Saken blir liggende", loop: "Saken går tilbake og gjøres på nytt", exc: "Bare avvik går denne veien", onlyExc: "bare avvik",
    sumB: "Slik går det i dag", sumBt: "{m} manuelle steg, {w} sted der saken blir liggende og {l} sløyfe tilbake. For hver sak, hver måned.",
    next: "Nå: den samme saken etter omlegging", sumA: "Etter omlegging", sumAt: "Det som er likt hver gang går av seg selv. En person ser bare på det som krever en vurdering.",
    again: "Spill av igjen", play: "Spill av", pause: "Pause", wait: "venter"
  }; }
function tally(steps){ return [steps.filter(function(s){ return s.kind === "manual"; }).length, steps.filter(function(s){ return s.x && s.x.c === "warn"; }).length, steps.filter(function(s){ return s.x && s.x.c === "loop"; }).length, steps.filter(function(s){ return s.kind === "auto" || s.kind === "decision"; }).length]; }
function wrapTxt(t, n){ var w = t.split(/\s+/), L = [""], i = 0; w.forEach(function(x){ if ((L[i] + " " + x).trim().length > n && L[i]) { L.push(""); i++; } L[i] = (L[i] + " " + x).trim(); }); if (L.length > 2) { L = [L[0], L.slice(1).join(" ")]; if (L[1].length > n + 2) L[1] = L[1].slice(0, n) + "…"; } return L; }
function initStory(fig){
  if (fig._st) return; fig._st = 1;
  var E = isEn(fig), L = T(E), Q = T8(E), bar = $(".fxf__bar", fig); if (!bar) return;
  var NS = "http://www.w3.org/2000/svg", state = null, steps = [], lanes = [], pos = [], gen = 0, k = 0, playing = !RM, on = false, timer = null, raf = 0, cnt = [0, 0, 0, 0], ref = [0, 0, 0, 0];
  var box = doc.createElement("div"); box.className = "st6 st8"; box.setAttribute("aria-live", "polite");
  box.innerHTML = '<div class="st8__hd"><div class="st8__t"><span class="st8__mode" data-mode></span><b data-title></b></div><dl class="st8__c">' + Q.c.map(function(c, i){ return '<div data-c="' + i + '"><dt>' + c + '</dt><dd><b>0</b><small></small></dd></div>'; }).join("") + "</dl></div>" +
    '<div class="st8__stage"><div class="st8__sc"><svg class="st8__svg" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="st8__sum" hidden></div></div>' +
    '<div class="st8__ft"><div class="st8__cap"><p class="st8__k" data-k></p><h3 class="st8__h st6__h" data-h></h3><p class="st8__p" data-p></p></div><div class="st8__ctl"><button type="button" class="st8__pl" data-play></button><div class="st8__rail" data-rail></div></div></div>';
  bar.parentNode.insertBefore(box, bar.nextSibling);
  var sw = doc.createElement("div"); sw.className = "st6__sw"; sw.setAttribute("role", "group");
  sw.innerHTML = '<button type="button" aria-pressed="true" data-sv="story">' + L.story + '</button><button type="button" aria-pressed="false" data-sv="diag">' + L.diag + "</button>";
  bar.appendChild(sw); fig.classList.add("is-story");
  var svg = $(".st8__svg", box), sc = $(".st8__sc", box), sum = $(".st8__sum", box);
  sw.addEventListener("click", function(e){ var b = e.target.closest("[data-sv]"); if (!b) return; var st = b.getAttribute("data-sv") === "story"; fig.classList.toggle("is-story", st); $$("[data-sv]", sw).forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); }); if (st) restart(); else halt(); });
  function lanesOf(st){ var o = []; st.forEach(function(s){ if (o.indexOf(s.lane) < 0) o.push(s.lane); }); return o; }
  function ini(l){ return l.split(/\s+/).slice(0, 2).map(function(w){ return w[0]; }).join("").toUpperCase(); }
  function el(tag, at, par){ var e = doc.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); if (par) par.appendChild(e); return e; }
  function edge(a, b){ if (a[1] === b[1]) return "M" + (a[0] + 22) + " " + a[1] + " H" + (b[0] - 22); var mx = (a[0] + b[0]) / 2; return "M" + (a[0] + 22) + " " + a[1] + " C" + mx + " " + a[1] + " " + mx + " " + b[1] + " " + (b[0] - 22) + " " + b[1]; }
  function load(){
    state = fig.getAttribute("data-state") || "before";
    var v = $('.fxf__view[data-view="' + state + '"]', fig) || $(".fxf__view", fig); steps = parse(v); lanes = lanesOf(steps);
    var vb = $('.fxf__view[data-view="before"]', fig); ref = vb ? tally(parse(vb)) : [0, 0, 0, 0];
    box.setAttribute("data-state", state);
    $("[data-mode]", box).textContent = state === "before" ? Q.today : Q.after;
    $("[data-title]", box).textContent = (fig.querySelector(".fxf__t") || {}).textContent || "";
    var n = steps.length, X0 = 250, X1 = 1150, LH = 84, Y0 = 52, H = Y0 + (lanes.length - 1) * LH + 74;
    svg.setAttribute("viewBox", "0 0 1200 " + H); svg.innerHTML = "";
    var df = el("defs", {}, svg);
    df.innerHTML = '<radialGradient id="st8H"><stop offset="0" stop-color="#C4B0F2" stop-opacity=".9"/><stop offset="1" stop-color="#9A78E8" stop-opacity="0"/></radialGradient><radialGradient id="st8R"><stop offset="0" stop-color="#E35D50" stop-opacity=".5"/><stop offset="1" stop-color="#E35D50" stop-opacity="0"/></radialGradient>';
    lanes.forEach(function(l, i){ var y = Y0 + i * LH, g = el("g", { "class": "st8-lane" }, svg);
      el("path", { d: "M180 " + y + "H1190", "class": "st8-lg" }, g);
      el("circle", { cx: 26, cy: y, r: 14, "class": "st8-la" }, g); var t = el("text", { x: 26, y: y + 4, "text-anchor": "middle", "class": "st8-li" }, g); t.textContent = ini(l);
      var tn = el("text", { x: 50, y: y + 4.5, "class": "st8-ln" }, g); tn.textContent = l; });
    pos = steps.map(function(s, j){ return [n > 1 ? X0 + j * (X1 - X0) / (n - 1) : X0, Y0 + lanes.indexOf(s.lane) * LH]; });
    var eg = el("g", {}, svg);
    steps.forEach(function(s, j){ if (j === n - 1) return; var nx = steps[j + 1], d = edge(pos[j], pos[j + 1]), ex = nx.kind === "exc";
      el("path", { d: d, "class": "st8-e" + (ex ? " x" : ""), "data-e": j }, eg);
      var lit = el("path", { d: d, "class": "st8-el" + (ex ? " x" : ""), "data-el": j }, eg); var len = lit.getTotalLength(); lit.style.strokeDasharray = len; lit.style.strokeDashoffset = len; lit._len = len;
      if (ex) { var m = lit.getPointAtLength(len / 2), tt = el("text", { x: m.x + 8, y: m.y - 8, "class": "st8-xl" }, eg); tt.textContent = Q.onlyExc; } });
    var lg = el("g", { "class": "st8-loops" }, svg);
    var tok = el("g", { "class": "st8-tok" }, svg); el("circle", { r: 13, fill: "url(#st8H)" }, tok); el("circle", { r: 5 }, tok);
    var ng = el("g", {}, svg);
    steps.forEach(function(s, j){ var p = pos[j], hot = s.x && s.x.c === "warn", g = el("g", { "class": "st8-n k-" + s.kind + (hot ? " hot" : "") + (s.x && s.x.c === "loop" ? " lp" : ""), "data-n": j, transform: "translate(" + p[0] + " " + p[1] + ")", tabindex: "0", role: "button", "aria-label": (j + 1) + ": " + s.b }, ng);
      if (hot) { el("circle", { r: 44, fill: "url(#st8R)", "class": "st8-hh" }, g); var pile = el("g", { "class": "st8-pile" }, g); for (var q = 0; q < 6; q++) el("rect", { x: 30 + (q % 2) * 3, y: 8 - q * 6, width: 22, height: 4.5, rx: 1, style: "animation-delay:" + (q * .32) + "s" }, pile); }
      el("circle", { r: 34, "class": "st8-glow" }, g);
      el("circle", { r: 21, "class": "st8-c" }, g);
      var ic = el("g", { transform: "translate(-9 -9) scale(.75)", "class": "st8-i", fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round" }, g); ic.innerHTML = ICON[s.kind] || ICON.manual;
      wrapTxt(s.b, 17).forEach(function(line, li){ var t = el("text", { y: 40 + li * 15, "text-anchor": "middle", "class": "st8-t" }, g); t.textContent = line; });
      if (hot) { var w = el("text", { y: -32, "text-anchor": "middle", "class": "st8-w" }, g); w.textContent = s.x.t; } });
    $("[data-rail]", box).innerHTML = steps.map(function(s, j){ return '<button type="button" data-go="' + j + '" aria-label="' + (j + 1) + '" class="' + (s.x && s.x.c === "warn" ? "h" : s.kind === "auto" || s.kind === "decision" ? "a" : "") + '"></button>'; }).join("");
    $$("[data-c]", box).forEach(function(d, i){ $("small", d).textContent = state === "after" ? Q.was.replace("{n}", ref[i]) : ""; });
    sum.hidden = true; box.classList.remove("is-sum");
  }
  function tokTo(x, y){ $(".st8-tok", svg).setAttribute("transform", "translate(" + x + " " + y + ")"); follow(x); }
  function follow(x){ if (sc.scrollWidth <= sc.clientWidth + 2) return; var s = sc.scrollWidth / 1200, t = x * s - sc.clientWidth / 2; sc.scrollLeft += (Math.max(0, t) - sc.scrollLeft) * .12; }
  function setCnt(c){ cnt = c.slice(); $$("[data-c]", box).forEach(function(d, i){ var b = $("b", d); if (b.textContent !== String(c[i])) { b.textContent = c[i]; d.classList.remove("bump"); void d.offsetWidth; d.classList.add("bump"); } d.classList.toggle("z", c[i] === 0); }); }
  function tallyTo(j){ return tally(steps.slice(0, j + 1)); }
  function caption(j){
    var s = steps[j], hot = s.x && s.x.c === "warn";
    $("[data-k]", box).innerHTML = '<span>' + Q.step.replace("{i}", j + 1).replace("{n}", steps.length) + '</span><span class="ch">' + s.lane + '</span><span class="ch m-' + s.kind + '">' + (L.mode[s.kind] || s.mode) + "</span>";
    $("[data-h]", box).textContent = s.b;
    var xs = s.x ? '<em class="' + s.x.c + '">' + (s.x.c === "warn" ? Q.warn : s.x.c === "loop" ? Q.loop : Q.exc) + ": " + s.x.t.charAt(0).toLowerCase() + s.x.t.slice(1) + ".</em> " : "";
    $("[data-p]", box).innerHTML = xs + (s.small ? s.small + ". " : "") + (s.small && s.kind === "manual" ? "" : (L.kind[s.kind] || ""));
    box.setAttribute("data-hot", hot ? "1" : "0"); box.setAttribute("data-kind", s.kind);
    $$("[data-go]", box).forEach(function(b, q){ b.classList.toggle("d", q < j); b.classList.toggle("c", q === j); });
  }
  function arrive(j){
    $$(".st8-n", svg).forEach(function(n, q){ n.classList.toggle("on", q === j); n.classList.toggle("done", q < j); });
    $$("[data-el]", svg).forEach(function(p, q){ if (q < j) p.style.strokeDashoffset = 0; });
    tokTo(pos[j][0], pos[j][1]); caption(j); setCnt(tallyTo(j));
  }
  function dwell(s){ var f = state === "after" ? .38 : .55; if (s.x && s.x.c === "warn") return 2000; if (s.x && s.x.c === "loop") return 1600; return f * ({ in: 1700, manual: 2000, human: 1900, exc: 1700, auto: 1100, decision: 1300, out: 2200 }[s.kind] || 1600); }
  function later(fn, ms, g){ clearTimeout(timer); timer = setTimeout(function(){ if (g !== gen) return; if (!playing) return; if (!on || doc.hidden || !fig.classList.contains("is-story")) { later(fn, 600, g); return; } fn(); }, ms); }
  function anim(path, ms, g, cb, back){ var len = path.getTotalLength(), t0 = 0, lit = path; cancelAnimationFrame(raf);
    (function fr(now){ if (g !== gen) return; if (!t0) t0 = now; var t = Math.min(1, (now - t0) / ms), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, d = back ? len * (1 - e) : len * e, p = path.getPointAtLength(d);
      tokTo(p.x, p.y); if (!back && lit._len) lit.style.strokeDashoffset = lit._len - d; if (t < 1) raf = requestAnimationFrame(fr); else cb(); })(performance.now()); }
  function loopBack(j, g, cb){
    var a = pos[j], b = pos[Math.max(0, j - 2)], d = "M" + a[0] + " " + (a[1] + 22) + " C" + a[0] + " " + (a[1] + 92) + " " + b[0] + " " + (b[1] + 92) + " " + b[0] + " " + (b[1] + 22);
    var p = el("path", { d: d, "class": "st8-loop" }, $(".st8-loops", svg)); var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    var t = el("text", { x: (a[0] + b[0]) / 2, y: Math.max(a[1], b[1]) + 84, "text-anchor": "middle", "class": "st8-ll" }, $(".st8-loops", svg)); t.textContent = steps[j].x.t;
    var t0 = 0, ms = 1150; (function fr(now){ if (g !== gen) return; if (!t0) t0 = now; var q = Math.min(1, (now - t0) / ms); p.style.strokeDashoffset = len * (1 - q); var pt = p.getPointAtLength(len * q); tokTo(pt.x, pt.y); if (q < 1) raf = requestAnimationFrame(fr); else setTimeout(function(){ if (g === gen) { tokTo(a[0], a[1]); cb(); } }, 500); })(performance.now());
  }
  function stepFrom(j, g){
    arrive(j); var s = steps[j];
    var go = function(){ if (j >= steps.length - 1) { later(function(){ summary(g); }, 400, g); return; }
      var path = $('[data-el="' + j + '"]', svg); anim(path, state === "after" ? 320 : 480, g, function(){ k = j + 1; stepFrom(k, g); }); };
    if (s.x && s.x.c === "loop" && !RM) later(function(){ loopBack(j, g, function(){ later(go, 500, g); }); }, 650, g);
    else later(go, dwell(s), g);
  }
  function summary(g){
    box.classList.add("is-sum"); sum.hidden = false; var t = tally(steps);
    if (state === "before") {
      sum.innerHTML = '<p class="st8__k"><span>' + Q.sumB + '</span></p><h3>' + Q.sumBt.replace("{m}", t[0]).replace("{w}", t[1]).replace("{l}", t[2]) + '</h3><button type="button" class="st8__nx" data-after><span>' + Q.next + '</span><i></i></button>';
      later(function(){ var b = $('[data-dg-set="after"]', fig); if (b) b.click(); }, 2600, g);
    } else {
      sum.innerHTML = '<p class="st8__k"><span>' + Q.sumA + '</span></p><h3>' + Q.sumAt + '</h3><ul class="st8__cmp">' + Q.c.map(function(c, i){ return "<li><span>" + c + "</span><b>" + ref[i] + "</b><i></i><b class=\"n\">" + t[i] + "</b></li>"; }).join("") + '</ul><button type="button" class="st8__nx" data-again><span>' + Q.again + '</span><i></i><s class="st8__cd" aria-hidden="true"></s></button>';
      later(function(){ var b = $('[data-dg-set="before"]', fig); if (b) b.click(); }, 10000, g);
    }
  }
  function setPlay(p){ playing = p; var b = $("[data-play]", box); b.setAttribute("aria-label", p ? Q.pause : Q.play); b.classList.toggle("is-p", p); }
  function halt(){ gen++; clearTimeout(timer); cancelAnimationFrame(raf); }
  function restart(){ halt(); load(); k = 0; setCnt([0, 0, 0, 0]); var g = gen; if (playing && !RM) { arrive(0); later(function(){ stepFrom(0, g); }, 700, g); } else arrive(0); }
  function jump(j){ halt(); sum.hidden = true; box.classList.remove("is-sum"); $(".st8-loops", svg).innerHTML = ""; k = j; $$("[data-el]", svg).forEach(function(p, q){ p.style.strokeDashoffset = q < j ? 0 : p._len; }); arrive(j); if (playing && !RM) { var g = gen; stepFrom(j, g); } }
  box.addEventListener("click", function(e){
    var nd = e.target.closest(".st8-n"); if (nd && svg.contains(nd)) { jump(+nd.getAttribute("data-n")); return; }
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-play")) { if (playing) { setPlay(false); halt(); } else { setPlay(true); if (box.classList.contains("is-sum")) restart(); else jump(k); } }
    else if (b.hasAttribute("data-go")) { jump(+b.getAttribute("data-go")); }
    else if (b.hasAttribute("data-after")) { var t = $('[data-dg-set="after"]', fig); t && t.click(); }
    else if (b.hasAttribute("data-again")) { var t2 = $('[data-dg-set="before"]', fig); setPlay(true); if (t2 && state !== "before") t2.click(); else restart(); }
  });
  box.addEventListener("keydown", function(e){ var nd = e.target.closest && e.target.closest(".st8-n"); if (nd && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); jump(+nd.getAttribute("data-n")); } });
  new MutationObserver(function(){ if ((fig.getAttribute("data-state") || "before") !== state) restart(); }).observe(fig, { attributes: true, attributeFilter: ["data-state"] });
  visible(box, function(v){ on = v; });
  setPlay(!RM); restart();
}

function boot(){
  $$(".iv-fig").forEach(initInvoice);
  $$(".pv-page .h22-st").forEach(initStatement);
  $$(".m22 .m22-panel figure.fxf").forEach(initStory);
  $$(".s22-pane figure.fxf:not([data-p30])").forEach(function(f){ if (f.querySelector(".fxl-i")) initStory(f); });
}
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
doc.addEventListener("amg:route", function(){ setTimeout(boot, 0); setTimeout(function(){ window.dispatchEvent(new Event("scroll")); }, 60); });
})();
