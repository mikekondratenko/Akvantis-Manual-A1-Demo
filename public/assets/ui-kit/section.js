/* ─────────────────────────────────────────────────────────────────────────────
   Section — the sections' behaviour, one source (2026-10-25). The look is section.css.

     QUOTE FILL   `.sec-quote-text` fills with white over --black-800 as the page is scrolled
                  down, and empties as it goes back up. The words are wrapped in
                  `.sec-quote-fill` here (unless the page did it) and `--fill` is set from
                  where the quote stands: 0 % while its top is below 85 % of the window, 100 %
                  once its foot passes 45 %. At 100 % the section gets `.is-filled`, and the
                  line under the words (`.sec-quote-by`) comes in. A quote with `.is-muted`
                  parts is left as it is.
     DRIFT        `.sec-drift` (2026-11-04) pins and runs its line from right to left: --drift-run on the
                  section is the pinned part of the line's way (its width less a screen) — the
                  section is a screen plus that tall, its .drift-pin sticks — and --drift on the line goes
                  from the window's right edge (a lead before the first letter) to its last letter a margin
                  in from the right, as the section's top goes from the window's foot to −run. Nothing under reduced motion.
     REVEAL       every section comes in as it enters the window (2026-11-04) — section.css REVEAL
     COUNT        `[data-count]` counts up to its own figure once in view (2026-11-24) — see COUNT below
     LOCKUPS      `.sec-lockup[data-device="A1"]` gets the product's own mark from the catalogue
                  (ui-kit/devices/devices.js → window.DEVICES), at once, as this file runs —
                  so scripts after it (order.js) find the drawing. The text and aria-label stay
                  for no script and a screen reader. Load devices.js before this file.
     NAMES AS LOGOS  `.has-lockups` on any block (a section, a card, a title, <main>) — 2026-12-08, from the A1 landing:
                  every product's name in its words («A1», «K3», «S1» once the catalogue has it) is set as its lockup
                  (.sec-lockup.is-word), the punctuation after it held on its line. data-lockups="A1 K3" on the block: only
                  those; .no-lockups inside: words stay words (an FAQ's answers). A block drawn again later is done again
                  (it is watched). data-lockups-once on the block (2026-12-10, the A1 landing's own pass moved here): done
                  once as the page opens, not watched — what a script writes later (an order's summary) keeps its words.
                  KitLockups.swap(el) / .unswap(el) / .watch(el) for a page that turns it on or off.

   Runs itself; devices.js optional (no catalogue → the letters stay).
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  /* MOTION ON / OFF (2026-11-04) — every scroll motion here (the reveal, the drift line and its words, the quote's
     fill, the mark's wave) can be turned off for one section or a whole page: data-motion="off" on the section,
     or on <html>/<body>/any wrapper; the nearest data-motion wins, so data-motion="on" brings one block back
     inside a still page. Still blocks get .is-still; reduced motion stills them all. */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var still = function (el) { if (RM) return true; var m = el && el.closest('[data-motion]'); return !!(m && m.getAttribute('data-motion') === 'off'); };
  [].forEach.call(document.querySelectorAll('section.sec'), function (s) { if (still(s)) s.classList.add('is-still'); });
  /* ── A SHORT FIGURE (2026-11-21) ──
     `.fig-value` with five characters or fewer gets `.is-short`, and section.css sets it two
     steps larger. The count is the figure itself: the unit in <small> and the spaces around it
     are left out, so «98 %» counts two and «2.0 L/min» counts three. Re-run it after writing a
     figure from a script: `Section.shortFigures(root)`. */
  function shortFigures (root) {
    var list = (root || document).querySelectorAll('.fig-value');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], text = '';
      for (var j = 0; j < el.childNodes.length; j++) {
        var n = el.childNodes[j];
        if (n.nodeType === 1 && n.tagName === 'SMALL') continue;
        text += n.textContent || '';
      }
      el.classList.toggle('is-short', text.replace(/\s+/g, '').length <= 5);
    }
  }
  shortFigures();
  window.Section = window.Section || {};
  window.Section.shortFigures = shortFigures;

  /* ── DRAWN FRAME (2026-11-24, Michael: «обводку — анімацією trim path») ──
     `.callout[data-draw]`: its outline is drawn round once, one way round, as a pen
     would, the first time it is a third in the window (1.6 s); the hairlines between its figures grow down after it.
     An SVG rect over the frame (its radius read from the CSS) takes the place of the box-shadow line. Still: as it was. */
  (function draw() {
    var list = [].slice.call(document.querySelectorAll('.callout[data-draw]')).filter(function (el) { return !still(el); });
    if (!list.length || !('IntersectionObserver' in window)) return;
    var NS = 'http://www.w3.org/2000/svg';
    list.forEach(function (el) {
      var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'callout-line'); svg.setAttribute('aria-hidden', 'true');
      var rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', '0.5'); rect.setAttribute('y', '0.5'); rect.setAttribute('rx', r); rect.setAttribute('ry', r);
      rect.setAttribute('pathLength', '1');
      svg.appendChild(rect); el.appendChild(svg);
      var fit = function () { var w = el.clientWidth, h = el.clientHeight; rect.setAttribute('width', Math.max(0, w - 1)); rect.setAttribute('height', Math.max(0, h - 1)); };
      fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(el);
      el.classList.add('is-drawing');
    });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('is-drawn'); } }); }, { threshold: 0.33 });
    list.forEach(function (el) { io.observe(el); });
  })();

  /* ── COUNT (2026-11-24, Michael: the callout's figures as counters) ──
     `[data-count]` (any element whose text is the figure — «98», «2.0», a page's «2,0» once translated) counts up from 0
     to its own text the first time it is half in the window: 1.4 s, easing out, the same decimals and the same separator
     as the text. The text stays as written for no script, a reader and reduced motion (no count then). Units go outside it:
       <p class="num-value"><span data-count>98</span> <small>%</small></p> */
  (function count() {
    var list = [].slice.call(document.querySelectorAll('[data-count]')).filter(function (el) { return !still(el); });
    if (!('IntersectionObserver' in window)) return;
    var run = function (el) {
      var txt = el.dataset.countTo, sep = txt.indexOf(',') >= 0 ? ',' : '.', dec = (txt.split(sep)[1] || '').length;
      var to = parseFloat(txt.replace(',', '.')); if (!isFinite(to)) return;
      var t0 = null, D = 1400, tok = el.__countTok = {};   /* a newer count of the same figure stops this one */
      var step = function (now) { if (el.__countTok !== tok) return; if (t0 === null) t0 = now; var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        el.textContent = (to * e).toFixed(dec).replace('.', sep); if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
      requestAnimationFrame(step);
    };
    /* KitCount.again(el) counts a figure up once more (2026-11-30, the landing: every time a fold with prices opens) */
    /* KitCount.add(root) readies the figures a page puts in later (2026-12-07: the preview's sections, drawn from their settings) */
    window.KitCount = { again: function (el) { if (el && el.dataset.countTo && !still(el)) { el.textContent = '0'; run(el); } },
      add: function (root) { var go = function () { [].forEach.call((root || document).querySelectorAll('[data-count]'), function (el) { if (!el.dataset.countTo && !still(el)) prep(el); }); };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go(); } };   /* measured in the page's own face, not a fallback's */
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }); }, { threshold: 0.2 });
    /* at 0 from the start (no full figure flashing before the count), its width held so nothing moves while it counts */
    var prep = function (el) { var txt = el.textContent.trim(); el.dataset.countTo = txt; el.setAttribute('aria-label', txt);
      el.style.display = 'inline-block'; el.style.minWidth = el.offsetWidth + 'px';
      var sep = txt.indexOf(',') >= 0 ? ',' : '.', dec = (txt.split(sep)[1] || '').length; el.textContent = (0).toFixed(dec).replace('.', sep);
      io.observe(el); };
    list.forEach(prep);
  })();

  /* AVATARS (2026-12-07, from the A1 landing's reviews) — an empty `.review-avatar.is-letter` gets its name's initials (the first letter of
     the first word and of the last: «Anna K.» → AK) and a tint (data-tint 1–6, section.css), dealt in turn from a shuffle made once a
     visit, so neighbours differ. KitAvatars.tint(root) does the same for cards a page adds later. */
  (function avatars() {
    var order = [1, 2, 3, 4, 5, 6], k = 0;
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    var initials = function (name) { var w = String(name || '').trim().split(/\s+/).filter(Boolean); if (!w.length) return '?';
      return (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); };
    var tint = function (root) { [].forEach.call((root || document).querySelectorAll('.review-avatar.is-letter'), function (el) {
      if (!el.textContent.trim()) { var card = el.closest('.review') || el.parentNode, nm = card && card.querySelector('.review-name b'); el.textContent = initials(nm && nm.textContent); }
      if (!el.dataset.tint) el.dataset.tint = order[k++ % order.length]; }); };
    window.KitAvatars = { tint: tint, initials: initials };
    tint();
  })();

  /* REVIEW FORM (2026-12-07, from the A1 landing's «Leave a review» — Michael 2026-11-24 … 11-28) — [data-review-open] opens the
     .review-form's popup; the scrim, a [data-review-close] and Escape close it, the focus goes back. On send: a rating, ten characters,
     a name and the consent are asked for (the page's own words through KitLang.t), the photos must be ready (photo.js); then the form
     posts as JSON to its data-url and the thank-you takes the form's place. No data-url (a page that only shows it): the thank-you
     at once. A half-written review stays when the popup is closed; a sent one starts afresh. */
  /* REVIEWS MORE (2026-12-07) — a .sec-reviews with more than two reviews gets «Show more» (the kit's ghost button) under them; on a
     phone only the first two show until it is pressed (section.css). KitReviews.more(sec) for a section a page fills later. */
  /* THE GOOGLE BADGE OVER THE FIRST SCREENS (2026-12-07, from the A1 landing — 2026-11-24 / 11-25 / 12-04, Michael) — section.css «THE
     GOOGLE BADGE»: on a computer gone past 1.6 windows; on a phone and a tablet gone once the hero's bottom is above 60 % of the window;
     on a phone aside (.is-foot) once data-foot's top is above 60 % of the window. */
  (function gbadge() {
    var b = document.querySelector('.gbadge.is-float'); if (!b) return;
    var pick = function (list) { var a = (list || '').split('|'); for (var i = 0; i < a.length; i++) { var e = a[i].trim() && document.querySelector(a[i].trim()); if (e) return e; } return null; };
    var foot = pick(b.getAttribute('data-foot')) || document.querySelector('.sec-footer');
    var narrow = matchMedia('(max-width: 1279px), (hover: none) and (pointer: coarse)');
    var hero = function () { return pick(b.getAttribute('data-hero')) || document.querySelector('main .sec'); };
    var past = function () { if (!narrow.matches) return scrollY > innerHeight * 1.6; var h = hero(); return !!h && h.getBoundingClientRect().bottom < innerHeight * 0.6; };
    var tick = false, set = function () { tick = false; var p = past(); b.classList.toggle('is-gone', p); b.classList.toggle('is-gone-m', narrow.matches && p);
      b.classList.toggle('is-foot', !!foot && foot.getBoundingClientRect().top < innerHeight * 0.6); };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true }); set();
  })();

  (function reviewsMore() {
    var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };
    var more = function (sec) {
      if (!sec || sec.querySelector('.review-more') || sec.querySelectorAll('.review').length <= 2) return;
      var slider = sec.querySelector('.slider'); if (!slider) return;
      var row = document.createElement('div'); row.className = 'review-more';
      row.innerHTML = '<button class="btn btn-ghost" type="button"></button>'; row.firstChild.textContent = T('Show more');
      row.firstChild.addEventListener('click', function () { sec.classList.add('is-all'); row.remove(); });
      slider.parentNode.insertBefore(row, slider.nextSibling);
    };
    window.KitReviews = { more: more };
    var all = function () { [].forEach.call(document.querySelectorAll('.sec-reviews'), more); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  })();

  (function reviewForm() {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', reviewForm); return; }   /* the popup may come after this script */
    var form = document.querySelector('.review-form'); if (!form) return;
    var pop = form.closest('.popup-overlay'), msg = form.querySelector('.review-form-msg'), last = null, busy = false;
    var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };
    var lang = function () { return (window.KitLang && KitLang.lang) || document.documentElement.lang || 'en'; };
    var say = function (t) { if (!msg) return; msg.textContent = t || ''; msg.hidden = !t; };
    var part = function (q) { return form.querySelector(q); };
    var open = function (on) {
      pop.hidden = !on; document.documentElement.classList.toggle('regions-lock', on);
      if (on) { say(''); setTimeout(function () { (part('textarea') || part('.rating input')).focus({ preventScroll: true }); }, 30); }
      else if (last) last.focus({ preventScroll: true });
    };
    var reset = function () { form.reset(); part('.review-form-body').hidden = false; part('.review-form-done').hidden = true;
      part('[data-review-send]').hidden = false; part('[data-review-ok]').hidden = true; };   /* photo.js empties its photos on the form's reset */
    var done = function () { part('.review-form-body').hidden = true; part('.review-form-done').hidden = false; form.scrollTop = 0;
      part('[data-review-send]').hidden = true; var ok = part('[data-review-ok]'); ok.hidden = false; ok.focus({ preventScroll: true }); };
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-review-open]'); if (!b) return;
      last = b; if (!part('.review-form-done').hidden) reset(); open(true); });
    pop.addEventListener('click', function (e) { if (e.target === pop || (e.target.closest && e.target.closest('[data-review-close]'))) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) open(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var f = new FormData(form), o = {}; f.forEach(function (v, k) { if (typeof v === 'string') o[k] = v; });
      if (!o.rating) return say(T('Choose a rating.'));
      if ((o.text || '').trim().length < 10) return say(T('Write a few words — at least 10 characters.'));
      if ((o.name || '').trim().length < 2) return say(T('Enter your name.'));
      if (o.agree !== 'yes') return say(T('Please agree to publication.'));
      if (part('.photo-drop-item.is-busy')) return say(T('The photos are still being prepared — a moment.'));
      var url = form.getAttribute('data-url'); if (!url) { say(''); return done(); }
      o.lang = lang(); busy = true; say(''); var btn = part('[data-review-send]'); btn.disabled = true;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), credentials: 'same-origin' })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j }; }, function () { return { ok: false, status: r.status, j: {} }; }); })
        .then(function (res) {
          busy = false; btn.disabled = false;
          if (!res.ok || !res.j.ok) return say(T(res.status === 429 ? 'Too many tries — please wait a minute.' : 'That did not work. Please try again in a minute.'));
          done();
        }, function () { busy = false; btn.disabled = false; say(T('That did not work. Please try again in a minute.')); });
    });
  })();

  (function lockups() {
    var D = {}; (window.DEVICES || []).forEach(function (d) { if (d.svg && !D[d.code]) D[d.code] = d.svg; });
    [].forEach.call(document.querySelectorAll('.sec-lockup[data-device]'), function (el) {
      var svg = D[el.dataset.device]; if (!svg) return;
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.device);
      el.setAttribute('role', 'img'); el.innerHTML = svg;
    });
    /* ── NAMES AS LOGOS (2026-12-08, from the A1 landing's «LOCKUPS») ── a product's name in running words becomes its mark;
       the text stays for no script, the mark carries it as its aria-label. Longest codes first, so «A1G2» is not «A1». */
    var CODES = Object.keys(D).sort(function (a, b) { return b.length - a.length; });
    var esc = function (c) { return c.replace(/[-.]/g, '\\$&'); };
    var SKIP = 'script, style, title, option, textarea, input, select, .sec-lockup, .no-lockups, .sec-ph, [contenteditable]';
    function swap(el) {
      if (!CODES.length || !el) return;
      var list = (el.getAttribute('data-lockups') || '').split(/[\s,]+/).filter(function (c) { return D[c]; });
      var codes = list.length ? list : CODES;
      var re = new RegExp('(^|[^\\w-])(' + codes.map(esc).join('|') + ')(?![\\w-])', 'g');
      var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
        re.lastIndex = 0;
        return n.parentElement.closest(SKIP) || !re.test(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
      var hits = []; while (walk.nextNode()) hits.push(walk.currentNode);
      hits.forEach(function (n) {
        var v = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(v))) {
          var at = m.index + m[1].length, code = m[2];
          frag.append(v.slice(last, at));
          var span = document.createElement('span');
          span.className = 'sec-lockup is-word'; span.setAttribute('role', 'img'); span.setAttribute('aria-label', code);
          span.setAttribute('data-lockup-auto', ''); span.innerHTML = D[code]; last = at + code.length;
          /* the punctuation right after a mark stays on its line (the landing, 2026-12-03: «восклицательный знак нельзя переносить») */
          var tail = (v.slice(last).match(/^[!?.,:;…)»"”]+/) || [''])[0];
          if (tail) { var nw = document.createElement('span'); nw.className = 'sec-lockup-hold'; nw.append(span, tail); frag.append(nw); last += tail.length; re.lastIndex = last; }
          else frag.append(span);
        }
        frag.append(v.slice(last)); n.replaceWith(frag);
      });
    }
    function unswap(el) {   /* the marks back to their words */
      if (!el) return;
      [].forEach.call(el.querySelectorAll('.sec-lockup[data-lockup-auto]'), function (s) {
        var hold = s.parentNode.classList && s.parentNode.classList.contains('sec-lockup-hold') ? s.parentNode : null;
        s.replaceWith(document.createTextNode(s.getAttribute('aria-label')));
        if (hold) hold.replaceWith(document.createTextNode(hold.textContent));
      });
      el.normalize();
    }
    function watch(el) {   /* done now, and again whenever the block is drawn again */
      if (!el || el.__lockups) return; swap(el);
      if (!window.MutationObserver) return;
      var busy = false;
      el.__lockups = new MutationObserver(function () { if (busy) return; busy = true;
        requestAnimationFrame(function () { el.__lockups.disconnect(); swap(el); el.__lockups.observe(el, { childList: true, subtree: true, characterData: true }); busy = false; }); });
      el.__lockups.observe(el, { childList: true, subtree: true, characterData: true });
    }
    function unwatch(el) { if (el && el.__lockups) { el.__lockups.disconnect(); el.__lockups = null; } unswap(el); }
    [].forEach.call(document.querySelectorAll('.has-lockups'), function (el) { if (el.hasAttribute('data-lockups-once')) swap(el); else watch(el); });
    window.KitLockups = { swap: swap, unswap: unswap, watch: watch, unwatch: unwatch };
  })();
  /* ── EVEN ROOM (2026-12-08, from the A1 landing's «THE TEXT SECTIONS SIT IN THE MIDDLE» — Michael 2026-11-25 / 11-27) ── in a block
     with .is-even-room (the page's stack), a quote between sections is padded so what is seen above it and under it is the page's room
     (--sec-room: 64 / 116 / 132) — measured to what really shows on each side: the last words or cards before it, a banner's sheet
     (its frame) or the first cards after it; a banner comes up over a quote's foot, a board of cards brings its own padding, so the same
     padding looked 170 above and 50 under. .no-even-room on a quote keeps its own (a hand-over timed with something else).
     UNDER A BANNER (2026-12-08, from the A1 landing's #bottles, #save, #tank): a section right after a banner (.sec-cover) is measured
     the same way from the banner's sheet to what shows first in it — the room seen whatever frame or head it opens with; cards under
     their banner (.sec-products) keep the banner's 24 (section.css «CARDS UNDER THEIR BANNER»), a quote has its own measure above.
     CARDS ON CARDS (2026-12-08 15:41, Michael: «две карточки подряд, где есть баннер или карточки, но между ними нету текста … отступ
     такой же, как по бокам от вьюпорта»): on every page, no class needed — a board of cards or a banner (cards, products, tech cards,
     expanding banners, a banner's sheet) right after another, with no title of its own showing over it, stands as far under it as the
     cards stand from the window's side (the narrower of the two); a title switched on, the section's room comes back. Two banners keep their own 24 (section.css).
     .no-join on the lower one keeps its room. */
  (function () {
    var box = document.querySelector('.is-even-room');
    var stack = box || document.querySelector('.sec-stack') || document.body;
    var t = 0, R = document.documentElement;
    var CARD = '.sec-cards, .sec-products, .sec-tech, .sec-expand, .sec-cover, .sec-hero:not(.is-scroll)';   /* a hero's frame is a sheet too (2026-12-08 16:19) */
    var shown = function (e) { return e.offsetHeight > 2 && !e.classList.contains('sr-only'); };
    var top1 = function () { return [].filter.call(stack.querySelectorAll('section.sec'), function (x) { return !x.parentElement.closest('section.sec') && x.offsetHeight; }); };
    var left = function (s) {   /* the cards' (or the sheet's) edge from the window's side */
      var hf = s.classList.contains('sec-hero') && s.querySelector(':scope > .hero-frame');
      if (hf) return hf.getBoundingClientRect().left;
      if (s.classList.contains('sec-cover')) {   /* the sheet: its ::before, or the frame's clip (a phone's banner is cut to the grid's margin) */
        return s.getBoundingClientRect().left + Math.max(parseFloat(getComputedStyle(s, '::before').left) || 0, clipOf(s)[3]);
      }
      return s.getBoundingClientRect().left + (parseFloat(getComputedStyle(s).paddingLeft) || 0);   /* a board's cards: inside its padding (a carousel's track runs to the window) */
    };
    var clipOf = function (s) {   /* a frame's clip-path: inset(t r b l) → [t, r, b, l] in px (0 without one) */
      var cl = /inset\(([^)]*)\)/.exec(getComputedStyle(s).clipPath || ''), v = cl ? cl[1].split(' round ')[0].trim().split(/\s+/).map(function (x) { return parseFloat(x) || 0; }) : [];
      if (!v.length) return [0, 0, 0, 0];
      return [v[0], v.length > 1 ? v[1] : v[0], v.length > 2 ? v[2] : v[0], v.length > 3 ? v[3] : (v.length > 1 ? v[1] : v[0])];
    };
    var seen = function (s) {
      var hf = s.classList.contains('sec-hero') && s.querySelector(':scope > .hero-frame');
      if (hf) { var hr = hf.getBoundingClientRect(); return [hr.top, hr.bottom]; }   /* a hero: its frame */
      if (s.classList.contains('sec-cover')) { var r = s.getBoundingClientRect(), i = Math.max(parseFloat(getComputedStyle(s, '::before').top) || 0, clipOf(s)[0]); return [r.top + i, r.bottom - i]; }   /* the sheet: its ::before, or the frame's clip */
      var k = [].filter.call(s.children, function (c) { return c.offsetHeight && getComputedStyle(c).position !== 'absolute'; });
      if (!k.length) { var b = s.getBoundingClientRect(); return [b.top, b.bottom]; }
      return [Math.min.apply(0, k.map(function (c) { return c.getBoundingClientRect().top; })), Math.max.apply(0, k.map(function (c) { return c.getBoundingClientRect().bottom; }))];
    };
    var near = function (s, dir) { var x = s[dir]; while (x && !x.offsetHeight) x = x[dir]; return x; };
    var joins = [];
    var fit = function () {
      joins.forEach(function (j) { j.style.removeProperty('padding-top'); j.style.removeProperty('margin-top'); });
      var list = top1();
      joins = list.filter(function (b, i) {
        var a = list[i - 1]; if (!a || !b.matches(CARD) || !a.matches(CARD) || b.classList.contains('no-join')) return false;
        if (a.classList.contains('has-mfold') || b.classList.contains('has-mfold')) return false;   /* the folds keep their own rhythm */
        if (a.classList.contains('sec-cover') && b.classList.contains('sec-cover')) return false;
        return b.matches('.sec-cover, .sec-hero') || ![].some.call(b.children, function (c) { return c.matches('.sec-head, .sec-bar') && shown(c); });   /* a banner's words are on its sheet */
      });
      var qs = box ? [].slice.call(box.querySelectorAll('.sec-quote:not(.no-even-room)')) : [];
      var ups = box ? [].slice.call(box.querySelectorAll('.sec-cover + .sec:not(.sec-cover):not(.sec-products):not(.sec-quote):not(.no-even-room)')).filter(function (u) { return joins.indexOf(u) < 0; }) : [];
      qs.forEach(function (q) { q.style.removeProperty('padding-top'); q.style.removeProperty('padding-bottom'); });
      ups.forEach(function (u) { u.style.removeProperty('padding-top'); });
      var G = parseFloat(getComputedStyle(R).getPropertyValue('--sec-room')) || 64;
      R.classList.add('sec-measuring');
      qs.forEach(function (q) { if (q.offsetHeight) { q.style.setProperty('padding-top', '0px', 'important'); q.style.setProperty('padding-bottom', '0px', 'important'); } });
      qs.forEach(function (q) {
        if (!q.offsetHeight) return;
        var me = seen(q), p = near(q, 'previousElementSibling'), n = near(q, 'nextElementSibling');
        var a = p ? me[0] - seen(p)[1] : 0, b = n ? seen(n)[0] - me[1] : 0;
        q.style.setProperty('padding-top', Math.max(0, Math.round(G - a)) + 'px', 'important');
        q.style.setProperty('padding-bottom', Math.max(0, Math.round(G - b)) + 'px', 'important');
      });
      ups.forEach(function (u) { if (u.offsetHeight) u.style.setProperty('padding-top', '0px', 'important'); });
      ups.forEach(function (u) {
        if (!u.offsetHeight) return;
        var a = seen(u)[0] - seen(u.previousElementSibling)[1];
        u.style.setProperty('padding-top', Math.max(0, Math.round(G - a)) + 'px', 'important');
      });
      joins.forEach(function (b) { if (!b.matches('.sec-cover, .sec-hero')) b.style.setProperty('padding-top', '0px', 'important'); });
      joins.forEach(function (b) {
        var i = list.indexOf(b), a = list[i - 1], gap = seen(b)[0] - seen(a)[1], side = Math.max(0, Math.min(left(a), left(b)));   /* the narrower of the two edges: a sheet to the window's edge stands on the cards */
        var m = parseFloat(getComputedStyle(b).marginTop) || 0;
        b.style.setProperty('margin-top', Math.round(m + side - gap) + 'px', 'important');
      });
      void R.offsetWidth; R.classList.remove('sec-measuring');
    };
    var soon = function () { clearTimeout(t); t = setTimeout(fit, 120); };
    addEventListener('load', soon); addEventListener('resize', soon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    soon();
    /* a section drawn again (a title switched on or off, cards added) is measured again */
    if (window.MutationObserver) new MutationObserver(function (ms) {
      if (ms.some(function (m) { return m.attributeName === 'hidden' || (m.type === 'childList' && m.target.matches && m.target.matches('section.sec, .sec-stack, .pv-has-ctl')); })) soon();   /* a section drawn again, not a word or a counter inside it */
    }).observe(stack, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.KitEvenRoom = { fit: soon };   /* a page that changes a section later asks again */
  })();
  /* ── TECH CARDS (2026-12-08 15:17, Michael) ── a title's <br> is the computer's line; on a phone section.css hides it and the title
     runs on — a space before each break keeps its words apart. KitTechCards.words(el) for cards a page draws later. */
  (function () {
    function words(root) {
      [].forEach.call((root || document).querySelectorAll('.tech-value br'), function (br) {
        var p = br.previousSibling; if (!(p && p.nodeType === 3 && /\s$/.test(p.nodeValue))) br.parentNode.insertBefore(document.createTextNode(' '), br);
      });
    }
    words(); window.KitTechCards = { words: words };
  })();
  /* REVEAL (2026-11-04) — sections come in as they enter the window (section.css REVEAL); the ones on the first
     screen are in at once. Grid cards get --rv-i (the 0.3 s steps). Slides rise like cards when their section
     is in — those in view 0.3 s apart (--rv-d), the rest at once; not on a phone. Not under reduced motion. */
  (function reveal() {
    /* ON A PHONE THE SECTIONS STAND STILL (2026-12-09, Michael: «отключить анимацию, когда секции сдвигаются по позиции наверх при
       скролле и opacity … и появление текста в текстовых секциях … на уровне кита»): up to 767 no section, card or banner word
       rises or fades in on the scroll — they are simply there; every other motion of the kit stays. */
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-width: 767px)').matches || !('IntersectionObserver' in window)) return;
    var secs = [].slice.call(document.querySelectorAll('section.sec')).filter(function (s) { return !s.parentNode.closest('section.sec') && !still(s); });
    if (!secs.length) return;
    var CARDS = ':is(.sec-cards-grid, .sec-products-grid, .sec-bento-grid, .fig-grid, .tech-grid, .num-grid, .sec-grid) > *';
    var step = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--reveal-step')) || 300; };
    var vh = innerHeight, tracks = [];
    /* the slides: waiting in view until their section is in */
    var sectionIn = function (s) { return !s.classList.contains('rv') || s.classList.contains('is-in'); };
    [].forEach.call(document.querySelectorAll('.slider-track'), function (t) {
      var sec = t.closest('section.sec'); if (!sec || still(sec)) return;
      if (matchMedia('(max-width: 767px)').matches) return;   /* a phone's strip simply there, no card after card (2026-12-06, from the A1 landing) */
      var slides = [].slice.call(t.children);
      slides.forEach(function (sl) { sl.classList.add('rv-x'); });
      /* on the reveal: the slides in view rise 0.3 s apart, the rest are in at once (they wait off-screen) */
      var run = function () { var k = 0, tr = t.getBoundingClientRect();
        slides.forEach(function (sl) { var r = sl.getBoundingClientRect(), seen = r.right > tr.left + 8 && r.left < tr.right - 8;
          sl.style.setProperty('--rv-d', seen ? (k++ * step()) + 'ms' : '0ms'); sl.classList.add('is-in'); }); };
      tracks.push({ sec: sec, run: run });   /* run once the sections are marked (below) */
    });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return;
      var s = e.target.__rvSec || e.target; s.classList.add('is-in'); io.unobserve(e.target);
      tracks.forEach(function (t) { if (t.sec === s) t.run(); });
      setTimeout(function () { s.classList.add('is-done'); }, 3600);   /* after the longest stagger (cards: 6 × 0.3 s) */ }); }, { rootMargin: '0px 0px -12% 0px' });
    /* BANNER CONTENT (2026-11-04): in a banner the words come in one by one — the kicker,
       the title, the caption, the price, each button — top down and left to right, 0.07 s apart. */
    var bannerItems = function (s) {
      var items = [];
      [].forEach.call(s.children, function (c) {
        if (c.matches('.sec-media, .sec-banner, .sec-ph')) return;
        if (c.matches('.sec-head, .sec-actions') && c.children.length) [].push.apply(items, c.children); else items.push(c);
      });
      items.map(function (c) { var r = c.getBoundingClientRect(); return [c, Math.round(r.top / 8), r.left]; })
        .sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; })
        .forEach(function (p, k) { p[0].classList.add('rv-c'); p[0].style.setProperty('--rv-d', (k * 70) + 'ms'); });
    };
    secs.forEach(function (s) {
      if (s.getBoundingClientRect().top < vh * 0.88 && !(s.classList.contains('sec-split') && [].every.call(s.children, function (c) { return c.getBoundingClientRect().top > vh * 0.88; }))) return;   // on the first screen: in, no motion
      [].forEach.call(s.querySelectorAll(CARDS), function (c, i) { c.style.setProperty('--rv-i', Math.min(i, 6)); });
      [].forEach.call(s.querySelectorAll('.specs > .specs-row, .compare thead tr, .compare tbody tr, .sec-faq-list > *'), function (r, i) { r.style.setProperty('--rv-r', Math.min(i, 8)); });   /* table rows: 0.07 s apart */
      if (s.classList.contains('sec-cover')) bannerItems(s);
      if (s.classList.contains('sec-text')) [].forEach.call(s.children, function (c, k) { c.style.setProperty('--rv-d', (k * 70) + 'ms'); });   /* top down, 0.07 s apart (2026-11-04; was 0.7) */
      if (s.classList.contains('sec-split')) {   /* the halves: left first, 0.07 s apart (by where they stand) */
        var halves = [].slice.call(s.children).map(function (c) { var r = c.getBoundingClientRect(); return [c, r.left, r.top]; });
        var side = halves.length > 1 && Math.abs(halves[0][1] - halves[1][1]) > 40;   // side by side → by left, stacked → by top
        halves.sort(function (a, b) { return side ? a[1] - b[1] : a[2] - b[2]; })
          .forEach(function (p, k) { p[0].style.setProperty('--rv-d', (k * 70) + 'ms'); });   /* 0.07 s (was 0.7) */
      }
      /* a tall section whose content stands on its middle (image + text, a screen high) is watched by its
         content, not its top — or it would be over before the picture is in view (2026-11-04) */
      var watch = s;
      if (s.classList.contains('sec-split')) { var top = null;
        [].forEach.call(s.children, function (c) { var r = c.getBoundingClientRect(); if (!top || r.top < top.getBoundingClientRect().top) top = c; });
        if (top) { watch = top; top.__rvSec = s; } }
      s.classList.add('rv', 'rv-init'); io.observe(watch);
    });
    tracks.forEach(function (t) { if (sectionIn(t.sec)) t.run(); });   /* a slider on the first screen: its slides now */
    requestAnimationFrame(function () { requestAnimationFrame(function () {   /* the hidden state is drawn with no transition */
      secs.forEach(function (s) { s.classList.remove('rv-init'); }); }); });
  })();
  /* BANNERS ON SCROLL (2026-11-04, Michael: «react to the scroll position, not a delay») — a banner (.sec-cover)
     grow with the page: from --scrub-min (0.8) as the banner's top comes up from the window's foot
     to full size once it has risen 80 % of a window — only on the way in: once open it stays open, going out
     or scrolling back changes nothing (2026-11-04). Nothing runs on a timer. The whole sheet scales, words and all, so
     nothing ever stands outside the frame. The words still come in one by one (REVEAL). Under reduced motion
     or data-motion="off" the banners stand still. A pinned banner is left out (2026-11-20): its picture is
     a window tall, and the scrub mask, which cuts from the element's own middle, would cut it to pieces. */
  (function scrub() {
    if (RM) return;
    var els = [].filter.call(document.querySelectorAll('section.sec-cover:not(.is-pinned)'), function (s) { return !still(s); });
    if (!els.length) return;
    els.forEach(function (s) { s.classList.add('is-scrub'); });
    var min = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scrub-min')) || 0.8; };
    var m = min(), ease = function (t) { return 1 - Math.pow(1 - t, 3); }, ticking = false;
    var draw = function () {
      ticking = false; var vh = innerHeight, span = vh * 0.8;
      els.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;   // far away: leave it
        /* 2026-11-04 (Michael): it opens only as it comes in on the way down; going out — or back up — it stays as it is */
        var pin = Math.min(1, Math.max(0, (vh - r.top) / span));
        if (pin <= (s.__scrub || 0)) return;
        s.__scrub = pin;
        s.style.setProperty('--scrub', (m + (1 - m) * ease(pin)).toFixed(4));
      });
    };
    var ask = function () { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', function () { m = min(); ask(); });
    draw();
  })();
  /* PINNED PICTURE (2026-11-20, Michael) — an option a banner asks for by class: `.is-pinned` on a `.sec-cover`. Nothing runs on the scroll: section.css moves the picture with a scroll-driven
     animation, at half the page's speed (`--pin-rate`). All that is done here is the mark the CSS waits for, so
     that under reduced motion or data-motion="off" the picture stays the picture it always was. */
  (function pinned() {
    if (RM) return;
    [].forEach.call(document.querySelectorAll('.sec-cover.is-pinned'), function (s) {
      if (!still(s)) s.setAttribute('data-pin', '');
    });
  })();
  /* PINNED SCRUB (2026-12-07, from the A1 landing — 2026-11-22, Michael: «the banners grow with the scroll, as in the kit») — a pinned
     banner gets .is-pin-scrub and --scrub from --scrub-min (.8) as it comes up to 1 once it has risen 80 % of a window, only on the
     way in; section.css «PINNED BANNERS GROW IN» opens its frame from the middle. Not on a phone or a tablet, nor where it stands still. */
  (function pinScrub() {
    if (RM || matchMedia('(max-width: 1023px)').matches) return;
    var els = [].filter.call(document.querySelectorAll('section.sec-cover.is-pinned'), function (s) { return !still(s); });
    if (!els.length) return;
    els.forEach(function (s) { s.classList.add('is-pin-scrub'); });
    var m = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scrub-min')) || 0.8;
    var ease = function (t) { return 1 - Math.pow(1 - t, 3); }, ticking = false;
    function draw() {
      ticking = false; var vh = innerHeight, span = vh * 0.8;
      els.forEach(function (s) {
        var r = s.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) return;
        var k = Math.min(1, Math.max(0, (vh - r.top) / span)); if (k <= (s.__pinScrub || 0)) return;
        s.__pinScrub = k; s.style.setProperty('--scrub', (m + (1 - m) * ease(k)).toFixed(4));
      });
    }
    function ask() { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
  })();
  /* MARK (2026-11-04) — the Akvantis mark in the header and the footer: on a hover (or a key's focus) the ring
     stays and the wave rises out through the ring's inside while the same wave comes up from below, through a
     round mask (section.css MARK). The header's mark takes the page to its top. */
  (function mark() {
    var n = 0, NS = 'http://www.w3.org/2000/svg';
    [].forEach.call(document.querySelectorAll('.header-mark > svg, .sec-footer-brand svg'), function (svg) {
      var ps = svg.querySelectorAll(':scope > path'); if (ps.length !== 3 || svg.querySelector('.mark-waves') || still(svg)) return;
      var id = 'mark-clip-' + (++n), defs = document.createElementNS(NS, 'defs'), cp = document.createElementNS(NS, 'clipPath'), c = document.createElementNS(NS, 'circle');
      cp.setAttribute('id', id); c.setAttribute('cx', '24.02'); c.setAttribute('cy', '24.18'); c.setAttribute('r', '21.1');   // the ring's inside
      cp.appendChild(c); defs.appendChild(cp); svg.insertBefore(defs, svg.firstChild);
      var mask = document.createElementNS(NS, 'g'), a = document.createElementNS(NS, 'g');
      mask.setAttribute('clip-path', 'url(#' + id + ')'); mask.setAttribute('class', 'mark-waves');
      a.setAttribute('class', 'mark-wave'); a.appendChild(ps[1]); a.appendChild(ps[2]);
      var b = a.cloneNode(true); b.setAttribute('class', 'mark-wave is-next');
      mask.appendChild(a); mask.appendChild(b); svg.appendChild(mask);
      var host = svg.closest('a, button') || svg; host.classList.add('mark-host');
    });
    [].forEach.call(document.querySelectorAll('a.header-mark'), function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href') || '';
        if (h !== '#top' && h !== '#' && document.querySelector(h)) { var t = document.querySelector(h); if (t.getBoundingClientRect().top + scrollY > 4) return; }
        e.preventDefault();
        scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      });
    });
  })();
  /* EXPAND (2026-11-04; 2026-12-06 from the A1 landing, Michael 2026-11-26 … 12-03) — .xp-row: one card open; from 768 on a pointer
     the card under it opens, a tap or Enter on its button opens it anywhere. From 1024 the closed cards' words are inert; up to
     1023 every card is a banner with its words live. The dots (.xp-dots) follow the open card and open theirs. On a computer
     (≥1280, a fine pointer) the row is as tall as the open card at 16:9 (--xp-h), measured on load and on a resize. */
  (function expand() {
    var hover = matchMedia('(hover: hover) and (min-width: 768px)'), stack = matchMedia('(max-width: 1023px)'),
        wide = matchMedia('(min-width: 1280px) and (hover: hover) and (pointer: fine)');
    /* KitExpand.init(root) for a row drawn later (the kit's preview); each row once */
    function init(root) { [].forEach.call((root || document).querySelectorAll('.xp-row'), function (row) {
      if (row.__xp) return; row.__xp = 1;
      var cards = [].slice.call(row.children), box = row.parentNode.querySelector('.xp-dots'),
          dots = box ? [].slice.call(box.querySelectorAll('.slider-dot')) : [];
      var live = function () { cards.forEach(function (x) { var body = x.querySelector('.xp-body');
        if (body) body.inert = !stack.matches && !x.classList.contains('is-open'); }); };
      var open = function (c) { cards.forEach(function (x, i) { var on = x === c; x.classList.toggle('is-open', on);
        var b = x.querySelector('.xp-toggle'); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (dots[i]) { dots[i].classList.toggle('is-on', on); dots[i].setAttribute('aria-pressed', on ? 'true' : 'false'); } }); live(); };
      cards.forEach(function (c, i) {
        var b = c.querySelector('.xp-toggle'); if (b) b.addEventListener('click', function () { open(c); });
        c.addEventListener('mouseenter', function () { if (hover.matches) open(c); });
        if (dots[i]) dots[i].addEventListener('click', function () { open(c); }); });
      open(row.querySelector('.xp-card.is-open') || cards[0]);
      if (stack.addEventListener) stack.addEventListener('change', live);
      var t = 0, fit = function () {
        if (!wide.matches) { row.style.removeProperty('--xp-h'); return; }
        var on = row.querySelector('.xp-card.is-open'); if (!on) return;
        var gap = parseFloat(getComputedStyle(row).columnGap) || 0, closed = 0;
        cards.forEach(function (c) { if (c !== on) closed += c.getBoundingClientRect().width; });
        row.style.setProperty('--xp-h', Math.round((row.clientWidth - closed - gap * (cards.length - 1)) * 9 / 16) + 'px');
      }, soon = function () { clearTimeout(t); t = setTimeout(fit, 700); };
      addEventListener('resize', soon); if (wide.addEventListener) wide.addEventListener('change', soon);
      setTimeout(fit, 300);
    }); }
    init(); window.KitExpand = { init: init };
  })();
  /* the drawings in a filling quote: the words' gradient is clipped to letters and a drawing has none, so each SVG gets its own — in
     its own units, its ink and grey stops where the words' edge crosses it (the same 64 px blend), the strip's lines walked to find
     where along them the drawing sits (2026-12-06, from the A1 landing — Michael 2026-12-03 21:57) */
  var QG = 0;
  function fillMarks(f, k) {
    var marks = f.querySelectorAll('[role="img"] svg'); if (!marks.length) return;
    var rs = [].slice.call(f.getClientRects()), total = rs.reduce(function (a, r) { return a + r.width; }, 0);
    var inkTo = k * (total + 64) - 64, greyFrom = k * (total + 64), cs = getComputedStyle(f);
    [].forEach.call(marks, function (sv) {
      var b = sv.getBoundingClientRect(); if (!b.width) return;
      var cy = b.top + b.height / 2, pos = 0;
      for (var i = 0; i < rs.length; i++) { if (cy >= rs[i].top && cy <= rs[i].bottom) { pos += b.left - rs[i].left; break; } pos += rs[i].width; }
      var g = sv.__g;
      if (!g) {
        var NS = 'http://www.w3.org/2000/svg', id = 'kit-qg-' + (++QG);
        g = document.createElementNS(NS, 'linearGradient'); g.id = id; g.setAttribute('gradientUnits', 'userSpaceOnUse');
        g.innerHTML = '<stop offset="0"/><stop offset="1"/>';
        var d = document.createElementNS(NS, 'defs'); d.appendChild(g); sv.insertBefore(d, sv.firstChild); sv.__g = g;
        [].forEach.call(sv.querySelectorAll('path, rect, polygon, circle, ellipse'), function (n) { n.style.fill = 'url(#' + id + ')'; });
      }
      var vb = (sv.viewBox && sv.viewBox.baseVal && sv.viewBox.baseVal.width) ? sv.viewBox.baseVal : { x: 0, width: b.width };
      var u = function (px) { return vb.x + (px - pos) * vb.width / b.width; };
      g.setAttribute('x1', u(inkTo)); g.setAttribute('x2', u(greyFrom)); g.setAttribute('y1', 0); g.setAttribute('y2', 0);
      g.children[0].setAttribute('stop-color', cs.getPropertyValue('--ink').trim() || '#111211');
      g.children[1].setAttribute('stop-color', cs.getPropertyValue('--black-800').trim() || '#EDEEEF');
    });
  }
  var PHONE = matchMedia('(max-width: 767px)');
  var moving1 = function (el) { var m = el.closest('[data-motion]'); return !!(m && m.getAttribute('data-motion') === 'on'); };
  function start() {
    var fills = [].slice.call(document.querySelectorAll('.sec-quote-text')).filter(function (q) {
      return !q.querySelector('.is-muted') && !still(q);
    }).map(function (q) {
      var f = q.querySelector('.sec-quote-fill');
      if (!f) { f = document.createElement('span'); f.className = 'sec-quote-fill';
        while (q.firstChild) f.appendChild(q.firstChild); q.appendChild(f); }
      return [q, f];
    });
    var drifts = [].slice.call(document.querySelectorAll('.sec-drift-text')).filter(function (d) { return !still(d); });
    /* WORDS (2026-11-04): the line is cut into words (.drift-w); on a scroll each word trails the line, a little
       more down the line, so the gaps open while the page moves and close smoothly as it stops. */
    drifts.forEach(function (d) {
      if (!d.querySelector('.drift-w')) {
        if (!d.hasAttribute('aria-label')) d.setAttribute('aria-label', d.textContent.trim());
        d.innerHTML = d.textContent.trim().split(/\s+/).map(function (w) {
          return '<span class="drift-w" aria-hidden="true">' + w.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</span>';
        }).join(' ');
      }
      d.__w = [].slice.call(d.querySelectorAll('.drift-w'));
    });
    if (!fills.length && !drifts.length) return;
    var ticking = false;
    function paint() {
      ticking = false;
      var vh = innerHeight, moving = false, now = performance.now();
      var dt = Math.min(0.05, (now - (paint.t || now)) / 1000) || 0.016; paint.t = now;   // seconds since the last frame
      drifts.forEach(function (d) {
        var sec = d.closest('.sec-drift') || d.parentNode, w = sec.clientWidth;
        var m = parseFloat(getComputedStyle(sec).getPropertyValue('--grid-margin')) || 24;
        /* a lead before the first letter (2026-11-04): the line starts at the window's right edge and runs as the
           section comes up, so its first word is read in full; it ends with its last letter a margin in from the
           right. Its whole way is the line's width, at one pixel per pixel scrolled — a screen of it while the
           section comes up, the rest pinned. */
        var sw = d.offsetWidth, x0 = w - m, way = sw;   // offsetWidth: the words' own shifts don't count (scrollWidth did — the line jerked back)
        var run = Math.max(0, way - vh);
        if (sec.__run !== run) { sec.__run = run; sec.style.setProperty('--drift-run', run + 'px'); }
        var r = sec.getBoundingClientRect();
        var t = Math.max(0, Math.min(1, (vh - r.top) / way));   // top at the window's foot → −run (pinned)
        var x = x0 - way * t;
        d.style.setProperty('--drift', x.toFixed(1) + 'px');
        /* each word eases to the line on its own clock (no chain, so no spring-back): the first a little
           (a wheel's steps smoothed), each next 0.14 s later — 0.06, 0.20, 0.34 s… */
        if (!d.__p) d.__p = d.__w.map(function () { return x; });
        var cap = w * 0.8;
        for (var i = 0; i < d.__w.length; i++) {
          var p = d.__p[i] + (x - d.__p[i]) * (1 - Math.exp(-dt / (0.06 + 0.14 * i)));
          p = Math.max(x - cap, Math.min(x + cap, p));
          if (Math.abs(p - x) < 0.3) p = x; else moving = true;
          d.__p[i] = p;
          var o = p - x, css = o ? 'translate3d(' + o.toFixed(1) + 'px,0,0)' : '';
          if (d.__w[i].__css !== css) { d.__w[i].__css = css; d.__w[i].style.transform = css; }
        }
      });
      var phone = PHONE.matches;
      fills.forEach(function (p) {
        var r = p[0].getBoundingClientRect();
        var from = vh * 0.85, to = vh * 0.45 - r.height;      // top at 85 % → foot at 45 %
        var t = (from - r.top) / (from - to);
        t = Math.max(0, Math.min(1, t));
        /* ON A PHONE THE WORDS STAND FULL (2026-12-08 15:29, Michael: «в мобайле должна быть отключена анимация появления текста по
           дефолту … это правило кита»): up to 767 the quote is its whole ink at once, who said it with it; data-motion="on" on the
           quote (or round it) brings the fill back there. Live: a window narrowed to a phone fills, widened it fills with the scroll. */
        if (phone && !moving1(p[0])) { t = 1; if (p[1].__k !== 1) p[1].__k = 0.9999; }   /* at once, not eased */
        p[1].style.setProperty('--fill', (t * 100).toFixed(2) + '%');
        /* eased (2026-12-06, from the A1 landing): --fill-k follows t a little behind, and a drawing in the words fills with them */
        var f = p[1], k = f.__k == null ? t : f.__k; k += (t - k) * (1 - Math.exp(-dt / 0.12));
        if (Math.abs(t - k) < 0.0015) k = t; else moving = true;
        if (k !== f.__k) { f.__k = k; f.style.setProperty('--fill-k', k.toFixed(4)); fillMarks(f, k); }
        /* who said it comes in once the words are white */
        var sec = p[0].closest('.sec-quote'); if (sec) sec.classList.toggle('is-filled', t >= 0.995);
      });
      if (moving) ask();   /* the words still settling */
    }
    function ask() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    if (PHONE.addEventListener) PHONE.addEventListener('change', function () { fills.forEach(function (p) { p[1].__k = null; }); ask(); });
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ask);   /* the line's width is known once the face is in */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ── CURTAIN (2026-12-05, from the A1 landing — Michael 2026-11-23 «a vertical curtain that shows the difference — the door open and
   closed») ── a banner (.sec-cover) with data-compare and data-compare-src (and data-compare-srcset): the second picture lies over the
   first, cut at the curtain; drag across the banner, or the handle with the arrow keys, to move it. The second picture copies the
   first one's crop (style). data-compare-label names the handle for a screen reader (KitLang translates it; «Compare» without).
   Off while data-compare-src is empty. Left of the curtain: the second picture; right: the first. The look is section.css «CURTAIN».
   (The landing's own words, kept:) */
/* ── CURTAIN (2026-11-23, Michael: «a vertical curtain that shows the difference — the door open and closed») ── a banner
   with data-compare and data-compare-src: the second picture lies over the first, cut at the curtain; drag across the
   banner (or the handle with the arrow keys) to move it. The second picture copies the first one's crop (style). Off
   while data-compare-src is empty. Left of the curtain: the second picture (the front closed); right: the first (open). */
(function () {
  /* the glide (2026-12-07 22:41, Michael: «88 px to the left and to the right, no more»): from the middle 88 px to the left, across
     to 88 px right of the middle, back to the middle — eased, a hand on the curtain stops it */
  function play(sec) {
    var c = sec.__cmp; if (!c) return; var stop = false, quit = function () { stop = true; sec.style.removeProperty('--cmp-t'); };
    sec.addEventListener('pointerdown', quit, { once: true }); c.handle.addEventListener('keydown', quit, { once: true });
    var d = 88 / (sec.getBoundingClientRect().width || 1) * 100, t = 0;
    [[50 - d, 700], [50 + d, 1200], [50, 700]].forEach(function (st) {
      setTimeout(function () { if (stop) return; sec.style.setProperty('--cmp-t', st[1] + 'ms'); c.set(st[0], true); }, t); t += st[1] + 80; });
    setTimeout(function () { if (!stop) { sec.style.removeProperty('--cmp-t'); sec.classList.remove('is-soft'); } }, t);
  }
  /* INTRO (2026-12-07, Michael 22:37: «an option — the curtain's animation, as an intro») — `.has-intro` on the banner: once it is half
     in the window the curtain glides 88 px to each side of the middle and back — once. Under reduced motion or data-motion="off" it
     stands still. */
  function intro(sec) {
    var c = sec.__cmp; if (!c) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || sec.closest('[data-motion="off"]') || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return; io.disconnect(); play(sec);
    }, { threshold: 0.5 });
    io.observe(sec);
  }
  window.KitCurtain = { play: play, intro: intro };   /* a page that sets .has-intro later (the kit's preview) */
  [].forEach.call(document.querySelectorAll('section[data-compare]'), function (sec) {
    var src = sec.getAttribute('data-compare-src'), base = sec.querySelector('img.sec-media'); if (!src || !base) return;
    var top = base.cloneNode(false); top.classList.add('sec-compare-top'); top.removeAttribute('srcset'); top.removeAttribute('sizes'); top.removeAttribute('data-refract');
    top.removeAttribute('data-refract-alt'); top.removeAttribute('data-late-srcset');   /* not the first picture's late sizes (2026-11-27, «the curtain does not work»: LATE SRCSET gave the closed picture the open one's files) */ top.classList.add('lp-cmp-top'); top.alt = ''; top.setAttribute('aria-hidden', 'true');
    var set2 = sec.getAttribute('data-compare-srcset'); if (set2) { top.setAttribute('srcset', set2); top.setAttribute('sizes', base.getAttribute('sizes') || '100vw'); }   /* the same sizes as the first picture: as sharp at its zoom */
    top.src = src;
    base.after(top);
    var h = document.createElement('button'); h.type = 'button'; h.className = 'sec-compare-handle';
    var label = sec.getAttribute('data-compare-label') || 'Compare'; h.setAttribute('aria-label', (window.KitLang && KitLang.t(label)) || label);
    h.setAttribute('role', 'slider'); h.setAttribute('aria-valuemin', '0'); h.setAttribute('aria-valuemax', '100');
    h.innerHTML = '<svg class="sec-compare-chev is-l" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><svg class="sec-compare-chev is-r" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';   /* two chevrons, no disc (Michael, 14:55) */ top.after(h);
    sec.classList.add('has-compare');
    var p = 50;
    /* the picture may be scaled and moved (its crop, style="scale … translate …"): the cut is drawn in the picture's own
       coordinates, so the line stays under the pointer — section x → picture x: (x − ½ − tx) / scale + ½ */
    function cut (x) {
      var cs = getComputedStyle(top), sc = parseFloat(cs.scale) || 1, tr = (cs.translate || '').split(' '), tx = 0;
      if (tr[0] && tr[0] !== 'none') tx = /%$/.test(tr[0]) ? parseFloat(tr[0]) / 100 : parseFloat(tr[0]) / (top.offsetWidth || 1);
      return Math.max(0, Math.min(100, ((x / 100 - 0.5 - tx) / sc + 0.5) * 100));
    }
    function set (v, soft) {
      p = Math.max(0, Math.min(100, v)); sec.classList.toggle('is-soft', !!soft);
      sec.style.setProperty('--cmp', p + '%'); top.style.setProperty('clip-path', 'inset(0 ' + (100 - cut(p)) + '% 0 0)', 'important');   /* important: a phone's banners drop every picture's clip (2026-11-25 23:17 — the curtain was dead there) */
      h.setAttribute('aria-valuenow', Math.round(p));
    }
    set(50);
    var on = false;
    sec.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('a, button:not(.sec-compare-handle), input, .sec-head')) return;
      on = true; sec.setPointerCapture && sec.setPointerCapture(e.pointerId); move(e);
    });
    function move (e) { var r = sec.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    sec.addEventListener('pointermove', function (e) { if (on) move(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { sec.addEventListener(t, function () { on = false; }); });
    h.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? -5 : e.key === 'ArrowRight' ? 5 : 0; if (!d) return; e.preventDefault(); set(p + d, true);
    });
    /* no hint sweep (2026-11-23, Michael: «the bounce is too much») — the chevrons on the line say it moves */
    /* .has-intro: INTRO, above */
    sec.__cmp = { set: set, handle: h };
    /* a curtain banner plays its intro by default (2026-12-08 13:18, Michael); `.no-intro` stops it; another compare only with `.has-intro` */
    if (sec.classList.contains('is-curtain') ? !sec.classList.contains('no-intro') : sec.classList.contains('has-intro')) intro(sec);
  });
})();

/* ── PRODUCT CARDS (2026-12-06, from the A1 landing — the taps' cards, Michael 2026-11-21 … 11-24) ── `.sec-products` (section.css «PRODUCT CARDS»;
   .sec-cards.is-product until 2026-12-07). A card with data-gallery: its strip holds every view of the product in the chosen finish
   (data-<finish>="a.webp,b.webp", the names under the section's data-pic-dir; the card's data-fr-key goes on each view as data-fr,
   the framing studio's key); only the view in sight and its neighbours load; the arrows step it, the dead end's arrow is
   disabled. A finish's disc (.swatch-btn[data-product-finish]) is marked, its name (aria-label) is written into .product-finish-name,
   the card is tinted (.is-black for bk/black, .is-gold for gd/gold) and the strip is rebuilt in that finish on the same view. */
(function () {
  var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };
  /* A FINISH NOT ON SALE (2026-12-10, Michael: «K1 пока только в нержавейке, остальные — очікується; K3 — очікується»): a disc with
     data-soon makes the card .is-unavailable (section.css «UNAVAILABLE») while it is chosen — the badge «Expected» (the page's own
     .product-badge, or one made here), its Buy switched off; 'kit-unavailable' on the card tells the page */
  function out (card, on) {
    if (card.classList.contains('is-unavailable') === on && !on) return;
    card.classList.toggle('is-unavailable', on);
    var bd = card.querySelector(':scope > .product-badge');
    if (!bd && on) { bd = document.createElement('span'); bd.className = 'product-badge'; bd.textContent = T('Expected'); card.insertBefore(bd, card.firstChild); }
    if (bd) bd.hidden = !on;
    var b = card.querySelector('.sec-actions > [data-add]');
    if (b) { if (on) { b.setAttribute('aria-disabled', 'true'); b.classList.add('is-mono'); } else { b.removeAttribute('aria-disabled'); b.classList.remove('is-mono'); } }
    card.dispatchEvent(new CustomEvent('kit-unavailable', { bubbles: true, detail: { on: on } }));
  }
  function idx (tr) { return tr.clientWidth ? Math.round(tr.scrollLeft / tr.clientWidth) : 0; }
  function near (tr, i) {
    for (var k = i - 1; k <= i + 1; k++) { var im = tr.children[k]; if (im && im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } }
  }
  function mark (card) {
    var tr = card.querySelector('.product-gal-track'), i = idx(tr); near(tr, i);
    var n = tr.children.length, p = card.querySelector('.product-gal-btn.is-prev'), q = card.querySelector('.product-gal-btn.is-next');
    if (p) p.disabled = i <= 0; if (q) q.disabled = i >= n - 1;
  }
  function build (card, fin) {
    var tr = card.querySelector('.product-gal-track'); if (!tr) return;
    var at = idx(tr), sec = card.closest('[data-pic-dir]'), dir = sec ? sec.getAttribute('data-pic-dir') : '';
    var list = (card.getAttribute('data-' + fin) || '').split(',').filter(Boolean);
    var fr = card.dataset.frKey ? ' data-fr="' + card.dataset.frKey + '"' : '';
    tr.innerHTML = list.map(function (f) { return '<img' + fr + ' loading="lazy" data-src="' + dir + f + '" alt="" draggable="false">'; }).join('');
    tr.scrollLeft = Math.min(at, list.length - 1) * tr.clientWidth;
    mark(card);
  }
  function init (root) { [].forEach.call((root || document).querySelectorAll('.sec-products .product-card[data-gallery]'), function (card) {
    if (card.__gal) return; card.__gal = true;
    var on = card.querySelector('[data-product-finish].is-active') || card.querySelector('[data-product-finish]');
    build(card, on ? on.dataset.productFinish : 'st');
    if (on && on.hasAttribute('data-soon')) out(card, true);
    var tr = card.querySelector('.product-gal-track'), tick = false; if (!tr) return;
    tr.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; mark(card); }); } }, { passive: true });
    [].forEach.call(card.querySelectorAll('.product-gal-btn'), function (b) {
      b.addEventListener('click', function () { tr.scrollBy({ left: (b.classList.contains('is-prev') ? -1 : 1) * tr.clientWidth, behavior: 'smooth' }); });
    });
  }); }
  init();
  window.KitProducts = { init: init };   /* cards a page draws later (the kit's preview) */
  document.addEventListener('click', function (e) {
    var sw = e.target.closest && e.target.closest('.sec-products [data-product-finish]'); if (!sw) return;
    var card = sw.closest('.product-card'); if (!card) return;
    [].forEach.call(card.querySelectorAll('[data-product-finish]'), function (x) { var on = x === sw; x.classList.toggle('is-active', on); x.setAttribute('aria-checked', on); });
    var f = sw.dataset.productFinish;
    card.classList.toggle('is-black', /^(black|bk)$/.test(f)); card.classList.toggle('is-gold', /^(gold|gd)$/.test(f));
    out(card, sw.hasAttribute('data-soon'));
    var name = card.querySelector('.product-finish-name'); if (name) name.textContent = sw.getAttribute('aria-label');
    if (card.hasAttribute('data-gallery')) build(card, f);
    /* a row's cut-out in the finish (section.css «A CARD AS A ROW ON A PHONE»: data-row-<finish>) */
    var rp = card.querySelector('.product-row-pic'), rf = card.getAttribute('data-row-' + f); if (rp && rf) rp.src = rf;
  });
})();

/* ── DRAG (2026-12-06, from the A1 landing — 2026-11-27 14:04, Michael: «the horizontal sliders must work by dragging with the mouse on a desktop, not only
   by the dots; on the adaptives by swipes») — a touch screen swipes the native track already; with a mouse every horizontal track that
   scrolls (the kit's sliders, a row of cards wider than its box) follows the pointer while pressed, then settles on the nearest card.
   A drag of more than 5 px is not a click (no link or card opens under it). */
(function () {
  var sel = '.slider-track, .sec-cards-grid, .sec-products-grid';
  var t = null, x0 = 0, s0 = 0, moved = false, snap = '';
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    var el = e.target.closest && e.target.closest(sel); if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    if (e.target.closest('a, button, input, select, textarea, label, [contenteditable]')) return;
    t = el; x0 = e.clientX; s0 = el.scrollLeft; moved = false;
    snap = el.style.scrollSnapType; el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
  });
  addEventListener('pointermove', function (e) {
    if (!t) return; var dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 5) { moved = true; t.classList.add('is-dragging'); }
    if (moved) { t.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  var end = function () {
    if (!t) return; var el = t; t = null; el.classList.remove('is-dragging');
    if (!moved) { el.style.scrollSnapType = snap; el.style.scrollBehavior = ''; return; }
    /* the nearest card: a card's place on the track is its distance from the first card (start-aligned and centred tracks alike —
       the track's own padding puts the first card where it rests) */
    var kids = [].slice.call(el.children).filter(function (k) { return k.offsetWidth; }), first = kids[0], best = null, bd = 1e9;
    kids.forEach(function (k) { var at = k.offsetLeft - first.offsetLeft, d = Math.abs(at - el.scrollLeft); if (d < bd) { bd = d; best = at; } });
    el.style.scrollBehavior = '';
    el.scrollTo({ left: best == null ? el.scrollLeft : best, behavior: 'smooth' });
    setTimeout(function () { el.style.scrollSnapType = snap; }, 450);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  /* the click that ends a drag goes nowhere; nor does the browser's own drag of a picture */
  document.addEventListener('click', function (e) { if (moved && e.target.closest && e.target.closest(sel)) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest(sel)) e.preventDefault(); });
})();


/* EACH CARD BY ITSELF (2026-12-09, from the A1 landing; section.css) — inside .is-cards-each every grid card comes in when it is itself
   12 % into the window; cards reached together 1 step apart (three at most), their delay dropped after so a later fade has none */
(function () {
  var box = document.querySelector('.is-cards-each'); if (!box || matchMedia('(max-width: 767px)').matches) return;   /* a phone: still (REVEAL) */
  var cards = [].slice.call(box.querySelectorAll('.sec-cards-grid > *, .sec-products-grid > *, .sec-bento-grid > *, .fig-grid .fig-card, .tech-grid .tech-card'));
  if (!cards.length) return;
  cards.forEach(function (c) { c.classList.add('rv-card'); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('is-in'); }); return; }
  var step = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--reveal-step')) || 300;
  var io = new IntersectionObserver(function (es) {
    var inn = es.filter(function (e) { return e.isIntersecting; }).map(function (e) { var r = e.boundingClientRect; return [e.target, Math.round(r.top / 40), r.left]; });
    inn.sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; });
    inn.forEach(function (p, k) {
      var c = p[0], d = Math.min(k, 3) * step; c.style.setProperty('--rv-card-d', d + 'ms'); c.classList.add('is-in'); io.unobserve(c);
      setTimeout(function () { c.style.removeProperty('--rv-card-d'); }, d + 1200);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  cards.forEach(function (c) { io.observe(c); });
})();

/* A LINK TO ONE PANEL (2026-12-09, from the A1 landing's «the buttons scroll to the FAQ and open the right fold at once») —
   a[data-panel="id"]: the folded section round that panel opens (mobile-fold.js), the panel's own button opens it, and the page
   glides to it under the header, following it while the folds open (glide.js); the address keeps the section's #. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-panel]'); if (!a || e.button || e.metaKey || e.ctrlKey) return;
  var panel = document.getElementById(a.getAttribute('data-panel')), btn = panel && document.querySelector('[aria-controls="' + panel.id + '"]');
  if (!btn) return;
  e.preventDefault(); e.stopPropagation();
  var sec = btn.closest('[data-mfold]');
  if (window.MobileFold && sec && matchMedia('(max-width: 767px)').matches) MobileFold.open(sec);
  if (btn.getAttribute('aria-expanded') !== 'true') btn.click();
  var plate = btn.closest('.plate') || btn;
  var head = document.querySelector('.header'), off = (head ? head.getBoundingClientRect().bottom : 80) + 24;
  setTimeout(function () { (window.KitGlide || function (t) { t.scrollIntoView({ behavior: 'smooth' }); })(plate, { offset: off }); }, 60);
  try { if (sec && sec.id) history.replaceState(null, '', '#' + sec.id); } catch (er) {}
}, true);

/* LATE SRCSET (2026-12-09, from the A1 landing, perf) — img[data-late-srcset]: its big sizes are given only once it is really within a
   screen of the window (native lazy loading measured the page before tall sections grew and fetched 3840 files early); until then
   the img shows its own small src */
(function () {
  var imgs = document.querySelectorAll('img[data-late-srcset]'); if (!imgs.length) return;
  var go = function (img) { img.setAttribute('srcset', img.getAttribute('data-late-srcset')); img.removeAttribute('data-late-srcset'); };
  if (!window.IntersectionObserver) { [].forEach.call(imgs, go); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var r = e.target.getBoundingClientRect(); if (r.top > innerHeight * 2 || r.bottom < -innerHeight) return;
      io.unobserve(e.target); go(e.target);
    });
  }, { rootMargin: '100% 0px' });
  [].forEach.call(imgs, function (i) { io.observe(i); });
})();
