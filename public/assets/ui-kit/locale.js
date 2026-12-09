/* ─────────────────────────────────────────────────────────────────────────────
   Locale — the location picker's behaviour, one source (2026-10-18)
   The look is locale.css. Until today the same forty lines lived in two copies, the
   landing's landing.js and the guide's manual.js, and had already begun to differ
   (one toggled a region off on a second press, one did not). This is the one.

     <a class="lang-mark locale locale-lang" href="#regions" aria-controls="regions">…</a>
     <div class="regions" id="regions" role="dialog" aria-modal="true">
       <a class="regions-scrim" href="#"></a>
       <div class="regions-sheet"> … <a class="regions-x" href="#"></a>
         <nav class="regions-list"><a class="region" href="/de/" data-region="de"
           data-short="De" lang="de">…</a> …</nav></div></div>

   Contract:
   · The trigger opens the sheet; the ×, the scrim and Esc close it, and the focus goes
     back to the trigger. Without the script the sheet still opens and closes on
     `:target` — the links are real links.
   · A region is a link to its page. Pressing it remembers the choice in localStorage
     `akv-region` — the key the passport and the landing already share, so the reader's
     region is one setting across the A1 pages — and follows the link.
   · The current region is the row the page marks `aria-current="true"`; failing that,
     the row whose `lang` is the page's own. Pressing the current one only closes.
   · An empty `.locale-code` in the trigger is filled with that row's `data-short`.
   Runs itself once the page is parsed.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var KEY = 'akv-region';
  function init() {
    var sheet = document.getElementById('regions');
    if (!sheet) return;
    var triggers = [].slice.call(document.querySelectorAll('a.lang-mark.locale[href="#regions"], a.lang-mark.locale[aria-controls="regions"]'));
    var root = document.documentElement, last = null;
    var lang = (root.lang || 'en').toLowerCase();
    var rows = [].slice.call(sheet.querySelectorAll('.region'));
    var cur = rows.filter(function (r) { return r.getAttribute('aria-current') === 'true'; })[0] ||
              rows.filter(function (r) { return (r.getAttribute('lang') || '').toLowerCase() === lang; })[0];
    if (cur) {
      rows.forEach(function (r) { if (r === cur) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
      triggers.forEach(function (t) {
        var c = t.querySelector('.locale-code');
        if (c && !c.textContent.trim()) c.textContent = cur.getAttribute('data-short') || '';
      });
    }
    function set(open) {
      sheet.classList.toggle('is-open', open);
      root.classList.toggle('regions-lock', open);
      if (open) { var x = sheet.querySelector('.regions-x'); if (x) x.focus({ preventScroll: true }); }
      else if (last) last.focus({ preventScroll: true });
    }
    /* UNDER THE HEAD (.is-head, 2026-12-08, from the A1 landing): the sheet takes the head's place and width, measured as it opens */
    var head = sheet.classList.contains('is-head');
    var fit = function () { var bar = document.querySelector('.header'); if (!head || !bar) return; var r = bar.getBoundingClientRect();
      sheet.style.setProperty('--rg-top', r.top + 'px'); sheet.style.setProperty('--rg-left', r.left + 'px'); sheet.style.setProperty('--rg-w', r.width + 'px'); };
    if (head) { fit(); addEventListener('resize', function () { if (sheet.classList.contains('is-open')) fit(); }); }
    /* any trigger, also one a page draws later (the kit's preview redraws its head): open; open already — close (the head stays over
       the scrim, so its «Ua ⌄» is in reach) */
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('a.lang-mark.locale[href="#regions"], a.lang-mark.locale[aria-controls="regions"]'); if (!t) return;
      e.preventDefault();
      if (sheet.classList.contains('is-open')) { set(false); return; }
      last = t; fit(); set(true);
    });
    sheet.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      if (a.classList.contains('region')) {
        try { localStorage.setItem(KEY, a.getAttribute('data-region') || ''); } catch (err) {}
        if (a.getAttribute('aria-current') === 'true') { e.preventDefault(); set(false); }
        return;
      }
      if (a.getAttribute('href') === '#') { e.preventDefault(); set(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) set(false);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());

/* ── THE REGION PICKER (2026-12-06, from the A1 landing — Michael 2026-11-29: the team found the region rows confusing) ──
   KitLocPicker() builds, from #regions' rows, the IKEA / Patagonia way: two of the kit's selects, «Region» and «Language», and an
   «Apply» button in one box (the kit's FIELD PAIR) — side by side with the word on the button from 768, the check alone on a
   phone. Choosing a region puts its own language in (its row's first); «Apply» lights only once the pair differs from the page being
   read, and taps that row's own language pill, so the choice is remembered and the page opened as before. The rows stay in the page
   (hidden) for search engines. The languages keep the first row's order in every region. Returns the box (to put in a sheet or a
   menu), or null with no #regions. Call it once the page has marked the current region and language (aria-current). */
window.KitLocPicker = function () {
  var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };
  var list = document.querySelector('#regions .regions-list'); if (!list) return null;
  var rows = [].slice.call(list.querySelectorAll('.region'));
  var ids = function (r) { return [].map.call(r.querySelectorAll('.region-lang'), function (a) { return a.getAttribute('data-lang'); }); };
  var ORDER = rows.length ? ids(rows[0]) : [], NATIVE = {};
  var R = rows.map(function (r) { var id = r.getAttribute('data-region'); NATIVE[id] = ids(r)[0];
    return { id: id, name: r.getAttribute('data-name'),
      langs: [].map.call(r.querySelectorAll('.region-lang'), function (a) { return { id: a.getAttribute('data-lang'), name: a.textContent.trim() }; })
        .sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); }) }; });
  var cur = list.querySelector('.region[aria-current="true"]') || rows[0], curL = cur && cur.querySelector('.region-lang[aria-current="true"]');
  var hereR = cur ? cur.getAttribute('data-region') : '', hereL = curL ? curL.getAttribute('data-lang') : (document.documentElement.lang || NATIVE[hereR]);
  var box = document.createElement('div'); box.className = 'field-pair loc-picker';
  var field = function (label, items, on) { var f = document.createElement('label'); f.className = 'field';
    var l = document.createElement('span'); l.className = 'field-label'; l.textContent = T(label); f.appendChild(l);
    var sel = document.createElement('select'); sel.className = 'select';
    items.forEach(function (x) { var o = document.createElement('option'); o.value = x.id; o.textContent = x.name; if (x.id === on) o.selected = true; sel.appendChild(o); });
    f.appendChild(sel); box.appendChild(f); return sel; };
  var lr = field('Region', R, hereR);
  var ll = field('Language', (R.filter(function (x) { return x.id === hereR; })[0] || R[0] || { langs: [] }).langs, hereL);
  var go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-secondary loc-picker-go';
  go.setAttribute('aria-label', T('Apply'));
  go.insertAdjacentHTML('beforeend', '<span class="loc-picker-go-word" aria-hidden="true"></span><i data-icon="check" data-size="20" aria-hidden="true"></i>');
  go.firstChild.textContent = T('Apply'); box.appendChild(go);
  if (window.KitIcons && KitIcons.render) KitIcons.render(go);
  var state = function () { go.disabled = lr.value === hereR && ll.value === hereL; };
  lr.addEventListener('change', function () { var v = lr.value; ll.value = v === hereR ? hereL : (NATIVE[v] || ll.value); if (window.KitSelect) KitSelect.sync(ll); state(); });
  ll.addEventListener('change', state);
  if (window.KitSelect && KitSelect.bind) KitSelect.bind(box);
  state();
  go.addEventListener('click', function () { if (go.disabled) return;
    var a = list.querySelector('.region[data-region="' + lr.value + '"] .region-lang[data-lang="' + ll.value + '"]'); if (a) a.click(); });
  return box;
};

/* ── THE REGION NOTE (2026-12-08, from the A1 landing's «LOCATION» — Michael 2026-11-06 / 11-22) ── KitLocNote({ text, change, close,
   lang, onClose }) puts the one line over the head (locale.css «THE REGION NOTE»): «Регіон: Німеччина», a «Змінити» button that opens
   the region sheet, a ×; the dimmed page, the × or Esc close it, «Change» closes it and opens the sheet. onClose(changed) runs once,
   either way (the page remembers it asked). Who gets it and when — the visitor's country, the first visit — is the page's to say.
   Returns { close }. */
window.KitLocNote = function (o) {
  o = o || {};
  var bar = document.querySelector('.header'), n = document.createElement('div'), dim = document.createElement('div');
  dim.className = 'loc-note-scrim is-away';
  n.className = 'loc-note is-away'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'true'); if (o.lang) n.setAttribute('lang', o.lang);
  var id = 'loc-note-q-' + Date.now();
  n.innerHTML = '<p class="loc-note-q" id="' + id + '"></p><button class="btn btn-secondary" type="button" data-loc-note="change"></button>'
    + '<button class="icon-btn" type="button" data-loc-note="x"><i data-icon="x" data-size="16"></i></button>';
  n.setAttribute('aria-labelledby', id);
  n.querySelector('.loc-note-q').textContent = o.text || '';
  n.querySelector('[data-loc-note="change"]').textContent = o.change || 'Change';
  n.querySelector('[data-loc-note="x"]').setAttribute('aria-label', o.close || 'Close');
  /* the head's own place and size: measured, so it follows the bar at every width and after a scroll */
  var place = function () { if (!bar) return; var r = bar.getBoundingClientRect();
    n.style.top = r.top + 'px'; n.style.left = r.left + 'px'; n.style.width = r.width + 'px'; n.style.height = r.height + 'px'; };
  place();
  document.body.appendChild(dim); document.body.appendChild(n);
  if (window.KitIcons && KitIcons.render) KitIcons.render(n);
  addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
  requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.remove('is-away'); dim.classList.remove('is-away'); }); });
  var done = false;
  var away = function (changed) {
    if (done) return; done = true;
    n.classList.add('is-away'); dim.classList.add('is-away'); removeEventListener('resize', place); removeEventListener('scroll', place);
    removeEventListener('keydown', esc); setTimeout(function () { n.remove(); dim.remove(); }, 600);
    if (o.onClose) o.onClose(!!changed);
  };
  var esc = function (e) { if (e.key === 'Escape') away(false); };
  addEventListener('keydown', esc);
  dim.addEventListener('click', function () { away(false); });
  n.addEventListener('click', function (e) {
    var b = e.target.closest('[data-loc-note]'); if (!b) return;
    var change = b.getAttribute('data-loc-note') === 'change'; away(change);
    if (change) { var g = document.querySelector('a.lang-mark.locale'); if (g) g.click(); }
  });
  return { close: function () { away(false); } };
};
