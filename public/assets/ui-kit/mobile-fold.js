/* ─────────────────────────────────────────────────────────────────────────────
   Mobile fold — a section that folds under its name on a phone (2026-11-22, Michael: «the page would turn
   gigantic»). The look is section.css «MOBILE FOLD»; the opening is accordion.js.

     <section class="sec sec-faq" data-mfold>…</section>              the name: the section's own h2
     <section class="sec sec-cards" data-mfold="Cartridges">…</section> the name given (else aria-label)

   Up to 767 wide every [data-mfold] section is wrapped, closed, in the kit's line plate: a row with its name and a
   large plus (a cross when open), a divider under it — no fill, no corners. Its head keeps its lead; the plate says
   the title. Wider than that the section is put back exactly as it was. A link to a folded section (an <a href="#id">
   anywhere) opens it on the way, so «Buy» → #order lands on the form open.

   MobileFold.open(section) opens one from a page's own script (a bar, a button that is not a link).

   ALWAYS (2026-11-26, Michael, the A1 landing's «water without bottles» table): `data-fold-always` beside `data-mfold`
   folds the section at every width, the same plate; it carries .is-fold-always and section.css «MOBILE FOLD» applies to
   it on a computer as well.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var mq = matchMedia('(max-width: 767px)'), made = [], n = 0;

  function name (sec) {
    var given = sec.getAttribute('data-mfold');
    if (given) return given;
    var h2 = sec.querySelector(':scope > .sec-head h2');
    /* words only: a drawn lockup (A1) is put back as its name (its aria-label), so «Order A1» stays whole whichever script drew first (2026-12-08) */
    if (h2) { var c = h2.cloneNode(true); [].forEach.call(c.querySelectorAll('.sec-lockup'), function (l) { l.replaceWith(l.getAttribute('aria-label') || l.dataset.device || l.textContent); });
      return c.textContent.replace(/\s+/g, ' ').trim(); }
    return sec.getAttribute('aria-label') || '';
  }
  function wrap (sec) {
    if (sec.querySelector(':scope > .mfold') || sec.closest('[hidden]')) return;
    var id = 'mfold-' + (++n), kids = [].slice.call(sec.childNodes);
    var plate = document.createElement('div'); plate.className = 'plate is-line mfold';
    plate.innerHTML = '<button class="panel-title" type="button" aria-expanded="false" aria-controls="' + id + '">'
      + '<span class="mfold-name"></span><i data-icon="plus" data-size="24" class="sec-faq-sign mfold-sign"></i></button>'
      + '<div class="panel-fold" id="' + id + '" data-open="false" inert><div class="panel-body"></div></div>';
    plate.querySelector('.mfold-name').textContent = name(sec);
    var body = plate.querySelector('.panel-body'); kids.forEach(function (k) { body.appendChild(k); });
    sec.appendChild(plate); sec.classList.add('has-mfold');
    if (window.Accordion && Accordion.bind) Accordion.bind(plate);
    early(plate);
    made.push({ sec: sec, plate: plate, kids: kids });
  }
  /* A FOLD'S PICTURES BEFORE IT OPENS (2026-12-05, from the A1 landing — Michael: «на мобайле аккордеоны открываются рывками») —
     a folded section's lazy pictures began loading only as it opened, and each one, as it came, changed the height the fold was
     opening to. They are asked for once the fold's title comes within a screen and a half, and on the tap at the latest. */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (e.isIntersecting) { io.unobserve(e.target); pics(e.target); } }); }, { rootMargin: '150% 0px' }) : null;
  function pics (plate) { if (plate.__pics) return; plate.__pics = true;
    [].forEach.call(plate.querySelectorAll('img[loading="lazy"]'), function (im) { im.loading = 'eager'; }); }
  function early (plate) {
    var t = plate.querySelector(':scope > .panel-title'); if (!t) return;
    t.addEventListener('pointerdown', function () { pics(plate); }, { passive: true });
    if (io) io.observe(plate);
  }
  function unwrap (m) { m.kids.forEach(function (k) { m.sec.insertBefore(k, m.plate); }); m.plate.remove(); m.sec.classList.remove('has-mfold'); }
  function open (sec) {
    made.forEach(function (m) {
      if (m.sec !== sec) return;
      var b = m.plate.querySelector(':scope > .panel-title'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
    });
  }
  /* the first fold of a run draws the line over it too: the section shown before it (a hidden one does not count) is not a fold */
  function edges () {
    /* all read first, then all set (2026-12-10): read between the sets, each one made the page count its styles again */
    var gone = function (x) { return x.hidden || getComputedStyle(x).display === 'none'; };
    made.map(function (m) {
      var p = m.sec.previousElementSibling; while (p && gone(p)) p = p.previousElementSibling;
      var n = m.sec.nextElementSibling; while (n && gone(n)) n = n.nextElementSibling;
      return [m, !(p && p.classList.contains('has-mfold')), !(n && n.classList.contains('has-mfold'))];
    }).forEach(function (x) { x[0].sec.classList.toggle('is-mfold-first', x[1]); x[0].sec.classList.toggle('is-mfold-last', x[2]); });
  }
  function sync () {
    if (mq.matches) { [].forEach.call(document.querySelectorAll('section[data-mfold]'), wrap); }
    else {
      made = made.filter(function (m) {
        if (m.sec.hasAttribute('data-fold-always')) return true;
        unwrap(m); m.sec.classList.remove('is-mfold-first', 'is-mfold-last'); return false; });
      [].forEach.call(document.querySelectorAll('section[data-mfold][data-fold-always]'), wrap);
    }
    made.forEach(function (m) { m.sec.classList.toggle('is-fold-always', m.sec.hasAttribute('data-fold-always')); });
    edges();
  }

  function start () {
    sync(); if (mq.addEventListener) mq.addEventListener('change', sync);
    document.addEventListener('click', function (e) {   /* a link into a folded section opens it before the page goes there */
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) open(t);
    }, true);
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) open(t); }
  }
  window.MobileFold = { open: open, sync: sync };

  /* THE DIVIDER'S WIDTH (2026-12-08, from the A1 landing): on a computer the always-folds read as a list with a short line over each
     (section.css «THE FOLDS AS A LIST»); the line is as wide as the page's widest fold title — its name, the gap and the plus — set
     as --fold-rule-w on the root, measured again on a resize, as the fonts come and when a title changes (another language) */
  (function () {
    var Q = '.is-fold-always > .mfold > button.panel-title', t = 0, ro = window.ResizeObserver ? new ResizeObserver(soon) : null, seen = [];
    function measure() {
      var max = 0;
      [].forEach.call(document.querySelectorAll(Q), function (b) {
        var n = b.querySelector('.mfold-name'), s = b.querySelector('.mfold-sign'); if (!n) return;
        if (ro && seen.indexOf(n) < 0) { seen.push(n); ro.observe(n); }
        var w = n.getBoundingClientRect().width;
        if (s) w += s.getBoundingClientRect().width + (parseFloat(getComputedStyle(b).columnGap) || 0);
        if (w > max) max = w;
      });
      var v = Math.ceil(max) + 'px', r = document.documentElement.style;
      if (max && r.getPropertyValue('--fold-rule-w') !== v) r.setProperty('--fold-rule-w', v);   /* set on the root only when it changes */
    }
    function soon() { clearTimeout(t); t = setTimeout(measure, 120); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
    addEventListener('load', soon); addEventListener('resize', soon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    setTimeout(measure, 1500);
  })();
  /* GONE ON A PHONE (section.css .is-m-gone, with data-m-handoff): up to 767 its id goes to the next folded section, wider it comes back — before the folds
     open for the address (start below), so #that-id opens the fold */
  (function () {
    var mq = matchMedia('(max-width: 767px)');
    [].forEach.call(document.querySelectorAll('.is-m-gone[id][data-m-handoff]'), function (b) {
      var f = b.nextElementSibling; while (f && !f.hasAttribute('data-mfold')) f = f.nextElementSibling; if (!f) return;
      var id = b.id, own = f.id;
      function set() { if (mq.matches) { b.removeAttribute('id'); f.id = id; } else { if (own) f.id = own; else f.removeAttribute('id'); b.id = id; } }
      set(); if (mq.addEventListener) mq.addEventListener('change', set); else mq.addListener(set);
    });
  })();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
