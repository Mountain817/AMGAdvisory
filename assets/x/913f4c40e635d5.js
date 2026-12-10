
/* Ruting for enkeltfilbygget.
   Produksjonslenkene er rotrelative (/tjenester/, /en/services/ ...). Når filen
   kjører over http(s) brukes History API, slik at adressefeltet viser den
   virkelige ruten og Tilbake/Fram oppfører seg normalt. Over file:// finnes
   ingen server, og vi faller stille tilbake til hash. Ingen utviklerkontroll
   vises noen gang. */
(function(){
  var canPush = location.protocol === 'http:' || location.protocol === 'https:';

  function routeOf(path){
    path = (path || '/').split('#')[0].split('?')[0];
    if (path.indexOf('/en/') === 0 || path === '/en') {
      return { lang: 'en', path: path.replace(/^\/en/, '') || '/' };
    }
    return { lang: 'no', path: path || '/' };
  }

  function fromHash(){
    var h = location.hash.replace(/^#/, '');
    if (!h) return null;
    var frag = '';
    var cut = h.indexOf('#');
    if (cut > -1) { frag = h.slice(cut + 1); h = h.slice(0, cut); }
    var m = h.match(/^(no|en)(\/.*)$/);
    if (m) return { lang: m[1], path: m[2], frag: frag };
    return null;
  }

  function current(){
    var viaHash = fromHash();
    if (viaHash) return viaHash;
    var r = routeOf(canPush ? location.pathname : '/');
    r.frag = (location.hash || '').replace(/^#/, '');
    return r;
  }

  function anchorInto(root, frag){
    if (!frag) return;
    var el = root.querySelector('#' + CSS.escape(frag)) ||
             root.querySelector('#' + CSS.escape(frag + '-en'));
    if (!el) return;
    var nav = root.querySelector('.nav') || document.querySelector('.lang-root:not([hidden]) .nav');
    var y = el.getBoundingClientRect().top + window.pageYOffset - ((nav ? nav.offsetHeight : 0) + 24);
    window.scrollTo({ top: y, behavior: 'auto' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  /* Metadatablokken ligger rett over dette skriptet. Vakten er der fordi et
     manglende element her tidligere kastet en TypeError som drepte hele
     ruteren — og da ble ingen rute vist, altså en helt svart side. */
  var METAEL = document.getElementById('amg-route-meta');
  var META = { routes: {}, notFound: {}, base: '' };
  try { if (METAEL) META = JSON.parse(METAEL.textContent); }
  catch (err) { META = { routes: {}, notFound: {}, base: '' }; }

  /* Head-elementene finnes allerede; de oppdateres i stedet for å legges til
     på nytt, slik at ruteskifte ikke hoper opp duplikate meta-tagger. */
  function setMeta(path, notFoundLang){
    var r = META.routes ? META.routes[path] : null;
    var d = document;
    var set = function(sel, attr, val){
      var el = d.querySelector(sel);
      if (el && val != null) el.setAttribute(attr, val);
    };
    if (!r) {
      var nf = (META.notFound || {})[notFoundLang || 'no'];
      if (!nf) return;
      d.title = nf.doc_title;
      d.documentElement.setAttribute('lang', nf.lang);
      set('meta[name="description"]', 'content', nf.body);
      set('link[rel="canonical"]', 'href', META.base + path);
      set('meta[property="og:title"]', 'content', nf.doc_title);
      set('meta[property="og:description"]', 'content', nf.body);
      set('meta[property="og:url"]', 'content', META.base + path);
      set('meta[name="robots"]', 'content', 'noindex');
      return;
    }
    d.title = r.title;
    d.documentElement.setAttribute('lang', r.lang);
    set('meta[name="description"]', 'content', r.desc);
    set('link[rel="canonical"]', 'href', META.base + path);
    set('link[rel="alternate"][hreflang="nb-NO"]', 'href', META.base + r.no);
    set('link[rel="alternate"][hreflang="en-GB"]', 'href', META.base + r.en);
    set('link[rel="alternate"][hreflang="x-default"]', 'href', META.base + r.no);
    set('meta[property="og:title"]', 'content', r.title);
    set('meta[property="og:description"]', 'content', r.desc);
    set('meta[property="og:url"]', 'content', META.base + path);
    set('meta[property="og:locale"]', 'content', r.og);
    set('meta[property="og:locale:alternate"]', 'content', r.alt);
    set('meta[name="twitter:title"]', 'content', r.title);
    set('meta[name="twitter:description"]', 'content', r.desc);
    var rb = d.querySelector('meta[name="robots"]');
    if (rb) rb.setAttribute('content', 'index,follow');
  }

  function show(lang, path, frag, scroll){
    var publicPath = (lang === 'en' ? '/en' : '') + path;
    var known = !!document.getElementById('pv-' + lang + path);
    /* Ukjent rute: vis en merkevaresatt ikke-funnet-tilstand i riktig språk,
       behold adressen brukeren skrev, og la Tilbake virke som normalt. */
    if (!known) {
      [].forEach.call(document.querySelectorAll('.lang-root'), function(r){
        r.hidden = r.getAttribute('data-lang') !== lang;
      });
      [].forEach.call(document.querySelectorAll('.pv-page'), function(p){ p.hidden = true; });
      var nfp = document.getElementById('pv-' + lang + '/404/');
      if (nfp) nfp.hidden = false;
      [].forEach.call(document.querySelectorAll('.nav__links a, .menu a'), function(a){
        a.removeAttribute('aria-current');
      });
      setMeta(publicPath, lang);
      if (scroll !== false) window.scrollTo(0, 0);
      document.dispatchEvent(new CustomEvent('amg:route'));
      return;
    }
    [].forEach.call(document.querySelectorAll('.lang-root'), function(r){
      r.hidden = r.getAttribute('data-lang') !== lang;
    });
    var active = null;
    [].forEach.call(document.querySelectorAll('.pv-page'), function(p){
      var on = p.id === 'pv-' + lang + path;
      p.hidden = !on;
      if (on) active = p;
    });
    if (active){
      [].forEach.call(active.querySelectorAll('.rv, .kicker, [data-stagger]'), function(el){
        el.classList.add('in');
      });
      var skip = document.querySelector('.lang-root:not([hidden]) .skip');
      if (skip) skip.setAttribute('href', '#main-' + active.dataset.slug);
    }
    var here = (lang === 'en' ? '/en' : '') + path;

    /* Språkbryteren skal ta deg til SAMME side i det andre språket. Headeren
       hentes én gang fra forsiden i enkeltfilbygget, så adressene må settes
       på nytt for hver rute — ellers havner man alltid på forsiden. */
    var rr = META.routes ? META.routes[here] : null;
    if (rr) {
      [].forEach.call(document.querySelectorAll('.langsw a'), function (a) {
        var isEn = (a.getAttribute('data-lang') || '') === 'en'
                || (a.getAttribute('hreflang') || '') === 'en-GB';
        a.setAttribute('href', isEn ? rr.en : rr.no);
      });
    }
    [].forEach.call(document.querySelectorAll('.nav__links a, .menu a, .langsw a'), function(a){
      var href = a.getAttribute('href') || '';
      if (href === here) a.setAttribute('aria-current', 'page');
      else if (a.closest('.langsw')) a.setAttribute('aria-current', String(href.indexOf('/en') === 0 ? lang === 'en' : lang === 'no'));
      else a.removeAttribute('aria-current');
    });
    setMeta(publicPath);
    document.dispatchEvent(new CustomEvent('amg:route'));
    if (scroll !== false) window.scrollTo(0, 0);
    if (frag && active) anchorInto(active, frag);
  }

  function go(href, push){
    var frag = '';
    var cut = href.indexOf('#');
    if (cut > -1) { frag = href.slice(cut + 1); href = href.slice(0, cut); }
    var r = routeOf(href);
    if (push){
      var target = (r.lang === 'en' ? '/en' : '') + r.path + (frag ? '#' + frag : '');
      if (canPush){
        try { history.pushState({ lang: r.lang, path: r.path, frag: frag }, '', target); }
        catch (err) { location.hash = r.lang + r.path + (frag ? '#' + frag : ''); }
      } else {
        location.hash = r.lang + r.path + (frag ? '#' + frag : '');
      }
    }
    show(r.lang, r.path, frag);
  }

  document.addEventListener('click', function(ev){
    var a = ev.target.closest ? ev.target.closest('a[href^="/"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.indexOf('//') === 0 || a.target === '_blank') return;
    if (href.indexOf('/assets/') === 0) return;
    /* 10 Dec 2026: every page is now its own file holding only its own content, so links load the
       next page normally (the browser does it); only a link to a place on this same page stays here. */
    var r = routeOf(href.split('#')[0]), c = current();
    if (r.lang !== c.lang || r.path !== c.path) return;
    ev.preventDefault();
    go(href, true);
  });

  window.addEventListener('popstate', function(ev){
    var st = ev.state;
    if (st && st.path) show(st.lang, st.path, st.frag, false);
    else { var c = current(); show(c.lang, c.path, c.frag, false); }
  });
  window.addEventListener('hashchange', function(){
    var h = fromHash();
    if (h) show(h.lang, h.path, h.frag);
  });

  /* 10 Dec 2026: old links of the form /#no/tjenester/ open the real page. */
  var old = fromHash();
  if (old && canPush) {
    var here0 = routeOf(location.pathname);
    if (old.lang !== here0.lang || old.path !== here0.path) {
      location.replace((old.lang === 'en' ? '/en' : '') + old.path + (old.frag ? '#' + old.frag : ''));
      return;
    }
  }
  var c0 = current();
  show(c0.lang, c0.path, c0.frag, false);
})();
