/* ─────────────────────────────────────────────────────────────────────────────
   CALC — the behaviour of .calc (calc.css; 2026-12-10). What a device saves against bottled water.

   On .calc, numbers only — every word is in the markup:
     data-device       the device's price, in the page's money (€)
     data-yearly       its running cost a year, same money (the cartridges, averaged over their lives)
     data-bottle       one bottle, same money — or
     data-bottle-alt   one bottle in the second money (грн); turned into the first through data-rate
     data-rate         first → second money; none (or not a number yet) → one price only
     data-value / data-min / data-max   the bottles a month: start, ends (8, 1, 40)
     data-money        the figure's pattern, {n} the number: «€{n}» (default) — «{n} €» on a German page
     data-money-alt    the second figure's: «{n} грн» (default)
   A row [data-years="N"] gets the difference over N years:
     bottles × 12 × N × bottle − (device + yearly × N)
   Above zero: «+», the device is cheaper; below: «−» and .is-minus.
   Runs on every .calc once the page is parsed; KitCalc.init(el) for one added later.
   Event: 'kit-calc' on .calc after each change, detail { n, diff: { years: value } }.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var num = new Intl.NumberFormat(document.documentElement.lang || 'en', { maximumFractionDigits: 0 });
  var money = function (tpl, v) {
    var r = Math.round(v);
    return (r < 0 ? '−' : r > 0 ? '+' : '') + tpl.replace('{n}', num.format(Math.abs(r)));
  };

  function init(root) {
    if (root.dataset.calcBound) return; root.dataset.calcBound = '1';
    var d = root.dataset;
    var rate = parseFloat(d.rate); if (!(rate > 0)) rate = 0;
    var bottle = d.bottle != null ? parseFloat(d.bottle) : (rate && d.bottleAlt != null ? parseFloat(d.bottleAlt) / rate : 0);
    var device = parseFloat(d.device) || 0, yearly = parseFloat(d.yearly) || 0;
    var min = +d.min || 1, max = +d.max || 40;
    var tpl = d.money || '€{n}', tplAlt = d.moneyAlt || '{n} грн';
    var range = root.querySelector('.calc-range'), out = root.querySelector('.calc-n');
    var less = root.querySelector('[data-calc-step="-1"]'), more = root.querySelector('[data-calc-step="1"]');
    var rows = [].slice.call(root.querySelectorAll('[data-years]'));
    var n = Math.max(min, Math.min(max, +d.value || 8));
    if (range) { range.min = min; range.max = max; range.step = 1; range.value = n; }

    function show() {
      if (out) out.textContent = n;
      if (range) { range.value = n; range.setAttribute('aria-valuetext', String(n));
        range.style.setProperty('--calc-p', ((n - min) / (max - min) * 100) + '%'); }
      if (less) less.disabled = n <= min;
      if (more) more.disabled = n >= max;
      var diff = {};
      rows.forEach(function (row) {
        var y = +row.dataset.years, v = n * 12 * y * bottle - (device + yearly * y);
        diff[y] = Math.round(v);
        var cell = row.querySelector('.calc-v'); if (!cell) return;
        cell.innerHTML = '<span>' + money(tpl, v) + '</span>' + (rate ? '<span class="price-alt t-small">' + money(tplAlt, v * rate) + '</span>' : '');
        row.classList.toggle('is-minus', Math.round(v) < 0);
      });
      root.dispatchEvent(new CustomEvent('kit-calc', { bubbles: true, detail: { n: n, diff: diff } }));
    }
    function set(v) { v = Math.max(min, Math.min(max, v)); if (v === n) return; n = v; show(); }

    if (range) range.addEventListener('input', function () { set(+range.value); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-calc-step]'); if (b && root.contains(b)) set(n + (+b.dataset.calcStep));
    });
    show();
  }

  var all = function () { [].forEach.call(document.querySelectorAll('.calc'), init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.KitCalc = { init: init };
})();
