/* ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
   Tools UI Kit — THE MOBILE MENU's behaviour (2026-12-07, from the A1 landing's site-chrome.js «MENU» and «THE MENU ON
   A PHONE»; the look is menu.css). Runs itself for every `.menu` that a `[aria-controls]` button names (the burger of
   `.header.has-menu`).

   OPENS AND CLOSES — the burger, the ✕, the dimming, Esc, a link; a window widened past 1023 closes it. While it is open
   <html> has `.header-menu-on` (the bar steps away, the page stays still; header.js does not tuck the bar).
   A LINK — the menu closes; a section's: a folded section opens (mobile-fold.js), the page glides to it (glide.js).
   BUILT FROM THE PAGE — the sections the page wrote, in that order (one this page lacks is left out), then:
     · «Manual and documents» — the footer's columns (not a `data-no-menu` one, not its #links) and its legal links,
       each once, the page being read marked — when the footer has them (.sec-footer, foot.css / footer.js);
     · «Region and language» — the region picker (locale.js KitLocPicker) — when the page has a region sheet (#regions);
     · the number and the messengers — copies of the page's own: `data-call` (a tel: link) and `data-messengers`
       (links with .is-viber / .is-telegram / .is-whatsapp) on the menu, selectors;
     · the footer's social icons (.sec-footer nav.social), under the number.
   THE ONE ON THE SCREEN — its section's link is marked (aria-current) each time the menu opens.
   Words through KitLang.t (lang.js): «Menu», «Close menu», «Manual and documents», «Region and language», «Documents».
   ───────────────────────────────────────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };
  var render = function (n) { if (window.KitIcons && KitIcons.render) KitIcons.render(n); };

  /* a fold: the kit's line plate, its name, the plus that turns into a cross (accordion.js) */
  function fold(id, name, body) {
    var plate = document.createElement('div'); plate.className = 'plate is-line menu-acc';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'panel-title';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    var nm = document.createElement('span'); nm.className = 'menu-acc-name';
    var b = document.createElement('b'); b.textContent = name; nm.appendChild(b); btn.appendChild(nm);
    var pl = document.createElement('i'); pl.className = 'sec-faq-sign menu-acc-sign'; pl.setAttribute('data-icon', 'plus'); pl.setAttribute('data-size', '24'); pl.setAttribute('aria-hidden', 'true'); btn.appendChild(pl);
    var f = document.createElement('div'); f.className = 'panel-fold'; f.id = id; f.setAttribute('data-open', 'false'); f.inert = true;
    var pb = document.createElement('div'); pb.className = 'panel-body'; pb.appendChild(body);
    f.appendChild(pb); plate.appendChild(btn); plate.appendChild(f);
    render(plate); if (window.Accordion && Accordion.bind) Accordion.bind(plate);
    return plate;
  }

  function build(menu) {
    var sheet = menu.querySelector('.menu-sheet'); if (!sheet) return null;
    var main = document.createElement('div'); main.className = 'menu-main';
    var links = document.createElement('div'); links.className = 'menu-isle is-links';
    var list = document.createElement('div'); list.className = 'menu-links';
    while (sheet.firstChild) list.appendChild(sheet.firstChild);
    [].forEach.call(list.querySelectorAll(':scope > a[href^="#"]'), function (a) { var id = a.getAttribute('href').slice(1);
      if (id && !document.getElementById(id)) a.parentNode.removeChild(a); });
    render(list); links.appendChild(list); main.appendChild(links); sheet.appendChild(main);
    var isle = function (n, cls) { var w = document.createElement('div'); w.className = 'menu-isle' + (cls ? ' ' + cls : ''); w.appendChild(n); main.appendChild(w); return w; };

    /* the documents */
    var legal = document.querySelector('.sec-footer .legal-links');
    if (legal && legal.querySelector('a')) {
      var dl = document.createElement('nav'); dl.className = 'menu-docs'; dl.setAttribute('aria-label', legal.getAttribute('aria-label') || T('Documents'));
      var here = location.pathname.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '');
      var names = {}, txt = function (a) { return a.textContent.replace(/\s+/g, ' ').trim(); };
      [].forEach.call(legal.querySelectorAll('a'), function (a) { names[txt(a)] = 1; });
      var add = function (a) { var c = a.cloneNode(true); c.removeAttribute('class'); c.removeAttribute('aria-current');
        if ((c.getAttribute('href') || '').replace(/\.html$/, '').split('/').pop() === here) c.setAttribute('aria-current', 'page'); dl.appendChild(c); };
      [].forEach.call(document.querySelectorAll('.sec-footer .sec-footer-col:not([data-no-menu]) a'), function (a) {
        var h = a.getAttribute('href') || ''; if (!h || h.charAt(0) === '#' || /^\.\/#/.test(h) || names[txt(a)]) return; names[txt(a)] = 1; add(a); });
      [].forEach.call(legal.querySelectorAll('a'), add);
      isle(fold(menu.id + '-docs', T('Manual and documents'), dl), 'is-fold is-docs');
    }
    /* the region and the language */
    if (document.querySelector('#regions .regions-list')) {
      var pk = window.KitLocPicker && KitLocPicker();
      if (pk) isle(fold(menu.id + '-regions', T('Region and language'), pk), 'is-fold is-region');
    }
    /* the number, the messengers, the social icons */
    var call = menu.dataset.call && document.querySelector(menu.dataset.call), contact = null;
    if (call) {
      var row = document.createElement('div'); row.className = 'menu-contact';
      var tel = call.cloneNode(true); tel.className = 'menu-tel'; tel.removeAttribute('title');
      [].forEach.call(tel.querySelectorAll(':scope > span'), function (s) { s.classList.add('menu-tel-num'); });   /* its own classes stay: a call tracker swaps the number by them */
      row.appendChild(tel);
      var msg = document.createElement('div'); msg.className = 'menu-msg';
      if (menu.dataset.messengers) [].forEach.call(document.querySelectorAll(menu.dataset.messengers), function (a) { msg.appendChild(a.cloneNode(true)); });
      if (msg.firstChild) row.appendChild(msg);
      contact = isle(row);
    }
    var soc = document.querySelector('.sec-footer nav.social');
    if (soc) { var sc = soc.cloneNode(true); sc.classList.add('menu-social'); sc.setAttribute('aria-label', soc.getAttribute('aria-label') || 'Social');
      if (contact) contact.appendChild(sc); else isle(sc); }
    /* its ✕ */
    var x = document.createElement('button'); x.type = 'button'; x.className = 'icon-btn menu-x'; x.setAttribute('aria-label', T('Close menu'));
    x.innerHTML = window.KitIcons ? KitIcons.svg('x', { size: 20 }) : '×';
    sheet.insertBefore(x, sheet.firstChild);
    /* the lines that come in one after another: each section, then the folds, the contact row, the social row */
    [].concat([].slice.call(list.children), [].slice.call(main.querySelectorAll('.menu-isle.is-fold, .menu-contact, .menu-social')))
      .forEach(function (n, k) { n.classList.add('menu-row'); n.style.setProperty('--k', k); });
    return { sheet: sheet, list: list, x: x };
  }

  function start() {
    [].forEach.call(document.querySelectorAll('.menu[id]'), function (menu) {
      var key = '[aria-controls="' + menu.id + '"]';
      var parts = build(menu); if (!parts) return;
      var keys = function (fn) { [].forEach.call(document.querySelectorAll(key), fn); };   /* the burger(s) naming it — found at each turn, a bar may be drawn later */
      var root = document.documentElement, isOpen = function () { return !menu.hidden; };
      /* where the reader is: the section across the line 40 % down the screen; at the very top, the first */
      var mark = function () { var best = null, y = innerHeight * 0.4;
        [].forEach.call(parts.list.querySelectorAll(':scope > a[href^="#"]'), function (a) { a.removeAttribute('aria-current');
          var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t || !t.offsetParent) return;
          var r = t.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = a; });
        if (!best && scrollY < innerHeight) best = parts.list.querySelector(':scope > a[href^="#"]');
        if (best) best.setAttribute('aria-current', 'true'); };
      function open() {
        mark(); menu.hidden = false; root.classList.add('header-menu-on');
        keys(function (b) { b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-label', T('Close menu')); });
        requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('is-open'); }); });
      }
      function close() {
        if (!isOpen()) return;
        menu.classList.remove('is-open'); root.classList.remove('header-menu-on');
        keys(function (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', T('Menu')); });
        setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 300);
      }
      document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest(key)) isOpen() ? close() : open(); });
      parts.x.addEventListener('click', close);
      var scrim = menu.querySelector('.menu-scrim'); if (scrim) scrim.addEventListener('click', close);
      /* a section: the page is taken there by hand (iPhone: the link's own jump did not happen as the sheet closed) */
      parts.sheet.addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (!a) return;   /* any link closes it — a document, the number, a messenger too */
        var id = (a.getAttribute('href') || '').replace(/^#/, ''), t = id && id !== 'regions' && document.getElementById(id);
        close(); if (!t) return;
        e.preventDefault();
        if (window.MobileFold && t.hasAttribute('data-mfold')) MobileFold.open(t);
        if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
        requestAnimationFrame(function () { requestAnimationFrame(function () { (window.KitGlide || function (t) { t.scrollIntoView({ behavior: 'smooth' }); })(t); }); });
      });
      addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      addEventListener('resize', function () { if (isOpen() && innerWidth >= 1024) close(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
