/* ─────────────────────────────────────────────────────────────────────────────
   CALC — the behaviour of .calc (calc.css; 2026-12-10, rebuilt 14:34: one question, one answer).
   What A1 saves against bottled water.

   Numbers only, on .calc — every word is in the markup:
     data-device       the device's price, in the page's money (€), paid once
     data-set          the cartridges every year, same money (I twice + III: SET-1Y, 85)
     data-membrane / data-membrane-every   the membrane and its years (CART-II, 85, every 2) — the schedule exactly:
                       over N years, set × N + membrane × ⌊N / every⌋ (14:38: an average overcounted it)
     data-yearly       instead of the two: one running cost a year
     data-years        the horizon at the start: 5 (the warranty); the tabs (.calc-years, the kit's .segmented,
                       [data-years] on each .segment-btn, its words in [data-say]) change it
     data-bottle       one bottle with delivery, same money — or
     data-bottle-alt   one bottle in the second money (грн), turned into the first through data-rate
     data-rate         first → second money; none (or not a number yet) → one price only
     data-value / data-min / data-max   the bottles a month: start, ends (8, 1, 30)
     data-per-person   bottles a person a month, for the hint «≈ 4 people at home»: 2
     data-money / data-money-alt        the figures' patterns, {n} the number: «€{n}», «{n} грн»
   The one slider ([data-calc="bottles"], the kit's .range) sets the bottles a month; their icons stand over it, each
   over its handle place, only as many as the number. A second, hidden until its button is pressed, sets the
   bottle's price ([data-calc="price"], in the second money when there is one): a household calibrates it.
   Then:
     over the horizon   bottles = a month's × price × 12 × years        A1 = device + the cartridges of those years
     every year after   «≈ €140 a year» — a year's bottles less a year's cartridges (averaged), no device (.calc-yearly)
     the cartridges     «€85–170 a year» (.calc-care-v)
     the difference     large: «you will save» (accent) or «A1 costs more by» (red)
     the next line      «A1 pays for itself in N months» — device / (a month's bottles − a month's cartridges) — whenever it
                        does at all, whatever the tab (a year in the red is explained by it); else «worth it from N
                        bottles a month», the least that saves over the horizon
   [data-calc-teaser] anywhere in the same .callout gets the saving at the start value (the folded frame's line).
   Words after a number take their form from [data-plural] («|» between the forms: one|other, or one|few|many).
   Runs on every .calc once the page is parsed; KitCalc.init(el) for one added later.
   Event: 'kit-calc' on .calc after each change, detail { bottles, price, years, cost, device, diff, months }.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var lang = document.documentElement.lang || 'en';
  var fmt0 = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 });
  var rules = window.Intl && Intl.PluralRules ? new Intl.PluralRules(lang) : null;
  var form = function (forms, n) {
    var c = rules ? rules.select(n) : (n === 1 ? 'one' : 'other');
    if (forms.length > 2) return forms[c === 'one' ? 0 : c === 'few' ? 1 : 2];
    return forms[c === 'one' ? 0 : forms.length - 1];
  };
  var plural = function (el, n) { if (el && el.hasAttribute('data-plural')) el.textContent = form(el.getAttribute('data-plural').split('|'), n); };

  function init(root) {
    if (root.dataset.calcBound) return; root.dataset.calcBound = '1';
    var d = root.dataset, q = function (s) { return root.querySelector(s); }, qa = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    var rate = parseFloat(d.rate); if (!(rate > 0)) rate = 0;
    var price = d.bottle != null ? parseFloat(d.bottle) : (rate && d.bottleAlt != null ? parseFloat(d.bottleAlt) / rate : 0);
    var device = parseFloat(d.device) || 0, years = parseFloat(d.years) || 5;
    var set = d.set != null ? parseFloat(d.set) : parseFloat(d.yearly) || 0, mem = parseFloat(d.membrane) || 0, every = parseFloat(d.membraneEvery) || 2;
    var care = function (y) { return set * y + mem * Math.floor(y / every); }, yearly = set + mem / every;
    var min = +d.min || 1, max = +d.max || 30, per = parseFloat(d.perPerson) || 2;
    var tpl = d.money || '€{n}', tplAlt = d.moneyAlt || '{n} грн';
    var n = Math.max(min, Math.min(max, +d.value || 8));
    var range = q('[data-calc="bottles"]'), prange = q('[data-calc="price"]');
    var money = function (el, v) {
      if (!el) return; v = Math.abs(v);
      el.innerHTML = '<span>' + tpl.replace('{n}', fmt0.format(v)) + '</span>' + (rate ? '<span class="price-alt">' + tplAlt.replace('{n}', fmt0.format(v * rate)) + '</span>' : '');
    };
    var priceTxt = function () { return rate ? tplAlt.replace('{n}', fmt0.format(Math.round(price * rate))) : tpl.replace('{n}', fmt0.format(price)); };
    var diffAt = function (m, y) { y = y || years; return m * price * 12 * y - (device + care(y)); };
    var tabs = qa('.calc-years [data-years]'), thumb = q('.calc-years .segmented-thumb'), when = q('.calc-when-t');
    if (thumb && tabs.length) thumb.style.width = 'calc((100% - 8px) / ' + tabs.length + ')';

    if (range) { range.min = min; range.max = max; range.step = 1; range.value = n; }
    if (prange) {   /* the price slider counts in the money people pay a bottle in */
      var pmin = parseFloat(prange.getAttribute('min')) || (rate ? 60 : 1), pmax = parseFloat(prange.getAttribute('max')) || (rate ? 250 : 8);
      prange.min = pmin; prange.max = pmax; prange.step = prange.getAttribute('step') || (rate ? 5 : .1);
      prange.value = rate ? Math.round(price * rate) : price;
    }
    /* the bottles over the slider: one icon a step, each over the place the handle takes for it (Kit.range's centre
       arithmetic, 12 in from each end), only as many as the number; as large as the jug's half-width drawing allows */
    var row = q('.calc-icons'), kids = [];
    if (row) {
      var name = row.getAttribute('data-icon') || 'water-jug', h = '';
      for (var i = min; i <= max; i++) h += window.KitIcons ? KitIcons.svg(name, { size: 24 }) : '<i data-icon="' + name + '" data-size="24"></i>';
      row.innerHTML = h; kids = [].slice.call(row.children);
    }
    var place = function () {
      if (!row || !row.clientWidth) return;
      var step = (row.clientWidth - 24) / Math.max(1, max - min);
      row.style.setProperty('--calc-i', Math.max(12, Math.min(24, Math.floor((step - 1) / .55))) + 'px');
      kids.forEach(function (c, i) { c.style.left = (12 + i * step) + 'px'; });
    };
    var fill = function (input) {   /* the kit's fill, measured to the handle's centre — Kit.range (kit.js), for a page without it */
      var r = input && input.parentNode, f = r && r.querySelector('.range-fill'); if (!f) return;
      var t = (input.value - input.min) / ((input.max - input.min) || 1);
      f.style.width = (12 + t * (r.clientWidth - 24)) + 'px';
    };

    function show() {
      var cost = n * price * 12 * years, dev = device + care(years), diff = cost - dev;
      var save = n * price - yearly / 12, months = save > 0 ? Math.ceil(device / save) : 0;
      var from = Math.ceil(dev / (price * 12 * years));
      tabs.forEach(function (t, i) {
        var on = +t.dataset.years === years;
        t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on));
        if (on) { if (thumb) thumb.style.transform = 'translateX(' + (i * 100) + '%)'; if (when && t.getAttribute('data-say')) when.textContent = t.getAttribute('data-say'); }
      });
      var ys = q('.calc-yearly');
      if (ys) { ys.hidden = save * 12 < 1; qa('.calc-yearly .calc-y').forEach(function (e) { e.textContent = tpl.replace('{n}', fmt0.format(Math.round(save * 12))); }); }
      qa('.calc-care-v').forEach(function (e) {
        var lo = set, hi = set + mem; e.textContent = mem ? tpl.replace('{n}', fmt0.format(lo) + '–' + fmt0.format(hi)) : tpl.replace('{n}', fmt0.format(lo));
      });
      qa('.calc-field.is-bottles .calc-n').forEach(function (e) { e.textContent = n; });
      plural(q('.calc-field.is-bottles .calc-label [data-plural]'), n);
      var people = Math.max(1, Math.round(n / per));
      qa('.calc-hint .calc-n').forEach(function (e) { e.textContent = people; });
      plural(q('.calc-hint [data-plural]'), people);
      kids.forEach(function (c, i) { c.classList.toggle('is-on', i < n - min + 1); });
      if (range) { range.value = n; range.setAttribute('aria-valuetext', n + ''); fill(range); }
      if (prange) fill(prange);
      qa('.calc-price').forEach(function (e) { e.textContent = priceTxt(); });

      money(q('.calc-side.is-bottles .calc-v'), cost);
      money(q('.calc-side.is-device .calc-v'), dev);
      var minus = Math.round(diff) < 0;
      root.classList.toggle('is-minus', minus);
      money(q('.calc-result .calc-v'), diff);
      qa('.calc-months .calc-n').forEach(function (e) { e.textContent = fmt0.format(months); });
      plural(q('.calc-months [data-plural]'), months);
      /* the next line: the payback whenever A1 pays back at all (a year's loss is explained by it), else the threshold */
      var pm = q('.calc-months'), pf = q('.calc-from');
      if (pm) pm.hidden = !months; if (pf) pf.hidden = !!months;
      qa('.calc-from .calc-n').forEach(function (e) { e.textContent = from; });
      plural(q('.calc-from [data-plural]'), from);
      root.dispatchEvent(new CustomEvent('kit-calc', { bubbles: true, detail: { bottles: n, price: price, years: years, cost: cost, device: dev, diff: diff, months: months } }));
    }

    if (range) range.addEventListener('input', function () { var v = +range.value; if (v !== n) { n = v; show(); } });
    if (prange) prange.addEventListener('input', function () { price = rate ? +prange.value / rate : +prange.value; show(); });
    tabs.forEach(function (t) { t.addEventListener('click', function () { var y = +t.dataset.years; if (y !== years) { years = y; show(); } }); });
    var btn = q('.calc-price-btn'), pf = q('.calc-field.is-price');
    if (btn && pf) btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open)); pf.hidden = !open; if (open) fill(prange);
    });
    var teaser = root.closest('.callout') && root.closest('.callout').querySelector('[data-calc-teaser]');
    if (teaser) teaser.textContent = tpl.replace('{n}', fmt0.format(Math.abs(Math.round(diffAt(n, +teaser.getAttribute('data-calc-teaser') || years)))));
    addEventListener('resize', function () { place(); fill(range); fill(prange); });
    if (window.ResizeObserver && row) new ResizeObserver(place).observe(row);
    place(); show();
  }

  var all = function () { [].forEach.call(document.querySelectorAll('.calc'), init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.KitCalc = { init: init };
})();
