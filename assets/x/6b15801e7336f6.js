
/* v26 Work demos. Three small products built to look and behave like the real thing, with fictional data.
   The arithmetic is carried over unchanged from Index6's demo engines:
   planning  d = demand x (1 + change), L = lead + delay, cover = stock / d, pipe = stock + on order,
             reorder point = d x (L + safety), target = d x (L + safety + 2), order = ceil((target - pipe) / batch) x batch,
             critical if cover < L and pipe < d x L, low if pipe < reorder point
   booking   reference = 4800 + 37 x place + 11 x package + 5 x day + time
   ads       clicks = a(1 - e^(-spend / k)), enquiries = clicks x conversion, bookings = enquiries x 0.35, greedy 1 % optimiser */
(function(){
"use strict";
var doc = document;
function $(s, r){ return (r || doc).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function h(tag, cls, html){ var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

/* =================================================================== PLANNING */
var PL = {
  no: { brand: "Lagerplan", sub: "Planleggingsassistent", mode: "Kun lesing", ask: "Spør assistenten", askp: "Still et spørsmål om planen. Assistenten leser og forklarer, men endrer aldri noe selv.",
    sugg: "Forslag", conn: "Tilkoblet", src: "Kilde", srcv: "Excel-motor", wb: "Arbeidsbok", wbv: "lagerplan_v1.xlsx", wg: "Skriving er av",
    tabs: ["Oversikt", "Lagerrisiko", "Varedetalj", "Godkjenning"], brief: "Daglig gjennomgang", title: "Lagerplanlegging", lead: "{n} varer gjennomgått mot planleggingsmotoren. Se over det som krever oppmerksomhet før dere bestiller.",
    att: "Krever oppmerksomhet", attT: "{o} varer bør bestilles nå, og {c} er under kritisk nivå.", attP: "Se gjennom forslagene før innkjøp.", attOk: "Ingen varer krever handling nå.",
    k: ["Gjennomgått", "Bestill", "Nær grensen", "Datafeil", "Sunne", "Helse"], ks: ["Varer totalt", "Under bestillingspunkt", "Innen to uker", "Må sjekkes", "God dekning", "Andel sunne"],
    scen: "Scenario", dem: "Etterspørsel", safe: "Sikkerhetslager", wk: "uker", delay: "Forsinkelse", none: "Ingen", plus2: "+2 uker",
    hz: "Bestillingshorisont", hzs: "Uker med dekning før varen når bestillingspunktet", hzd: "Hver stolpe viser hvor lenge lageret varer mot forventet salg. Trekanten markerer varer som er i bestilling.",
    leg: ["Under bestillingspunkt", "Bestill snart", "Nær grensen", "Nok dekning", "I bestilling"], ghost: "Stiplet: før scenarioet", today: "I dag", wkL: "uke",
    over: "Forfalt", under: "under punktet nå", cover: "dekning", plan: "Innkjøpsforslag", planS: "{u} stk fordelt på {n} varer. Høyeste leverandørbelastning {p} %.",
    cols: ["Vare", "Leverandør", "Lager", "Behov/uke", "Dekning", "Punkt", "Status", "Forslag"], st: { crit: "Kritisk", low: "Bestill", near: "Nær", ok: "Sunn" },
    detP: "Velg en vare i Oversikt eller Lagerrisiko.", det: ["Ukesbehov", "Ledetid", "Sikkerhetslager", "Lager nå", "I bestilling", "Bestillingspunkt", "Dekning i dag", "Foreslått bestilling"],
    proj: "Lager de neste åtte ukene", projS: "Uten ny bestilling, med det som allerede er i bestilling", ropL: "Bestillingspunkt",
    appr: "Til godkjenning", apprS: "Forslagene går ikke til leverandør før en person har godkjent dem.", ok: "Godkjenn", no: "Avvis", done: "Godkjent", rej: "Avvist", empty: "Ingen forslag venter.",
    logT: "Logg", logA: "{c}: {q} stk godkjent", logR: "{c}: forslag avvist", reset: "Tilbakestill",
    sup: ["Leverandør Nord", "Leverandør Vest", "Leverandør Sør"], names: ["Glass 6-pk", "Krus 30 cl", "Skål 18 cm", "Fat 28 cm", "Lysestake", "Vase, høy", "Brett, eik", "Karaffel"],
    issues: [["SKU-106", "Ledetid fra leverandøren er ikke bekreftet siden mars."], ["SKU-107", "Salget for uke 14 mangler i grunnlaget."]],
    q: ["Gi meg dagens oversikt", "Hvilke varer trenger oppmerksomhet nå?", "Hvorfor er {c} merket?", "Hva om Leverandør Vest blir to uker forsinket?", "Legg inn en ordre på 50 stk"],
    qs: ["Oppsummering", "Risiko", "Forklaring", "Scenario", "Skriveforespørsel, skal avvises"],
    a0: "{n} varer er gjennomgått. {o} bør bestilles nå, {r} nærmer seg grensen, og {h} har god dekning. Samlet forslag er {u} stk.",
    a1: "Disse bør ses på først:", a2: "{c} ({nm}) selges i {d} stk per uke og har {cov} uker dekning. Med {L} ukers ledetid og {sf} ukers sikkerhetslager går grensen ved {rop} stk. Lager og bestilt er {pipe} stk, så forslaget er {need} stk.",
    a3: "Scenarioet er lagt inn. Med to ukers forsinkelse hos Leverandør Vest bør {o} varer bestilles, mot {o0} før. Forslaget øker fra {u0} til {u} stk.",
    a4: "Jeg kan bare lese og forklare. Innkjøp legges inn og godkjennes av en person under Godkjenning.", you: "Du", bot: "Assistent" },
  en: { brand: "StockPlan", sub: "Planning assistant", mode: "Read only", ask: "Ask the assistant", askp: "Ask about the plan. The assistant reads and explains, and never changes anything itself.",
    sugg: "Suggestions", conn: "Connected", src: "Source", srcv: "Excel engine", wb: "Workbook", wbv: "stockplan_v1.xlsx", wg: "Writing is off",
    tabs: ["Overview", "Stock risk", "Item detail", "Approvals"], brief: "Daily review", title: "Stock planning", lead: "{n} items reviewed against the planning engine. Check what needs attention before you order.",
    att: "Attention required", attT: "{o} items should be ordered now, and {c} are below the critical level.", attP: "Review the suggestions before purchasing.", attOk: "Nothing needs action right now.",
    k: ["Reviewed", "Order", "Near limit", "Data issues", "Healthy", "Health"], ks: ["Items in total", "Below reorder point", "Within two weeks", "Need checking", "Good cover", "Share healthy"],
    scen: "Scenario", dem: "Demand", safe: "Safety stock", wk: "weeks", delay: "Delay", none: "None", plus2: "+2 weeks",
    hz: "Reorder horizon", hzs: "Weeks of cover before each item reaches its reorder point", hzd: "Each bar shows how long stock lasts against forecast sales. The triangle marks items with stock on order.",
    leg: ["Below reorder point", "Order soon", "Near limit", "Enough cover", "On order"], ghost: "Dashed: before the scenario", today: "Today", wkL: "wk",
    over: "Overdue", under: "below the point now", cover: "cover", plan: "Purchase suggestion", planS: "{u} units across {n} items. Highest supplier load {p}%.",
    cols: ["Item", "Supplier", "Stock", "Demand/wk", "Cover", "Point", "Status", "Suggested"], st: { crit: "Critical", low: "Order", near: "Near", ok: "Healthy" },
    detP: "Pick an item in Overview or Stock risk.", det: ["Weekly demand", "Lead time", "Safety stock", "Stock now", "On order", "Reorder point", "Cover today", "Suggested order"],
    proj: "Stock over the next eight weeks", projS: "Without a new order, with what is already on order", ropL: "Reorder point",
    appr: "Awaiting approval", apprS: "Nothing goes to a supplier until a person has approved it.", ok: "Approve", no: "Reject", done: "Approved", rej: "Rejected", empty: "No suggestions waiting.",
    logT: "Log", logA: "{c}: {q} units approved", logR: "{c}: suggestion rejected", reset: "Reset",
    sup: ["Supplier North", "Supplier West", "Supplier South"], names: ["Glass 6-pack", "Mug 30 cl", "Bowl 18 cm", "Platter 28 cm", "Candle holder", "Vase, tall", "Tray, oak", "Carafe"],
    issues: [["SKU-106", "The supplier's lead time has not been confirmed since March."], ["SKU-107", "Sales for week 14 are missing from the data."]],
    q: ["Give me today's overview", "Which items need attention now?", "Why is {c} flagged?", "What if Supplier West is two weeks late?", "Add an order for 50 units"],
    qs: ["Summary", "Risk", "Explanation", "Scenario", "Write request, should be refused"],
    a0: "{n} items reviewed. {o} should be ordered now, {r} are near the limit and {h} have good cover. The total suggestion is {u} units.",
    a1: "Look at these first:", a2: "{c} ({nm}) sells {d} units a week and has {cov} weeks of cover. With {L} weeks of lead time and {sf} weeks of safety stock the limit is {rop} units. Stock plus on order is {pipe} units, so the suggestion is {need} units.",
    a3: "Scenario applied. With Supplier West two weeks late, {o} items should be ordered, against {o0} before. The suggestion rises from {u0} to {u} units.",
    a4: "I can only read and explain. Orders are entered and approved by a person under Approvals.", you: "You", bot: "Assistant" }
};
var SUP = [{ lead: 3, cap: 900 }, { lead: 5, cap: 700 }, { lead: 2, cap: 500 }];
var BASE = [[101, 0, 420, 60, 0, 120], [102, 0, 180, 55, 120, 60], [103, 1, 640, 40, 0, 100], [104, 1, 90, 35, 0, 50], [105, 2, 260, 22, 0, 40], [106, 2, 30, 18, 40, 20], [107, 1, 150, 12, 0, 30], [108, 0, 75, 28, 0, 40]];
function fmtS(s, o){ return s.replace(/\{(\w+)\}/g, function(_, k){ return o[k]; }); }

function plan(root, lang){
  var T = PL[lang] || PL.no, en = lang === "en", nf = new Intl.NumberFormat(en ? "en-GB" : "nb-NO"), nf1 = new Intl.NumberFormat(en ? "en-GB" : "nb-NO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var S;
  function fresh(){ S = { tab: 0, sel: null, dm: 0, safe: 1.5, dsup: -1, dwk: 2, po: {}, log: [], chat: [], sku: BASE.map(function(r, i){ return { code: "SKU-" + r[0], name: T.names[i], sup: r[1], stock: r[2], dem: r[3], onord: r[4], batch: r[5] }; }) }; }
  fresh();
  function calc(s, st){
    st = st || S;
    var d = s.dem * (1 + st.dm / 100), L = SUP[s.sup].lead + (st.dsup === s.sup ? st.dwk : 0), cov = s.stock / d, pipe = s.stock + s.onord;
    var rop = d * (L + st.safe), target = d * (L + st.safe + 2), need = Math.max(0, Math.ceil((target - pipe) / s.batch) * s.batch);
    var status = cov < L && pipe < d * L ? "crit" : pipe < rop ? "low" : "ok";
    var wk = (pipe - rop) / d, band = status !== "ok" ? "low" : wk < 2 ? "near" : "ok";
    return { s: s, d: d, L: L, cov: cov, pipe: pipe, rop: rop, need: need, status: status, wk: wk, band: band };
  }
  function rows(st){ return S.sku.map(function(s){ return calc(s, st); }).sort(function(a, b){ return a.wk - b.wk; }); }
  function kpis(R){
    var o = R.filter(function(r){ return r.status !== "ok"; }).length, c = R.filter(function(r){ return r.status === "crit"; }).length;
    var u = R.reduce(function(a, r){ return a + (S.po[r.s.code] === "rej" ? 0 : r.need); }, 0);
    var cap = SUP.map(function(sp, i){ var v = 0; R.forEach(function(r){ if (r.s.sup === i && S.po[r.s.code] !== "rej") v += r.need; }); return Math.round(v / sp.cap * 100); });
    var near = R.filter(function(r){ return r.band === "near"; }).length, healthy = R.length - o - near;
    return { n: R.length, o: o, c: c, u: u, cap: Math.max.apply(null, cap), near: near, healthy: healthy, health: Math.round(healthy / R.length * 100), withNeed: R.filter(function(r){ return r.need > 0; }).length };
  }
  root.classList.add("d6p");
  var IC = ['<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"/>', '<path d="M12 3l9 16H3zM12 10v4M12 17h.01"/>', '<path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10"/>', '<path d="M5 12.5l4.5 4.5L19 7"/>'];
  root.innerHTML =
    '<nav class="p7-rail"><span class="p7-mark"></span>' + T.tabs.map(function(t, i){ return '<button type="button" class="p7-ri" data-tab="' + i + '" aria-label="' + t + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + IC[i] + "</svg>" + (i === 3 ? "<em data-badge></em>" : "") + "</button>"; }).join("") + '<span class="p7-av">AG</span></nav>' +
    '<div class="d6p-main"><div class="p7-top"><span class="p7-crumb"><b>' + T.brand + '</b><i>/</i><span data-crumb></span></span><span class="p7-search">⌕ ' + (en ? "Search items, suppliers…" : "Søk etter vare eller leverandør…") + '<kbd>⌘K</kbd></span><span class="d6p-conn"><i></i>' + T.conn + '</span><span class="d6p-chip g">' + T.mode + '</span><span class="p7-ppl"><i>AG</i><i>MG</i></span></div>' +
    '<div class="d6p-body"><div class="p7-hd"><div data-head></div><nav class="d6p-tabs" role="tablist">' + T.tabs.map(function(t, i){ return '<button type="button" role="tab" data-tab="' + i + '">' + t + "</button>"; }).join("") + '</nav></div><div data-scen></div><div data-view></div></div></div>' +
    '<aside class="d6p-side"><div class="p7-aih"><span class="p7-orb"></span><div><b>' + T.ask + '</b><small>' + T.sub + '</small></div></div><p class="p7-aip">' + T.askp + '</p><div class="d6p-chat" data-chat></div><p class="d6p-sl">' + T.sugg + '</p><div class="d6p-qs" data-qs></div><div class="p7-in">' + (en ? "Ask about the plan…" : "Spør om planen…") + '<span>↵</span></div></aside>';
  var view = $("[data-view]", root), head = $("[data-head]", root), scen = $("[data-scen]", root), chat = $("[data-chat]", root), qs = $("[data-qs]", root);
  function q(i){ var R = rows(), top = R[0]; return fmtS(T.q[i], { c: top.s.code }); }
  function renderQs(){ qs.innerHTML = T.q.map(function(_, i){ return '<button type="button" data-q="' + i + '"><span class="d6p-qi">' + ["◎", "!", "?", "↻", "✎"][i] + "</span><span><b>" + esc(q(i)) + "</b><small>" + T.qs[i] + "</small></span></button>"; }).join(""); }
  function scenario(){
    return '<div class="d6p-scen"><b>' + T.scen + '</b><label>' + T.dem + ' <output data-o="dm">' + (S.dm > 0 ? "+" : "") + S.dm + ' %</output><input type="range" min="-20" max="40" step="5" value="' + S.dm + '" data-k="dm"></label>' +
      '<label>' + T.safe + ' <output data-o="safe">' + nf1.format(S.safe) + " " + T.wk + '</output><input type="range" min="0.5" max="3" step="0.5" value="' + S.safe + '" data-k="safe"></label>' +
      '<label>' + T.delay + ' <select data-k="dsup"><option value="-1">' + T.none + "</option>" + T.sup.map(function(n, i){ return '<option value="' + i + '"' + (S.dsup === i ? " selected" : "") + ">" + n + " " + T.plus2 + "</option>"; }).join("") + "</select></label></div>";
  }
  var COL = { crit: "#E5484D", low: "#F76B15", near: "#FFB224", ok: "#30A46C" };
  var BASE_ST = { dm: 0, safe: 1.5, dsup: -1, dwk: 2 }, PW = {};
  function scenOn(){ return S.dm !== 0 || S.safe !== 1.5 || S.dsup !== -1; }
  function overview(R, K){
    /* v29: one accent per problem, everything healthy stays neutral; a dashed outline shows where each item stood before the scenario */
    var on = scenOn();
    var bars = R.map(function(r){
      var c = r.status === "crit" ? COL.crit : r.status === "low" ? COL.low : "#3F3C4A", w = Math.max(2.5, Math.max(0, Math.min(8, r.wk)) / 8 * 100);
      var b0 = calc(r.s, BASE_ST), w0 = Math.max(2.5, Math.max(0, Math.min(8, b0.wk)) / 8 * 100), dl = r.wk - b0.wk;
      var prev = PW[r.s.code] == null ? w : PW[r.s.code]; PW[r.s.code] = w;
      var due = r.wk <= 0 ? '<b class="r">' + T.over + "</b><small>" + T.under + "</small>" : "<b>" + nf1.format(r.wk) + " " + T.wkL + "</b><small>" + nf1.format(r.cov) + " " + T.wk + " " + T.cover + "</small>";
      var delta = on && Math.abs(dl) >= .05 ? '<em class="dl ' + (dl < 0 ? "dn" : "up") + '">' + (dl > 0 ? "+" : "−") + nf1.format(Math.abs(dl)) + "</em>" : "";
      return '<button type="button" class="d6p-hr" data-sku="' + r.s.code + '"><span class="n"><code>' + r.s.code + "</code><b>" + esc(r.s.name) + '</b></span><span class="bar">' + (on ? '<s style="width:' + w0 + '%"></s>' : "") + '<i style="width:' + prev + "%;background:" + c + '" data-w="' + w + '%"></i>' + (r.s.onord > 0 ? '<em style="left:' + Math.min(96, r.L / 8 * 100) + '%"></em>' : "") + '</span><span class="due">' + delta + due + "</span></button>";
    }).join("");
    var cards = [[1, K.o, COL.low], [2, K.near, COL.near], [4, K.healthy, COL.ok], [5, K.health + " %", "#6E56CF"]].map(function(v){
      return '<div class="d6p-k" style="--c:' + v[2] + '"><small><i></i>' + T.k[v[0]] + "</small><b>" + v[1] + "</b><span>" + T.ks[v[0]] + "</span></div>"; }).join("");
    return '<div class="d6p-att' + (K.o ? "" : " ok") + '"><span class="ic">' + (K.o ? "!" : "✓") + '</span><div><p>' + (K.o ? "<b>" + fmtS(T.attT, { o: K.o, c: K.c }) + "</b> " + T.attP : T.attOk) + '</p></div></div>' +
      '<div class="d6p-ks d6p-ks4" data-kpis>' + cards + "</div>" +
      '<div class="d6p-card"><div class="d6p-ch"><b>' + T.hz + '</b><small>' + T.hzs + '</small></div>' +
      '<div class="d6p-leg">' + [[0, COL.crit, ""], [1, COL.low, ""], [3, "#3F3C4A", ""], [4, "#6E56CF", "t"]].map(function(x){ return '<span><i class="' + x[2] + '" style="background:' + x[1] + '"></i>' + T.leg[x[0]] + "</span>"; }).join("") + (on ? '<span class="gh"><i></i>' + T.ghost + "</span>" : "") + '</div>' +
      '<div class="d6p-axis"><span></span><span class="ax">' + [0, 2, 4, 6, 8].map(function(w){ return "<i>" + (w === 0 ? T.today : "+" + w + " " + T.wkL) + "</i>"; }).join("") + "</span><span></span></div>" + bars + "</div>";
  }
  function risk(R){
    return '<div class="d6p-card"><table class="d6p-t"><thead><tr>' + T.cols.map(function(c){ return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      R.map(function(r){ var st = r.status === "ok" ? r.band : r.status; return '<tr data-sku="' + r.s.code + '"><td><code>' + r.s.code + "</code> " + esc(r.s.name) + "</td><td>" + T.sup[r.s.sup] + "</td><td>" + nf.format(r.s.stock) + "</td><td>" + nf.format(Math.round(r.d)) + "</td><td>" + nf1.format(r.cov) + "</td><td>" + nf.format(Math.round(r.rop)) + '</td><td><span class="d6p-st ' + st + '">' + T.st[st] + "</span></td><td><b>" + (r.need ? nf.format(r.need) : "–") + "</b></td></tr>"; }).join("") +
      "</tbody></table></div>" + '<div class="d6p-card d6p-iss"><b>' + T.k[3] + "</b>" + T.issues.map(function(x){ return "<p><code>" + x[0] + "</code> " + x[1] + "</p>"; }).join("") + "</div>";
  }
  function detail(R){
    var r = R.filter(function(x){ return x.s.code === S.sel; })[0] || R[0]; S.sel = r.s.code;
    var vals = [nf.format(Math.round(r.d)) + " stk", r.L + " " + T.wk, nf1.format(S.safe) + " " + T.wk, nf.format(r.s.stock) + " stk", nf.format(r.s.onord) + " stk", nf.format(Math.round(r.rop)) + " stk", nf1.format(r.cov) + " " + T.wk, nf.format(r.need) + " stk"];
    if (en) vals = vals.map(function(v){ return v.replace(" stk", " units"); });
    /* projection: stock falls by d each week; what is on order lands after the lead time */
    var pts = [], max = Math.max(r.pipe, r.rop) * 1.15, W = 640, H = 200;
    for (var w = 0; w <= 8; w++) { var v = r.s.stock - r.d * w + (w >= r.L ? r.s.onord : 0); pts.push([w / 8 * W, H - Math.max(0, v) / max * H]); }
    var path = pts.map(function(p, i){ return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" "), ry = H - r.rop / max * H;
    var st = r.status === "ok" ? r.band : r.status;
    return '<p class="d6p-brief">' + T.tabs[2] + '</p><h2 class="d6p-h"><code>' + r.s.code + "</code> " + esc(r.s.name) + ' <span class="d6p-st ' + st + '">' + T.st[st] + '</span></h2><p class="d6p-lead">' + T.sup[r.s.sup] + "</p>" +
      '<div class="d6p-det"><dl>' + T.det.map(function(k, i){ return "<div" + (i === 5 || i === 7 ? ' class="em"' : "") + "><dt>" + k + "</dt><dd>" + vals[i] + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="d6p-card"><div class="d6p-ch"><b>' + T.proj + "</b><small>" + T.projS + '</small></div><svg viewBox="0 0 ' + W + " " + (H + 24) + '" class="d6p-proj"><path d="M0 ' + ry + "H" + W + '" class="rop"/><text x="' + (W - 4) + '" y="' + (ry - 6) + '" text-anchor="end">' + T.ropL + '</text><path d="' + path + '" class="ln"/>' +
      pts.map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5"/>'; }).join("") + [0, 2, 4, 6, 8].map(function(w){ return '<text x="' + (w / 8 * W) + '" y="' + (H + 18) + '" text-anchor="' + (w === 0 ? "start" : w === 8 ? "end" : "middle") + '">' + (w === 0 ? T.today : "+" + w + " " + T.wkL) + "</text>"; }).join("") + "</svg></div></div>";
  }
  function approvals(R){
    var P = R.filter(function(r){ return r.need > 0 || S.po[r.s.code]; });
    return '<p class="d6p-brief">' + T.tabs[3] + '</p><h2 class="d6p-h">' + T.appr + '</h2><p class="d6p-lead">' + T.apprS + "</p>" +
      '<div class="d6p-card">' + (P.length ? P.map(function(r){ var s = S.po[r.s.code];
        return '<div class="d6p-po"><span><code>' + r.s.code + "</code> <b>" + esc(r.s.name) + "</b><small>" + T.sup[r.s.sup] + "</small></span><span class=\"q\">" + nf.format(r.need || 0) + (en ? " units" : " stk") + "</span>" +
          (s ? '<span class="d6p-st ' + (s === "ok" ? "ok" : "crit") + '">' + (s === "ok" ? T.done : T.rej) + "</span>" : '<span class="acts"><button type="button" data-ok="' + r.s.code + '">' + T.ok + '</button><button type="button" data-no="' + r.s.code + '">' + T.no + "</button></span>") + "</div>"; }).join("") : "<p>" + T.empty + "</p>") +
      '</div><div class="d6p-card d6p-log"><b>' + T.logT + "</b>" + (S.log.length ? S.log.map(function(l){ return "<p>" + l + "</p>"; }).join("") : "<p>–</p>") + "</div>";
  }
  function render(){
    var R = rows(), K = kpis(R);
    $$("[data-tab]", root).forEach(function(b){ b.setAttribute("aria-selected", String(+b.getAttribute("data-tab") === S.tab)); });
    var pend = R.filter(function(r){ return r.need > 0 && !S.po[r.s.code]; }).length; $$("[data-badge]", root).forEach(function(bd){ bd.textContent = pend; bd.hidden = !pend; });
    $("[data-crumb]", root).textContent = T.tabs[S.tab];
    head.innerHTML = S.tab === 0 ? '<p class="d6p-brief">' + T.brief + '</p><h2 class="d6p-h">' + T.title + '</h2><p class="d6p-lead">' + fmtS(T.lead, { n: K.n }) + "</p>" : S.tab === 1 ? '<p class="d6p-brief">' + T.brief + '</p><h2 class="d6p-h">' + T.tabs[1] + "</h2>" : "";
    scen.hidden = S.tab > 1; syncScen();
    view.innerHTML = [overview, risk, detail, approvals][S.tab](R, K);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ $$("[data-w]", view).forEach(function(b){ b.style.width = b.getAttribute("data-w"); }); }); });
    root.setAttribute("data-kpi", JSON.stringify([K.o, K.c, K.u, K.cap]));
  }
  function say(i){
    var R = rows(), K = kpis(R), top = R[0], a;
    if (i === 0) a = fmtS(T.a0, { n: K.n, o: K.o, r: K.near, h: K.healthy, u: nf.format(K.u) });
    else if (i === 1) a = T.a1 + "<ul>" + R.slice(0, 3).map(function(r){ return "<li><code>" + r.s.code + "</code> " + esc(r.s.name) + ": " + (r.wk <= 0 ? T.over.toLowerCase() : nf1.format(r.wk) + " " + T.wk) + "</li>"; }).join("") + "</ul>";
    else if (i === 2) { a = fmtS(T.a2, { c: top.s.code, nm: esc(top.s.name), d: nf.format(Math.round(top.d)), cov: nf1.format(top.cov), L: top.L, sf: nf1.format(S.safe), rop: nf.format(Math.round(top.rop)), pipe: nf.format(top.pipe), need: nf.format(top.need) }); S.sel = top.s.code; }
    else if (i === 3) { var K0 = K; S.dsup = 1; S.dwk = 2; var K1 = kpis(rows()); a = fmtS(T.a3, { o: K1.o, o0: K0.o, u0: nf.format(K0.u), u: nf.format(K1.u) }); }
    else a = T.a4;
    S.chat = [{ me: q(i) }, { bot: a, no: i === 4 }];
    chat.innerHTML = S.chat.map(function(m){ return m.me ? '<p class="me">' + esc(m.me) + "</p>" : '<div class="bot' + (m.no ? " no" : "") + '"><small>' + T.bot + "</small>" + m.bot + "</div>"; }).join("");
    if (i === 2) S.tab = 2;
    render(); renderQs();
  }
  root.addEventListener("click", function(e){
    var t = e.target.closest("button,tr[data-sku]"); if (!t || !root.contains(t)) return;
    if (t.hasAttribute("data-tab")) { S.tab = +t.getAttribute("data-tab"); render(); }
    else if (t.hasAttribute("data-q")) say(+t.getAttribute("data-q"));
    else if (t.hasAttribute("data-sku")) { S.sel = t.getAttribute("data-sku"); S.tab = 2; render(); }
    else if (t.hasAttribute("data-ok")) { var c = t.getAttribute("data-ok"), r = rows().filter(function(x){ return x.s.code === c; })[0]; S.log.unshift(fmtS(T.logA, { c: c, q: nf.format(r.need) })); r.s.onord += r.need; S.po[c] = "ok"; render(); }
    else if (t.hasAttribute("data-no")) { var c2 = t.getAttribute("data-no"); S.po[c2] = "rej"; S.log.unshift(fmtS(T.logR, { c: c2 })); render(); }
  });
  root.addEventListener("input", function(e){
    var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (!k) return;
    S[k] = k === "dsup" ? +e.target.value : parseFloat(e.target.value);
    render();
  });
  function syncScen(){
    var a = $('[data-k="dm"]', scen), b = $('[data-k="safe"]', scen), c = $('[data-k="dsup"]', scen);
    if (+a.value !== S.dm) a.value = S.dm; if (+b.value !== S.safe) b.value = S.safe; if (+c.value !== S.dsup) c.value = S.dsup;
    $('[data-o="dm"]', scen).textContent = (S.dm > 0 ? "+" : "") + S.dm + " %"; $('[data-o="safe"]', scen).textContent = nf1.format(S.safe) + " " + T.wk;
  }
  scen.innerHTML = scenario();
  render(); renderQs();
  var step = 0;
  return {
    reset: function(){ fresh(); chat.innerHTML = ""; render(); renderQs(); },
    set: function(o){ for (var k in o) S[k] = o[k]; render(); },
    kpi: function(){ return kpis(rows()); },
    auto: function(L){
      var seq = [function(){ S.tab = 0; S.dm = 0; S.dsup = -1; render(); say(0); }, function(){ S.dm = 20; render(); }, function(){ S.dm = 35; render(); }, function(){ say(3); S.tab = 0; render(); }, function(){ S.tab = 1; render(); }, function(){ S.dsup = -1; S.dm = -10; S.tab = 0; render(); say(1); }, function(){ say(2); }];
      seq[step % seq.length](); var label = L ? L[step % L.length] : ""; step++; return label;
    }
  };
}

/* =================================================================== WEBSITE AND BOOKING (old site, new site, a real phone) */
var WB = {
  no: { brand: "Din Trafikkskole", brandL: "Din Trafikkskole", before: "Før", after: "Etter", drag: "Dra for å sammenligne",
    m: [["7", "klikk fra forside til sendt skjema"], ["4", "trykk fra forside til bekreftet bestilling"]],
    old: { nav: ["Hjem", "Om oss", "Kurs", "Priser", "Nyheter", "Galleri", "Ansatte", "Linker", "Gjestebok", "Kontakt"], tick: "*** NYHET!! Nye kurs starter i januar. Ring for pris! ***", h: "Velkommen til vår hjemmeside!",
      p: "Din Trafikkskole ble startet i 1998 og tilbyr opplæring i alle klasser. Vi har dyktige lærere og moderne biler. Ta gjerne kontakt for mer informasjon om våre kurs og priser. Husk å melde deg på i god tid!",
      tbl: [["Kurs", "Pris"], ["Trafikalt grunnkurs", "Ring for pris"], ["Kjøretime (45 min)", "Ring for pris"], ["Pakke klasse B", "Se PDF"]], pdf: "Last ned påmeldingsskjema (PDF, 2,4 MB)", open: "Åpningstider", openv: "Man–tor 10–15", vis: "Du er besøkende nr.", upd: "Sist oppdatert 12.03.2014",
      form: "Kontaktskjema", ff: ["Fornavn *", "Etternavn *", "Adresse *", "Postnr. *", "Telefon *", "E-post *", "Ønsket kurs *", "Melding"], send: "Send skjema" },
    nw: { nav: ["Priser", "Opplæringen", "Om oss", "Lærere"], cta: "Bestill time", chip: "Helelektrisk kjøreskole", h: "Ta førerkortet i Bergen.", p: "Velg sted, pakke og tid. Du får bekreftelse med en gang, og læreren din ser bestillingen før du gjør det.",
      b1: "Bestill time", b2: "Se priser", pk: [["Trafikalt grunnkurs", "fra 3 900 kr", "Klasserom eller nett"], ["Kjøretimer", "fra 890 kr", "Enkelttimer med fast lærer"], ["Komplett pakke B", "fra 21 900 kr", "Fra første time til oppkjøring"]], pop: "Mest valgt",
      trust: ["Helelektriske biler", "Sentrum og Åsane", "Svar innen én arbeidsdag"] },
    ph: { steps: ["Sted", "Pakke", "Tid", "Bekreft"], q: ["Hvor vil du kjøre?", "Hva trenger du?", "Velg en tid", "Se over bestillingen"], loc: [["Sentrum", "Lars Hilles gate 30"], ["Åsane", "Åsane senter, inngang nord"]],
      pk: [["Trafikalt grunnkurs", "Klasserom eller nett", "3 900 kr"], ["Kjøretimer", "Enkelttimer med lærer", "890 kr"], ["Komplett pakke", "Fra første time til oppkjøring", "21 900 kr"]],
      days: [["Man", "12"], ["Tir", "13"], ["Ons", "14"], ["Tor", "15"], ["Fre", "16"]], times: ["08:00", "10:00", "13:00", "15:00"], full: "Fullt", mon: "januar",
      name: "Navn", phone: "Telefon", sn: "Kari Nordmann", sp: "400 00 000", book: "Bekreft bestilling", back: "Tilbake", sum: ["Sted", "Pakke", "Tid"],
      done: "Bestillingen er bekreftet", donep: "Du får en SMS med bekreftelse nå og en påminnelse dagen før.", ref: "Referanse", again: "Ny bestilling", hi: "Bestill time" } },
  en: { brand: "Your Driving School", brandL: "Your Driving School", before: "Before", after: "After", drag: "Drag to compare",
    m: [["7", "clicks from home page to a sent form"], ["4", "taps from home page to a confirmed booking"]],
    old: { nav: ["Home", "About us", "Courses", "Prices", "News", "Gallery", "Staff", "Links", "Guestbook", "Contact"], tick: "*** NEWS!! New courses start in January. Call for prices! ***", h: "Welcome to our homepage!",
      p: "Your Driving School was founded in 1998 and offers training in all classes. We have skilled instructors and modern cars. Please get in touch for more information about our courses and prices. Remember to sign up in good time!",
      tbl: [["Course", "Price"], ["Basic traffic course", "Call for price"], ["Driving lesson (45 min)", "Call for price"], ["Class B package", "See PDF"]], pdf: "Download the sign-up form (PDF, 2.4 MB)", open: "Opening hours", openv: "Mon–Thu 10–15", vis: "You are visitor no.", upd: "Last updated 12.03.2014",
      form: "Contact form", ff: ["First name *", "Last name *", "Address *", "Postcode *", "Phone *", "Email *", "Course wanted *", "Message"], send: "Send form" },
    nw: { nav: ["Prices", "Training", "About", "Instructors"], cta: "Book a lesson", chip: "All-electric driving school", h: "Get your licence in Bergen.", p: "Choose a place, a package and a time. You get confirmation straight away, and your instructor sees the booking before you do.",
      b1: "Book a lesson", b2: "See prices", pk: [["Basic traffic course", "from NOK 3,900", "Classroom or online"], ["Driving lessons", "from NOK 890", "Single lessons with one instructor"], ["Complete package B", "from NOK 21,900", "From first lesson to driving test"]], pop: "Most chosen",
      trust: ["All-electric cars", "City centre and Åsane", "Reply within one working day"] },
    ph: { steps: ["Place", "Package", "Time", "Confirm"], q: ["Where do you want to drive?", "What do you need?", "Choose a time", "Check your booking"], loc: [["City centre", "Lars Hilles gate 30"], ["Åsane", "Åsane centre, north entrance"]],
      pk: [["Basic traffic course", "Classroom or online", "NOK 3,900"], ["Driving lessons", "Single lessons with an instructor", "NOK 890"], ["Complete package", "From first lesson to driving test", "NOK 21,900"]],
      days: [["Mon", "12"], ["Tue", "13"], ["Wed", "14"], ["Thu", "15"], ["Fri", "16"]], times: ["08:00", "10:00", "13:00", "15:00"], full: "Full", mon: "January",
      name: "Name", phone: "Phone", sn: "Kari Nordmann", sp: "400 00 000", book: "Confirm booking", back: "Back", sum: ["Place", "Package", "Time"],
      done: "Your booking is confirmed", donep: "You will get a text message with confirmation now and a reminder the day before.", ref: "Reference", again: "New booking", hi: "Book a lesson" } }
};
var CAR = '<svg viewBox="0 0 120 50" aria-hidden="true"><path d="M8 36c0-6 4-9 10-10l14-12c3-3 7-4 11-4h28c5 0 9 2 12 5l10 11c8 1 13 4 13 10v4H8z" fill="#1E293B"/><path d="M36 16h18v11H26zM58 16h16c3 0 5 1 7 3l7 8H58z" fill="#9FD6DC"/><circle cx="30" cy="40" r="8" fill="#0F172A"/><circle cx="30" cy="40" r="3.5" fill="#CBD5E1"/><circle cx="92" cy="40" r="8" fill="#0F172A"/><circle cx="92" cy="40" r="3.5" fill="#CBD5E1"/><path d="M104 30h6" stroke="#FDE68A" stroke-width="3"/></svg>';
function web(root, lang){
  var T = WB[lang] || WB.no, O = T.old, N = T.nw, P = T.ph, S;
  function fresh(){ S = { step: 0, loc: null, pk: null, day: null, time: null }; }
  fresh();
  root.classList.add("d6w");
  var E = lang === "en";
  /* the old site: a late-1990s small-business homepage */
  var oldSite = '<div class="o7"><div class="o7-pg"><div class="o7-hd"><span class="o7-wa">' + T.brandL + '</span><span class="o7-sub">' + (E ? "* * * Since 1998 * * *" : "* * * Siden 1998 * * *") + '</span></div>' +
    '<p class="o7-mq"><b>' + (E ? "NEWS:" : "NYHET:") + "</b> " + (E ? "New courses from January. Call for prices!" : "Nye kurs fra januar. Ring for pris!") + '</p>' +
    '<table class="o7-t" cellpadding="0" cellspacing="0"><tr><td class="o7-nav">' + O.nav.map(function(n){ return '<span class="o7-b">' + n + "</span>"; }).join("") + '<p class="o7-ie">' + (E ? "Best viewed at 1024x768" : "Vises best i 1024x768") + '</p></td>' +
    '<td class="o7-c"><h1>' + O.h + '</h1><p>' + O.p + '</p><p class="o7-new"><b>' + (E ? "NEW!" : "NY!") + "</b> " + O.pdf + '</p><table class="o7-pr">' + O.tbl.map(function(r, k){ return "<tr>" + r.map(function(c){ return (k ? "<td>" : "<th>") + c + (k ? "</td>" : "</th>"); }).join("") + "</tr>"; }).join("") + '</table>' +
    '<p class="o7-f">' + O.form + ":</p>" + O.ff.slice(0, 6).map(function(f){ return '<span class="o7-in">' + f + "<i></i></span>"; }).join("") + '<span class="o7-sb">' + O.send + '</span></td></tr></table>' +
    '<div class="o7-ft">' + O.vis + ' <span class="o7-ctr">004217</span> | ' + O.upd + " | " + (E ? "Webmaster" : "Webansvarlig") + "</div></div></div>";
  /* the new site: what we would build now. It is live: the nav, places, packages and booking buttons all work */
  var NS = E ? { nav: ["Prices", "Instructors", "How it works"], cta: "Book a lesson", chip: "All-electric driving school in Bergen", h1: "Your licence,", h2: "without the detours.", p: "Pick a place, a package and a time. Your instructor sees the booking before you have put the phone away.",
      next: "Next free lesson", nextv: ["Thu 15 Jan, 10:00", "Fri 16 Jan, 08:00"], see: "See prices", tabs: ["Class B", "Intensive"], pick: "Choose",
      pk: [[["Driving lesson", "890", "45 minutes with your own instructor"], ["Basic traffic course", "3 900", "Classroom or online"], ["Complete package", "21 900", "From the first lesson to the test"]], [["Intensive week", "14 900", "Five days, ten lessons"], ["Intensive with test", "24 900", "Two weeks, test booked"], ["Night driving", "2 400", "Required course, small groups"]]],
      pop: "Most chosen", team: "Instructors", teamS: "One instructor follows you all the way.", t: [["Kari", "Class B, Sentrum"], ["Ola", "Class B and BE"], ["Nina", "Intensive"], ["Amir", "Åsane"]], how: "How it works", hw: ["Choose a place", "Choose a package", "Book a time", "Drive"], kr: "NOK", from: "from" }
    : { nav: ["Priser", "Lærere", "Slik fungerer det"], cta: "Bestill time", chip: "Helelektrisk kjøreskole i Bergen", h1: "Førerkortet,", h2: "uten omveier.", p: "Velg sted, pakke og tid. Læreren din ser bestillingen før du har lagt fra deg telefonen.",
      next: "Neste ledige time", nextv: ["tor 15. jan, 10:00", "fre 16. jan, 08:00"], see: "Se priser", tabs: ["Klasse B", "Intensiv"], pick: "Velg",
      pk: [[["Kjøretime", "890", "45 minutter med fast lærer"], ["Trafikalt grunnkurs", "3 900", "Klasserom eller nett"], ["Komplett pakke", "21 900", "Fra første time til oppkjøring"]], [["Intensivuke", "14 900", "Fem dager, ti timer"], ["Intensiv med oppkjøring", "24 900", "To uker, oppkjøring booket"], ["Mørkekjøring", "2 400", "Obligatorisk kurs, små grupper"]]],
      pop: "Mest valgt", team: "Lærere", teamS: "Én lærer følger deg hele veien.", t: [["Kari", "Klasse B, Sentrum"], ["Ola", "Klasse B og BE"], ["Nina", "Intensiv"], ["Amir", "Åsane"]], how: "Slik fungerer det", hw: ["Velg sted", "Velg pakke", "Bestill time", "Kjør"], kr: "kr", from: "fra" };
  function pkHTML(set){ return NS.pk[set].map(function(p, k){ return '<div class="n7-card' + (k === 2 ? " pop" : "") + '">' + (k === 2 ? "<em>" + NS.pop + "</em>" : "") + "<small>" + p[2] + "</small><b>" + p[0] + '</b><strong><span>' + NS.from + "</span> " + p[1] + " " + NS.kr + '</strong><button type="button" data-n7pk="' + k + '">' + NS.pick + "</button></div>"; }).join(""); }
  var WHEEL = '<svg class="n7-wh" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M3.6 10.5h6.2M14.2 10.5h6.2M12 14.2V21"/></svg>';
  var MAP = '<svg class="n7-map" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M410 360 C430 300 520 270 640 250 V360Z M520 0 C540 40 600 70 640 80 V0Z" fill="#0C2236"/><g stroke="#152338" stroke-width="1.2" fill="none"><path d="M0 60H640M0 140H640M0 250H640M80 0V360M200 0V360M330 0V360M560 0V360"/><path d="M0 200 C160 170 260 120 330 40M150 360 C220 300 320 290 400 230" /></g><path d="M-40 318 C90 300 150 236 250 222 S400 196 452 132 S540 40 680 26" fill="none" stroke="#1E2E46" stroke-width="18" stroke-linecap="round"/><path d="M-40 318 C90 300 150 236 250 222 S400 196 452 132 S540 40 680 26" fill="none" stroke="#3E5372" stroke-width="1.5" stroke-dasharray="9 9" class="n7-lane"/><path d="M-40 318 C90 300 150 236 250 222 S400 196 452 132 S540 40 680 26" fill="none" stroke="#2DD4BF" stroke-width="3" stroke-linecap="round" stroke-dasharray="70 900" class="n7-trail"/><g class="n7-pin on" data-pin="0" transform="translate(250 222)"><circle r="16" fill="#2DD4BF" opacity=".16"/><circle r="6" fill="#0B1424" stroke="#2DD4BF" stroke-width="2.5"/><text x="12" y="-14" fill="#E6FFFA" font-size="12" font-family="Archivo,Arial" font-weight="600">' + P.loc[0][0] + '</text></g><g class="n7-pin" data-pin="1" transform="translate(452 132)"><circle r="16" fill="#2DD4BF" opacity=".16"/><circle r="6" fill="#0B1424" stroke="#2DD4BF" stroke-width="2.5"/><text x="12" y="-14" fill="#E6FFFA" font-size="12" font-family="Archivo,Arial" font-weight="600">' + P.loc[1][0] + '</text></g><g class="n7-car"><path d="M10 -7 L46 -18 L46 18 L10 7Z" fill="#5EEAD4" opacity=".14"/><rect x="-15" y="-8.5" width="30" height="17" rx="5.5" fill="#F8FAFC"/><rect x="3" y="-6.5" width="6.5" height="13" rx="2" fill="#0E1B2C"/><rect x="-11" y="-6" width="4" height="12" rx="1.5" fill="#0E1B2C"/><rect x="-5" y="-3" width="6" height="6" rx="1" fill="#2DD4BF"/><animateMotion dur="9s" repeatCount="indefinite" rotate="auto" path="M-40 318 C90 300 150 236 250 222 S400 196 452 132 S540 40 680 26"/></g></svg>';
  var newSite = '<div class="n7"><div class="n7-nav"><span class="n7-logo">' + WHEEL + '' + T.brand + '</span><span class="n7-links">' + NS.nav.map(function(n, k){ return '<button type="button" data-n7go="' + ["pris", "team", "how"][k] + '">' + n + "</button>"; }).join("") + '</span><button type="button" class="n7-cta" data-n7book>' + NS.cta + "</button></div>" +
    '<section class="n7-hero">' + MAP + '<div class="n7-hc"><span class="n7-chip"><i></i>' + NS.chip + "</span><h1>" + NS.h1 + "<br><em>" + NS.h2 + "</em></h1><p>" + NS.p + '</p><div class="n7-loc" role="group">' + P.loc.map(function(l, k){ return '<button type="button" data-n7loc="' + k + '" aria-pressed="' + (k === 0) + '">' + l[0] + "</button>"; }).join("") + '</div><div class="n7-b"><button type="button" class="p" data-n7book>' + NS.cta + '</button><button type="button" data-n7go="pris">' + NS.see + '</button></div></div>' +
    '<div class="n7-glass"><small>' + NS.next + '</small><b data-n7next>' + NS.nextv[0] + '</b><span data-n7addr>' + P.loc[0][1] + '</span><div class="n7-slots"><i class="on">10:00</i><i>11:30</i><i>13:00</i><i>15:30</i></div></div></section>' +
    '<section class="n7-sec" data-n7sec="pris"><div class="n7-sh"><h2>' + NS.nav[0] + '</h2><div class="n7-tabs">' + NS.tabs.map(function(t, k){ return '<button type="button" data-n7set="' + k + '" aria-pressed="' + (k === 0) + '">' + t + "</button>"; }).join("") + '</div></div><div class="n7-cards" data-n7cards>' + pkHTML(0) + "</div></section>" +
    '<section class="n7-sec" data-n7sec="team"><div class="n7-sh"><h2>' + NS.team + "</h2><p>" + NS.teamS + '</p></div><div class="n7-team">' + NS.t.map(function(t, k){ return '<div><span class="n7-av" style="--hue:' + (180 + k * 40) + '">' + t[0][0] + "</span><b>" + t[0] + "</b><small>" + t[1] + "</small></div>"; }).join("") + "</div></section>" +
    '<section class="n7-sec n7-how" data-n7sec="how"><div class="n7-sh"><h2>' + NS.how + '</h2></div><ol>' + NS.hw.map(function(t, k){ return "<li><span>" + (k + 1) + "</span>" + t + "</li>"; }).join("") + "</ol></section>" +
    '<footer class="n7-ft"><span class="n7-logo">' + WHEEL + '' + T.brand + "</span><span>" + P.loc.map(function(l){ return l[0] + ", " + l[1]; }).join("  |  ") + "</span></footer></div>";
  var sb = '<span class="d6ph-sb"><b>9:41</b><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM2.6 6a7.6 7.6 0 0 1 10.8 0l-1.6 1.6a5.3 5.3 0 0 0-7.6 0zM0 3.4a11.3 11.3 0 0 1 16 0L14.4 5A9 9 0 0 0 1.6 5z"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="16" height="8" rx="1.6"/><rect x="23.5" y="4" width="1.6" height="4" rx=".8" opacity=".5"/></svg></span></span>';
  function opt(g, i, a, b, c, dis){ return '<button type="button" class="d6ph-o" data-' + g + '="' + i + '"' + (dis ? " disabled" : "") + '><span><b>' + a + "</b>" + (b ? "<small>" + b + "</small>" : "") + "</span>" + (c ? "<em>" + c + "</em>" : "") + '<i aria-hidden="true"></i></button>'; }
  var panes = [
    '<div class="d6ph-p"><h3>' + P.q[0] + "</h3>" + P.loc.map(function(l, i){ return opt("loc", i, l[0], l[1]); }).join("") + "</div>",
    '<div class="d6ph-p"><h3>' + P.q[1] + "</h3>" + P.pk.map(function(p, i){ return opt("pk", i, p[0], p[1], p[2]); }).join("") + "</div>",
    '<div class="d6ph-p"><h3>' + P.q[2] + '</h3><p class="d6ph-m">' + P.mon + '</p><div class="d6ph-days">' + P.days.map(function(d, i){ return '<button type="button" data-day="' + i + '"><small>' + d[0] + "</small><b>" + d[1] + "</b></button>"; }).join("") + '</div><div class="d6ph-times">' + P.times.map(function(t, i){ return '<button type="button" data-time="' + i + '">' + t + "</button>"; }).join("") + "</div></div>",
    '<div class="d6ph-p"><h3>' + P.q[3] + '</h3><dl class="d6ph-sum" data-sum></dl><label class="d6ph-f"><span>' + P.name + "</span><input value=\"" + P.sn + '" readonly tabindex="-1"></label><label class="d6ph-f"><span>' + P.phone + '</span><input value="' + P.sp + '" readonly tabindex="-1"></label><button type="button" class="d6ph-go" data-book>' + P.book + "</button></div>",
    '<div class="d6ph-p d6ph-done"><span class="d6ph-ck"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><h3>' + P.done + "</h3><p>" + P.donep + '</p><p class="d6ph-ref">' + P.ref + ' <b data-ref></b></p><button type="button" class="d6ph-again" data-again>' + P.again + "</button></div>"];
  root.innerHTML = '<div class="d6w-l"><div class="d6w-cmp" data-cmp style="--x:34%"><div class="d6w-new">' + newSite + '</div><div class="d6w-old">' + oldSite + '</div><span class="d6w-hd" data-hd><i></i></span><span class="d6w-lb a">' + T.before + '</span><span class="d6w-lb b">' + T.after + '</span><input type="range" class="d6w-rng" min="0" max="100" value="34" aria-label="' + T.drag + '" data-x></div>' +
    '<div class="d6w-m">' + T.m.map(function(m, i){ return '<div class="' + (i ? "a" : "b") + '"><b>' + m[0] + "</b><span>" + m[1] + "</span></div>"; }).join('<span class="ar">→</span>') + "</div></div>" +
    '<div class="d6w-r"><div class="d6ph"><span class="d6ph-btn l1"></span><span class="d6ph-btn l2"></span><span class="d6ph-btn r1"></span><div class="d6ph-scr">' + sb + '<span class="d6ph-island"></span>' +
    '<div class="d6ph-app"><div class="d6ph-hd"><button type="button" class="d6ph-back" data-back aria-label="' + P.back + '">‹</button><span class="d6n-logo sm"><i></i><i></i><i></i><b>' + T.brand + '</b></span><span class="d6ph-st" data-steps>' + P.steps.map(function(s, i){ return "<i data-s=\"" + i + "\"></i>"; }).join("") + '</span></div>' +
    '<div class="d6ph-vp"><div class="d6ph-tr" data-track>' + panes.join("") + '</div></div></div><span class="d6ph-home"></span></div></div></div>';
  var cmp = $("[data-cmp]", root), rng = $("[data-x]", root), track = $("[data-track]", root), back = $("[data-back]", root), tmr = null, hd = $("[data-hd]", root), ph = $(".d6ph", root);
  function setX(v){ v = Math.max(0, Math.min(100, v)); cmp.style.setProperty("--x", v + "%"); rng.value = v; }
  rng.addEventListener("input", function(){ setX(+rng.value); });
  /* the divider is dragged by its handle, so the new site underneath stays clickable */
  var drag = false;
  hd.addEventListener("pointerdown", function(e){ drag = true; hd.setPointerCapture(e.pointerId); e.preventDefault(); });
  hd.addEventListener("pointermove", function(e){ if (!drag) return; var r = cmp.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 100); });
  hd.addEventListener("pointerup", function(){ drag = false; });
  var site = $(".d6w-new", root);
  function goSec(k){ var sec = $('[data-n7sec="' + k + '"]', site); if (sec) site.scrollTo({ top: sec.offsetTop - 60, behavior: "smooth" }); }
  function nudge(){ ph.classList.remove("is-nudge"); void ph.offsetWidth; ph.classList.add("is-nudge"); }
  function sync(){
    track.style.transform = "translateX(" + (-S.step * 100) + "%)";
    $$("[data-s]", root).forEach(function(i, k){ i.className = k < S.step ? "d" : k === S.step ? "c" : ""; });
    back.style.visibility = S.step > 0 && S.step < 4 ? "visible" : "hidden";
    $$("[data-loc]", root).forEach(function(b){ b.classList.toggle("on", +b.getAttribute("data-loc") === S.loc); });
    $$("[data-pk]", root).forEach(function(b){ b.classList.toggle("on", +b.getAttribute("data-pk") === S.pk); });
    $$("[data-day]", root).forEach(function(b){ b.classList.toggle("on", +b.getAttribute("data-day") === S.day); });
    $$("[data-time]", root).forEach(function(b){ var i = +b.getAttribute("data-time"); b.classList.toggle("on", i === S.time); b.disabled = S.day === null || (S.day === 2 && i === 1); b.textContent = S.day === 2 && i === 1 ? P.full : P.times[i]; });
    if (S.loc !== null && S.pk !== null && S.day !== null && S.time !== null) {
      $("[data-sum]", root).innerHTML = "<div><dt>" + P.sum[0] + "</dt><dd>" + P.loc[S.loc][0] + "</dd></div><div><dt>" + P.sum[1] + "</dt><dd>" + P.pk[S.pk][0] + " <em>" + P.pk[S.pk][2] + "</em></dd></div><div><dt>" + P.sum[2] + "</dt><dd>" + P.days[S.day][0] + " " + P.days[S.day][1] + ". " + P.mon + " " + P.times[S.time] + "</dd></div>";
      $("[data-ref]", root).textContent = "#" + (4800 + 37 * S.loc + 11 * S.pk + 5 * S.day + S.time);
    }
  }
  function go(n, wait){ clearTimeout(tmr); if (wait) tmr = setTimeout(function(){ S.step = n; sync(); }, wait); else { S.step = n; sync(); } }
  root.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b || !root.contains(b) || b.disabled) return;
    if (b.hasAttribute("data-n7go")) { goSec(b.getAttribute("data-n7go")); return; }
    if (b.hasAttribute("data-n7loc")) { var l = +b.getAttribute("data-n7loc"); $$("[data-n7loc]", site).forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); }); $("[data-n7next]", site).textContent = NS.nextv[l]; $("[data-n7addr]", site).textContent = P.loc[l][1]; S.loc = l; $$(".n7-pin", site).forEach(function(g){ g.classList.toggle("on", +g.getAttribute("data-pin") === l); }); sync(); if (S.step === 0) { go(1); nudge(); } return; }
    if (b.hasAttribute("data-n7set")) { $$("[data-n7set]", site).forEach(function(x){ x.setAttribute("aria-pressed", String(x === b)); }); var c = $("[data-n7cards]", site); c.classList.remove("is-in"); c.innerHTML = pkHTML(+b.getAttribute("data-n7set")); void c.offsetWidth; c.classList.add("is-in"); return; }
    if (b.hasAttribute("data-n7pk")) { if (S.loc === null) S.loc = 0; S.pk = Math.min(2, +b.getAttribute("data-n7pk")); sync(); go(2); nudge(); return; }
    if (b.hasAttribute("data-n7book")) { if (S.step === 0 && S.loc !== null) go(1); else if (S.step > 3) { fresh(); sync(); } nudge(); return; }
    if (b.hasAttribute("data-loc")) { S.loc = +b.getAttribute("data-loc"); sync(); go(1, 420); }
    else if (b.hasAttribute("data-pk")) { S.pk = +b.getAttribute("data-pk"); sync(); go(2, 420); }
    else if (b.hasAttribute("data-day")) { S.day = +b.getAttribute("data-day"); if (S.day === 2 && S.time === 1) S.time = null; sync(); if (S.time !== null) go(3, 520); }
    else if (b.hasAttribute("data-time")) { S.time = +b.getAttribute("data-time"); sync(); if (S.day !== null) go(3, 520); }
    else if (b.hasAttribute("data-book")) { b.classList.add("is-busy"); go(4, 650); setTimeout(function(){ b.classList.remove("is-busy"); }, 700); }
    else if (b.hasAttribute("data-again")) { fresh(); sync(); }
    else if (b.hasAttribute("data-back")) { go(Math.max(0, S.step - 1)); }
  });
  sync();
  var step = 0;
  return {
    reset: function(){ clearTimeout(tmr); fresh(); sync(); setX(50); },
    state: function(){ return { step: S.step, ref: $("[data-ref]", root).textContent }; },
    auto: function(L){
      var s = step % 7, c = function(sel){ var x = $(sel, root); x && x.click(); };
      if (s === 0) { fresh(); sync(); setX(30); } else if (s === 1) { c('[data-loc="0"]'); setX(64); } else if (s === 2) { c('[data-pk="1"]'); }
      else if (s === 3) { c('[data-day="3"]'); setTimeout(function(){ c('[data-time="2"]'); }, 700); setX(40); } else if (s === 4) { setX(72); } else if (s === 5) { c("[data-book]"); } else setX(50);
      step++; return L ? L[Math.min(s, L.length - 1)] : "";
    }
  };
}

/* =================================================================== ADVERTISING (a real dashboard on the original response model) */
var AD = {
  no: { title: "Annonseoversikt", acct: "Din Trafikkskole", live: "Oppdatert i dag 07:00", tabs: ["Oversikt", "Kanaler", "Henvendelser", "Bestillinger"],
    k: ["Forbruk", "Klikk", "Henvendelser", "Bestillinger", "Kostnad per bestilling"], open: "Åpne liste", per: { d: "Dag for dag", w: "Uke for uke" }, perS: { d: "Siste 28 dager mot de 28 før", w: "Siste 12 uker mot de 12 før" },
    vsPrev: "mot forrige periode", prev: "Forrige periode", now: "Denne perioden",
    ch: ["Søk, generelle ord", "Søk, merkevare", "Sosiale medier"], mix: "Fordeling per kanal", cols: ["Kanal", "Forbruk", "Klikk", "Henv.", "Kost per henv.", "Neste 1 000 kr", "Vurdering"],
    dec: { up: "Øk", hold: "Hold", down: "Reduser" }, nx: "henv.", curve: "Respons per kanal", curveS: "Hver ekstra krone gir mindre enn den forrige. Pek på kurven for å lese av.",
    alloc: "Budsjettfordeling", allocS: "Forslaget regnes ut på nytt hver gang du endrer noe.", budget: "Månedlig budsjett", now2: "Nå", sug: "Forslag",
    apply: "Bruk forslaget", auto: "Automatisk fordeling", autoOn: "På: fordelingen følger budsjettet", autoOff: "Av", reset: "Tilbakestill",
    out: ["Klikk", "Henvendelser", "Bestillinger", "Kost per bestilling"], gain: "{x} flere henvendelser i måneden med forslaget", same: "Fordelingen er allerede den beste for dette budsjettet",
    why: "Slik kommer forslaget fram", w1: "{a} gir mest per krone nå: neste 1 000 kr gir {x} henvendelser der, mot {y} i {b}.", w2: "{c} flater ut ved dagens nivå, så forslaget gir den {d} av budsjettet.",
    w3: "Med samme budsjett gir forslaget {e} henvendelser i måneden, mot {f} i dag.", w4: "Endringer bør gå én periode før neste flytting.",
    list: { enq: "Henvendelser", bk: "Bestillinger" }, show: "Viser {n} av {t}", all: "Alle kanaler", lh: { enq: ["Mottatt", "Fra", "Emne", "Kanal", "Status"], bk: ["Dato", "Kunde", "Pakke", "Sted", "Kanal", "Verdi"] },
    st: ["Ny", "Besvart", "Booket"], subj: ["Spørsmål om klasse B", "Pris på kjøretimer", "Ledig time neste uke?", "Intensivkurs i sommer", "Teorikurs på nett", "Oppkjøring og leie av bil"],
    pk: [["Kjøretime", 890], ["Trafikalt grunnkurs", 3900], ["Komplett pakke", 21900]], loc: ["Sentrum", "Åsane"], ago: ["i dag", "i går", "{n} d siden"], total: "Sum", kr: "kr", days: "d", wk: "uke" },
  en: { title: "Advertising overview", acct: "Your Driving School", live: "Updated today 07:00", tabs: ["Overview", "Channels", "Enquiries", "Bookings"],
    k: ["Spend", "Clicks", "Enquiries", "Bookings", "Cost per booking"], open: "Open list", per: { d: "Day by day", w: "Week by week" }, perS: { d: "Last 28 days against the 28 before", w: "Last 12 weeks against the 12 before" },
    vsPrev: "vs previous period", prev: "Previous period", now: "This period",
    ch: ["Search, generic terms", "Search, brand", "Social media"], mix: "Split by channel", cols: ["Channel", "Spend", "Clicks", "Enq.", "Cost per enq.", "Next NOK 1,000", "Assessment"],
    dec: { up: "Increase", hold: "Hold", down: "Reduce" }, nx: "enq.", curve: "Response by channel", curveS: "Every extra krone buys less than the one before. Point at a curve to read it.",
    alloc: "Budget allocation", allocS: "The suggestion is recalculated every time you change something.", budget: "Monthly budget", now2: "Now", sug: "Suggested",
    apply: "Use the suggestion", auto: "Automatic allocation", autoOn: "On: the split follows the budget", autoOff: "Off", reset: "Reset",
    out: ["Clicks", "Enquiries", "Bookings", "Cost per booking"], gain: "{x} more enquiries a month with the suggestion", same: "The split is already the best one for this budget",
    why: "How the suggestion is made", w1: "{a} buys the most per krone now: the next NOK 1,000 buys {x} enquiries there, against {y} in {b}.", w2: "{c} flattens out at today's level, so the suggestion gives it {d} of the budget.",
    w3: "With the same budget the suggestion buys {e} enquiries a month, against {f} today.", w4: "Changes should run for one period before the next move.",
    list: { enq: "Enquiries", bk: "Bookings" }, show: "Showing {n} of {t}", all: "All channels", lh: { enq: ["Received", "From", "Subject", "Channel", "Status"], bk: ["Date", "Customer", "Package", "Place", "Channel", "Value"] },
    st: ["New", "Answered", "Booked"], subj: ["Question about class B", "Price of driving lessons", "Free slot next week?", "Intensive course this summer", "Online theory course", "Driving test and car hire"],
    pk: [["Driving lesson", 890], ["Basic traffic course", 3900], ["Complete package", 21900]], loc: ["City centre", "Åsane"], ago: ["today", "yesterday", "{n} d ago"], total: "Total", kr: "NOK", days: "d", wk: "wk" }
};
var CH = [{ a: 2600, k: 30000, cr: 0.06 }, { a: 900, k: 6000, cr: 0.12 }, { a: 3500, k: 40000, cr: 0.025 }];
var FN = ["Sara", "Jonas", "Emma", "Ola", "Nora", "Elias", "Ingrid", "Henrik", "Maja", "Sander", "Thea", "Lukas", "Ida", "Mathias", "Leah", "Tobias", "Sofie", "Adrian", "Hanna", "Filip"];
function ads(root, lang){
  var T = AD[lang] || AD.no, en = lang === "en", nf = new Intl.NumberFormat(en ? "en-GB" : "nb-NO"), dec = en ? "." : ",", S;
  var COLS = ["#8B6CF0", "#3BC58F", "#F0A04B"];
  function kr(v){ var x = nf.format(Math.round(v / 10) * 10); return en ? "NOK " + x : x + " kr"; }
  function kr1(v){ var x = nf.format(Math.round(v)); return en ? "NOK " + x : x + " kr"; }
  function clicks(i, x){ return CH[i].a * (1 - Math.exp(-x / CH[i].k)); }
  function enq(i, x){ return clicks(i, x) * CH[i].cr; }
  function marg(i, x){ return enq(i, x + 1000) - enq(i, x); }
  function fresh(){ S = { tab: 0, b: 40000, sh: [55, 15, 30], auto: false, metric: 2, per: "d", why: null, prev: null, flt: -1, hl: null }; }
  fresh();
  function calc(b, sh){ b = b || S.b; sh = sh || S.sh; var r = { sp: [], cl: [], en: [], C: 0, E: 0 }; sh.forEach(function(s, i){ var x = b * s / 100; r.sp.push(x); r.cl.push(clicks(i, x)); r.en.push(enq(i, x)); r.C += clicks(i, x); r.E += enq(i, x); }); r.B = r.E * 0.35; r.cpb = b / Math.max(r.B, 0.001); r.S = b; return r; }
  function optimise(b){ var sh = [0, 0, 0]; b = b || S.b; for (var s = 0; s < 100; s++) { var best = 0, gain = -1; for (var i = 0; i < 3; i++) { var g = enq(i, b * (sh[i] + 1) / 100) - enq(i, b * sh[i] / 100); if (g > gain) { gain = g; best = i; } } sh[best]++; } return sh; }
  var PREV = calc(40000, [62, 12, 26]);
  function rnd(seed){ var x = seed; return function(){ x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  /* a period of points that add up to the month, with a weekly rhythm; the previous period runs on last period's split */
  function series(r, per, seed){
    var R = rnd(seed), n = per === "d" ? 28 : 12, out = [], wk = [1.08, 1.12, 1.05, 1.0, .92, .82, .9];
    for (var d = 0; d < n; d++) { var f = per === "d" ? wk[d % 7] * (1 + (R() - .5) * .16) : (.9 + d * .018) * (1 + (R() - .5) * .08), sc = per === "d" ? 1 / 28 : 1 / 4;
      out.push({ s: r.S * sc * f, c: r.C * sc * f * (1 + (R() - .5) * .05), e: r.E * sc * f * (1 + (R() - .5) * .1), b: r.B * sc * f * (1 + (R() - .5) * .14) }); }
    /* the latest month adds up exactly to the totals shown on the tiles */
    var last = per === "d" ? out : out.slice(-4), tot = { s: r.S, c: r.C, e: r.E, b: r.B };
    ["s", "c", "e", "b"].forEach(function(k){ var sm = last.reduce(function(a, p){ return a + p[k]; }, 0), f = tot[k] / sm; out.forEach(function(p){ p[k] *= f; }); });
    out.forEach(function(p){ p.k = p.s / Math.max(p.b, .01); }); return out;
  }
  var MK = ["s", "c", "e", "b", "k"];
  function fmtM(m, v){ return m === 0 || m === 4 ? kr1(v) : nf.format(Math.round(v * (m === 3 || m === 2 ? 10 : 1)) / (m === 3 || m === 2 ? 10 : 1)); }
  function pct(a, b){ return (a - b) / b * 100; }
  function delta(a, b, inv){ var p = pct(a, b), good = inv ? p < 0 : p > 0; if (Math.abs(p) < .05) return '<em class="n">0 %</em>'; return '<em class="' + (good ? "g" : "b") + '">' + (p > 0 ? "+" : "−") + Math.abs(p).toFixed(1).replace(".", dec) + " %</em>"; }
  function spark(vals, c){ var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), W = 120, H = 30; return '<svg viewBox="0 0 ' + W + " " + H + '" class="sp"><path d="' + vals.map(function(v, i){ return (i ? "L" : "M") + (i / (vals.length - 1) * W).toFixed(1) + " " + (H - 3 - (v - mn) / Math.max(1e-6, mx - mn) * (H - 6)).toFixed(1); }).join(" ") + '" stroke="' + c + '"/></svg>'; }
  function smooth(pts){ if (pts.length < 2) return ""; var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1); for (var i = 1; i < pts.length; i++) { var p0 = pts[i - 1], p1 = pts[i], cx = (p0[0] + p1[0]) / 2; d += " C" + cx.toFixed(1) + " " + p0[1].toFixed(1) + " " + cx.toFixed(1) + " " + p1[1].toFixed(1) + " " + p1[0].toFixed(1) + " " + p1[1].toFixed(1); } return d; }
  /* fictional lists, regenerated from the model so the counts always match the tiles */
  function lists(r){
    var R = rnd(11 + Math.round(r.E)), enq = [], bk = [], E = Math.round(r.E), B = Math.round(r.B);
    for (var i = 0; i < E; i++) { var u = R(), ch = 0, acc = 0; for (var k = 0; k < 3; k++) { acc += r.en[k] / r.E; if (u <= acc) { ch = k; break; } ch = k; }
      var day = Math.floor(i / E * 28), st = i < B ? 2 : R() < .6 ? 1 : 0;
      enq.push({ day: day, name: FN[Math.floor(R() * FN.length)] + " " + "ABDEFHKLMNOPRST"[Math.floor(R() * 15)] + ".", subj: T.subj[Math.floor(R() * T.subj.length)], ch: ch, st: st, h: 8 + Math.floor(R() * 12), m: Math.floor(R() * 60) }); }
    enq.filter(function(e){ return e.st === 2; }).forEach(function(e){ var p = R() < .55 ? 0 : R() < .7 ? 1 : 2; bk.push({ day: e.day, name: e.name, pk: p, loc: R() < .62 ? 0 : 1, ch: e.ch, v: T.pk[p][1] * (p === 0 ? 1 + Math.floor(R() * 4) : 1) }); });
    return { enq: enq, bk: bk };
  }
  function ago(d){ return d === 0 ? T.ago[0] : d === 1 ? T.ago[1] : T.ago[2].replace("{n}", d); }
  root.classList.add("d6a");
  root.innerHTML = '<div class="d6a-top"><div><b>' + T.title + "</b><span>" + T.acct + '</span></div><nav class="a7-tabs" role="tablist">' + T.tabs.map(function(t, i){ return '<button type="button" role="tab" data-atab="' + i + '">' + t + "</button>"; }).join("") + '</nav><span class="d6a-live"><i></i>' + T.live + "</span></div><div data-av></div>";
  var av = $("[data-av]", root), tip = null;
  function chartMain(r){
    var cur = series(r, S.per, 7), prv = series(PREV, S.per, 3), m = S.metric, key = MK[m], W = 760, H = 220, n = cur.length;
    var vals = cur.map(function(p){ return p[key]; }).concat(prv.map(function(p){ return p[key]; })), mx = Math.max.apply(null, vals) * 1.12, mn = 0;
    var X = function(i){ return 8 + i / (n - 1) * (W - 16); }, Y = function(v){ return H - 6 - (v - mn) / (mx - mn) * (H - 20); };
    var pc = cur.map(function(p, i){ return [X(i), Y(p[key])]; }), pp = prv.map(function(p, i){ return [X(i), Y(p[key])]; });
    var TOT = function(x){ return [x.S, x.C, x.E, x.B, x.cpb][m]; }, sumC = TOT(r), sumP = TOT(PREV);
    var area = smooth(pc) + " L" + X(n - 1) + " " + H + " L" + X(0) + " " + H + "Z";
    var labs = S.per === "d" ? [0, 7, 14, 21, 27].map(function(d){ return [d, d === 27 ? (en ? "Today" : "I dag") : "−" + (27 - d) + " " + T.days]; }) : [0, 3, 6, 9, 11].map(function(w){ return [w, T.wk + " " + (36 + w)]; });
    return '<div class="d6a-card a7-main"><div class="a7-mh"><div><small>' + T.k[m] + "</small><b>" + (m === 0 || m === 4 ? kr(sumC) : nf.format(Math.round(sumC))) + "</b>" + delta(sumC, sumP, m === 0 || m === 4) + '<span class="a7-vs">' + T.vsPrev + '</span></div><div class="a7-per">' + ["d", "w"].map(function(p){ return '<button type="button" data-per="' + p + '" aria-pressed="' + (S.per === p) + '">' + T.per[p] + "</button>"; }).join("") + "</div></div>" +
      '<p class="a7-ps">' + T.perS[S.per] + '</p><div class="a7-chart" data-chart><svg viewBox="0 0 ' + W + " " + (H + 22) + '" preserveAspectRatio="none"><defs><linearGradient id="a7g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B6CF0" stop-opacity=".45"/><stop offset="1" stop-color="#8B6CF0" stop-opacity="0"/></linearGradient></defs>' +
      [0, .25, .5, .75, 1].map(function(g){ return '<path class="gd" d="M0 ' + (H - 6 - g * (H - 20)) + "H" + W + '"/>'; }).join("") + '<path d="' + area + '" fill="url(#a7g)"/><path class="pv" d="' + smooth(pp) + '"/><path class="cv" d="' + smooth(pc) + '"/>' +
      labs.map(function(l){ return '<text x="' + X(l[0]) + '" y="' + (H + 17) + '" text-anchor="middle">' + l[1] + "</text>"; }).join("") + '<line class="gl" x1="0" x2="0" y1="0" y2="' + H + '"/><circle class="gp" r="5"/><circle class="gq" r="4"/></svg><div class="a7-tip" hidden></div></div>' +
      '<p class="a7-lg"><i class="c"></i>' + T.now + ' <i class="p"></i>' + T.prev + "</p></div>";
  }
  function bindChart(r){
    var box = $("[data-chart]", av); if (!box) return;
    var cur = series(r, S.per, 7), prv = series(PREV, S.per, 3), m = S.metric, key = MK[m], svg = $("svg", box), tp = $(".a7-tip", box), n = cur.length, W = 760, H = 220;
    var vals = cur.map(function(p){ return p[key]; }).concat(prv.map(function(p){ return p[key]; })), mx = Math.max.apply(null, vals) * 1.12;
    var X = function(i){ return 8 + i / (n - 1) * (W - 16); }, Y = function(v){ return H - 6 - v / mx * (H - 20); };
    function show(e){
      var rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width * W, i = Math.max(0, Math.min(n - 1, Math.round((x - 8) / (W - 16) * (n - 1))));
      var c = cur[i][key], p = prv[i][key]; $(".gl", svg).setAttribute("x1", X(i)); $(".gl", svg).setAttribute("x2", X(i)); $(".gl", svg).style.opacity = 1;
      $(".gp", svg).setAttribute("cx", X(i)); $(".gp", svg).setAttribute("cy", Y(c)); $(".gp", svg).style.opacity = 1; $(".gq", svg).setAttribute("cx", X(i)); $(".gq", svg).setAttribute("cy", Y(p)); $(".gq", svg).style.opacity = 1;
      var lab = S.per === "d" ? (i === n - 1 ? (en ? "Today" : "I dag") : (n - 1 - i) + " " + (en ? "days ago" : "dager siden")) : T.wk + " " + (36 + i);
      tp.innerHTML = "<small>" + lab + "</small><b>" + fmtM(m, c) + "</b><span>" + T.prev + ": " + fmtM(m, p) + "</span>" + delta(c, p, m === 0 || m === 4);
      tp.hidden = false; var px = X(i) / W * rc.width; tp.style.left = Math.min(rc.width - 170, Math.max(0, px + 12)) + "px"; tp.style.top = (Y(c) / (H + 22) * rc.height - 20) + "px";
    }
    box.addEventListener("mousemove", show); box.addEventListener("mouseleave", function(){ tp.hidden = true; $$(".gl,.gp,.gq", svg).forEach(function(x){ x.style.opacity = 0; }); });
  }
  function overview(r){
    var sr = series(r, "d", 7), sum = r.S;
    var tiles = [[kr(sum), sum, PREV.S, sr.map(function(x){ return x.s; }), 1], [nf.format(Math.round(r.C)), r.C, PREV.C, sr.map(function(x){ return x.c; }), 0], [nf.format(Math.round(r.E)), r.E, PREV.E, sr.map(function(x){ return x.e; }), 0], [nf.format(Math.round(r.B)), r.B, PREV.B, sr.map(function(x){ return x.b; }), 0], [kr(r.cpb), r.cpb, PREV.cpb, sr.map(function(x){ return x.k; }), 1]];
    var ks = '<div class="d6a-ks">' + tiles.map(function(t, i){ return '<button type="button" class="d6a-k' + (S.metric === i ? " on" : "") + '" data-tile="' + i + '"><small>' + T.k[i] + "</small><b" + (i === 2 ? ' data-enq="' + Math.round(r.E) + '"' : "") + ">" + t[0] + "</b>" + delta(t[1], t[2], t[4]) + spark(t[3], S.metric === i ? "#B79CF2" : "#5D5868") + (i === 2 || i === 3 || i === 4 ? '<span class="a7-go">' + T.open + " →</span>" : "") + "</button>"; }).join("") + "</div>";
    var tot = r.sp.reduce(function(a, b){ return a + b; }, 0);
    var mix = '<div class="d6a-card a7-mix"><div class="d6a-ch"><b>' + T.mix + '</b></div>' + [0, 1, 2].map(function(i){ return '<button type="button" class="a7-mr" data-chan="' + i + '"><span><i style="background:' + COLS[i] + '"></i>' + T.ch[i] + '</span><span class="bar"><i style="width:' + (r.sp[i] / tot * 100) + "%;background:" + COLS[i] + '"></i></span><span class="v"><b>' + Math.round(r.sp[i] / tot * 100) + " %</b>" + nf.format(Math.round(r.en[i])) + " " + T.nx + "</span></button>"; }).join("") + "</div>";
    var mg = [0, 1, 2].map(function(i){ return marg(i, r.sp[i]); }), mB = Math.max.apply(null, mg), mW = Math.min.apply(null, mg);
    var table = '<div class="d6a-card"><table class="d6a-t"><thead><tr>' + T.cols.map(function(c){ return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + [0, 1, 2].map(function(i){ var d = mg[i] === mB ? "up" : mg[i] === mW ? "down" : "hold";
      return '<tr data-chan="' + i + '"><td><i style="background:' + COLS[i] + '"></i>' + T.ch[i] + "</td><td>" + kr(r.sp[i]) + "</td><td>" + nf.format(Math.round(r.cl[i])) + "</td><td>" + nf.format(Math.round(r.en[i])) + "</td><td>" + kr(r.sp[i] / Math.max(r.en[i], .01)) + "</td><td>" + mg[i].toFixed(1).replace(".", dec) + " " + T.nx + '</td><td><span class="dc ' + d + '">' + T.dec[d] + "</span></td></tr>"; }).join("") + "</tbody></table></div>";
    return ks + '<div class="d6a-row">' + chartMain(r) + mix + "</div>" + table + allocHTML(r);
  }
  function allocHTML(r){
    var opt = optimise(), ro = calc(S.b, opt), gain = Math.round(ro.E - r.E), sameSplit = opt.join() === S.sh.join();
    var mg = [0, 1, 2].map(function(i){ return marg(i, r.sp[i]); }), ord = [0, 1, 2].sort(function(a, b){ return mg[b] - mg[a]; });
    var why = [fmtS(T.w1, { a: T.ch[ord[0]], x: mg[ord[0]].toFixed(1).replace(".", dec), y: mg[ord[2]].toFixed(1).replace(".", dec), b: T.ch[ord[2]].toLowerCase() }), fmtS(T.w2, { c: T.ch[ord[2]], d: opt[ord[2]] + " %" }), fmtS(T.w3, { e: nf.format(Math.round(ro.E)), f: nf.format(Math.round(r.E)) }), T.w4];
    S.why = why;
    return '<div class="d6a-row d6a-row--b"><div class="d6a-card d6a-alloc"><div class="d6a-ch"><b>' + T.alloc + "</b><span>" + T.allocS + '</span></div><label class="bud">' + T.budget + " <output data-ob>" + kr(S.b) + '</output><input type="range" min="20000" max="80000" step="1000" value="' + S.b + '" data-adb></label>' +
      '<div class="a7-sh"><span></span><small>' + T.now2 + "</small><small>" + T.sug + "</small></div>" +
      [0, 1, 2].map(function(i){ return '<label class="shr"><span><i style="background:' + COLS[i] + '"></i>' + T.ch[i] + '</span><output data-os="' + i + '">' + S.sh[i] + ' %</output><em class="sg">' + opt[i] + ' %</em><input type="range" min="0" max="100" value="' + S.sh[i] + '" data-adsh="' + i + '"></label>'; }).join("") +
      '<div class="d6a-out">' + [nf.format(Math.round(r.C)), nf.format(Math.round(r.E)), nf.format(Math.round(r.B)), kr(r.cpb)].map(function(v, i){ return "<div><small>" + T.out[i] + "</small><b>" + v + "</b></div>"; }).join("") + "</div>" +
      '<p class="a7-gain' + (sameSplit ? " ok" : "") + '">' + (sameSplit ? T.same : fmtS(T.gain, { x: nf.format(Math.max(0, gain)) })) + '</p><div class="d6a-acts"><button type="button" class="p" data-adopt>' + T.apply + '</button><label class="a7-auto"><input type="checkbox" data-auto' + (S.auto ? " checked" : "") + "><span></span>" + T.auto + '</label><button type="button" data-adreset>' + T.reset + "</button></div></div>" +
      '<div class="d6a-card d6a-why on"><div class="d6a-ch"><b>' + T.why + "</b></div><ul>" + why.map(function(w){ return "<li>" + w + "</li>"; }).join("") + '</ul><div class="d6a-ba">' + [0, 1, 2].map(function(i){ return "<div><span>" + T.ch[i] + '</span><span class="bars"><i class="f" style="width:' + S.sh[i] + '%"></i><i class="t" style="width:' + opt[i] + '%"></i></span><b>' + S.sh[i] + " % → " + opt[i] + " %</b></div>"; }).join("") + '</div><p class="leg"><i class="f"></i>' + T.now2 + ' <i class="t"></i>' + T.sug + "</p></div></div>";
  }
  function channels(r){
    var tot = r.sp.reduce(function(a, b){ return a + b; }, 0), CW = 760, CH2 = 260, XM = 80000, YM = 120, opt = optimise(), ro = calc(S.b, opt);
    var cards = '<div class="a7-cc">' + [0, 1, 2].map(function(i){ return '<div class="d6a-card a7-c' + (S.hl === i ? " on" : "") + '"><span class="a7-dot" style="background:' + COLS[i] + '"></span><b>' + T.ch[i] + '</b><dl><div><dt>' + T.k[0] + "</dt><dd>" + kr(r.sp[i]) + "</dd></div><div><dt>" + T.k[1] + "</dt><dd>" + nf.format(Math.round(r.cl[i])) + "</dd></div><div><dt>" + T.k[2] + "</dt><dd>" + nf.format(Math.round(r.en[i])) + "</dd></div><div><dt>" + T.cols[4] + "</dt><dd>" + kr(r.sp[i] / Math.max(r.en[i], .01)) + "</dd></div><div><dt>" + T.cols[5] + "</dt><dd>" + marg(i, r.sp[i]).toFixed(1).replace(".", dec) + " " + T.nx + "</dd></div></dl></div>"; }).join("") + "</div>";
    var curves = '<div class="d6a-card"><div class="d6a-ch"><b>' + T.curve + "</b></div><p class=\"sub\">" + T.curveS + '</p><div class="a7-chart" data-curves><svg viewBox="0 0 ' + CW + " " + (CH2 + 22) + '" class="d6a-cv">' + [0, .25, .5, .75, 1].map(function(g){ return '<path class="gd" d="M0 ' + (CH2 - g * CH2) + "H" + CW + '"/>'; }).join("") + [0, 1, 2].map(function(i){ var d = ""; for (var x = 0; x <= XM; x += 1000) d += (x ? "L" : "M") + (x / XM * CW).toFixed(1) + " " + (CH2 - Math.min(YM, enq(i, x)) / YM * CH2).toFixed(1);
      return '<path d="' + d + '" stroke="' + COLS[i] + '" class="' + (S.hl === null || S.hl === i ? "" : "dim") + '"/><circle cx="' + (r.sp[i] / XM * CW) + '" cy="' + (CH2 - Math.min(YM, r.en[i]) / YM * CH2) + '" r="6" fill="' + COLS[i] + '"/><circle cx="' + (ro.sp[i] / XM * CW) + '" cy="' + (CH2 - Math.min(YM, ro.en[i]) / YM * CH2) + '" r="6" fill="none" stroke="' + COLS[i] + '" stroke-width="2" stroke-dasharray="3 2"/>'; }).join("") +
      [0, 20000, 40000, 60000, 80000].map(function(x){ return '<text x="' + Math.min(CW - 30, Math.max(0, x / XM * CW)) + '" y="' + (CH2 + 17) + '">' + kr(x) + "</text>"; }).join("") + '<line class="gl" x1="0" x2="0" y1="0" y2="' + CH2 + '"/></svg><div class="a7-tip" hidden></div></div><p class="a7-lg"><i class="dotf"></i>' + T.now2 + ' <i class="doto"></i>' + T.sug + "</p></div>";
    return cards + curves;
  }
  function bindCurves(){
    var box = $("[data-curves]", av); if (!box) return; var svg = $("svg", box), tp = $(".a7-tip", box), CW = 760, XM = 80000;
    box.addEventListener("mousemove", function(e){ var rc = svg.getBoundingClientRect(), x = Math.max(0, Math.min(XM, (e.clientX - rc.left) / rc.width * XM));
      $(".gl", svg).setAttribute("x1", x / XM * CW); $(".gl", svg).setAttribute("x2", x / XM * CW); $(".gl", svg).style.opacity = 1;
      tp.innerHTML = "<small>" + kr(x) + "</small>" + [0, 1, 2].map(function(i){ return '<span><i style="background:' + COLS[i] + '"></i>' + T.ch[i] + ": <b>" + enq(i, x).toFixed(0) + "</b> " + T.nx + "</span>"; }).join("");
      tp.hidden = false; tp.style.left = Math.min(rc.width - 230, (e.clientX - rc.left) + 12) + "px"; tp.style.top = "10px"; });
    box.addEventListener("mouseleave", function(){ tp.hidden = true; $(".gl", svg).style.opacity = 0; });
  }
  function list(kind, r){
    var L = lists(r), rows = kind === "enq" ? L.enq : L.bk, tot = rows.length, f = rows.filter(function(x){ return S.flt < 0 || x.ch === S.flt; }), shown = f.slice(0, 40);
    var head = '<div class="a7-lh"><div><b>' + T.list[kind] + "</b><span>" + fmtS(T.show, { n: shown.length, t: f.length }) + '</span></div><div class="a7-flt"><button type="button" data-flt="-1" aria-pressed="' + (S.flt < 0) + '">' + T.all + "</button>" + T.ch.map(function(c, i){ return '<button type="button" data-flt="' + i + '" aria-pressed="' + (S.flt === i) + '"><i style="background:' + COLS[i] + '"></i>' + c + "</button>"; }).join("") + "</div></div>";
    var th = "<tr>" + T.lh[kind].map(function(h){ return "<th>" + h + "</th>"; }).join("") + "</tr>";
    var tb = shown.map(function(x){ return kind === "enq"
      ? "<tr><td>" + ago(x.day) + " " + (x.h < 10 ? "0" : "") + x.h + ":" + (x.m < 10 ? "0" : "") + x.m + '</td><td><span class="a7-av">' + x.name[0] + "</span>" + x.name + '</td><td><span class="a7-mail">✉</span>' + x.subj + '</td><td><i class="cd" style="background:' + COLS[x.ch] + '"></i>' + T.ch[x.ch] + '</td><td><span class="a7-st s' + x.st + '">' + T.st[x.st] + "</span></td></tr>"
      : "<tr><td>" + ago(x.day) + '</td><td><span class="a7-av">' + x.name[0] + "</span>" + x.name + "</td><td>" + T.pk[x.pk][0] + "</td><td>" + T.loc[x.loc] + '</td><td><i class="cd" style="background:' + COLS[x.ch] + '"></i>' + T.ch[x.ch] + "</td><td>" + kr1(x.v) + "</td></tr>"; }).join("");
    var foot = kind === "bk" ? '<tfoot><tr><td colspan="5">' + T.total + "</td><td>" + kr1(f.reduce(function(a, x){ return a + x.v; }, 0)) + "</td></tr></tfoot>" : "";
    return '<div class="d6a-card a7-list">' + head + '<table class="d6a-t"><thead>' + th + "</thead><tbody>" + tb + "</tbody>" + foot + "</table></div>";
  }
  function render(keep){
    var r = calc();
    $$("[data-atab]", root).forEach(function(b){ b.setAttribute("aria-selected", String(+b.getAttribute("data-atab") === S.tab)); });
    var y = av.parentNode ? av.closest(".ov25__app") : null, sy = y ? y.scrollTop : 0;
    av.innerHTML = S.tab === 0 ? overview(r) : S.tab === 1 ? channels(r) : list(S.tab === 2 ? "enq" : "bk", r);
    if (S.tab === 0) bindChart(r); if (S.tab === 1) bindCurves();
    if (y) { if (keep) y.scrollTop = sy; else y.scrollTop = 0; }
    root.setAttribute("data-enq", Math.round(r.E));
  }
  function refreshAlloc(){
    /* sliders stay in place while dragging: only the numbers and texts around them are rebuilt */
    var r = calc(), wrap = $(".d6a-row--b", av); if (!wrap) return render(true);
    var tmp = doc.createElement("div"); tmp.innerHTML = allocHTML(r);
    var nb = tmp.firstChild;
    $("[data-ob]", wrap).textContent = kr(S.b);
    [0, 1, 2].forEach(function(i){ $('[data-os="' + i + '"]', wrap).textContent = S.sh[i] + " %"; var si = $('[data-adsh="' + i + '"]', wrap); if (+si.value !== S.sh[i]) si.value = S.sh[i]; $$(".sg", wrap)[i].textContent = $$(".sg", nb)[i].textContent; });
    $(".d6a-out", wrap).innerHTML = $(".d6a-out", nb).innerHTML; $(".a7-gain", wrap).outerHTML = $(".a7-gain", nb).outerHTML; $(".d6a-why", wrap).innerHTML = $(".d6a-why", nb).innerHTML;
    var ks = $(".d6a-ks", av); if (ks) { var t2 = doc.createElement("div"); t2.innerHTML = overview(r); $(".d6a-ks", av).innerHTML = $(".d6a-ks", t2).innerHTML; $(".a7-mix", av).innerHTML = $(".a7-mix", t2).innerHTML; $(".d6a-t", av).innerHTML = $(".d6a-t", t2).innerHTML; $(".a7-main", av).outerHTML = $(".a7-main", t2).outerHTML; bindChart(r); }
    root.setAttribute("data-enq", Math.round(r.E));
  }
  function balance(i, v){ var rest = 100 - v, o = [0, 1, 2].filter(function(k){ return k !== i; }), tot = S.sh[o[0]] + S.sh[o[1]];
    S.sh[i] = v; if (tot === 0) { S.sh[o[0]] = Math.round(rest / 2); S.sh[o[1]] = rest - S.sh[o[0]]; } else { S.sh[o[0]] = Math.round(rest * S.sh[o[0]] / tot); S.sh[o[1]] = rest - S.sh[o[0]]; } }
  root.addEventListener("input", function(e){
    var t = e.target;
    if (t.hasAttribute("data-adb")) { S.b = +t.value; if (S.auto) S.sh = optimise(); }
    else if (t.hasAttribute("data-adsh")) { balance(+t.getAttribute("data-adsh"), +t.value); S.auto = false; var ac = $("[data-auto]", root); if (ac) ac.checked = false; }
    else return;
    refreshAlloc();
  });
  root.addEventListener("change", function(e){ if (e.target.hasAttribute("data-auto")) { S.auto = e.target.checked; if (S.auto) S.sh = optimise(); refreshAlloc(); } });
  root.addEventListener("click", function(e){
    var b = e.target.closest("button,tr[data-chan]"); if (!b || !root.contains(b)) return;
    if (b.hasAttribute("data-atab")) { S.tab = +b.getAttribute("data-atab"); render(); }
    else if (b.hasAttribute("data-tile")) { var i = +b.getAttribute("data-tile"), t0 = S.tab; if (i === 2) { S.tab = 2; S.flt = -1; } else if (i === 3 || i === 4) { S.tab = 3; S.flt = -1; } else S.metric = i; render(S.tab === t0); }
    else if (b.hasAttribute("data-per")) { S.per = b.getAttribute("data-per"); render(true); }
    else if (b.hasAttribute("data-chan")) { S.hl = +b.getAttribute("data-chan"); S.tab = 1; render(); }
    else if (b.hasAttribute("data-flt")) { S.flt = +b.getAttribute("data-flt"); render(true); }
    else if (b.hasAttribute("data-adopt")) { S.prev = S.sh.slice(); S.sh = optimise(); S.auto = true; render(true); }
    else if (b.hasAttribute("data-adreset")) { fresh(); render(); }
  });
  render();
  var step = 0;
  return {
    reset: function(){ fresh(); render(); },
    enq: function(){ return calc().E; },
    auto: function(L){ var s = step % 5; if (s === 0) { fresh(); render(); } else if (s === 1) { S.metric = 0; S.per = "w"; render(); } else if (s === 2) { S.prev = S.sh.slice(); S.sh = optimise(); S.auto = true; render(); } else if (s === 3) { S.tab = 2; render(); } else { S.tab = 0; S.b = 60000; S.sh = optimise(); render(); } step++; return L ? L[Math.min(s, L.length - 1)] : ""; }
  };
}

window.AMG26 = { plan: plan, web: web, ads: ads };
})();
