/* ─────────────────────────────────────────────────────────────────────────────
   Glide — the page taken to an element, following it while it moves (2026-11-24, Michael: «the scroll reaches the place and
   then goes somewhere back — a reverse», the head's links on a desktop, the order form on a phone).

   Why: a smooth scroll (scrollIntoView, scrollTo smooth, the CSS smooth anchor) aims ONCE, at where the element was when it
   began. A page that changes height on the way — a fold closing above, a picture loading, the 3D chapter's height settling —
   leaves it short or past, and the fixes that aimed again a second later pulled the page back under a reader who had
   already moved on. Here the aim is taken again on every frame: one glide, no second correction, and it ends where the
   element really is. A wheel, a touch or a key stops it at once — the reader always wins.

     KitGlide(el)                   to el's top, less its scroll-margin-top and the page's scroll-padding-top (as an anchor)
     KitGlide(el, { offset: n })    n px of the top kept clear instead
     KitGlide(el, { from: y })      the curve counted from y (a jump that has already moved the page)
   Reduced motion: straight there (and still followed while the page settles). No dependencies.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var run = 0, RM = matchMedia('(prefers-reduced-motion: reduce)');
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var set = function (y) { scrollTo({ top: y, behavior: 'instant' }); };
  function glide(el, opt) {
    if (!el) return;
    opt = opt || {};
    var id = ++run, root = document.documentElement;
    var aim = function () {
      var off = opt.offset != null ? opt.offset
        : (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0);
      return Math.max(0, Math.min(Math.round(el.getBoundingClientRect().top + scrollY - off), root.scrollHeight - innerHeight));
    };
    var y0 = opt.from != null ? opt.from : scrollY, d0 = Math.abs(aim() - y0);
    var dur = RM.matches ? 0 : Math.max(350, Math.min(900, 300 + d0 * .25)), t0 = performance.now(), still = 0, end = 0;
    var stop = function () { if (id === run) run++; off(); };
    var off = function () { ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { removeEventListener(e, stop, true); }); };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { addEventListener(e, stop, { passive: true, capture: true }); });
    (function step(now) {
      if (id !== run) return;
      var k = dur ? Math.min(1, (now - t0) / dur) : 1, y = aim();
      if (k < 1) { set(y0 + (y - y0) * ease(k)); requestAnimationFrame(step); return; }
      /* there — and kept there while the page settles: until it has not moved for 8 frames, or 1.2 s at most */
      if (Math.abs(y - scrollY) > 1) { set(y); still = 0; } else still++;
      if (!end) end = now;
      if (still < 8 && now - end < 1200) requestAnimationFrame(step); else off();
    })(t0);
  }
  glide.stop = function () { run++; };
  window.KitGlide = glide;
}());
