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
   The slider sets the number; the word after it takes its form from [data-plural] («|» between the forms:
   one|other, or one|few|many). The period: the pressed .chip [data-days] (a month is 365 / 12 days).
     bottles  = a month's × days / (365 / 12)             cost = bottles × bottle
     A1       = (device / life + yearly) × days / 365
   The bottles are drawn one icon a bottle in .calc-jugs: the largest icon (24 → 6 px) at which they fit its
   box, stacked from the foot; past what fits at 6, «+N».
   Runs on every .calc once the page is parsed; KitCalc.init(el) for one added later.
   Event: 'kit-calc' on .calc after each change, detail { n, days, bottles, cost, device, diff }.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var MONTH = 365 / 12;
  var lang = document.documentElement.lang || 'en';
  var fmt0 = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }), fmt1 = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  var rules = window.Intl && Intl.PluralRules ? new Intl.PluralRules(lang) : null;
  var nf = function (v) { v = Math.abs(v); return (v < 10 ? fmt1 : fmt0).format(v); };
  var money = function (tpl, v) { return tpl.replace('{n}', nf(v)); };
  var form = function (forms, n) {
    var c = rules ? rules.select(n) : (n === 1 ? 'one' : 'other');
    if (forms.length > 2) return forms[{ one: 0, few: 1 }[c] != null ? { one: 0, few: 1 }[c] : 2];
    return forms[c === 'one' ? 0 : forms.length - 1];
  };

  function init(root) {
    if (root.dataset.calcBound) return; root.dataset.calcBound = '1';
    var d = root.dataset, q = function (s) { return root.querySelector(s); };
    var rate = parseFloat(d.rate); if (!(rate > 0)) rate = 0;
    var bottle = d.bottle != null ? parseFloat(d.bottle) : (rate && d.bottleAlt != null ? parseFloat(d.bottleAlt) / rate : 0);
    var device = parseFloat(d.device) || 0, life = parseFloat(d.life) || 5, yearly = parseFloat(d.yearly) || 0;
    var min = +d.min || 1, max = +d.max || 40;
    var tpl = d.money || '€{n}', tplAlt = d.moneyAlt || '{n} грн';
    var range = q('.calc-range'), out = q('.calc-n'), word = q('.calc-label [data-plural]');
    var forms = word ? word.getAttribute('data-plural').split('|') : null;
    var chips = [].slice.call(root.querySelectorAll('.calc-period [data-days]'));
    var count = q('.calc-count'), box = q('.calc-jugs');
    var sideB = q('.calc-side.is-bottles .calc-v'), sideA = q('.calc-side.is-device .calc-v'), big = q('.calc-sum .calc-v');
    var n = Math.max(min, Math.min(max, +d.value || 8));
    var on = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })[0] || chips[chips.length - 1];
    var days = on ? +on.dataset.days : 365;
    var jugs = 0;
    if (range) { range.min = min; range.max = max; range.step = 1; range.value = n; }
    var rows, tail, more;
    if (box) {
      box.innerHTML = '<span></span><span></span><span class="calc-more" hidden></span>';
      rows = box.children[0]; tail = box.children[1]; more = box.children[2];
    }

    var price = function (el, v, sign) {
      if (!el) return;
      var s = sign ? (Math.round(v) < 0 ? '−' : '+') : '';
      el.innerHTML = '<span>' + s + money(tpl, v) + '</span>' + (rate ? '<span class="price-alt">' + s + money(tplAlt, v * rate) + '</span>' : '');
    };
    function draw() {   /* one icon a bottle: the largest that fits the box, stacked from its foot */
      if (!box) return;
      var W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
      var s = 24, cols, cap;
      for (; s > 6; s--) { cols = Math.floor(W / s); if (cols * Math.floor(H / s) >= jugs) break; }
      cols = Math.floor(W / s); cap = cols * Math.floor(H / s);
      var shown = Math.min(jugs, cap), full = Math.floor(shown / cols), rest = shown % cols;
      box.style.setProperty('--calc-s', s + 'px');
      box.classList.toggle('is-dense', s < 12);
      rows.style.cssText = 'top:' + (H - full * s) + 'px;width:' + cols * s + 'px;height:' + full * s + 'px';
      tail.style.cssText = 'top:' + (H - (full + 1) * s) + 'px;width:' + rest * s + 'px;height:' + (rest ? s : 0) + 'px';
      more.hidden = jugs <= cap; if (jugs > cap) more.textContent = '+' + fmt0.format(jugs - cap);
    }
    function show() {
      if (out) out.textContent = n;
      if (word && forms) word.textContent = form(forms, n);
      if (range) { range.value = n; range.setAttribute('aria-valuetext', n + (word ? ' ' + word.textContent : ''));
        range.style.setProperty('--calc-p', ((n - min) / (max - min) * 100) + '%'); }
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(+c.dataset.days === days)); });

      var b = n * days / MONTH, cost = b * bottle, dev = (device / life + yearly) * days / 365, diff = cost - dev;
      jugs = Math.max(1, Math.round(b));
      if (count) count.textContent = '× ' + nf(b);
      price(sideB, cost); price(sideA, dev);
      root.classList.toggle('is-minus', Math.round(diff) < 0);
      price(big, diff, true);
      draw();
      root.dispatchEvent(new CustomEvent('kit-calc', { bubbles: true, detail: { n: n, days: days, bottles: b, cost: cost, device: dev, diff: diff } }));
    }

    if (range) range.addEventListener('input', function () { var v = +range.value; if (v !== n) { n = v; show(); } });
    root.addEventListener('click', function (e) {
      var c = e.target.closest('.calc-period [data-days]'); if (c && root.contains(c) && +c.dataset.days !== days) { days = +c.dataset.days; show(); }
    });
    if (box && window.ResizeObserver) new ResizeObserver(draw).observe(box);
    show();
  }

  var all = function () { [].forEach.call(document.querySelectorAll('.calc'), init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.KitCalc = { init: init };
})();
