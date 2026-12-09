/* ─────────────────────────────────────────────────────────────────────────────
   hero.js — THE HERO (2026-12-08, from the A1 landing: its #m3d, #banner, #turn and #hero — Michael 15:53). The look is hero.css.

   .sec-hero          the steps (.hero-step) one at a time: the dots (made here), a swipe across the frame, the arrow keys,
                      data-autoplay="ms" (paused by a hand, a hidden tab, reduced motion); in a 2D hero the pictures follow
                      the steps (the step's number, round the pictures). A step's data-tone sets .is-dark / .is-light.
                      round by itself every 5 s by default, a 2D hero and a 3D plate alike (data-autoplay="0" — still; .is-autoplay
                      is kept as a name only);
                      data-autoplay="ms" another pace; the dot on screen fills as a progress bar while it plays (2026-12-09).
   .sec-hero.is-3d    on a computer (from 1280 with a mouse; data-mode="swipe" keeps the plate) the steps leave the frame for
                      .hero-scroll under it: one and a half windows each, the stage held still, the step at the window's
                      middle .is-in, its card held in the middle (--ch, its height), its title cut into its lines.
                      Live across 1280: the page widened or narrowed moves the steps back and forth.
   .sec-text.is-hero  on a first screen at the top of the page: .is-intro, the slogan's words one after another.

   Events on the section (they bubble): «hero-step» {i, from} — the step changed; «hero-progress» {p} — a computer's 3D
   scrolled (the step's number and the share of it, 0 … n−1). The page's scene listens; the kit draws none.
   KitHero.go(section, i) — to a step; KitHero.init(root) — heroes a page draws later; KitHero.fit(section) — .has-one-line measured again.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DESK = matchMedia('(min-width: 1280px) and (hover: hover) and (pointer: fine)');
  var fire = function (el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); };

  /* a line's words, each its own span (--i) — the intro brings them in one after another */
  function words(el) {
    if (!el || el.__words) return; el.__words = true; var i = 0;
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [];
    while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function (n) {
      if (n.parentElement.closest('.sec-lockup')) return;
      var f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; }
        var s = document.createElement('span'); s.className = 'hero-w'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s);
      });
      n.replaceWith(f);
    });
    [].forEach.call(el.querySelectorAll('.sec-lockup'), function (l) { l.classList.add('hero-w'); l.style.setProperty('--i', i++); });
  }
  function intro(el) {
    var early = !el.classList.contains('sec-hero') && document.documentElement.classList.contains('is-hero-intro');   /* the page's head asked (hero.css) */
    if (early && !el.__intro) { el.__intro = true; words(el.querySelector(':scope > .t-display'));
      setTimeout(function () { document.documentElement.classList.remove('is-hero-intro'); }, 2600); return; }
    if (RM || el.__intro || (window.scrollY || 0) > 8 || el.getBoundingClientRect().top > innerHeight * 0.5) return;
    el.__intro = true;
    words(el.classList.contains('sec-hero') ? el.querySelector('.hero-step > :first-child') : el.querySelector(':scope > .t-display'));
    el.classList.add('is-intro');
    setTimeout(function () { el.classList.remove('is-intro'); }, 2600);
  }

  /* a title cut into the lines it is laid out in (each .hero-ln, --i); the card gets --lines for the words after it */
  function lines(h) {
    if (!h) return;
    if (h.__src == null) h.__src = h.innerHTML; else h.innerHTML = h.__src;
    h.classList.remove('has-lines');
    var parts = [], walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), list = [];
    while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(function (n) {
      n.nodeValue.split(/(\s+)/).forEach(function (w) { if (!w) return;
        var s = document.createElement('span'); s.textContent = w; n.parentNode.insertBefore(s, n); if (!/^\s+$/.test(w)) parts.push(s); });
      n.remove();
    });
    [].forEach.call(h.querySelectorAll('.sec-lockup, [role="img"]'), function (l) { if (parts.indexOf(l) < 0) parts.push(l); });
    parts.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
    /* a new line where a piece stands wholly under the line so far (a drawn mark sits lower or higher than the letters by it) */
    var rows = [], low = null;
    parts.forEach(function (p) { var r = p.getBoundingClientRect();
      if (low === null || r.top >= low - 2) { rows.push([]); low = r.bottom; } else low = Math.max(low, r.bottom);
      rows[rows.length - 1].push(p); });
    if (rows.length < 1) return;
    var out = document.createDocumentFragment();
    rows.forEach(function (r, i) {
      var ln = document.createElement('span'); ln.className = 'hero-ln'; ln.style.setProperty('--i', i);
      /* everything from the row's first piece up to the next row's first piece, in order (spaces and inline marks with it) */
      var from = r[0], to = rows[i + 1] ? rows[i + 1][0] : null, n = from;
      var top0 = from; while (top0.parentNode !== h) top0 = top0.parentNode;
      var end = to; if (end) while (end.parentNode !== h) end = end.parentNode;
      n = top0; while (n && n !== end) { var nx = n.nextSibling; ln.appendChild(n); n = nx; }
      out.appendChild(ln);
    });
    h.innerHTML = ''; h.appendChild(out); h.classList.add('has-lines');
    h.parentNode.style.setProperty('--lines', rows.length);
  }

  function hero(sec) {
    if (sec.__hero) return; sec.__hero = true;
    var gen = sec.__gen = (sec.__gen || 0) + 1, alive = function () { return sec.__gen === gen; };   /* a hero drawn again: the old one's listeners stand down */
    var frame = sec.querySelector('.hero-frame'), head = sec.querySelector('.hero-head'), box = sec.querySelector('.hero-steps');
    if (!frame || !box) return;
    var steps = [].slice.call(box.querySelectorAll(':scope > .hero-step')), pics = [].slice.call(sec.querySelectorAll('.hero-media > *'));
    var is3d = sec.classList.contains('is-3d'), cur = 0, timer = 0, scroll = null, raf = 0;
    var tone0 = sec.getAttribute('data-tone'), slide = parseFloat(getComputedStyle(sec).getPropertyValue('--hero-slide')) || 40;   /* how far the words travel as they change */
    if (!frame.hasAttribute('tabindex')) frame.tabIndex = -1;

    /* the dots */
    var dots = [];
    if (steps.length > 1) {
      var row = document.createElement('div'); row.className = 'hero-dots'; row.setAttribute('role', 'tablist');
      steps.forEach(function (s, k) {
        var d = document.createElement('button'); d.type = 'button'; d.className = 'hero-dot'; d.setAttribute('role', 'tab');
        var t = s.querySelector('h1, h2, h3, .t-display, .t-h1');
        d.setAttribute('aria-label', s.getAttribute('data-label') || (t ? t.textContent.trim() : String(k + 1)));
        d.addEventListener('click', function () { stop(); go(k); });
        row.appendChild(d); dots.push(d);
      });
      if (is3d && head) head.insertBefore(row, head.firstChild); else frame.appendChild(row);
    }

    function tone(i) {
      var t = (steps[i] && steps[i].getAttribute('data-tone')) || tone0;
      sec.classList.toggle('is-dark', t === 'dark'); sec.classList.toggle('is-light', t === 'light');
    }
    function go(i, dir) {
      if (scroll) { var st = steps[(i + steps.length) % steps.length]; if (st) scrollTo({ top: st.getBoundingClientRect().top + scrollY + 1, behavior: RM ? 'auto' : 'smooth' }); return; }
      var n = steps.length; if (!n) return;
      i = ((i % n) + n) % n; if (i === cur && steps[i].classList.contains('is-on')) return;
      if (dir == null) dir = i > cur ? 1 : -1;
      var from = cur; cur = i;
      steps.forEach(function (s, k) {
        if (k === i) { s.style.transition = 'none'; s.style.setProperty('--from', (dir * slide) + 'px'); s.classList.remove('is-off'); void s.offsetWidth; s.style.transition = ''; }
        if (k === from && k !== i) s.style.setProperty('--to', (-dir * slide) + 'px');
        s.classList.toggle('is-on', k === i); s.classList.toggle('is-off', k === from && k !== i);
        s.setAttribute('aria-hidden', k === i ? 'false' : 'true');
      });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      if (pics.length) pics.forEach(function (p, k) { p.classList.toggle('is-on', k === i % pics.length); });
      tone(i);
      fire(sec, 'hero-step', { i: i, from: from });
    }

    /* autoplay */
    /* the round by itself (2026-12-08 21:42): .is-autoplay every 5 s, data-autoplay="ms" its own pace; a hand on it stops it.
       Every hero goes round by default (2026-12-09) — a 2D hero and a 3D on its plate (phone, tablet); data-autoplay="0" keeps it still.
       A computer's 3D (the steps on the scroll) never does.
       While it plays the section is .is-playing and --hero-every is the pace: the dot of the step on screen fills as a progress
       bar (hero.css «THE DOT AS A PROGRESS BAR»); a hand, a hidden tab or reduced motion stop it and the dot is simply on. */
    var auto = sec.getAttribute('data-autoplay');
    var every = auto != null ? (parseInt(auto, 10) || 0) : 5000;
    if (every) sec.style.setProperty('--hero-every', every + 'ms');
    function stop() { clearInterval(timer); timer = 0; if (alive()) sec.classList.remove('is-playing'); }   /* a hero drawn again keeps its own fill */
    function play() {
      stop(); if (!(alive() && every && !RM && !scroll && steps.length > 1 && !document.hidden)) return;
      void sec.offsetWidth; sec.classList.add('is-playing');   /* the fill starts over with the timer */
      timer = setInterval(function () { if (!alive()) { stop(); return; } go(cur + 1, 1); }, every);
    }
    document.addEventListener('visibilitychange', function () { if (!alive()) return; if (document.hidden) stop(); else play(); });

    /* the swipe: across the frame; up and down stays the page's */
    var sx = null, sy = null;
    frame.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; }, { passive: true });
    frame.addEventListener('pointerup', function (e) {
      if (sx == null || scroll) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { stop(); go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    frame.addEventListener('pointercancel', function () { sx = null; });
    frame.addEventListener('keydown', function (e) {
      if (scroll) return;
      if (e.key === 'ArrowRight') { stop(); go(cur + 1, 1); } else if (e.key === 'ArrowLeft') { stop(); go(cur - 1, -1); }
    });

    /* ── a computer's 3D: the steps under the frame, scrolled ── */
    function toScroll() {
      if (scroll) return;
      stop();
      scroll = document.createElement('div'); scroll.className = 'hero-scroll';
      steps.forEach(function (s) {
        s.classList.remove('is-on', 'is-off'); s.removeAttribute('aria-hidden'); s.style.removeProperty('--from'); s.style.removeProperty('--to');
        var card = document.createElement('div'); card.className = 'hero-card';
        while (s.firstChild) card.appendChild(s.firstChild);
        s.appendChild(card); scroll.appendChild(s);
      });
      sec.appendChild(scroll); sec.classList.add('is-scroll');
      /* the title section over it says the first step: that step only turns the stage */
      var prev = sec.previousElementSibling; while (prev && prev.hidden) prev = prev.previousElementSibling;
      if (prev && prev.matches('.sec-text.is-hero') && steps[0]) steps[0].setAttribute('data-hide', '');
      measure(); onScroll();
    }
    function toPlate() {
      if (!scroll) return;
      steps.forEach(function (s) {
        var card = s.querySelector(':scope > .hero-card');
        if (card) { var h = card.querySelector('.has-lines'); if (h && h.__src != null) { h.innerHTML = h.__src; h.classList.remove('has-lines'); }
          while (card.firstChild) s.appendChild(card.firstChild); card.remove(); }
        s.classList.remove('is-in'); s.removeAttribute('data-hide'); box.appendChild(s);
      });
      scroll.remove(); scroll = null; sec.classList.remove('is-scroll');
      var i = cur; cur = -1; go(i, 1); play();
    }
    function measure() {
      if (!scroll) return;
      steps.forEach(function (s) {
        var card = s.querySelector(':scope > .hero-card'); if (!card) return;
        lines(card.querySelector(':scope > :is(h1, h2, h3, .t-h1, .t-display)'));
        s.style.setProperty('--ch', card.offsetHeight + 'px');
      });
    }
    function onScroll() {
      raf = 0; if (!scroll) return;
      var mid = innerHeight / 2, at = -1, p = 0;
      steps.forEach(function (s, k) {
        var r = s.getBoundingClientRect(), on = r.top <= mid && r.bottom > mid;
        s.classList.toggle('is-in', on && !s.hasAttribute('data-hide') && !!s.querySelector('.hero-card > *'));
        if (on) { at = k; p = k + Math.min(1, Math.max(0, (mid - r.top) / r.height)); }
      });
      if (at < 0) { var first = steps[0].getBoundingClientRect(); at = first.top > mid ? 0 : steps.length - 1; p = at; }
      if (at !== cur) { var from = cur; cur = at; tone(at); fire(sec, 'hero-step', { i: at, from: from }); }
      fire(sec, 'hero-progress', { p: p });
    }
    addEventListener('scroll', function () { if (alive() && scroll && !raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
    var rt = 0;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (!alive()) return; mode(); measure(); onScroll(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive()) measure(); });

    /* ONE LINE (.has-one-line, 2026-12-09 from the A1 landing's #m3d): every step's title on one line, one size for them all — the
       title's own size, or less so the longest fits the head; again once the fonts are in and when the width changes */
    function fit() {
      if (!alive() || !sec.classList.contains('has-one-line') || scroll || !head) return;
      var ts = [].slice.call(box.querySelectorAll(':scope > .hero-step > .t-display')); if (!ts.length) return;
      sec.style.removeProperty('--hero-t');
      var cs = getComputedStyle(head), room = head.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var base = parseFloat(getComputedStyle(ts[0]).fontSize) || 40, widest = 0;
      ts.forEach(function (t) { widest = Math.max(widest, t.scrollWidth); });
      if (widest > room) sec.style.setProperty('--hero-t', Math.floor(base * room / widest * 10) / 10 + 'px');
    }
    sec.__fit = fit;
    var fw = innerWidth; addEventListener('resize', function () { if (innerWidth === fw) return; fw = innerWidth; clearTimeout(fit.t); fit.t = setTimeout(fit, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    function mode() { if (!alive()) return; if (is3d && DESK.matches && sec.getAttribute('data-mode') !== 'swipe') toScroll(); else toPlate(); }

    /* the first step */
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === 0); s.setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); });
    dots.forEach(function (d, k) { d.classList.toggle('is-on', k === 0); d.setAttribute('aria-selected', k === 0 ? 'true' : 'false'); });
    pics.forEach(function (p, k) { p.classList.toggle('is-on', k === 0); });
    tone(0);
    mode(); fit(); play();
    if (DESK.addEventListener) DESK.addEventListener('change', mode);
    intro(sec);
    sec.__go = go;
  }

  function init(root) {
    [].forEach.call((root || document).querySelectorAll('.sec-hero'), hero);
    [].forEach.call((root || document).querySelectorAll('.sec-text.is-hero'), intro);
  }
  window.KitHero = { init: init, go: function (sec, i) { if (sec && sec.__go) sec.__go(i); },
    fit: function (sec) { [].forEach.call(sec ? [sec] : document.querySelectorAll('.sec-hero'), function (s) { if (s.__fit) s.__fit(); }); },
    reset: function (sec) { if (!sec) return; sec.__hero = false; sec.__gen = (sec.__gen || 0) + 1; sec.classList.remove('is-dark', 'is-light', 'is-intro', 'is-playing'); var s = sec.querySelector('.hero-scroll'); if (s) s.remove();
      [].forEach.call(sec.querySelectorAll('.hero-dots'), function (d) { d.remove(); }); sec.classList.remove('is-scroll'); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); }); else init();
})();
