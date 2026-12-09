/* ─────────────────────────────────────────────────────────────────────────────
   Slider — the behaviour of .sec-slides, .sec-gallery and .sec-reviews (2026-10-12)

   The track is a CSS scroll-snap row (section.css) and works by finger with no script.
   This adds the controls, after the track, in a `.slider-ctrl` row (arrows: in the `.sec-bar`
   right above the slider, on the title's right, when that bar has no link — 2026-10-26):
     data-autoplay="5000" on .slider → dots that fill over that many ms, and a pause button;
                                       plays only while the slider is on screen, and never
                                       under prefers-reduced-motion
     otherwise                       → prev / next arrows, disabled at the ends
   Markup:  <div class="slider" [data-autoplay="5000"]><ul class="slider-track">
              <li class="slide">…</li> … </ul></div>
   Runs on every .slider once the page is parsed; `Slider.init(el)` for one added later.
   Requires button.css and icons.js (the glyphs). No kit.js.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  /* The kit's icons (icons.js swaps each <i data-icon> for its <svg>); play and pause filled. */
  var ICON = {
    prev: '<i data-icon="chevron-left" data-size="20"></i>',
    next: '<i data-icon="chevron-right" data-size="20"></i>',
    pause: '<i data-icon="pause" data-size="20" data-fill></i>',
    play: '<i data-icon="play" data-size="20" data-fill></i>'   /* as the stories' play (2026-11-04) */
  };
  /* Words through the page's language when it has one (window.KitLang, 2026-11-04). */
  var L = function (t) { return (window.KitLang && KitLang.t && KitLang.t(t)) || t; };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(root) {
    if (root.dataset.sliderBound) return; root.dataset.sliderBound = '1';
    var track = root.querySelector('.slider-track'); if (!track) return;
    var slides = [].slice.call(track.children);
    var ctrl = document.createElement('div'); ctrl.className = 'slider-ctrl';
    var pad = function () { return parseFloat(getComputedStyle(track).paddingLeft) || 0; };
    var current = function () {
      var x = track.scrollLeft + pad(), best = 0, d = Infinity;
      slides.forEach(function (s, i) { var e = Math.abs(s.offsetLeft - x); if (e < d) { d = e; best = i; } });
      return best;
    };
    var go = function (i) {
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[i].offsetLeft - pad() });
    };
    var auto = +root.dataset.autoplay;
    var onTap = null;   /* the autoplay's restart, set below */

    /* A SLIDE IS A WAY TO IT (2026-11-04): a slide not fully in view (a carousel's half card, the highlights'
       neighbours) is .is-peek — a pointer — and a click on it scrolls it in; a click on a link or a button
       inside a slide is the link's or the button's. */
    var peek = function () { var tr = track.getBoundingClientRect();
      slides.forEach(function (s) { var r = s.getBoundingClientRect(); s.classList.toggle('is-peek', r.left < tr.left - 2 || r.right > tr.right + 2); }); };
    track.addEventListener('click', function (e) {
      var s = e.target.closest('.slider-track > *'); if (!s || !s.classList.contains('is-peek') || e.target.closest('a, button, input, label, select, textarea')) return;
      var i = slides.indexOf(s); if (i < 0) return;
      var tr = track.getBoundingClientRect(), r = s.getBoundingClientRect();
      if (auto || r.left < tr.left) go(i);   /* to its place (centred / at the start) */
      else track.scrollTo({ left: track.scrollLeft + (r.right - tr.right) + pad() });   /* a carousel: just enough to show it whole */
      if (onTap) onTap();
    });
    var pt; track.addEventListener('scroll', function () { clearTimeout(pt); pt = setTimeout(peek, 60); }, { passive: true });
    /* SIDE SLIDES SMALLER (2026-11-04, Michael) — in the highlights (.sec-slides) a slide is full size on the
       middle and 15 % smaller at its neighbour's place, by where it stands as the track scrolls (no timer):
       --slide-s from 1 to --slide-side (.85). Measured on offsets, which a transform does not change. */
    if (root.closest('.sec-slides') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var side = parseFloat(getComputedStyle(root).getPropertyValue('--slide-side')) || 0.85, sq = false;
      /* the scale goes on a wrapper (.slide-in), not the slide: scroll snapping measures the transformed box,
         so a scaled slide would snap off the middle */
      slides.forEach(function (sl) { if (sl.querySelector(':scope > .slide-in')) return;
        var w = document.createElement('div'); w.className = 'slide-in';
        while (sl.firstChild) w.appendChild(sl.firstChild); sl.appendChild(w); });
      var phone = matchMedia('(max-width: 767px)');   /* a phone: every slide full size (2026-12-06, from the A1 landing) */
      var scale = function () { sq = false; var mid = track.scrollLeft + track.clientWidth / 2;
        slides.forEach(function (sl) { if (phone.matches) { sl.style.setProperty('--slide-s', '1'); return; } var w = sl.offsetWidth || 1, x = sl.offsetLeft - (sl.offsetParent === track ? 0 : track.offsetLeft) + w / 2,
            d = Math.min(1, Math.abs(x - mid) / (w + 12));   /* the slide's middle on the track, whoever its offsetParent is */
          sl.style.setProperty('--slide-s', (1 - (1 - side) * d).toFixed(4));
          sl.style.setProperty('--slide-o', x > mid ? 'left center' : 'right center'); }); };   /* shrink toward the middle: the neighbour keeps its edge by the gap */
      track.addEventListener('scroll', function () { if (!sq) { sq = true; requestAnimationFrame(scale); } }, { passive: true });
      addEventListener('resize', scale); scale();
    }
    addEventListener('resize', peek); setTimeout(peek, 0);

    if (auto) {
      root.style.setProperty('--slide-ms', auto + 'ms');
      var dots = document.createElement('div'); dots.className = 'slider-dots';
      slides.forEach(function (s, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'slider-dot';
        b.setAttribute('aria-label', L('Slide') + ' ' + (i + 1)); b.addEventListener('click', function () { go(i); restart(); });
        dots.appendChild(b);
      });
      var pp = document.createElement('button'); pp.type = 'button'; pp.className = 'btn btn-circle btn-circle-md btn-frost';   /* the stories' round frost button (2026-11-04) */
      ctrl.append(dots, pp);
      var timer = null, visible = false, paused = still;
      var mark = function () {
        var c = current();
        [].forEach.call(dots.children, function (d, i) {
          var on = i === c;
          if (on && !d.classList.contains('is-on')) { d.classList.remove('is-on'); void d.offsetWidth; }
          d.classList.toggle('is-on', on); d.setAttribute('aria-current', on ? 'true' : 'false');
        });
      };
      var playing = function () { return visible && !paused; };
      var restart = function () {
        clearTimeout(timer);
        root.classList.toggle('is-playing', playing()); root.classList.toggle('is-paused', paused);
        pp.innerHTML = paused ? ICON.play : ICON.pause; pp.setAttribute('aria-label', L(paused ? 'Play' : 'Pause'));
        var on = dots.querySelector('.is-on'); if (on) { on.classList.remove('is-on'); void on.offsetWidth; on.classList.add('is-on'); }
        if (playing()) timer = setTimeout(function () { go(current() + 1); restart(); }, auto);
      };
      pp.addEventListener('click', function () { paused = !paused; restart(); });
      onTap = restart;
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; restart(); }, { threshold: .5 }).observe(root);
      var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(mark, 80); }, { passive: true });
      mark(); restart();
    } else {
      var prev = document.createElement('button'), next = document.createElement('button');
      prev.type = next.type = 'button'; prev.className = next.className = 'btn btn-circle btn-circle-md';
      prev.innerHTML = ICON.prev; next.innerHTML = ICON.next;
      prev.setAttribute('aria-label', L('Previous')); next.setAttribute('aria-label', L('Next'));
      var step = function (dir) { var i = current() + dir; if (i >= 0 && i < slides.length) go(i); };
      prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
      var ends = function () {
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      };
      track.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends);
      ctrl.append(prev, next); ends();
    }
    /* Arrows go up into the section's title bar, on the right of the title (2026-10-26), when
       the slider sits right under a `.sec-bar` with nothing on its right yet; dots stay below. */
    var bar = root.previousElementSibling;
    if (!auto && bar && bar.classList.contains('sec-bar') && !bar.querySelector('.link, .slider-ctrl')) {
      ctrl.classList.add('is-in-bar'); bar.appendChild(ctrl);
    } else root.appendChild(ctrl);
  }
  window.Slider = { init: init };
  var all = function () { document.querySelectorAll('.slider').forEach(init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
