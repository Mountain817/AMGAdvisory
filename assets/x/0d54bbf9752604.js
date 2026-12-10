
(function(){
  var reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return [].slice.call((r || document).querySelectorAll(s)); }
  function page(){ return $(".lang-root:not([hidden]) .pv-page:not([hidden])"); }
  function navH(){ var n = $(".lang-root:not([hidden]) .nav"); return (n && n.offsetHeight) || 0; }

  /* ---------- hero network: pause when off screen */
  function initNet(){
    if (!("IntersectionObserver" in window)) return;
    $$(".h24-net, .hv24").forEach(function(n){
      if (n._io) return; n._io = 1;
      new IntersectionObserver(function(es){ es.forEach(function(e){ n.classList.toggle("is-off", !e.isIntersecting); }); }).observe(n);
    });
  }

  /* ---------- hero recedes as the band takes over (desktop, motion allowed) */
  var heroes = [], hraf = null;
  function hpaint(){
    hraf = null;
    var wide = window.matchMedia("(min-width: 56rem)").matches;
    heroes.forEach(function(h){
      if (!h.offsetParent) return;
      var r = h.getBoundingClientRect(), p = wide ? Math.min(1, Math.max(0, -r.top / (r.height * 0.75))) : 0;
      h.style.setProperty("--hp", p.toFixed(3));
    });
  }
  function hkick(){ if (!hraf) hraf = requestAnimationFrame(hpaint); }
  function initHero(){
    if (reduce) return;
    $$(".h22-hero").forEach(function(h){ if (h._h) return; h._h = 1; h.classList.add("is-hand"); heroes.push(h); });
    hkick();
  }
  window.addEventListener("scroll", hkick, { passive: true });
  window.addEventListener("resize", hkick, { passive: true });

  /* ---------- Work index: hover, focus or select updates the preview; click opens the demo */
  function initWorkIndex(){
    $$("[data-wkindex]").forEach(function(ix){
      if (ix._w) return; ix._w = 1;
      var btns = $$("[data-wkix]", ix), pvs = $$("[data-wkpv]", ix), lastPtr = "mouse", wasSel = null;
      function sel(i){
        btns.forEach(function(b, k){ b.setAttribute("aria-pressed", String(k === i)); });
        pvs.forEach(function(p, k){ var on = k === i; if (on && p.hidden) { p.hidden = false; p.classList.remove("is-in"); void p.offsetWidth; p.classList.add("is-in"); } else if (!on) p.hidden = true; });
        $$("[data-demo-preview]", pvs[i]).forEach(function(d){ if (window.amgFitPreview) window.amgFitPreview(d); });
      }
      btns.forEach(function(b, i){
        b.addEventListener("pointerdown", function(ev){ lastPtr = ev.pointerType || "mouse"; wasSel = b.getAttribute("aria-pressed") === "true"; });
        b.addEventListener("mouseenter", function(){ sel(i); });
        b.addEventListener("focus", function(){ sel(i); });
        b.addEventListener("click", function(){
          var touch = lastPtr === "touch" && wasSel !== null, already = touch ? wasSel : true;
          lastPtr = "mouse"; wasSel = null;
          sel(i);
          if (touch && !already) {      /* first tap only selects on touch; keyboard and mouse open directly */
            var fr = pvs[i].getBoundingClientRect();
            if (fr.top > window.innerHeight - 120) pvs[i].scrollIntoView({ block: "nearest", behavior: reduce ? "instant" : "smooth" });
            return;
          }
          var a = $("a.xbtn", pvs[i]); if (a) a.click();
        });
      });
    });
  }

  /* ---------- Services: marquee terms open the closest service */
  function initMarquee(){
    $$("[data-capgo]").forEach(function(b){
      if (b._c) return; b._c = 1;
      b.addEventListener("click", function(){
        var key = b.getAttribute("data-capgo"), pg = b.closest(".pv-page") || document;
        var tab = $('[data-svc="' + key + '"]', pg); if (!tab) return;
        tab.click();
        var sel = $(".svcsel", pg) || tab, y = sel.getBoundingClientRect().top + window.pageYOffset - navH() - 16;
        window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "instant" : "smooth" });
        $$("[data-capgo]", pg).forEach(function(x){ x.classList.toggle("is-on", x.getAttribute("data-capgo") === key && x.textContent === b.textContent); });
        window.setTimeout(function(){ tab.focus({ preventScroll: true }); }, reduce ? 0 : 450);
      });
    });
  }

  /* ---------- flow nodes explain themselves on hover, focus or tap */
  function initTips(){
    $$("[data-tipfig]").forEach(function(fig){
      if (fig._t) return; fig._t = 1;
      var out = $("[data-tipout]", fig);
      function show(n){
        $$(".fx-node.is-on", fig).forEach(function(x){ x.classList.remove("is-on"); });
        if (!n) { if (out) { out.innerHTML = out.getAttribute("data-default"); out.classList.remove("is-on"); } return; }
        n.classList.add("is-on");
        if (out) { out.innerHTML = "<b>" + n.getAttribute("data-tipt") + "</b> " + n.getAttribute("data-tip"); out.classList.add("is-on"); }
      }
      fig.addEventListener("mouseover", function(ev){ var n = ev.target.closest(".fx-node"); if (n) show(n); });
      fig.addEventListener("focusin", function(ev){ var n = ev.target.closest(".fx-node"); if (n) show(n); });
      fig.addEventListener("click", function(ev){ var n = ev.target.closest(".fx-node"); if (n) show(n); });
      fig.addEventListener("keydown", function(ev){ var n = ev.target.closest(".fx-node"); if (n && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); show(n); } });
      fig.addEventListener("mouseleave", function(){ show(null); });
    });
  }

  /* ---------- service journey: stage stepper inside the phone (Today / After share one control) */
  function initJourney(){
    $$("[data-sj]").forEach(function(fig){
      if (fig._sj) return; fig._sj = 1;
      function view(){ return fig.getAttribute("data-state") === "after" ? "after" : "before"; }
      function set(i){
        var v = view(), st = $$('[data-sjv="' + v + '"] [data-sjs]', fig), n = st.length;
        i = Math.max(0, Math.min(n - 1, i));
        fig.setAttribute("data-step-" + v, i);
        st.forEach(function(s, k){ s.hidden = k !== i; if (k === i) { s.classList.remove("is-in"); void s.offsetWidth; s.classList.add("is-in"); } });
        var box = $('[data-sjv="' + v + '"]', fig);
        $$("[data-sjdot]", box).forEach(function(d, k){ d.setAttribute("aria-current", k === i ? "step" : "false"); d.classList.toggle("is-done", k < i); });
        var prev = $("[data-sjprev]", box), next = $("[data-sjnext]", box);
        prev.disabled = i === 0; next.disabled = i === n - 1;
        $("[data-sjcount]", box).textContent = (i + 1) + " / " + n;
      }
      fig.addEventListener("click", function(ev){
        var t = ev.target.closest("button"); if (!t) return;
        var v = view(), i = Number(fig.getAttribute("data-step-" + v) || 0);
        if (t.hasAttribute("data-sjprev")) set(i - 1);
        else if (t.hasAttribute("data-sjnext")) set(i + 1);
        else if (t.hasAttribute("data-sjdot")) set(Number(t.getAttribute("data-sjdot")));
        else if (t.hasAttribute("data-dg-set")) window.setTimeout(function(){ set(Number(fig.getAttribute("data-step-" + view()) || 0)); }, 0);
      });
      fig.addEventListener("keydown", function(ev){
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        if (!ev.target.closest("[data-sjnav]")) return;
        var v = view(), i = Number(fig.getAttribute("data-step-" + v) || 0);
        set(i + (ev.key === "ArrowRight" ? 1 : -1)); ev.preventDefault();
      });
      fig.setAttribute("data-step-after", 0); set(0);
      fig.setAttribute("data-state", "after"); set(0); fig.setAttribute("data-state", "before"); set(0);
    });
  }

  /* ---------- sprint: a soft light follows the pointer, steps light up in sequence */
  function initSprint(){
    $$(".s22-sp").forEach(function(sp){
      if (sp._s) return; sp._s = 1;
      if (!reduce) sp.addEventListener("pointermove", function(ev){ var r = sp.getBoundingClientRect(); sp.style.setProperty("--mx", (ev.clientX - r.left) + "px"); sp.style.setProperty("--my", (ev.clientY - r.top) + "px"); sp.classList.add("is-lit"); });
      sp.addEventListener("pointerleave", function(){ sp.classList.remove("is-lit"); });
      $$(".s22-sp__l li", sp).forEach(function(li){ li.addEventListener("mouseenter", function(){ sp.setAttribute("data-step", [].indexOf.call(li.parentNode.children, li)); }); });
    });
  }

  /* ---------- route transition: a short brand line, never blocking */
  var bar = null, t0 = Date.now();
  function routeLine(){
    if (Date.now() - t0 < 600) return;
    if (reduce) return;
    if (!bar) { bar = document.createElement("div"); bar.className = "rt24"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar); }
    bar.classList.remove("is-run"); void bar.offsetWidth; bar.classList.add("is-run");
    var pg = page(); if (pg) { pg.classList.remove("rt24-in"); void pg.offsetWidth; pg.classList.add("rt24-in"); }
  }

  /* ---------- about: shared work in the collaboration grid lights up when it enters view */
  function initCollab(){
    $$("[data-cg24]").forEach(function(g){
      if (g._g) return; g._g = 1;
      if (reduce || !("IntersectionObserver" in window)) { g.classList.add("is-in"); return; }
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { g.classList.add("is-in"); io.disconnect(); } }); }, { threshold: .35 });
      io.observe(g);
    });
  }

  function boot(){ initCollab(); initNet(); initHero(); initWorkIndex(); initMarquee(); initTips(); initJourney(); initSprint(); hkick(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  document.addEventListener("amg:route", function(){
    if (Date.now() - t0 > 600) { var d = document.documentElement; if (d.classList.contains("amg-intro")) { d.classList.remove("amg-intro"); d.classList.add("amg-intro-done"); } }
    routeLine(); window.setTimeout(boot, 0);
  });
})();
