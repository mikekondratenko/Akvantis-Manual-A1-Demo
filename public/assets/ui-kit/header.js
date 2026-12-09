/* ─────────────────────────────────────────────────────────────────────────────
   Header — the top bar's behaviour, one source (2026-10-25)

   The look is header.css. What a page used to wire itself (A1-Landing-Page/landing.js) lives
   here, so every page with the bar gets the same two things:

     FIXED  the bar stays (2026-10-25): 24 from the top of the window at the top of the page,
            12 once the page is scrolled — `.is-scrolled` on the bar, which header.css moves.
     INK    the line under the link of the section on screen — `.header-ink` in the nav,
            `.is-here` on the link. A link's section counts once its top passes 35 % of the
            window. On a phone the nav scrolls sideways and the current link is brought in.

   Markup: `.header` with `.header-nav` holding `a[href^="#"]` links and an empty
   `<span class="header-ink" aria-hidden="true"></span>`. Runs itself; no dependency.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  function start() {
    if (!document.querySelector('.header')) return;

    /* ── FIXED: 24 at the top, 12 once scrolled ── */
    var bar = document.querySelector('.header');
    /* PERFORMANCE (2026-11-24, Michael: «it stutters, in jerks»): every scroll handler here runs once a frame (rAF), and writes
       only what changed — a handler on every scroll event, reading the sections' boxes after another script had written
       styles, forced a layout per event and the bar moved in jerks on a phone. */
    var scrolled = null;
    var mark = function () { var on = scrollY > 8; if (on !== scrolled) { scrolled = on; bar.classList.toggle('is-scrolled', on); } };
    var queued = false, jobs = [mark];
    var frame = function () { queued = false; for (var j = 0; j < jobs.length; j++) jobs[j](); };
    addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true }); mark();

    /* ── INK ── */
    var nav = document.querySelector('.header-nav'), ink = nav && nav.querySelector('.header-ink');
    if (!ink) return;
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var was = -1, inkW = -1, inkX = -1;
    function place() {
      var line = innerHeight * 0.35, cur = -1;
      secs.forEach(function (s, i) { if (s && !s.hidden && s.getBoundingClientRect().top <= line) cur = i; });
      /* At the foot of the page the last section counts, even if it never reaches the line. */
      var de = document.documentElement;
      if (scrollY + innerHeight >= de.scrollHeight - 4) { for (var k = secs.length - 1; k >= 0; k--) if (secs[k] && !secs[k].hidden) { cur = k; break; } }
      if (cur !== was) links.forEach(function (a, i) { a.classList.toggle('is-here', i === cur); });
      if (cur < 0) { ink.classList.remove('is-on'); was = cur; return; }
      var a = links[cur], w = a.offsetWidth, x = a.offsetLeft;
      if (w !== inkW) { inkW = w; ink.style.width = w + 'px'; }
      if (x !== inkX) { inkX = x; ink.style.transform = 'translateX(' + x + 'px)'; }
      if (!ink.classList.contains('is-on')) ink.classList.add('is-on');
      if (cur !== was && nav.scrollWidth > nav.clientWidth)
        nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      was = cur;
    }
    jobs.push(place); addEventListener('resize', function () { inkW = inkX = -1; place(); }); place();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { inkW = inkX = -1; place(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ── COMPACT AND TUCK (2026-12-06, from the A1 landing; header.css «THE MARK THAT FOLDS», «TUCK») ──
   data-compact on the bar: "#id" — .is-compact once that element is out of the window; a number — once the page is scrolled
   past that many px. data-tuck: on a phone the bar goes up as the page scrolls down past the first stretch (data-tuck-stay, px,
   else a screen) and comes back as it scrolls up — a class flipped when the direction changes, the slide a CSS transition;
   measured on load and on a resize, never per scroll. */
(function () {
  function start() {
    var bar = document.querySelector('.header'); if (!bar) return;
    var c = bar.getAttribute('data-compact');
    if (c && /^\d+$/.test(c)) {
      var on = null, q = false, f = function () { q = false; var v = scrollY > +c; if (v !== on) { on = v; bar.classList.toggle('is-compact', v); } };
      addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(f); } }, { passive: true }); f();
    } else if (c && 'IntersectionObserver' in window) {
      var el = document.querySelector(c);
      if (el) new IntersectionObserver(function (es) { bar.classList.toggle('is-compact', !es[es.length - 1].isIntersecting); }, { threshold: 0 }).observe(el);
    }
    if (!bar.hasAttribute('data-tuck')) return;
    var mq = matchMedia('(max-width: 767px)'), root = document.documentElement;
    var last = scrollY, acc = 0, tick = false, stay = 0, away = false;
    var measure = function () { stay = bar.dataset.tuckStay ? +bar.dataset.tuckStay : innerHeight;
      bar.style.setProperty('--bar-away', -(bar.offsetTop + bar.offsetHeight + 24) + 'px'); };   /* its top, its height and its shadow */
    var set = function (a) { if (a === away) return; away = a; bar.classList.toggle('is-tucked', a); };
    var put = function () { tick = false; var y = scrollY, dy = y - last; last = y;
      if (!mq.matches || y <= stay || root.classList.contains('header-menu-on')) { acc = 0; set(false); return; }
      acc = (dy > 0) === (acc > 0) ? acc + dy : dy;   /* how far in the one direction */
      if (acc > 6) set(true); else if (acc < -6) set(false); };
    measure();
    addEventListener('resize', function () { measure(); put(); });
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(put); } }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ── THE BURGER'S FOUR DOTS (2026-12-07, from the A1 landing — Michael 2026-11-25 13:26–13:29) ── `.header-burger-lines` gets four
   real dots; while the pointer is over the burger they swap corners of the same square, once per hover, one after another, with a
   little overshoot — every dot to another dot's corner. Under «reduce motion» they stay. */
(function () {
  function dots(box) {
      if (!box || box.classList.contains('has-dots')) return;
      var dots = [0, 1, 2, 3].map(function () { var i = document.createElement('i'); i.className = 'header-burger-dot'; box.appendChild(i); return i; });
      box.classList.add('has-dots');
      var SQUARE = [[2, 2], [10, 2], [2, 10], [10, 10]];
      var put = function (order) { dots.forEach(function (d, k) { var p = SQUARE[order ? order[k] : k];
        d.style.transitionDelay = (k * 35) + 'ms'; d.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }); };
      var shuffle = function () { var a = [0, 1, 2, 3]; for (var i = 3; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
      var at = [0, 1, 2, 3], busy = false;
      var step = function () { var n; do { n = shuffle(); } while (n.some(function (v, k) { return v === at[k]; })); at = n; put(at); };
      var on = function () { if (busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return; step(); busy = true; };
      var off = function () { busy = false; };
      var key = box.closest('.header-burger');
      key.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(); });
      key.addEventListener('pointerleave', off);
      key.addEventListener('focus', function () { if (key.matches(':focus-visible')) on(); });
      key.addEventListener('blur', off);
      key.addEventListener('click', off);
      put();
  }
  window.KitBurger = function (el) { dots(el && el.querySelector('.header-burger-lines')); };   /* a bar drawn later (the kit's preview) */
  function start() { [].forEach.call(document.querySelectorAll('.header-burger .header-burger-lines'), dots); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ── EDGE FADE (2026-11-04; every bar's row since 2026-12-07) ── where a row of links runs on past an edge, that side fades
   (header.css .has-more-start / .has-more-end). KitHeaderFade(nav) for a bar drawn later (the kit's preview). */
(function () {
  var done = typeof WeakSet === 'function' ? new WeakSet() : null;
  function fade(nav) {
    if (!nav || !done || done.has(nav)) return; done.add(nav);
    var edges = function () { var max = nav.scrollWidth - nav.clientWidth, x = Math.abs(nav.scrollLeft);
      nav.classList.toggle('has-more-start', max > 1 && x > 1); nav.classList.toggle('has-more-end', max > 1 && x < max - 1); };
    nav.addEventListener('scroll', edges, { passive: true }); addEventListener('resize', edges); edges();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(edges);
  }
  window.KitHeaderFade = fade;
  function start() { [].forEach.call(document.querySelectorAll('.header-nav'), fade); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
