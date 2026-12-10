/* ─────────────────────────────────────────────────────────────────────────────
   CALC — the behaviour of .calc (calc.css; 2026-12-10). What A1 saves against bottled water.

   Numbers only, on .calc — every word is in the markup:
     data-device       the device's price, in the page's money (€)
     data-life         the years it is spread over (its warranty): 5
     data-yearly       its running cost a year, same money (the cartridges, averaged over their lives)
     data-bottle       one bottle, same money — or
     data-bottle-alt   one bottle in the second money (грн), turned into the first through data-rate
     data-rate         first → second money; none (or not a number yet) → one price only
     data-value / data-min / data-max   the bottles a month: start, ends (8, 1, 40)
     data-money        the figure's pattern, {n} the number: «€{n}» (default) — «{n} €» on a German page
     data-money-alt    the second figure's: «{n} грн» (default)
   The period: the pressed .chip [data-days] (a month is 365 / 12 days).
     bottles  = a month's × days / (365 / 12)             cost = bottles × bottle
     A1       = (device / life + yearly) × days / 365
   Runs on every .calc once the page is parsed; KitCalc.init(el) for one added later.
   Event: 'kit-calc' on .calc after each change, detail { n, days, bottles, cost, device, diff }.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var SLOTS = 48, MONTH = 365 / 12;
  var lang = document.documentElement.lang || 'en';
  var fmt0 = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }), fmt1 = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  var nf = function (v) { v = Math.abs(v); return (v < 10 ? fmt1 : fmt0).format(v); };
  var money = function (tpl, v) { return tpl.replace('{n}', nf(v)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var jug = function () {
    return window.KitIcons ? KitIcons.svg('water-jug', { size: 24 }) : '<i data-icon="water-jug" data-size="24"></i>';
  };

  function init(root) {
    if (root.dataset.calcBound) return; root.dataset.calcBound = '1';
    var d = root.dataset, q = function (s) { return root.querySelector(s); };
    var rate = parseFloat(d.rate); if (!(rate > 0)) rate = 0;
    var bottle = d.bottle != null ? parseFloat(d.bottle) : (rate && d.bottleAlt != null ? parseFloat(d.bottleAlt) / rate : 0);
    var device = parseFloat(d.device) || 0, life = parseFloat(d.life) || 5, yearly = parseFloat(d.yearly) || 0;
    var min = +d.min || 1, max = +d.max || 40;
    var tpl = d.money || '€{n}', tplAlt = d.moneyAlt || '{n} грн';
    var range = q('.calc-range'), out = q('.calc-n');
    var less = q('[data-calc-step="-1"]'), more = q('[data-calc-step="1"]');
    var chips = [].slice.call(root.querySelectorAll('.calc-period [data-days]'));
    var box = q('.calc-jugs'), unit = q('.calc-unit'), unitN = q('.calc-unit-n'), count = q('.calc-count');
    var sideB = q('.calc-side.is-bottles'), sideA = q('.calc-side.is-device'), big = q('.calc-sum .calc-v');
    var n = Math.max(min, Math.min(max, +d.value || 8));
    var on = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })[0] || chips[chips.length - 1];
    var days = on ? +on.dataset.days : 365;
    var lit = -1;
    if (range) { range.min = min; range.max = max; range.step = 1; range.value = n; }
    var slots = [];
    if (box) { var h = ''; for (var i = 0; i < SLOTS; i++) h += jug(); box.innerHTML = h; slots = [].slice.call(box.children); }

    var price = function (el, v) {
      if (el) el.innerHTML = '<span>' + money(tpl, v) + '</span>' + (rate ? '<span class="price-alt">' + money(tplAlt, v * rate) + '</span>' : '');
    };
    function show() {
      if (out) out.textContent = n;
      if (range) { range.value = n; range.setAttribute('aria-valuetext', String(n));
        range.style.setProperty('--calc-p', ((n - min) / (max - min) * 100) + '%'); }
      if (less) less.disabled = n <= min;
      if (more) more.disabled = n >= max;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(+c.dataset.days === days)); });

      var b = n * days / MONTH, cost = b * bottle, dev = (device / life + yearly) * days / 365, diff = cost - dev;
      var per = [1, 2, 5, 10, 20, 50, 100].filter(function (u) { return b / u <= SLOTS; })[0] || 100;
      var k = Math.min(SLOTS, Math.max(b > 0 ? 1 : 0, Math.round(b / per)));
      if (count) count.textContent = '× ' + nf(b);
      if (unit) unit.classList.toggle('is-off', per === 1);
      if (unitN) unitN.textContent = per;
      slots.forEach(function (s, i) {
        s.classList.toggle('is-on', i < k);
        s.classList.toggle('is-new', !still && lit >= 0 && i >= lit && i < k);
      });
      lit = k;
      var top = Math.max(cost, dev) || 1;
      if (sideB) { price(sideB.querySelector('.calc-v'), cost); sideB.style.setProperty('--calc-w', (cost / top).toFixed(3)); }
      if (sideA) { price(sideA.querySelector('.calc-v'), dev); sideA.style.setProperty('--calc-w', (dev / top).toFixed(3)); }
      root.classList.toggle('is-minus', Math.round(diff) < 0);
      price(big, diff);
      root.dispatchEvent(new CustomEvent('kit-calc', { bubbles: true, detail: { n: n, days: days, bottles: b, cost: cost, device: dev, diff: diff } }));
    }
    function set(v) { v = Math.max(min, Math.min(max, v)); if (v === n) return; n = v; show(); }

    if (range) range.addEventListener('input', function () { set(+range.value); });
    root.addEventListener('click', function (e) {
      var s = e.target.closest('[data-calc-step]'); if (s && root.contains(s)) { set(n + (+s.dataset.calcStep)); return; }
      var c = e.target.closest('.calc-period [data-days]'); if (c && root.contains(c) && +c.dataset.days !== days) { days = +c.dataset.days; show(); }
    });
    box && box.addEventListener('animationend', function (e) { e.target.classList && e.target.classList.remove('is-new'); });
    show();
  }

  var all = function () { [].forEach.call(document.querySelectorAll('.calc'), init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.KitCalc = { init: init };
})();
