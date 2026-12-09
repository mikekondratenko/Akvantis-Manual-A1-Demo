/* ─────────────────────────────────────────────────────────────────────────────
   Popup — opening and closing (2026-12-08, Michael: «попапы как на лендинге, в ките»; from the A1 landing's «THE CARE TILES'
   POPUPS», 2026-12-02). The look is popup.css.

     <button class="btn btn-circle btn-circle-md tech-plus" data-popup="war-pop" aria-haspopup="dialog" aria-controls="war-pop">…</button>
     <div class="popup-overlay" id="war-pop" hidden><div class="popup" role="dialog" aria-modal="true" aria-labelledby="…">
       <button class="icon-btn popup-close" type="button" aria-label="Close">…</button> … </div></div>

   · [data-popup="id"] opens the popup with that id — a button, a link, a 3D hotspot; a card (.tech-card, .card, .product-card)
     that holds one opens it from anywhere on it (its + is the sign, the card the target).
   · The scrim (a click past the plate), the ×, any [data-popup-close] in it and Esc close it; the focus goes to the × on the way
     in and back to what opened it on the way out.
   · The page stays put meanwhile (html.popup-lock — the root only: overflow on the body would make every sticky part stick to the
     body), the popup scrolls inside.
   · Events on the overlay: 'popup-open' (detail { from: the opener }) and 'popup-close' — what a popup needs on the way in (a
     measure, an intro) is the page's.
   KitPopup.open(el | id, from) / KitPopup.close(el) / KitPopup.current() for a page's own buttons.
   Runs itself.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var root = document.documentElement, cur = null, last = null;
  var get = function (x) { return typeof x === 'string' ? document.getElementById(x) : x; };
  function open(x, from) {
    var pop = get(x); if (!pop) return;
    if (cur && cur !== pop) close(cur);
    last = from || document.activeElement; cur = pop;
    pop.hidden = false; root.classList.add('popup-lock');
    var plate = pop.querySelector('.popup.has-sticky-head'), head = plate && plate.querySelector(':scope > .popup-header');   /* popup.css «A HEAD THAT STAYS» */
    if (head) plate.style.setProperty('--popup-head', head.offsetHeight + 'px');
    pop.dispatchEvent(new CustomEvent('popup-open', { bubbles: true, detail: { from: from || null } }));
    setTimeout(function () { var c = pop.querySelector('.popup-close'); if (c) c.focus({ preventScroll: true }); }, 30);
  }
  function close(x) {
    var pop = get(x) || cur; if (!pop || pop.hidden) return;
    pop.hidden = true; if (pop === cur) cur = null;
    if (!cur) root.classList.remove('popup-lock');
    pop.dispatchEvent(new CustomEvent('popup-close', { bubbles: true }));
    if (last && last.focus && document.contains(last)) last.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    /* in an open popup: the scrim, the ×, a [data-popup-close] */
    var ov = t.closest('.popup-overlay');
    if (ov && ov === cur) {
      if (t === ov || t.closest('.popup-close, [data-popup-close]')) close(ov);
      return;
    }
    var b = t.closest('[data-popup]');
    if (!b) { var card = t.closest('.tech-card, .card, .product-card'); b = card && card.querySelector('[data-popup]'); if (b && t.closest('a, button, input, select, label') && !t.closest('[data-popup]')) b = null; }
    if (!b) return;
    var pop = document.getElementById(b.getAttribute('data-popup')); if (!pop) return;
    e.preventDefault(); open(pop, b);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) close(cur); });
  window.KitPopup = { open: open, close: close, current: function () { return cur; } };
}());

/* THE BROWSER'S BARS (2026-12-09, from the A1 landing, Safari) — while a dimming is up (the menu, the region picker, a popup) the
   <meta name="theme-color"> takes the scrim's grey laid over the page, and goes back after. The page's own colour for the bars
   is the meta's, or --bar-color on the root when the page sets one (the landing's black 3D angle). Not on the dark theme. */
(function () {
  var meta = document.querySelector('meta[name="theme-color"]'); if (!meta) return;
  var base = meta.getAttribute('content') || '#FFFFFF', h = document.documentElement;
  var over = function (el) { var m = (getComputedStyle(el).backgroundColor || '').match(/rgba?\(([^)]+)\)/); if (!m) return null;
    var p = m[1].split(',').map(parseFloat), a = p.length > 3 ? p[3] : 1;
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(255 - (255 - p[i]) * a).toString(16)).slice(-2); }).join(''); };
  var pick = function () {
    var el = h.classList.contains('header-menu-on') ? document.querySelector('.menu .menu-scrim')
      : document.querySelector('.regions.is-open .regions-scrim') || [].filter.call(document.querySelectorAll('.popup-overlay'), function (o) { return !o.hidden; })[0];
    var c = el && h.getAttribute('data-theme') !== 'dark' ? over(el) : null;
    meta.setAttribute('content', c || getComputedStyle(h).getPropertyValue('--bar-color').trim() || base);
  };
  var t = 0, soon = function () { clearTimeout(t); t = setTimeout(pick, 30); };
  var start = function () { new MutationObserver(soon).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
    new MutationObserver(soon).observe(h, { attributes: true, attributeFilter: ['class'] }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
}());
