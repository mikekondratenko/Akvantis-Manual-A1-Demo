/* ─────────────────────────────────────────────────────────────────────────────
   CALC — the behaviour of .calc (calc.css; 2026-12-10). What A1 saves against bottled water.

   Numbers only, on .calc — every word is in the markup:
     data-device       the device's price, in the page's money (€)
     data-life         the years it is spread over (its warranty): 5
     data-yearly       its running cost a year, same money (the cartridges, averaged over their lives)
     data-bottle       one bottle, same money — or
     data-bottle-alt   one bottle in the second money (грн), turned into the first through data-rate
     data-rate         first → second money; none (or not a number yet) → one price only
     data-value / data-min / data-max   the people at home: start, ends (4, 1, 8)
     data-per-person   bottles a person a month: 2 (the team's table: 8 for a family of 4)
     data-bottles-max  the bottles slider's end: 30
     data-money        the figure's pattern, {n} the number: «€{n}» (default) — «{n} €» on a German page
     data-money-alt    the second figure's: «{n} грн» (default)
   Two sliders (the kit's .range, range.css; 14:15): the people and the bottles a month, each with its icons over
   it — one a unit, only as many as the number (.calc-icons[data-icon], 14:22). Moving the people sets the bottles to people × per person; the bottles move on their own
   too, for a household that knows what it drinks. Every word after a number takes its form from its
   [data-plural] («|» between the forms: one|other, or one|few|many).
   The period: a third slider (14:17), over the stops of .calc-stops — <li data-days="7">For a week</li> … — its
   start the .calc-stops' data-at (the stop's index); the stop's words («For a year») head it (.calc-when-t).
   A month is 365 / 12 days.
     bottles  = people × per person × days / (365 / 12)   cost = bottles × bottle
     A1       = (device / life + yearly) × days / 365
   Under the period, the two sides — the bottles with delivery and A1 with its cartridges, each its price — and
   the line that says which is cheaper and by how much (no sign: the words say it, the colour shows it).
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
    var min = +d.min || 1, max = +d.max || 8, per = parseFloat(d.perPerson) || 2, bmax = +d.bottlesMax || 30;
    var tpl = d.money || '€{n}', tplAlt = d.moneyAlt || '{n} грн';
    var range = q('[data-calc="people"]'), out = q('.calc-field.is-people .calc-n'), word = q('.calc-field.is-people [data-plural]');
    var brange = q('[data-calc="bottles"]'), rateN = q('.calc-field.is-bottles .calc-n'), rateW = q('.calc-field.is-bottles [data-plural]'), when = q('.calc-when-t');

    var cntN = q('.calc-count .calc-n'), cntW = q('.calc-count [data-plural]');
    var forms = function (el) { return el ? el.getAttribute('data-plural').split('|') : null; };
    var fWord = forms(word), fRate = forms(rateW), fCnt = forms(cntW);
    var stops = [].slice.call(root.querySelectorAll('.calc-stops > [data-days]')), prange = q('[data-calc="period"]');
    var box = q('.calc-jugs');
    var sideB = q('.calc-side.is-bottles .calc-v'), sideA = q('.calc-side.is-device .calc-v'), big = q('.calc-sum .calc-v');
    var n = Math.max(min, Math.min(max, +d.value || 4));
    var at = q('.calc-stops') ? +q('.calc-stops').dataset.at : stops.length - 1;
    at = Math.max(0, Math.min(stops.length - 1, isNaN(at) ? stops.length - 1 : at));
    var days = stops.length ? +stops[at].dataset.days : 365;
    if (prange) { prange.min = 0; prange.max = Math.max(0, stops.length - 1); prange.step = 1; prange.value = at; }
    var month = Math.min(bmax, n * per), jugs = 0;
    if (range) { range.min = min; range.max = max; range.step = 1; range.value = n; }
    if (brange) { brange.min = 1; brange.max = bmax; brange.step = 1; brange.value = month; }
    /* a row of icons over a slider — .calc-icons[data-icon] in its .calc-field: one icon a step, each standing over the
       place the handle takes for it (14:26, Michael: «8 people — the handle stops right under the eighth»); only as many
       as the number (14:22: no faint ones). One row, its height the icon's: the same gap to the slider in every field.
       The icon is 24, or less where the steps are closer (the bottles: 30 steps) — as large as its drawing's own width allows. */
    var rows = [].slice.call(root.querySelectorAll('.calc-icons')).map(function (row) {
      var bot = !!row.closest('.is-bottles'), top = bot ? bmax : max, name = row.getAttribute('data-icon') || 'user', h = '';
      for (var i = 0; i < top; i++) h += window.KitIcons ? KitIcons.svg(name, { size: 24 }) : '<i data-icon="' + name + '" data-size="24"></i>';
      row.innerHTML = h;
      return { row: row, top: top, lo: 1, bottles: bot, kids: [].slice.call(row.children) };
    });
    var hold = function () {   /* each icon over its handle place: Kit.range's centre arithmetic, 12 in from each end */
      rows.forEach(function (r) {
        var W = r.row.clientWidth; if (!W) return;
        var step = (W - 24) / Math.max(1, r.top - r.lo), size = Math.max(12, Math.min(24, Math.floor((step - 1) / (r.bottles ? .55 : .75))));   /* the drawing is narrower than its box: a jug half of it, a person three quarters */
        r.row.style.setProperty('--calc-i', size + 'px');
        r.kids.forEach(function (c, i) { c.style.left = (12 + i * step) + 'px'; });
      });
    };
    /* the kit's fill, measured to the handle's centre — Kit.range's arithmetic (kit.js), for a page without kit.js */
    var fill = function (input) {
      var r = input && input.parentNode, f = r && r.querySelector('.range-fill'); if (!f) return;
      var t = (input.value - input.min) / ((input.max - input.min) || 1);
      f.style.width = (12 + t * (r.clientWidth - 24)) + 'px';
    };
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
      if (fWord) word.textContent = form(fWord, n);
      if (rateN) rateN.textContent = fmt0.format(month);
      if (fRate) rateW.textContent = form(fRate, month);
      rows.forEach(function (r) { var k = r.bottles ? month : n; r.kids.forEach(function (c, i) { c.classList.toggle('is-on', i < k); }); });
      if (range) { range.value = n; range.setAttribute('aria-valuetext', n + (word ? ' ' + word.textContent : '')); fill(range); }
      if (brange) { brange.value = month; brange.setAttribute('aria-valuetext', month + (rateW ? ' ' + rateW.textContent : '')); fill(brange); }
      if (stops.length && when) when.textContent = stops[at].textContent;
      if (prange) { prange.value = at; prange.setAttribute('aria-valuetext', when ? when.textContent : ''); fill(prange); }

      var b = month * days / MONTH, cost = b * bottle, dev = (device / life + yearly) * days / 365, diff = cost - dev;
      jugs = Math.max(1, Math.round(b));
      var whole = Math.max(1, Math.round(b));   /* bottles are whole: «≈ 2», never «1,8» — and the word agrees with it */
      if (cntN) cntN.textContent = (Math.abs(b - whole) > .05 ? '≈ ' : '') + fmt0.format(whole);
      if (fCnt) cntW.textContent = form(fCnt, whole);
      price(sideB, cost); price(sideA, dev);
      root.classList.toggle('is-minus', Math.round(diff) < 0);
      price(big, diff);
      draw();
      root.dispatchEvent(new CustomEvent('kit-calc', { bubbles: true, detail: { n: n, days: days, bottles: b, cost: cost, device: dev, diff: diff } }));
    }

    if (range) range.addEventListener('input', function () { var v = +range.value; if (v !== n) { n = v; month = Math.min(bmax, n * per); show(); } });
    if (brange) brange.addEventListener('input', function () { var v = +brange.value; if (v !== month) { month = v; show(); } });
    addEventListener('resize', function () { fill(range); fill(brange); fill(prange); hold(); });
    hold();
    if (window.ResizeObserver) rows.forEach(function (r) { new ResizeObserver(hold).observe(r.row); });
    if (prange) prange.addEventListener('input', function () { var v = +prange.value; if (v !== at && stops[v]) { at = v; days = +stops[v].dataset.days; show(); } });
    if (box && window.ResizeObserver) new ResizeObserver(draw).observe(box);
    show();
  }

  var all = function () { [].forEach.call(document.querySelectorAll('.calc'), init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.KitCalc = { init: init };
})();
