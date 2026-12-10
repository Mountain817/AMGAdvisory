
/* v23. Demos run on fictional data held in this page; nothing is sent anywhere. */
(function(){
  var reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ------------------------------------------------ A. planning and decision-support sandbox (synthetic data, deterministic) */
  var PT = {
    no: { app: "Planlegging", views: ["Oversikt", "Lager og behov", "Kapasitet", "Godkjenning"], sim: "Simulert datastrøm", hub: "Én operativ visning",
      src: [["Nettbutikk", "ordre"], ["Lagersystem", "lagerposter"], ["Leverandørportal", "leveranser"], ["Regneark", "planlinjer"]], synced: "synket",
      scen: "Scenario", dem: "Etterspørsel", safe: "Sikkerhetslager", delay: "Forsinkelse", none: "Ingen", topc: "Dekning {cov} uker, ledetid {L} uker", topnone: "Ingen varer under bestillingspunkt.", wk: "uker", wk1: "uke", reset: "Tilbakestill",
      k: ["Under bestillingspunkt", "Kritiske varer", "Foreslått innkjøp", "Høyeste kapasitetsbruk"], pcs: "stk", top: "Prioriter i dag", open: "Åpne",
      cols: ["Vare", "Lager", "Dekning i uker, strek = ledetid", "Status", "Forslag"], st: { crit: "Kritisk", low: "Under punkt", ok: "OK" },
      f: ["Etterspørsel per uke", "Ledetid", "Sikkerhetslager", "I bestilling", "Bestillingspunkt", "Dekning i dag"],
      plan: "Planlagt innkjøp", after: "Dekning etter levering", capuse: "Kapasitet brukt hos", cons: "Konsekvens", close: "Lukk",
      capH: "Planlagt volum mot kapasitet, neste fire uker", over: "Over kapasitet: flytt volum eller bruk en annen leverandør.", within: "Innenfor kapasitet.",
      po: "Foreslåtte innkjøp", approve: "Godkjenn", reject: "Avvis", approveAll: "Godkjenn alle kritiske", approved: "Godkjent", rejected: "Avvist", nopo: "Ingen innkjøp venter.",
      exc: "Avvik", log: "Aktivitet", ask: "Spør systemet", askNote: "Faste eksempelspørsmål, besvart fra demodataene på skjermen.",
      q: ["Hvordan gjør SKU-104 det?", "Hva bør vi prioritere i dag?", "Hvor er lagerpresset høyest?"],
      names: ["Glass 6-pk", "Krus 30 cl", "Skål 18 cm", "Fat 28 cm", "Lysestake", "Vase, høy", "Brett, eik", "Karaffel"],
      sup: ["Leverandør Nord", "Leverandør Vest", "Leverandør Sør"],
      e_cap: "{s} er planlagt over kapasitet ({p} %).", e_delay: "{s} er forsinket {d} uker. Ledetiden er justert.", e_crit: "{n} varer går tom før ny levering kan komme.",
      a1: "{c} {n}: {st} på lager og omtrent {d} i uka gir {cov} ukers dekning. Ledetiden hos {s} er {L} uker, så {verdict} Foreslått innkjøp er {need} stk.",
      a1crit: "varen går tom før en ny levering kan komme.", a1low: "varen er under bestillingspunktet.", a1ok: "beholdningen holder gjennom ledetiden.",
      a2: "Prioriter {list}. Alle ligger lavest i dekning sett mot ledetid.", a3: "Presset er høyest hos {s}: {p} % av kapasiteten er planlagt, og gjennomsnittlig dekning for varene derfra er {cov} uker.",
      logA: "{c} godkjent, {q} stk lagt i bestilling", logR: "{c} avvist", logE: "{c} plan endret til {q} stk", logS: "Scenario endret" },
    en: { app: "Planning", views: ["Overview", "Stock and need", "Capacity", "Approvals"], sim: "Simulated data stream", hub: "One operational view",
      src: [["Web shop", "orders"], ["Warehouse system", "stock records"], ["Supplier portal", "deliveries"], ["Spreadsheet", "plan lines"]], synced: "synced",
      scen: "Scenario", dem: "Demand", safe: "Safety stock", delay: "Delay", none: "None", topc: "Cover {cov} weeks, lead time {L} weeks", topnone: "No items below the reorder point.", wk: "weeks", wk1: "week", reset: "Reset",
      k: ["Below reorder point", "Critical items", "Suggested purchasing", "Highest capacity use"], pcs: "pcs", top: "Prioritise today", open: "Open",
      cols: ["Item", "Stock", "Cover in weeks, tick = lead time", "Status", "Suggested"], st: { crit: "Critical", low: "Below point", ok: "OK" },
      f: ["Demand per week", "Lead time", "Safety stock", "On order", "Reorder point", "Cover today"],
      plan: "Planned purchase", after: "Cover after delivery", capuse: "Capacity used at", cons: "Consequence", close: "Close",
      capH: "Planned volume against capacity, next four weeks", over: "Over capacity: move volume or use another supplier.", within: "Within capacity.",
      po: "Suggested purchases", approve: "Approve", reject: "Reject", approveAll: "Approve all critical", approved: "Approved", rejected: "Rejected", nopo: "No purchases are waiting.",
      exc: "Exceptions", log: "Activity", ask: "Ask the system", askNote: "Fixed sample questions, answered from the demo data on screen.",
      q: ["How is SKU-104 doing?", "What should we prioritise today?", "Where is stock pressure highest?"],
      names: ["Glass 6-pack", "Mug 30 cl", "Bowl 18 cm", "Platter 28 cm", "Candle holder", "Vase, tall", "Tray, oak", "Carafe"],
      sup: ["North Supplier", "West Supplier", "South Supplier"],
      e_cap: "{s} is planned over capacity ({p}%).", e_delay: "{s} is delayed by {d} weeks. Lead time has been adjusted.", e_crit: "{n} items will run out before a new delivery can arrive.",
      a1: "{c} {n}: {st} in stock and about {d} a week gives {cov} weeks of cover. Lead time at {s} is {L} weeks, so {verdict} Suggested purchase is {need} pcs.",
      a1crit: "the item runs out before a new delivery can arrive.", a1low: "the item is below its reorder point.", a1ok: "stock lasts through the lead time.",
      a2: "Prioritise {list}. They have the lowest cover relative to lead time.", a3: "Pressure is highest at {s}: {p}% of capacity is planned, and average cover for its items is {cov} weeks.",
      logA: "{c} approved, {q} pcs placed on order", logR: "{c} rejected", logE: "{c} plan changed to {q} pcs", logS: "Scenario changed" }
  };
  function planDemo(root, C, lang, preview){
    var T = PT[lang] || PT.no, en = lang === "en", nf = new Intl.NumberFormat(en ? "en-GB" : "nb-NO"), nf1 = new Intl.NumberFormat(en ? "en-GB" : "nb-NO", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    var SUP = [{ lead: 3, cap: 900 }, { lead: 5, cap: 700 }, { lead: 2, cap: 500 }];
    var BASE = [[101, 0, 420, 60, 0, 120], [102, 0, 180, 55, 120, 60], [103, 1, 640, 40, 0, 100], [104, 1, 90, 35, 0, 50], [105, 2, 260, 22, 0, 40], [106, 2, 30, 18, 40, 20], [107, 1, 150, 12, 0, 30], [108, 0, 75, 28, 0, 40]];
    var CYCLE = 2, S;
    function fresh(){
      S = { view: 0, sel: null, dm: 0, safe: 1.5, dsup: -1, dwk: 2, plan: {}, po: {}, log: [], ans: null,
        sku: BASE.map(function(r, i){ return { code: "SKU-" + r[0], name: T.names[i], sup: r[1], stock: r[2], dem: r[3], onord: r[4], batch: r[5] }; }) };
    }
    fresh();
    function fmt(s, o){ return s.replace(/\{(\w+)\}/g, function(_, k){ return o[k]; }); }
    function lead(s){ return SUP[s.sup].lead + (S.dsup === s.sup ? S.dwk : 0); }
    function calc(s){
      var d = s.dem * (1 + S.dm / 100), L = lead(s), cov = s.stock / d, pipe = s.stock + s.onord;
      var rop = d * (L + S.safe), target = d * (L + S.safe + CYCLE);
      var need = Math.max(0, Math.ceil((target - pipe) / s.batch) * s.batch);
      var plan = S.plan[s.code] !== undefined ? S.plan[s.code] : need;
      var st = cov < L && pipe < d * L ? "crit" : pipe < rop ? "low" : "ok";
      var after = (pipe + plan) / d;
      return { d: d, L: L, cov: cov, pipe: pipe, rop: rop, need: need, plan: plan, st: st, after: after, score: (L + S.safe) - (pipe / d) };
    }
    function all(){ return S.sku.map(function(s){ var c = calc(s); c.s = s; return c; }).sort(function(a, b){ return b.score - a.score; }); }
    function caps(rows){ return SUP.map(function(sp, i){ var v = 0; rows.forEach(function(r){ if (r.s.sup === i && !(S.po[r.s.code] === "rejected")) v += r.plan; }); return { v: v, cap: sp.cap, p: Math.round(v / sp.cap * 100) }; }); }
    function badge(st){ return '<span class="pd-st pd-st--' + st + '">' + esc(T.st[st]) + "</span>"; }
    function covBar(r){
      var mx = 14, w = Math.min(100, r.cov / mx * 100), lw = Math.min(100, r.L / mx * 100);
      return '<span class="p2-cov"><span class="p2-cov__f p2-cov__f--' + r.st + '" style="width:' + w.toFixed(1) + '%"></span><span class="p2-cov__l" style="left:' + lw.toFixed(1) + '%" title="' + esc(T.f[1]) + '"></span></span><span class="p2-cov__v">' + nf1.format(r.cov) + "</span>";
    }
    function log(t){ S.log.unshift({ t: new Date(), txt: t }); if (S.log.length > 7) S.log.pop(); }
    function excs(rows, cp){
      var o = [];
      cp.forEach(function(c, i){ if (c.p > 100) o.push(fmt(T.e_cap, { s: T.sup[i], p: c.p })); });
      if (S.dsup >= 0 && S.dwk > 0) o.push(fmt(T.e_delay, { s: T.sup[S.dsup], d: S.dwk }));
      var nc = rows.filter(function(r){ return r.st === "crit"; }).length;
      if (nc) o.push(fmt(T.e_crit, { n: nc }));
      return o;
    }
    function answer(i, rows, cp){
      if (i === 0) {
        var r = rows.filter(function(x){ return x.s.code === "SKU-104"; })[0];
        return fmt(T.a1, { c: r.s.code, n: r.s.name, st: nf.format(r.s.stock), d: nf.format(Math.round(r.d)), cov: nf1.format(r.cov), s: T.sup[r.s.sup], L: r.L,
          verdict: r.st === "crit" ? T.a1crit : r.st === "low" ? T.a1low : T.a1ok, need: nf.format(r.need) });
      }
      if (i === 1) return fmt(T.a2, { list: rows.slice(0, 3).map(function(r){ return r.s.code + " " + r.s.name; }).join(", ") });
      var best = 0; cp.forEach(function(c, k){ if (c.p > cp[best].p) best = k; });
      var cs = rows.filter(function(r){ return r.s.sup === best; }), avg = cs.reduce(function(a, r){ return a + r.cov; }, 0) / cs.length;
      return fmt(T.a3, { s: T.sup[best], p: cp[best].p, cov: nf1.format(avg) });
    }
    /* ---- views */
    function vOverview(rows, cp){
      var below = rows.filter(function(r){ return r.st !== "ok"; }).length, crit = rows.filter(function(r){ return r.st === "crit"; }).length;
      var buy = rows.reduce(function(a, r){ return a + (S.po[r.s.code] === "rejected" || S.po[r.s.code] === "approved" ? 0 : r.plan); }, 0), mx = Math.max.apply(null, cp.map(function(c){ return c.p; }));
      var srcs = T.src.map(function(s, i){ var n = [137, 8, 3, 24][i]; return '<li style="--i:' + i + '"><b>' + esc(s[0]) + "</b><span>" + nf.format(n) + " " + esc(s[1]) + "</span><em>" + esc(T.synced) + "</em></li>"; }).join("");
      var k = [[T.k[0], below + " / 8", below ? "warn" : ""], [T.k[1], String(crit), crit ? "hot" : ""], [T.k[2], nf.format(buy) + " " + T.pcs, ""], [T.k[3], mx + " %", mx > 100 ? "hot" : ""]];
      var top = rows.filter(function(r){ return r.st !== "ok"; }).slice(0, 3).map(function(r){ return '<li><button type="button" data-p2sku="' + r.s.code + '"><span class="p2-code">' + r.s.code + "</span><b>" + esc(r.s.name) + "</b>" + badge(r.st) + '<span class="p2-top__c">' + esc(fmt(T.topc, { cov: nf1.format(r.cov), L: r.L })) + "</span></button></li>"; }).join("") || '<li class="pd-empty">' + esc(T.topnone) + "</li>";
      return '<div class="p2-flow" aria-label="' + esc(T.sim) + '"><ul class="p2-src">' + srcs + '</ul><div class="p2-pipe" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="p2-hub"><b>' + esc(T.hub) + "</b><span>" + esc(T.sim) + "</span></div></div>" +
        '<div class="pd-kpis">' + k.map(function(x){ return '<div class="pd-kpi' + (x[2] ? " is-" + x[2] : "") + '"><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>" +
        '<div class="p2-two"><div><p class="pd-h">' + esc(T.top) + '</p><ol class="p2-top">' + top + '</ol></div><div><p class="pd-h">' + esc(T.exc) + '</p><ul class="p2-exc">' + (excs(rows, cp).map(function(e){ return "<li>" + esc(e) + "</li>"; }).join("") || "<li>–</li>") + "</ul></div></div>";
    }
    function vStock(rows){
      var h = '<div class="p2-tbl" role="table"><div class="p2-tr p2-th" role="row">' + T.cols.map(function(c){ return '<span role="columnheader">' + esc(c) + "</span>"; }).join("") + "</div>";
      rows.forEach(function(r){
        h += '<button type="button" role="row" class="p2-tr' + (S.sel === r.s.code ? " is-sel" : "") + '" data-p2sku="' + r.s.code + '"><span><span class="p2-code">' + r.s.code + "</span> " + esc(r.s.name) + "</span><span>" + nf.format(r.s.stock) + "</span><span>" + covBar(r) + "</span><span>" + badge(r.st) + "</span><span>" + (r.plan ? nf.format(r.plan) : "–") + "</span></button>";
      });
      return h + "</div>" + detail(rows);
    }
    function detail(rows){
      var r = rows.filter(function(x){ return x.s.code === S.sel; })[0];
      if (!r) return "";
      var cp = caps(rows)[r.s.sup];
      var f = [[T.f[0], nf.format(Math.round(r.d)) + " " + T.pcs], [T.f[1], r.L + " " + T.wk], [T.f[2], nf1.format(S.safe) + " " + T.wk], [T.f[3], nf.format(r.s.onord) + " " + T.pcs], [T.f[4], nf.format(Math.round(r.rop)) + " " + T.pcs], [T.f[5], nf1.format(r.cov) + " " + T.wk]];
      return '<div class="p2-det" role="region" aria-label="' + esc(r.s.code) + '"><div class="p2-det__h"><div><span class="p2-code">' + r.s.code + "</span><h4>" + esc(r.s.name) + "</h4>" + badge(r.st) + '</div><button type="button" class="h22-tlb" data-p2close>' + esc(T.close) + "</button></div>" +
        '<dl class="p2-f">' + f.map(function(x){ return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl>" +
        '<div class="p2-planrow"><span>' + esc(T.plan) + '</span><div class="p2-step"><button type="button" data-p2plan="-1" aria-label="−' + r.s.batch + '">−</button><output>' + nf.format(r.plan) + " " + T.pcs + '</output><button type="button" data-p2plan="1" aria-label="+' + r.s.batch + '">+</button></div></div>' +
        '<p class="pd-h">' + esc(T.cons) + '</p><dl class="p2-f p2-f--c"><div><dt>' + esc(T.after) + "</dt><dd>" + nf1.format(r.after) + " " + esc(T.wk) + "</dd></div><div><dt>" + esc(T.capuse) + " " + esc(T.sup[r.s.sup]) + "</dt><dd" + (cp.p > 100 ? ' class="is-hot"' : "") + ">" + cp.p + " %</dd></div></dl></div>";
    }
    function vCap(rows, cp){
      var h = '<p class="pd-h">' + esc(T.capH) + '</p><div class="p2-caps">';
      cp.forEach(function(c, i){
        var w = Math.min(100, c.p / 1.3), cl = Math.min(100, 100 / 1.3);
        h += '<div class="p2-cap"><div class="p2-cap__h"><b>' + esc(T.sup[i]) + "</b><span>" + nf.format(c.v) + " / " + nf.format(c.cap) + " " + T.pcs + " (" + c.p + ' %)</span></div><div class="p2-cap__bar"><span class="p2-cap__f' + (c.p > 100 ? " is-over" : "") + '" style="width:' + w.toFixed(1) + '%"></span><span class="p2-cap__line" style="left:' + cl.toFixed(1) + '%"></span></div><p class="p2-cap__n">' + esc(c.p > 100 ? T.over : T.within) + "</p></div>";
      });
      return h + "</div>";
    }
    function vAppr(rows){
      var lines = rows.filter(function(r){ return r.plan > 0 && !S.po[r.s.code]; });
      var hasCrit = lines.some(function(r){ return r.st === "crit"; });
      var h = '<div class="p2-apph"><p class="pd-h">' + esc(T.po) + "</p>" + (hasCrit ? '<button type="button" class="pd-btn" data-p2all>' + esc(T.approveAll) + "</button>" : "") + '</div><ul class="pd-appr">';
      h += lines.length ? lines.map(function(r){ return '<li><div><b><span class="p2-code">' + r.s.code + "</span> " + esc(r.s.name) + "</b><span>" + esc(T.sup[r.s.sup]) + ", " + nf.format(r.plan) + " " + T.pcs + ", " + r.L + " " + esc(T.wk) + "</span></div>" + badge(r.st) + '<div class="pd-acts"><button type="button" class="pd-btn" data-p2ok="' + r.s.code + '">' + esc(T.approve) + '</button><button type="button" class="pd-btn pd-btn--ghost" data-p2no="' + r.s.code + '">' + esc(T.reject) + "</button></div></li>"; }).join("") : '<li class="pd-empty">' + esc(T.nopo) + "</li>";
      return h + '</ul><div class="pd-log"><p class="pd-h">' + esc(T.log) + "</p><ol>" + S.log.map(function(l){ return "<li><time>" + l.t.toTimeString().slice(0, 5) + "</time>" + esc(l.txt) + "</li>"; }).join("") + "</ol></div>";
    }
    /* ---- shell */
    root.innerHTML = "";
    var app = el("div", "pd p2"), side = el("nav", "pd-side"), main = el("div", "pd-main");
    side.setAttribute("aria-label", T.app);
    side.innerHTML = '<p class="pd-brand"><i></i>' + esc(T.app) + "</p>" + T.views.map(function(v, i){ return '<button type="button" class="pd-nav" data-pview="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(v) + "</button>"; }).join("") + '<button type="button" class="pd-reset" data-preset>' + esc(T.reset) + "</button>";
    var bar = el("div", "p2-bar");
    var supOpts = '<option value="-1">' + esc(T.none) + "</option>" + T.sup.map(function(s, i){ return '<option value="' + i + '">' + esc(s) + "</option>"; }).join("");
    bar.innerHTML = '<p class="p2-bar__t">' + esc(T.scen) + '</p><label class="p2-ctl"><span>' + esc(T.dem) + ' <output data-p2o="dm"></output></span><input type="range" min="-30" max="50" step="5" value="0" data-p2="dm"></label>' +
      '<label class="p2-ctl"><span>' + esc(T.safe) + ' <output data-p2o="safe"></output></span><input type="range" min="0" max="4" step="0.5" value="1.5" data-p2="safe"></label>' +
      '<label class="p2-ctl p2-ctl--sel"><span>' + esc(T.delay) + '</span><select data-p2="dsup">' + supOpts + "</select></label>";
    var ask = el("div", "p2-ask");
    ask.innerHTML = '<p class="p2-ask__t"><b>' + esc(T.ask) + "</b><span>" + esc(T.askNote) + '</span></p><div class="p2-ask__q">' + T.q.map(function(q, i){ return '<button type="button" data-p2q="' + i + '">' + esc(q) + "</button>"; }).join("") + '</div><p class="p2-ask__a" aria-live="polite" hidden></p>';
    var body = el("div", "p2-body");
    main.appendChild(bar); main.appendChild(body); main.appendChild(ask);
    app.appendChild(side); app.appendChild(main); root.appendChild(app);
    function render(){
      var rows = all(), cp = caps(rows);
      $$("[data-pview]", side).forEach(function(b){ b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-pview")) === S.view)); });
      var pend = rows.filter(function(r){ return r.plan > 0 && !S.po[r.s.code]; }).length, nb = $('[data-pview="3"]', side);
      nb.innerHTML = esc(T.views[3]) + (pend ? ' <span class="pd-count">' + pend + "</span>" : "");
      $('[data-p2o="dm"]', bar).textContent = (S.dm > 0 ? "+" : "") + S.dm + (en ? "%" : " %");
      $('[data-p2o="safe"]', bar).textContent = nf1.format(S.safe) + " " + T.wk;
      body.innerHTML = '<div class="pd-view"><h3 class="pd-title">' + esc(T.views[S.view]) + "</h3>" + [vOverview, vStock, vCap, vAppr][S.view](rows, cp) + "</div>";
      var a = $(".p2-ask__a", ask);
      if (S.ans !== null) { a.hidden = false; a.textContent = answer(S.ans, rows, cp); } else a.hidden = true;
    }
    if (preview) { render(); return; }
    app.addEventListener("input", function(ev){
      var t = ev.target, k = t.getAttribute("data-p2"); if (!k) return;
      if (k === "dm") S.dm = Number(t.value); if (k === "safe") S.safe = Number(t.value);
      S.plan = {}; render();
    });
    app.addEventListener("change", function(ev){
      var t = ev.target; if (t.getAttribute("data-p2") !== "dsup") return;
      S.dsup = Number(t.value); S.plan = {}; log(T.logS); render();
    });
    app.addEventListener("click", function(ev){
      var t = ev.target.closest("button"); if (!t || !app.contains(t)) return;
      var rows = all();
      if (t.hasAttribute("data-pview")) { S.view = Number(t.getAttribute("data-pview")); render(); return; }
      if (t.hasAttribute("data-preset")) { fresh(); $('[data-p2="dm"]', bar).value = 0; $('[data-p2="safe"]', bar).value = 1.5; $('[data-p2="dsup"]', bar).value = -1; render(); return; }
      if (t.hasAttribute("data-p2sku")) { S.sel = t.getAttribute("data-p2sku"); S.view = 1; render(); var d = $(".p2-det", body); if (d) d.scrollIntoView({ block: "nearest" }); var f = $('[data-p2plan="1"]', body); if (f) f.focus({ preventScroll: true }); return; }
      if (t.hasAttribute("data-p2close")) { var c = S.sel; S.sel = null; render(); var r0 = $('[data-p2sku="' + c + '"]', body); if (r0) r0.focus(); return; }
      if (t.hasAttribute("data-p2plan")) {
        var r = rows.filter(function(x){ return x.s.code === S.sel; })[0]; if (!r) return;
        var q = Math.max(0, r.plan + Number(t.getAttribute("data-p2plan")) * r.s.batch); S.plan[S.sel] = q; log(fmt(T.logE, { c: S.sel, q: nf.format(q) })); render();
        var b = $('[data-p2plan="' + t.getAttribute("data-p2plan") + '"]', body); if (b) b.focus(); return;
      }
      function approve(code){ var r = rows.filter(function(x){ return x.s.code === code; })[0]; if (!r) return; r.s.onord += r.plan; S.po[code] = "approved"; delete S.plan[code]; log(fmt(T.logA, { c: code, q: nf.format(r.plan) })); }
      if (t.hasAttribute("data-p2ok")) { approve(t.getAttribute("data-p2ok")); delete S.po[t.getAttribute("data-p2ok")]; render(); return; }
      if (t.hasAttribute("data-p2no")) { S.po[t.getAttribute("data-p2no")] = "rejected"; log(fmt(T.logR, { c: t.getAttribute("data-p2no") })); render(); return; }
      if (t.hasAttribute("data-p2all")) { rows.filter(function(r){ return r.st === "crit" && r.plan > 0 && !S.po[r.s.code]; }).forEach(function(r){ approve(r.s.code); delete S.po[r.s.code]; }); render(); return; }
      if (t.hasAttribute("data-p2q")) { S.ans = Number(t.getAttribute("data-p2q")); $$("[data-p2q]", ask).forEach(function(b){ b.setAttribute("aria-pressed", String(b === t)); }); render(); }
    });
    render();
  }

  /* ------------------------------------------------ B. website transformation and booking prototype (sample data, nothing is booked) */
  var WT = {
    no: { slots: "Eksempeltider", full: "Fullt", det: "Dine opplysninger", name: "Navn", phone: "Telefon", sampleName: "Kari Nordmann", samplePhone: "400 00 000",
      sampleNote: "Eksempeldata. Ingenting sendes.", ref: "Referanse", nobook: "Demo. Ingen ekte bestilling er gjort.", steps: ["Sted", "Pakke", "Tid", "Detaljer"],
      q4: "Hvem gjelder det?", cont: "Fortsett", cookie: "Vi bruker informasjonskapsler. Les mer i vår personvernerklæring, cookie-erklæring og vilkår.", ok: "OK" },
    en: { slots: "Sample times", full: "Full", det: "Your details", name: "Name", phone: "Phone", sampleName: "Kari Nordmann", samplePhone: "400 00 000",
      sampleNote: "Sample data. Nothing is sent.", ref: "Reference", nobook: "Demo. No real booking has been made.", steps: ["Place", "Package", "Time", "Details"],
      q4: "Who is it for?", cont: "Continue", cookie: "We use cookies. Read more in our privacy statement, cookie statement and terms.", ok: "OK" }
  };
  function webDemo(root, C, preview){
    var W = C.web, X = WT[C.lang] || WT.no, S, timer = null;
    var FULL = { "1-0": 1, "3-2": 1, "4-1": 1 };
    function fresh(){ S = { step: 0, loc: null, pk: null, day: null, time: null, ref: null }; }
    fresh();
    root.innerHTML = "";
    var nav = W.old_nav.map(function(n){ return "<span>" + esc(n) + "</span>"; }).join("");
    var cmp = el("div", "wd-cmp");
    cmp.innerHTML =
      '<div class="wd-frame"><div class="wd-chrome"><i></i><i></i><i></i></div><div class="wd-stage">' +
        '<div class="wd-old" aria-hidden="true"><div class="wd-old__nav"><b>' + esc(W.brand) + "</b>" + nav + '</div><div class="wd-old__slide"><span>&#9664;</span><div class="wd-old__hero"><h4>' + esc(W.old_h) + "</h4><p>" + esc(W.old_p) + '</p><span class="wd-old__btn">' + esc(W.old_cta) + '</span></div><span>&#9654;</span></div><div class="wd-old__cols"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="wd-old__cookie">' + esc(X.cookie) + " <u>" + esc(X.ok) + "</u></div></div>" +
        '<div class="wd-new" aria-hidden="true"><div class="wd-new__nav"><b>' + esc(W.brand) + "</b><span>" + esc(W.steps[1]) + "</span><span>" + esc(W.loc[0]) + '</span><em>' + esc(W.new_cta) + '</em></div><div class="wd-new__hero"><h4>' + esc(W.new_h) + "</h4><p>" + esc(W.new_p) + '</p><span class="wd-new__btn">' + esc(W.new_cta) + '</span></div><div class="wd-new__cards">' +
          W.pk.map(function(p){ return "<div><b>" + esc(p[0]) + "</b><span>" + esc(p[1]) + "</span></div>"; }).join("") + "</div></div>" +
        '<div class="wd-handle" aria-hidden="true"><span></span></div><span class="wd-tag wd-tag--b">' + esc(W.before) + '</span><span class="wd-tag wd-tag--a">' + esc(W.after) + "</span>" +
      '</div></div><label class="wd-range"><span>' + esc(W.drag) + '</span><input type="range" min="0" max="100" value="50" data-wcmp></label>' +
      '<ul class="wd-metrics"><li><b>' + W.m_b[0] + "</b><span>" + esc(W.before) + ": " + esc(W.m_b[1]) + '</span></li><li class="is-a"><b>' + W.m_a[0] + "</b><span>" + esc(W.after) + ": " + esc(W.m_a[1]) + "</span></li></ul>";
    var phone = el("div", "wd-phone");
    phone.innerHTML = '<p class="wd-phone__cap">' + esc(W.phone) + '</p><div class="wd-device"><div class="wd-notch"></div><div class="wd-url">trafikkskolen.demo</div><div class="wd-screen" aria-live="polite"></div></div>';
    root.appendChild(cmp); root.appendChild(phone);
    var stage = $(".wd-stage", cmp), rng = $("[data-wcmp]", cmp);
    function setCmp(v){ stage.style.setProperty("--x", v + "%"); }
    setCmp(50);
    var scr = $(".wd-screen", phone);
    function opt(group, i, label, sub, on){ return '<button type="button" class="wd-opt' + (on ? " is-on" : "") + '" data-w' + group + '="' + i + '" aria-pressed="' + (on ? "true" : "false") + '"><b>' + esc(label) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + '<i aria-hidden="true"></i></button>'; }
    function render(focusFirst){
      var labels = X.steps, dots = labels.map(function(s, i){ return '<li class="' + (i < S.step ? "is-done" : i === S.step ? "is-on" : "") + '">' + esc(s) + "</li>"; }).join("");
      var body = "", next = "";
      if (S.step === 0) body = W.loc.map(function(l, i){ return opt("loc", i, l, "", S.loc === i); }).join("");
      if (S.step === 1) body = W.pk.map(function(p, i){ return opt("pk", i, p[0], p[1], S.pk === i); }).join("");
      if (S.step === 2) {
        body = '<p class="wd-sample">' + esc(X.slots) + '</p><div class="wd-days">' + W.days.map(function(d, i){ return '<button type="button" class="wd-day' + (S.day === i ? " is-on" : "") + '" data-wday="' + i + '" aria-pressed="' + (S.day === i) + '">' + esc(d) + "</button>"; }).join("") + "</div>" +
          '<div class="wd-times">' + W.times.map(function(t, i){ var full = S.day !== null && FULL[S.day + "-" + i]; return '<button type="button" class="wd-time' + (S.time === i ? " is-on" : "") + '" data-wtime="' + i + '" aria-pressed="' + (S.time === i) + '"' + (S.day === null || full ? " disabled" : "") + ">" + esc(full ? X.full : t) + "</button>"; }).join("") + "</div>";
        next = '<button type="button" class="wd-next" data-wnext' + (S.day !== null && S.time !== null ? "" : " disabled") + ">" + esc(X.cont) + "</button>";
      }
      if (S.step === 3) {
        body = '<dl class="wd-sum"><div><dt>' + esc(W.steps[0]) + "</dt><dd>" + esc(W.loc[S.loc]) + "</dd></div><div><dt>" + esc(W.steps[1]) + "</dt><dd>" + esc(W.pk[S.pk][0]) + "</dd></div><div><dt>" + esc(W.steps[2]) + "</dt><dd>" + esc(W.days[S.day] + " " + W.times[S.time]) + "</dd></div></dl>" +
          '<label class="wd-in"><span>' + esc(X.name) + '</span><input type="text" value="' + esc(X.sampleName) + '" autocomplete="off"></label><label class="wd-in"><span>' + esc(X.phone) + '</span><input type="text" inputmode="tel" value="' + esc(X.samplePhone) + '" autocomplete="off"></label><p class="wd-sample">' + esc(X.sampleNote) + "</p>";
        next = '<button type="button" class="wd-next" data-wnext>' + esc(W.book) + "</button>";
      }
      if (S.step === 4) {
        scr.innerHTML = '<div class="wd-done"><span class="wd-check"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 21l6 6 12-13"/></svg></span><h5>' + esc(W.done) + "</h5><p>" + esc(W.loc[S.loc] + ", " + W.pk[S.pk][0] + ", " + W.days[S.day] + " " + W.times[S.time]) + '</p><p class="wd-ref">' + esc(X.ref) + " " + S.ref + '</p><p class="wd-sample">' + esc(X.nobook) + '</p><button type="button" class="wd-again" data-wagain>' + esc(W.again) + "</button></div>";
        var a = $("[data-wagain]", scr); if (focusFirst && a) a.focus(); return;
      }
      scr.innerHTML = '<ol class="wd-dots">' + dots + '</ol><p class="wd-q">' + esc(S.step === 3 ? X.q4 : W.q[S.step]) + '</p><div class="wd-body wd-body--' + S.step + '">' + body + '</div><div class="wd-nav">' +
        (S.step ? '<button type="button" class="wd-back" data-wback>' + esc(W.back) + "</button>" : "<span></span>") + next + "</div>";
      if (focusFirst) { var f = $(".wd-body button:not([disabled]), .wd-body input", scr) || $("[data-wnext]", scr); if (f) f.focus(); }
    }
    render(false);
    if (preview) return;
    rng.addEventListener("input", function(){ setCmp(rng.value); });
    var drag = false;
    function fromPointer(ev){ var r = stage.getBoundingClientRect(); var v = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); rng.value = Math.round(v); setCmp(v); }
    stage.addEventListener("pointerdown", function(ev){ drag = true; try { stage.setPointerCapture(ev.pointerId); } catch (e) {} fromPointer(ev); });
    stage.addEventListener("pointermove", function(ev){ if (drag) fromPointer(ev); });
    stage.addEventListener("pointerup", function(){ drag = false; });
    function go(n){ if (timer) { clearTimeout(timer); timer = null; } S.step = n; render(true); }
    scr.addEventListener("click", function(ev){
      var t = ev.target.closest("button"); if (!t || t.disabled) return;
      if (timer) { clearTimeout(timer); timer = null; }
      if (t.hasAttribute("data-wloc")) { S.loc = Number(t.getAttribute("data-wloc")); render(false); $('[data-wloc="' + S.loc + '"]', scr).focus(); timer = setTimeout(function(){ go(1); }, reduce ? 0 : 320); return; }
      if (t.hasAttribute("data-wpk")) { S.pk = Number(t.getAttribute("data-wpk")); render(false); $('[data-wpk="' + S.pk + '"]', scr).focus(); timer = setTimeout(function(){ go(2); }, reduce ? 0 : 320); return; }
      if (t.hasAttribute("data-wday")) { S.day = Number(t.getAttribute("data-wday")); S.time = null; render(false); $('[data-wday="' + S.day + '"]', scr).focus(); return; }
      if (t.hasAttribute("data-wtime")) { S.time = Number(t.getAttribute("data-wtime")); render(false); $('[data-wtime="' + S.time + '"]', scr).focus(); return; }
      if (t.hasAttribute("data-wnext")) { if (S.step === 3) S.ref = "DEMO-" + (4800 + S.loc * 37 + S.pk * 11 + S.day * 5 + S.time); go(S.step + 1); return; }
      if (t.hasAttribute("data-wback")) { go(S.step - 1); return; }
      if (t.hasAttribute("data-wagain")) { fresh(); go(0); }
    });
  }

  /* ------------------------------------------------ C. advertising budget simulation (fictional parameters) */
  function adsDemo(root, C, lang){
    var A = C.ads, en = lang === "en", nf = new Intl.NumberFormat(en ? "en-GB" : "nb-NO");
    var CH = [{ a: 2600, k: 30000, cr: 0.06 }, { a: 900, k: 6000, cr: 0.12 }, { a: 3500, k: 40000, cr: 0.025 }];
    var CLOSE = 0.35, S = { b: 40000, s: [55, 15, 30], flag: false };
    function kr(v){ return en ? "NOK " + nf.format(Math.round(v / 10) * 10) : nf.format(Math.round(v / 10) * 10) + " kr"; }
    function clicks(i, x){ return CH[i].a * (1 - Math.exp(-x / CH[i].k)); }
    function enq(i, x){ return clicks(i, x) * CH[i].cr; }
    function calc(){
      var c = 0, e = 0, marg = [];
      S.s.forEach(function(p, i){ var x = S.b * p / 100; c += clicks(i, x); e += enq(i, x); marg.push(enq(i, x + 1000) - enq(i, x)); });
      var bk = e * CLOSE, best = marg.indexOf(Math.max.apply(null, marg));
      return { c: c, e: e, b: bk, cpb: bk ? S.b / bk : 0, best: best };
    }
    function optimise(){
      var step = S.b / 100, alloc = [0, 0, 0];
      for (var n = 0; n < 100; n++) { var g = [0, 1, 2].map(function(i){ return enq(i, (alloc[i] + 1) * step) - enq(i, alloc[i] * step); }); alloc[g.indexOf(Math.max.apply(null, g))]++; }
      return alloc;
    }
    root.innerHTML = "";
    var ctl = el("div", "ad-ctl"), out = el("div", "ad-out");
    ctl.innerHTML = '<div class="ad-f"><label for="adb-' + lang + '">' + esc(A.budget) + '</label><output data-adbv></output><input type="range" id="adb-' + lang + '" min="10000" max="80000" step="1000" value="' + S.b + '" data-adb></div>' +
      A.ch.map(function(n, i){ return '<div class="ad-f ad-f--c' + i + '"><label for="ads' + i + "-" + lang + '"><i></i>' + esc(n) + '</label><output data-adsv="' + i + '"></output><input type="range" id="ads' + i + "-" + lang + '" min="0" max="100" step="1" value="' + S.s[i] + '" data-ads="' + i + '"></div>'; }).join("") +
      '<div class="ad-acts"><button type="button" class="pd-btn" data-adopt>' + esc(A.suggest) + '</button><button type="button" class="h22-tlb" data-adreset>' + esc(A.reset) + "</button></div>";
    var legend = '<ul class="ad-leg">' + A.ch.map(function(n, i){ return '<li class="ad-leg--c' + i + '"><i></i>' + esc(n) + "</li>"; }).join("") + '<li class="ad-leg--pt"><i></i>' + esc(A.now) + "</li></ul>";
    out.innerHTML = '<div class="ad-kpis" aria-live="polite"></div><p class="ad-note">' + esc(A.note) + '</p><p class="ad-best"></p><div class="ad-charts"><figure class="ad-curve"><figcaption><b>' + esc(A.curve) + "</b><span>" + esc(A.curvesub) + "</span></figcaption>" + legend + '<svg viewBox="0 0 420 220" aria-hidden="true"></svg></figure>' +
      '<figure class="ad-mon"><figcaption><b>' + esc(A.monitor) + "</b><span>" + esc(A.monsub) + '</span></figcaption><ul class="ad-leg"><li class="ad-leg--band"><i></i>' + esc(A.expected) + '</li><li class="ad-leg--act"><i></i>' + esc(A.actual) + '</li><li><button type="button" class="h22-tlb" data-adflag aria-pressed="false">' + esc(A.showflag) + '</button></li></ul><svg viewBox="0 0 420 220" aria-hidden="true"></svg><p class="ad-flagtxt" hidden>' + esc(A.flag) + "</p></figure></div>";
    root.appendChild(ctl); root.appendChild(out);
    function balance(changed){
      var rest = 100 - S.s[changed], others = [0, 1, 2].filter(function(i){ return i !== changed; });
      var sum = S.s[others[0]] + S.s[others[1]];
      if (sum <= 0) { S.s[others[0]] = Math.round(rest / 2); S.s[others[1]] = rest - S.s[others[0]]; }
      else { S.s[others[0]] = Math.round(rest * S.s[others[0]] / sum); S.s[others[1]] = rest - S.s[others[0]]; }
    }
    function curve(){
      var svg = $(".ad-curve svg", out), mx = 60000, my = 0, o = "", cols = ["ad-c0", "ad-c1", "ad-c2"];
      [0, 1, 2].forEach(function(i){ my = Math.max(my, enq(i, mx)); });
      var X = function(x){ return 36 + x / mx * 370; }, Y = function(y){ return 196 - y / my * 176; };
      o += '<path class="ad-ax" d="M36 20V196H408"/><text class="ad-t" x="408" y="214" text-anchor="end">' + esc(A.curvex) + '</text><text class="ad-t" x="40" y="14">' + esc(A.curvey) + "</text>";
      [0, 1, 2].forEach(function(i){
        var d = ""; for (var x = 0; x <= mx; x += 2000) d += (x ? "L" : "M") + X(x).toFixed(1) + " " + Y(enq(i, x)).toFixed(1);
        var xs = S.b * S.s[i] / 100;
        o += '<path class="ad-line ' + cols[i] + '" d="' + d + '"/><circle class="ad-pt ' + cols[i] + '" cx="' + X(Math.min(xs, mx)).toFixed(1) + '" cy="' + Y(enq(i, Math.min(xs, mx))).toFixed(1) + '" r="6"/>';
      });
      svg.innerHTML = o;
    }
    function monitor(){
      var svg = $(".ad-mon svg", out), base = [30, 32, 31, 35, 34, 36, 37, 36, 24, 35, 38, 37], o = "";
      var X = function(i){ return 30 + i * 34; }, Y = function(v){ return 196 - v / 45 * 176; };
      var band = "M" + base.map(function(v, i){ return X(i) + " " + Y(Math.min(45, [30, 31, 32, 33, 34, 35, 35, 36, 36, 37, 37, 38][i] + 4)); }).join("L") + "L" + base.map(function(v, i){ return X(11 - i) + " " + Y([30, 31, 32, 33, 34, 35, 35, 36, 36, 37, 37, 38][11 - i] - 4); }).join("L") + "Z";
      o += '<path class="ad-band" d="' + band + '"/><path class="ad-ax" d="M24 196H408"/>';
      o += '<path class="ad-act" d="M' + base.map(function(v, i){ return X(i) + " " + Y(v); }).join("L") + '"/>';
      base.forEach(function(v, i){ o += '<circle class="ad-dot' + (i === 8 ? " ad-dot--x" : "") + '" cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === 8 ? 6 : 3.5) + '"/>'; if (i % 2 === 0) o += '<text class="ad-t" x="' + X(i) + '" y="214" text-anchor="middle">' + esc(A.wk) + " " + (i + 1) + "</text>"; });
      if (S.flag) o += '<circle class="ad-ring" cx="' + X(8) + '" cy="' + Y(24) + '" r="16"/><path class="ad-lead" d="M' + X(8) + " " + (Y(24) + 16) + "V188" + '"/>';
      svg.innerHTML = o;
      $(".ad-flagtxt", out).hidden = !S.flag;
      var fb = $("[data-adflag]", out); fb.setAttribute("aria-pressed", String(S.flag)); fb.textContent = S.flag ? A.hideflag : A.showflag;
    }
    function render(){
      var r = calc();
      $("[data-adbv]", ctl).textContent = kr(S.b) + " " + A.per;
      S.s.forEach(function(v, i){ $('[data-ads="' + i + '"]', ctl).value = v; $('[data-adsv="' + i + '"]', ctl).textContent = (en ? v + "%" : v + "\u00a0%") + ", " + kr(S.b * v / 100); });
      $(".ad-kpis", out).innerHTML = [[A.out[0], nf.format(Math.round(r.c / 10) * 10)], [A.out[1], nf.format(Math.round(r.e))], [A.out[2], nf.format(Math.round(r.b))], [A.out[3], kr(r.cpb)]]
        .map(function(p, i){ return '<div class="' + (i === 2 ? "is-v" : "") + '"><span>' + esc(p[0]) + "</span><b>" + esc(p[1]) + "</b></div>"; }).join("");
      $(".ad-best", out).innerHTML = esc(A.best) + ": <b>" + esc(A.ch[r.best]) + "</b>";
      curve(); monitor();
    }
    ctl.addEventListener("input", function(ev){
      var t = ev.target;
      if (t.hasAttribute("data-adb")) S.b = Number(t.value);
      if (t.hasAttribute("data-ads")) { var i = Number(t.getAttribute("data-ads")); S.s[i] = Number(t.value); balance(i); }
      render();
    });
    root.addEventListener("click", function(ev){
      var t = ev.target.closest("button"); if (!t) return;
      if (t.hasAttribute("data-adopt")) { S.s = optimise(); render(); }
      if (t.hasAttribute("data-adreset")) { S = { b: 40000, s: [55, 15, 30], flag: S.flag }; $("[data-adb]", ctl).value = S.b; render(); }
      if (t.hasAttribute("data-adflag")) { S.flag = !S.flag; monitor(); }
    });
    render();
  }

  function fitPreview(d){
    var box = d.querySelector(".dmp__in"); if (!box) return;
    var natural = Number(d.getAttribute("data-w") || 1100), s = d.clientWidth / natural;
    var h = Number(d.getAttribute("data-h") || 0);
    box.style.width = natural + "px"; box.style.transform = "scale(" + s + ")";
    if (h) box.style.minHeight = h + "px";
    d.style.height = Math.round((h || box.offsetHeight) * s) + "px";
  }
  window.amgFitPreview = fitPreview;
  window.AMGDemos = { planDemo: planDemo, webDemo: webDemo, adsDemo: adsDemo };
  window.addEventListener("resize", function(){ $$("[data-demo-preview]").forEach(fitPreview); });
  function initDemos(){
    $$(".dm-cfg").forEach(function(cfgEl){
      var C = JSON.parse(cfgEl.textContent), page = cfgEl.closest(".pv-page") || document;
      $$("[data-demo]", page).forEach(function(d){
        if (d._dm) return; d._dm = 1; d.classList.add("is-live");
        var k = d.getAttribute("data-demo");
        if (k === "plan") planDemo(d, C, C.lang); else if (k === "web") webDemo(d, C); else if (k === "ads") adsDemo(d, C, C.lang);
      });
      $$("[data-demo-preview]", page).forEach(function(d){
        if (d._dm) return; d._dm = 1;
        var k = d.getAttribute("data-demo-preview"), box = el("div", "dmp__in dm dm--" + k + " is-live");
        d.appendChild(box);
        if (k === "plan") planDemo(box, C, C.lang, true); else if (k === "web") webDemo(box, C, true); else if (k === "ads") adsDemo(box, C, C.lang);
        /* previews are pictures of the live demo: strip interactivity so nothing inside is focusable */
        $$("button, input, select, a, [tabindex]", box).forEach(function(x){ var s = document.createElement("span"); s.className = (x.className || "") + " dmp__x"; s.innerHTML = x.tagName === "INPUT" || x.tagName === "SELECT" ? "" : x.innerHTML; if (x.tagName === "INPUT") s.className += " dmp__range"; x.parentNode.replaceChild(s, x); });
        box.setAttribute("aria-hidden", "true"); box.setAttribute("inert", "");
        fitPreview(d);
      });
    });
  }

  /* ------------------------------------------------ diagnostic: the four stages are real, working steps */
  function initDxStages(){
    $$("[data-dx]").forEach(function(sec){
      if (sec._st) return; sec._st = 1;
      $$("[data-seg]", sec).forEach(function(li){
        var i = Number(li.getAttribute("data-seg")), b = li.querySelector("button");
        if (!b) return;
        b.addEventListener("click", function(){
          var cur = $$("[data-dxstep]", sec).map(function(s){ return !s.hidden; }).indexOf(true);
          if (i === cur) return;
          if (i < cur) { for (var n = cur; n > i; n--) $("[data-dxback]", sec).click(); return; }
          /* forward: walk one step at a time, so each step's own validation runs and stops at the first gap */
          var guard = 0;
          while (guard++ < 4) {
            var now = $$("[data-dxstep]", sec).map(function(s){ return !s.hidden; }).indexOf(true);
            if (now >= i) break;
            if (now === 0) $("[data-dxnext]", sec).click(); else $("[data-dxnext2]", sec).click();
            var after = $$("[data-dxstep]", sec).map(function(s){ return !s.hidden; }).indexOf(true);
            if (after === now) break;
          }
        });
      });
      /* a chosen intake tile confirms itself and points to the next stage */
      sec.addEventListener("change", function(ev){
        if (ev.target.name && ev.target.name.indexOf("dx-focus") === 0) {
          var st = $("[data-dxstart]", sec); if (st) { st.classList.remove("is-ready"); void st.offsetWidth; st.classList.add("is-ready"); }
        }
      });
    });
  }

  /* ------------------------------------------------ approach: route cards respond to hover, focus and selection */
  function initRoutes(){
    $$("[data-routes]").forEach(function(g){
      if (g._r) return; g._r = 1;
      var cards = $$("[data-route]", g);
      function on(c){ g.setAttribute("data-active", c.getAttribute("data-route")); cards.forEach(function(x){ x.classList.toggle("is-on", x === c); }); }
      cards.forEach(function(c){
        c.addEventListener("mouseenter", function(){ on(c); });
        c.addEventListener("focusin", function(){ on(c); });
      });
      g.addEventListener("mouseleave", function(){ g.removeAttribute("data-active"); cards.forEach(function(x){ x.classList.remove("is-on"); }); });
    });
  }

  /* ------------------------------------------------ home: the band rises out of the hero as you scroll */
  var bands = [], raf = null;
  function paint(){
    raf = null;
    var vh = window.innerHeight;
    bands.forEach(function(b){
      var r = b.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.55)));
      b.style.setProperty("--r", p.toFixed(3));
      if (p > 0.35) { var i = b.querySelector("[data-reveal]"); if (i) i.classList.add("is-in"); }
    });
  }
  function kick(){ if (!raf) raf = requestAnimationFrame(paint); }
  function initBand(){
    if (reduce) { $$(".h22-band").forEach(function(b){ var i = b.querySelector("[data-reveal]"); if (i) i.classList.add("is-in"); }); return; }
    $$(".h22-band").forEach(function(b){ if (b._b) return; b._b = 1; b.classList.add("is-live"); bands.push(b); });
    kick();
  }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick, { passive: true });

  /* ------------------------------------------------ section reveals across the site */
  function initRv(){
    var els = $$(".h22-s .h22-head2, .h22-s > .h22-w > .h22-h2, .sc23__head, .w23-routes, .h22-svl > li, .h22-wkl > li, .h22-phl, .ab22-com__l > li").filter(function(e){ return !e._rv; });
    els.forEach(function(e){ e._rv = 1; e.classList.add("rv23"); });
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function(e){ e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function(e){ io.observe(e); });
  }

  function boot(){ initDemos(); initDxStages(); initRoutes(); initBand(); initRv(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  document.addEventListener("amg:route", function(){ window.setTimeout(boot, 0); });
})();
