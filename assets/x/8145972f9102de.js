
/* v22 behaviour layer. Native scrolling only; nothing here sends data anywhere. */
(function(){
  var reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function ss(k, v){ try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function activePage(){ return $(".lang-root:not([hidden]) .pv-page:not([hidden])"); }
  function navH(){ var n = $(".lang-root:not([hidden]) .nav"); return (n && n.offsetHeight) || 0; }

  /* ---------------- 1. calculators: one shared state per tab (currency + inputs) */
  var CK = "amg-calc-v22", applying = false;
  function snap(calc){
    var o = {}, b = $('[data-cur][aria-pressed="true"]', calc);
    if (b) o.cur = b.getAttribute("data-cur");
    $$('input[type=range]', calc).forEach(function(i){ o[i.dataset.key] = Number(i.value); });
    var prev = {}; try { prev = JSON.parse(ss(CK) || "{}") || {}; } catch (e) { prev = {}; }
    for (var k in o) prev[k] = o[k];
    ss(CK, JSON.stringify(prev));
  }
  function apply(calc){
    var st; try { st = JSON.parse(ss(CK) || "null"); } catch (e) { st = null; }
    if (!st) return;
    applying = true;
    if (st.cur) { var b = $('[data-cur="' + st.cur + '"]', calc); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }
    var rs = $$('input[type=range]', calc);
    rs.forEach(function(i){ if (st[i.dataset.key] !== undefined && st[i.dataset.key] !== null) i.value = st[i.dataset.key]; });
    if (rs[0]) rs[0].dispatchEvent(new Event("input", { bubbles: true }));
    applying = false;
  }
  document.addEventListener("input", function(ev){ if (applying) return; var c = ev.target.closest && ev.target.closest("[data-calc]"); if (c && ev.target.type === "range") snap(c); });
  document.addEventListener("click", function(ev){
    if (applying) return;
    var t = ev.target.closest && ev.target.closest("[data-cur],[data-calc-reset]"); if (!t) return;
    var c = t.closest("[data-calc]"); if (!c) return;
    window.setTimeout(function(){ snap(c); }, 0);
  });
  function applyAll(){ $$("[data-calc]").forEach(apply); }

  /* ---------------- 2. statement -> calculator transition (IntersectionObserver + transforms) */
  var trans = [], traf = null;
  function tpaint(){
    traf = null;
    var wide = window.matchMedia("(min-width: 48rem)").matches, vh = window.innerHeight;
    trans.forEach(function(t){
      if (!t._on) return;
      var st = $(".h22-st", t), c = $(".h22-calc", t); if (!st || !c) return;
      var r = st.getBoundingClientRect(), rc = c.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      var q = Math.min(1, Math.max(0, (vh - rc.top) / (vh * 0.65)));
      if (wide) t.style.setProperty("--p", p.toFixed(3)); else t.style.setProperty("--p", "0");
      t.style.setProperty("--q", q.toFixed(3));
    });
  }
  function tkick(){ if (!traf) traf = requestAnimationFrame(tpaint); }
  function initTrans(){
    if (reduce || !("IntersectionObserver" in window)) return;
    $$("[data-trans]").forEach(function(t){
      if (t._w) return; t._w = 1; t.classList.add("is-live");
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ t._on = e.isIntersecting; if (t._on) tkick(); }); }, { rootMargin: "10% 0px" });
      io.observe(t); trans.push(t);
    });
  }
  window.addEventListener("scroll", tkick, { passive: true });
  window.addEventListener("resize", tkick, { passive: true });

  /* ---------------- 3. one-time reveals */
  function initReveal(){
    var els = $$("[data-reveal]:not(.is-in)");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function(e){ e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { threshold: 0.35 });
    els.forEach(function(e){ io.observe(e); });
  }

  /* ---------------- 4. diagnostic v2 */
  var DXK = "amg-dx-v22";
  function initDx(sec){
    if (sec._dx) return; sec._dx = 1;
    var cfg = JSON.parse($(".dx-cfg", sec).textContent), R = cfg.r, en = cfg.lang === "en";
    var NF = new Intl.NumberFormat(en ? "en-GB" : "nb-NO");
    var steps = $$("[data-dxstep]", sec), segs = $$("[data-seg]", sec);
    var nav = $("[data-dxnav]", sec), of = $("[data-dxof]", sec);
    var start = $("[data-dxnext]", sec), next = $("[data-dxnext2]", sec), back = $("[data-dxback]", sec);
    var e1 = $("[data-dxerr]", sec), e2 = $("[data-dxerr2]", sec), explore = $("[data-dxexplore]", sec);
    var ARW = (start.querySelector("svg") || { outerHTML: "" }).outerHTML;
    var cur = 0;
    function barH(){ var b = $("[data-dxbar]", sec); return b ? b.offsetHeight : 0; }
    function scrollTo(el){ var y = el.getBoundingClientRect().top + window.pageYOffset - navH() - barH() - 20; window.scrollTo({ top: Math.max(0, y), behavior: "instant" }); }
    function go(i, scroll){
      cur = i;
      steps.forEach(function(s, j){ s.hidden = j !== i; });
      segs.forEach(function(s, j){ s.setAttribute("data-state", j < i ? "past" : (j === i ? "on" : "future")); var sb = s.querySelector("button") || s; if (j === i) sb.setAttribute("aria-current", "step"); else sb.removeAttribute("aria-current"); });
      var pr = $(".dx-prog", sec); if (pr) pr.style.setProperty("--n", i);
      steps[i].classList.remove("is-enter"); void steps[i].offsetWidth; steps[i].classList.add("is-enter");
      of.textContent = cfg.of.replace("{n}", i + 1);
      nav.hidden = i === 0; next.hidden = i === 3;
      next.innerHTML = (i === 2 ? cfg.see : cfg.next) + ARW;
      e1.hidden = true; e2.hidden = true;
      if (i === 3) render();
      if (scroll) { var h = $(".dx-h", steps[i]); scrollTo(i === 3 ? steps[i] : h); h.focus({ preventScroll: true }); }
    }
    function val(k){ var c = $('fieldset[data-q="' + k + '"] input:checked', sec); return c ? Number(c.value) : null; }
    function answers(){ var a = {}; Object.keys(cfg.questions).forEach(function(k){ a[k] = val(k); }); return a; }
    function focusKey(){ var c = $('fieldset[data-q="focus"] input:checked', sec); return c ? c.value : null; }
    function validate(i){
      if (i === 0) {
        if (focusKey()) return true;
        e1.textContent = cfg.err1; e1.hidden = false;
        var f = $('fieldset[data-q="focus"] input', sec); scrollTo($('fieldset[data-q="focus"]', sec)); f.focus({ preventScroll: true });
        return false;
      }
      if (i === 2) {
        var miss = [];
        cfg.fast.forEach(function(k, n){ var fs = $('fieldset[data-q="' + k + '"]', sec); var ok = val(k) !== null; fs.classList.toggle("is-miss", !ok); if (ok) fs.removeAttribute("aria-invalid"); else { fs.setAttribute("aria-invalid", "true"); miss.push(n + 1); } });
        if (!miss.length) return true;
        e2.textContent = cfg.err3.replace("{n}", miss.length).replace("{list}", miss.join(", ")); e2.hidden = false;
        var first = $('fieldset[data-q="' + cfg.fast[miss[0] - 1] + '"]', sec);
        scrollTo(first); $("input", first).focus({ preventScroll: true });
        return false;
      }
      return true;
    }
    sec.addEventListener("change", function(ev){
      var fs = ev.target.closest("fieldset");
      if (fs && fs.classList.contains("is-miss")) { fs.classList.remove("is-miss"); fs.removeAttribute("aria-invalid"); }
      if (fs && fs.getAttribute("data-q") === "focus") {
        e1.hidden = true;
        explore.hidden = false; explore.href = ev.target.getAttribute("data-explore"); explore.textContent = ev.target.getAttribute("data-explore-label");
      }
    });
    start.addEventListener("click", function(){ if (validate(0)) go(1, true); });
    next.addEventListener("click", function(){ if (validate(cur)) go(Math.min(3, cur + 1), true); });
    back.addEventListener("click", function(){ go(Math.max(0, cur - 1), true); });

    /* scoring v2 (documented in the report): friction = mean of answered items x 7 against the v1 bands;
       suitability = the v1 decision tree, evaluated for every possible answer to unanswered optional questions. */
    var FORDER = ["systems", "reentry", "approvals", "keyperson", "exceptions", "reporting", "scaling"];
    function friction(a){
      var ks = FORDER.filter(function(k){ return a[k] !== null; });
      if (!ks.length) return null;
      var sum = 0; ks.forEach(function(k){ sum += a[k]; });
      var eq = sum / ks.length * 7;
      var b = eq < 6.5 ? 0 : (eq < 13.5 ? 1 : 2), band = cfg.friction.bands[b];
      var top = null; ks.forEach(function(k){ if (a[k] > 0 && (top === null || a[k] > a[top])) top = k; });
      return { n: ks.length, eq: eq, band: band, top: top };
    }
    function tree(a){
      if (a.judgement === 0 && a.volume <= 1) return "human_led";
      if (a.structured === 2 && a.rules === 2 && a.access >= 1 && a.identifiable >= 1) return "conventional";
      if (a.measurable >= 1 && a.identifiable >= 1 && a.volume >= 1 && (a.structured < 2 || a.rules < 2)) return "ai_assisted";
      if (a.rules <= 1 && a.structured <= 1) return "process_first";
      return "assess";
    }
    function suit(a){
      var unk = ["measurable", "access"].filter(function(k){ return a[k] === null; });
      var combos = [{}];
      unk.forEach(function(k){ var n = []; combos.forEach(function(c){ [0, 1, 2].forEach(function(v){ var d = {}; for (var x in c) d[x] = c[x]; d[k] = v; n.push(d); }); }); combos = n; });
      var outs = {};
      combos.forEach(function(c){ var d = {}; for (var x in a) d[x] = a[x]; for (var y in c) d[y] = c[y]; outs[tree(d)] = 1; });
      var neu = {}; for (var z in a) neu[z] = a[z]; unk.forEach(function(k){ neu[k] = 1; });
      var key = tree(neu);
      return { key: key, alts: Object.keys(outs).filter(function(k){ return k !== key; }) };
    }
    function cost(){
      var calc = $("[data-calc]", sec), v = {};
      $$('input[type=range]', calc).forEach(function(i){ v[i.dataset.key] = Number(i.value); });
      var b = $('[data-cur][aria-pressed="true"]', calc), cu = b ? b.getAttribute("data-cur") : "NOK";
      var weeks = v.weeks || 46, rules = v.rules / 100, rework = v.rework / 100, growth = v.growth / 100;
      var hours = v.people * v.hours * weeks, c = hours * v.rate, fte = hours / (37.5 * weeks);
      var share = function(f){ return Math.min(0.8, rules * f + rework * 0.4); };
      var low = hours * share(0.35), high = hours * share(0.65), three = 0;
      for (var y = 0; y < 3; y++) three += c * Math.pow(1 + growth, y);
      return { v: v, cur: cu, hours: hours, cost: c, fte: fte, low: low, high: high, three: three, weeks: weeks, rules: v.rules, rework: v.rework, growth: v.growth };
    }
    function r50(x){ return Math.round(x / 50) * 50; }
    function rd(x){ return x < 100 ? Math.round(x / 10) * 10 : r50(x); }
    function M(x, cu){ return window.amgFmt.money(x, cu, en); }
    function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    var lastText = "";
    function render(){
      var a = answers(), fk = focusKey(), c = cost(), fr = friction(a), su = suit(a);
      var res = cfg.suitability.results[su.key];
      var answered = Object.keys(a).filter(function(k){ return a[k] !== null; }).length;
      var unans = Object.keys(a).filter(function(k){ return a[k] === null; }).map(function(k){ return cfg.questions[k][0]; });
      var conf = answered >= 14 ? 2 : (answered >= 10 ? 1 : 0);
      var d = new Date(), ds = d.toLocaleDateString(en ? "en-GB" : "nb-NO", { day: "numeric", month: "long", year: "numeric" });
      var hu = en ? " hours" : " timer";
      var A = [[R.a[0], NF.format(c.v.people)], [R.a[1], NF.format(c.v.hours)], [R.a[2], window.amgFmt.rate(c.v.rate, c.cur, en)], [R.a[3], NF.format(c.weeks)],
               [R.a[4], c.rules + " %"], [R.a[5], c.rework + " %"], [R.a[6], c.growth + " %"], [R.a[7], c.cur]];
      var B = [[R.b[0], NF.format(Math.round(c.hours)) + hu], [R.b[1], M(c.cost, c.cur)], [R.b[2], NF.format(Number(c.fte.toFixed(1)))]];
      var S = [[R.s[0], NF.format(rd(c.low)) + "–" + NF.format(rd(c.high)) + hu], [R.s[1], M(c.low * c.v.rate, c.cur) + "–" + M(c.high * c.v.rate, c.cur)], [R.s[2], M(c.three, c.cur)]];
      var acts = [cfg.friction.measureFirst, R.act_suit[su.key]];
      if (fr && fr.top && R.act_src[fr.top]) acts.push(R.act_src[fr.top]);
      var risks = R.risks.slice(0, 3).concat([R.risks[3].replace("{u}", unans.length ? unans.length : "0")]);
      var alts = su.alts.map(function(k){ return cfg.suitability.results[k][0]; }).join(", ");
      function rows(list){ return '<dl class="dxr-dl">' + list.map(function(p){ return "<div><dt>" + esc(p[0]) + "</dt><dd>" + esc(p[1]) + "</dd></div>"; }).join("") + "</dl>"; }
      function sec2(n, title, body){ return '<section class="dxr-s"><h3><span>' + (n < 10 ? "0" + n : n) + "</span>" + esc(title) + "</h3>" + body + "</section>"; }
      var appx = Object.keys(cfg.questions).map(function(k){ var q = cfg.questions[k], v = a[k], i = v === null ? -1 : q[2].indexOf(v); return [q[0], i < 0 ? R.unans : q[1][i]]; });
      var html = '<header class="dxr-h"><p class="h22-k">' + esc(R.title) + '</p><h2 class="h22-h2">' + esc(res[0]) + '</h2><p class="dxr-made">' + esc(R.made.replace("{d}", ds)) + " " + esc(R.ver) + "</p></header>" +
        sec2(1, R.sec[0], rows([[R.focus, fk ? cfg.focus[fk] : R.none]])) +
        sec2(2, R.sec[1], rows(A)) +
        sec2(3, R.sec[2], '<div class="dxr-big">' + B.map(function(p){ return "<p><span>" + esc(p[0]) + "</span><b>" + esc(p[1]) + "</b></p>"; }).join("") + "</div>") +
        sec2(4, R.sec[3], '<div class="dxr-big dxr-big--v">' + S.map(function(p){ return "<p><span>" + esc(p[0]) + "</span><b>" + esc(p[1]) + "</b></p>"; }).join("") + "</div>") +
        sec2(5, R.sec[4], (fr ? '<p class="dxr-band" data-band="' + fr.band[0] + '"><b>' + esc(fr.band[3]) + "</b> " + esc(R.basis.replace("{a}", fr.n)) + "</p><p>" + esc(fr.band[4]) + "</p>" +
              (fr.top ? rows([[R.source, cfg.friction.sources[fr.top]]]) : "") : "") +
              rows([[R.conf, R.confv[conf]]]) + '<p class="dxr-note">' + esc(R.confx.replace("{a}", answered)) + "</p>") +
        sec2(6, R.sec[5], '<p class="dxr-lead"><b>' + esc(res[0]) + "</b></p><p>" + esc(res[1]) + '</p><p class="dxr-note">' + esc(su.alts.length ? R.prelim.replace("{alt}", alts) : R.definite) + "</p>") +
        sec2(7, R.sec[6], '<ol class="dxr-acts">' + acts.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>") +
        sec2(8, R.sec[7], '<ul class="dxr-risk">' + risks.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") +
        sec2(9, R.sec[8], '<details class="dxr-ap"><summary>' + esc(R.sec[8]) + "</summary>" + rows(appx) + "</details>") +
        '<div class="dxr-actions"><button type="button" class="xbtn" data-dxcopy>' + esc(R.copy) + '</button><button type="button" class="h22-tlb" data-dxprint>' + esc(R.print) + '</button>' +
        '<a class="h22-tlb" href="' + R.book_h + '" data-dxtake>' + esc(R.take) + '</a><button type="button" class="h22-tlb" data-dxrestart>' + esc(R.restart) + '</button><p class="dxr-st" role="status" data-dxstatus></p></div>';
      $("[data-dxreport]", sec).innerHTML = html;
      var L = [R.title.toUpperCase(), R.made.replace("{d}", ds) + " " + R.ver, ""];
      function block(t, list){ L.push(t); list.forEach(function(p){ L.push("  " + p[0] + ": " + p[1]); }); L.push(""); }
      block(R.sec[0], [[R.focus, fk ? cfg.focus[fk] : R.none]]); block(R.sec[1], A); block(R.sec[2], B); block(R.sec[3], S);
      block(R.sec[4], (fr ? [[fr.band[3], R.basis.replace("{a}", fr.n)]].concat(fr.top ? [[R.source, cfg.friction.sources[fr.top]]] : []) : []).concat([[R.conf, R.confv[conf]]]));
      block(R.sec[5], [[res[0], su.alts.length ? R.prelim.replace("{alt}", alts) : R.definite]]);
      L.push(R.sec[6]); acts.forEach(function(x, i){ L.push("  " + (i + 1) + ". " + x); }); L.push("");
      L.push(R.sec[7]); risks.forEach(function(x){ L.push("  - " + x); }); L.push("");
      block(R.sec[8], appx);
      lastText = L.join("\n");
    }
    sec.addEventListener("click", function(ev){
      var t = ev.target.closest("[data-dxcopy],[data-dxprint],[data-dxtake],[data-dxrestart]"); if (!t) return;
      var st = $("[data-dxstatus]", sec);
      if (t.hasAttribute("data-dxcopy")) {
        var ok = function(){ st.textContent = R.copied; }, no = function(){ st.textContent = R.copyfail; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastText).then(ok, no); else no();
      } else if (t.hasAttribute("data-dxprint")) {
        document.documentElement.classList.add("dx-printing");
        window.print();
        window.setTimeout(function(){ document.documentElement.classList.remove("dx-printing"); }, 600);
      } else if (t.hasAttribute("data-dxtake")) {
        ss(DXK, JSON.stringify({ lang: cfg.lang, text: lastText, made: Date.now() }));
      } else if (t.hasAttribute("data-dxrestart")) {
        $$("input[type=radio]", sec).forEach(function(r){ r.checked = false; });
        $$(".is-miss", sec).forEach(function(f){ f.classList.remove("is-miss"); f.removeAttribute("aria-invalid"); });
        explore.hidden = true; go(0, true);
      }
    });
    go(0, false);
    sec._dxRender = render;
  }

  /* ---------------- 5. contact page bridge: shows a summary the visitor chose to bring, and only that */
  function initBridge(){
    var raw = ss(DXK), d = null; try { d = JSON.parse(raw || "null"); } catch (e) { d = null; }
    $$("[data-dxbridge]").forEach(function(b){
      if (!d || !d.text) { b.hidden = true; return; }
      b.hidden = false; $("[data-dxtext]", b).textContent = d.text;
      if (b._w) return; b._w = 1;
      b.addEventListener("click", function(ev){
        var t = ev.target.closest("[data-bcopy],[data-bdl],[data-bmail],[data-bclear]"); if (!t) return;
        var st = $("[data-bstatus]", b), txt = $("[data-dxtext]", b).textContent;
        var copy = function(after){ if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ st.textContent = b.getAttribute("data-ok"); if (after) after(); }, function(){ st.textContent = b.getAttribute("data-fail"); if (after) after(); }); else { st.textContent = b.getAttribute("data-fail"); if (after) after(); } };
        if (t.hasAttribute("data-bcopy")) copy();
        else if (t.hasAttribute("data-bdl")) {
          var blob = new Blob([txt], { type: "text/plain;charset=utf-8" }), u = URL.createObjectURL(blob), a = document.createElement("a");
          a.href = u; a.download = t.getAttribute("data-bdl"); document.body.appendChild(a); a.click(); a.remove();
          window.setTimeout(function(){ URL.revokeObjectURL(u); }, 1000);
        } else if (t.hasAttribute("data-bmail")) {
          ev.preventDefault();
          var href = t.getAttribute("href");
          copy(function(){ window.location.href = href; });
        } else if (t.hasAttribute("data-bclear")) { ss(DXK, null); $$("[data-dxbridge]").forEach(function(x){ x.hidden = true; }); }
      });
    });
  }

  /* ---------------- 6. drawers: return focus to the control that opened them */
  var opener = null;
  document.addEventListener("click", function(ev){ var o = ev.target.closest && ev.target.closest("[data-work],[data-lab-open],[data-org]"); if (o) opener = o; }, true);
  function restore(){ window.setTimeout(function(){ if (opener && !$('.drawer[data-open="true"]')) { opener.focus(); opener = null; } }, 30); }
  document.addEventListener("click", function(ev){ if (ev.target.closest && ev.target.closest("[data-drawer-close]")) restore(); });
  document.addEventListener("keydown", function(ev){ if (ev.key === "Escape") restore(); });

  function boot(){ applyAll(); initTrans(); initReveal(); $$("[data-dx]").forEach(initDx); initBridge(); tkick(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  document.addEventListener("amg:route", function(){ window.setTimeout(boot, 0); });
})();
