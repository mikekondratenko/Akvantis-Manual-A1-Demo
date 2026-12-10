/* order.js — the kit's order form (section.css «ORDER»), from the A1 landing (2026-10-25).
   Everything is read from the markup; nothing about a product is typed here.

   STEPS   one open at a time (accordion.js). A step after the one reached is locked: dimmed,
           does not open, shows no value. «Next» ([data-next]) passes — unless the step names a
           radio group that must be chosen first (data-need="bundle", data-hint="Choose …").
           A step already reached can be reopened. A closed step shows in its strip
           (.order-step-val) what was chosen: the <b> of each chosen option, «n × name» of each
           counted card, and the fields marked data-show.
   ALT     input[data-alt]: «something else instead». On, the cards [data-alt-off] are hidden (the rest moves up)
           (their inputs off), [data-alt-show] comes forward with nothing taken (2026-10-25), and the
           steps [data-alt-skip] are left out.
   COUNTRY select[name=country]: an element with data-country="DE PL" is there only for those
           countries; a radio taken in it falls back to the first one left (2026-10-25).
   OFF     option[data-off-when="name=value"]: that option is disabled while the radio is taken —
           Ukraine while AKVANTIS service is (Germany and Poland only); data-off-note
           is added to its words while it is off.
   NEED    data-need-or-count on a step: its data-need choice, or any count over 0 in it, will do (2026-11-24).
   WHEN    [data-when="name=value"] (or «a=b&c=d», all of them; «name=x|y», either value — 2026-11-03, trade-in with the two installers; a select answers as a radio does) is there only while that radio is taken; [data-when-not] only
           while it is not — the delivery that the installer brings, the address a pickup does not
           need. A field hidden so is not checked and not sent.
   ONE     [data-pick-one] around a radio list: when only one is left to choose, it is chosen.
   SEGMENT .order-seg: a radio group drawn as the kit's segmented tabs (the delivery's Pickup | Courier;
           a label's data-icon gives its tab an icon) —
           needs kit.js (Kit.segmented) and segmented.css on the page.
   SAY     [data-say="…"] on something shown in a step is that step's value (the delivery the installer brings).
   NUMBERS a step's .num is its place among the steps shown, so a skipped step leaves no gap.
   SUMMARY [data-summary] (a <dl>) lists each step's value and the total — the total in
           [data-summary-total] when the page has one (and, with form[data-uah-rate]
           and the country UA, the sum in hryvnia the invoice will carry); [data-pay] reads «Pay €…».
   COUNT   a .choice.is-count card — its behaviour is kit/choice.js (load it before this file);
           a change there fires `input`, and the strip, the bar and the total recount.
   DOCK    #<form>-dock (.order-dock): up with the first choice — the chosen card's pictures, its
           name, the other steps' values, and the sum of data-price of everything chosen (a
           choice without a price makes it «price on request»). data-currency (default EUR) and
           data-rate: the € prices shown in another currency, e.g. UAH × 48.
   CANCEL  the bar's × (2026-11-03; made here when the dock has no [data-dock-cancel]): a popup asks
           (popup.css, .btn-danger) — «Keep» is the default and Esc, a click past the plate; «Yes, cancel»
           resets the form (form.reset: choices, counts, fields, the code, the photos, the name on the
           towel), locks the steps after the first and opens the first. The bar goes down with nothing chosen.
   REMOVE  (2026-11-24) each priced thing in the bar wears a black disc with a small × (.order-dock-rm) on its last picture:
           the same popup asks («Remove from the order?», the thing's name), then its choice is let go / its count goes to 0.
           A gift of a code and a choice with no price (the A1's colour alone) have none.
   PAY     form[data-pay-url="/api/pay"]: on send the order (FormData — hidden rows are disabled, so left
           out) goes to that address; the answer's pageUrl (monobank's payment page) is opened.
   DRAFT   (2026-11-26) the form kept for the tab and put back on the browser's Back — see the block «DRAFT» in init().
   SKIP    [data-skip] in an optional step: the counts back to 0, then Next (2026-10-29).
   GATE    [data-next] is disabled until its step is complete: the choice (data-need) and the
           required fields in use. Nothing required → open (Akvantis Club). [data-pay] is disabled
           until every step's data-need is met (2026-10-29 — an option can be let go, choice.js TOGGLE).
   PARCEL  form[data-kg] (Σ data-kg of what is chosen) and form[data-goods] (the sum less the delivery, €)
           — what np.js asks Nova Poshta a price for.
   CODE    .order-code: [data-code-open] → .order-code-row (field · [data-code] Apply · [data-code-close] ×).
   PARTS   form[data-parts-url="/api/parts"]: a payment of N parts (not «full») is applied for there
           instead (monobank «Покупка частинами»); the form waits on <url>/state, then thanks.html.
           [data-per-month="N"] (the row's .choice-price) shows the total over N, «€49.50 / month»; [data-pay-total]
           the whole sum in the «Pay in full» row; the button reads «Apply for N payments».
   PRIVAT  form[data-privat-url="/api/privat"]: the same plan with name="bank" value="privat" (the
           .order-seg monobank | PrivatBank) goes there instead (PrivatBank «Оплата частинами») — the
           answer's url is the bank's own page; the bank sends the buyer back to thanks.html.
   WALLET  (Google Pay only, TEST, since 2026-10-26 13:55 — see the block below) [data-wallet="<logos folder>"] (in the Pay row, with data-when="payment=full"): Apple Pay and
           Google Pay as the kit's wallet button (button.css WALLET, .btn-wallet) — a white plate on the dark
           page, a black one on paper (2026-10-26: was the vendors' SDK buttons; Google's showed the
           visitor's own card and grew over Pay, Apple's hid itself off Safari). A PROTOTYPE: not wired to the wallets — a
           press sends the form as Pay does, to monobank's page, which offers Apple Pay / Google Pay
           itself. Paying in the button needs merchant certificates (docs/order-form-questions.md 5.7).
   REVIEW  form[data-review-url="/api/review"] (2026-11-07): with Trade-in ticked (2026-11-25: or AKVANTIS Service to a town not
           in its list, svc_city_listed=no — the button reads «Send the order») the order is not paid — it goes there
           (with its photos) for AKVANTIS to check first; the button reads «Send for review», the answer { order, key }
           takes the buyer to thanks.html?review=…#k=…, where it is paid once approved (A1 landing, src/review.js).
   PHOTOS  a picture to attach is the kit's photo.js (.photo-drop): its error is the file input's own
           (setCustomValidity), shown here as any field's (2026-11-03).
   SEND    checked here, not by the browser's bubbles: a wrong field gets aria-invalid and a
           .field-error line, cleared as it is typed in; the button turns .is-loading; the
           answer is the .notice. No data-endpoint → nothing is sent, and the notice says so. */
(function () {
  /* WORDS (2026-10-26): every word this file writes goes through T() — window.KitLang.t when a page
     has one (the preview's EN / UA switch, ui-kit/preview/lang.js), else the English as written.
     {name} in a string is filled from the second argument. */
  var T = function (s, v) { var d = (window.KitLang && KitLang.t && KitLang.t(s)) || s;
    return v ? d.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : d; };
  var SAY = { valueMissing: T('Please fill this in'), typeMismatch: T('Check the address'), badInput: T('Check this value') };
  var ICON = '<i data-icon="circle-alert" data-size="13"></i>';
  var $$ = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  var acc = function (b, on) { if (window.Accordion) Accordion.set(b, on); };
  /* SLIDE (2026-10-31) — a block the form shows or hides opens and closes as the accordion does
     (panel.css .panel-fold: --duration-slow on --ease-standard): its height, its padding and the
     gap it holds in its grid run from nothing to what they are, and back. [hidden] is set at once —
     the rest of this file reads it the same moment — and a block on its way out is kept drawn by
     an inline display until it has shut. Not animated: an inline thing (a span in a line), a row's
     question (choice.css animates .choice-more itself), anything not on screen, reduced motion. */
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slide = function (el, show, now) {
    if (el.hidden === !show) return;
    if (el.__slide) el.__slide.cancel();
    if (now || still) { el.hidden = !show; return; }   /* nothing drawn: nothing measured (2026-12-10, a style recount a group on load) */
    var parent = el.parentElement, was = !el.hidden && el.getClientRects().length ? getComputedStyle(el).display : '';
    el.hidden = !show;
    if (now || still || !parent || !parent.getClientRects().length || el.matches('.choice-group.is-pick > .choice-more')) return;
    if (!show && !was) return;   /* it was not on screen: nothing to close */
    if (!show) { el.style.display = was; el.setAttribute('data-leaving', ''); }   /* drawn while it shuts */
    var cs = getComputedStyle(el); if (/^(inline|contents|none|table-row)/.test(cs.display)) { el.style.display = ''; el.removeAttribute('data-leaving'); return; }
    var pcs = getComputedStyle(parent), gap = /grid|flex/.test(pcs.display) ? parseFloat(pcs.rowGap) || 0 : 0;
    var full = { height: el.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginBottom: cs.marginBottom, opacity: 1 };
    var none = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: 'calc(' + cs.marginBottom + ' - ' + gap + 'px)', opacity: 0 };
    var root = getComputedStyle(document.documentElement);
    var ms = parseFloat(root.getPropertyValue('--duration-slow')) || 280, ease = root.getPropertyValue('--ease-standard').trim() || 'cubic-bezier(.4, 0, .2, 1)';
    el.style.overflow = 'hidden';
    var a = el.__slide = el.animate(show ? [none, full] : [full, none], { duration: ms, easing: ease });
    var end = function () { el.style.overflow = ''; if (!show) { el.style.display = ''; el.removeAttribute('data-leaving'); } if (el.__slide === a) el.__slide = null; };
    a.onfinish = end; a.oncancel = end;
  };

  function init(form) {
    var lang = document.documentElement.lang || 'en';
    /* a button's words: its <span> when it has an icon beside them (Pay with the bag, 2026-10-26), else the button */
    var word = function (b) { return b.querySelector(':scope > span') || b; };
    /* The prices are written in € (data-price). form[data-currency="UAH"][data-rate="48"] shows them in
       hryvnia — times the rate, whole, «23 760 грн» (2026-10-26: the Ukrainian version). */
    /* the rate is read each time (2026-11-22): a page may fill it in after this runs (the landing's local preview put
       {{rate}} in at load, after us, and the bar counted € as hryvnia one to one) */
    var cur = form.dataset.currency || 'EUR', rateOf = function () { return +form.dataset.rate || 1; };
    var eur = function (n) { if (n == null) return cur === 'EUR' ? '€ ···' : '··· ' + cur;
      var v = n * rateOf(), whole = cur !== 'EUR';   /* € always with its cents — «€495.00» (2026-10-26); hryvnia whole */
      if (cur === 'EUR') return (v < 0 ? '−' : '') + '€' + Math.abs(v).toFixed(2);   /* «€627.00» in every language, as the cards are written (2026-10-29: Ukrainian gave «627,00 €») */
      return new Intl.NumberFormat(lang, { style: 'currency', currency: cur, currencyDisplay: cur === 'EUR' ? 'narrowSymbol' : 'symbol',   /* «395 €», not «395 EUR» */
        minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 }).format(whole ? Math.round(v) : v); };
    /* RULE (2026-10-29): a struck price is just the number — never € or грн; the price beside it says the currency. */
    var num = function (n) { var v = n * rateOf(); return cur === 'EUR' ? v.toFixed(2) : new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }).format(Math.round(v)); };
    var dock = document.getElementById(form.id + '-dock');
    var alt = form.querySelector('input[data-alt]');
    var steps = function () { return $$(form, '.order-step:not([hidden])'); };
    var live = function (i) { return !i.disabled && !i.closest('[hidden]'); };
    var valOf = function (n) { var sel = $$(form, 'select[name="' + n + '"]').filter(live)[0]; if (sel) return sel.value;   /* a select answers too: data-when="country=UA" — the one in use, when several share a name (2026-10-29: a pickup point per city) */
      var i = $$(form, 'input[name="' + n + '"]:checked').filter(live)[0]; return i ? i.value : ''; };
    /* REVIEW (2026-11-25): a town not in the installers' list (input[name=svc_city_listed] = no, the A1 landing) goes the same way */
    var toReview = function () { return !!form.dataset.reviewUrl && (valOf('tradein') === 'yes'
      || (valOf('delivery') === 'AKVANTIS service' && $$(form, 'input[name="svc_city_listed"]').filter(live).some(function (i) { return i.value === 'no'; }))); };
    var cond = function (c) { return c.split('&').every(function (t) { var k = t.split('='); return k.slice(1).join('=').split('|').indexOf(valOf(k[0])) >= 0; }); };   /* «a=b&c=d»: all of them; «a=b|c»: either (2026-11-03) */
    var reached = 0;
    /* a GIFT code taken and still in the order (its field not put away by a condition — CODE below) */
    var giftOn = function () { var k = form.querySelector('[data-code-value]'); return !!(form.dataset.code && form.dataset.codeGift && k && live(k)); };

    /* What a choice is called: its .choice-name (lockups and all) or its <b>. `text` reads a
       lockup as its code; `html` keeps the lockup's drawing (the strips and the bar show it). */
    var nameEl = function (i) { var l = i.closest('label, .choice.is-count'); return l && l.querySelector('.choice-name, b'); };
    var text = function (el) { var c = el.cloneNode(true);
      $$(c, '.sec-lockup').forEach(function (k) { k.textContent = k.getAttribute('aria-label') || k.dataset.device || ''; });
      return c.textContent.replace(/\s+/g, ' ').trim(); };
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    /* A card with a finish (choice.js) adds it: «A1 + K1 · Brushed Steel». */
    var fin = function (i) { var c = i.closest('.choice'); return c && c.dataset.finishLabel ? ' · ' + c.dataset.finishLabel : ''; };
    var label = function (i) { var n = nameEl(i); return (n ? text(n) : i.value) + fin(i); };
    var labelHtml = function (i) { var n = nameEl(i);
      if (n && n.querySelector('[data-bubble]')) { n = n.cloneNode(true); $$(n, '[data-bubble]').forEach(function (b) { b.remove(); }); }   /* the (i) of bubble.js stays in the card */
      return (n ? n.innerHTML.trim() : esc(i.value)) + esc(fin(i)); };
    var counted = function (root, html) { return $$(root, '.choice.is-count').map(function (c) {
      var i = c.querySelector('input[type=number]'), n = +i.value; return n > 0 ? n + ' × ' + (html ? labelHtml(i) : label(i)) : ''; }).filter(Boolean); };
    var stepVal = function (s, html) {
      var bits = $$(s, 'input:checked:not(:disabled):not([data-alt])').filter(function (i) { return live(i) && !i.closest('.order-seg')
          && !(i.getAttribute('role') === 'switch' && s.querySelector('[data-when^="' + i.name + '="]')); })   /* a switch that only opens a group (2026-12-09) */
        .map(html ? labelHtml : label).concat(counted(s, html));
      $$(s, '[data-say]').forEach(function (e) { if (!e.closest('[hidden]')) bits.push(esc(e.dataset.say)); });   /* a note that is the step's value */
      $$(s, '[data-show]').forEach(function (f) { if (f.closest('[hidden]')) return;
        var v = (f.tagName === 'SELECT' ? (f.selectedOptions[0] || {}).text || '' : f.value).replace(/\s+—.*$/, '').trim();   /* a select shows its option's words, without the note after a dash */
        if (v) bits.push(html ? esc(v) : v); });
      return bits.join(' · ');
    };

    /* YOUR ORDER (2026-12-09, Michael: «мы совместили блок оберіть комплектацію а показываем ваше замовлення — разделить»): what
       was taken in the product's step — a picture, the name, «× n», the price with its second price — and the sum, in a plate of its
       own above the steps («Your order», no number; it is not a step). The step keeps only its choice: its value line is the chosen
       bundle, nothing when only counted cards are taken. data-name-counts="…" on that step: its name then (the A1 landing's «Add A1»). */
    var basket = function (s) {
      if (!s) return;
      var nm = s.querySelector('.order-step-name'), val = s.querySelector('.order-step-val');
      var rows = [], sum = 0, open = false;
      $$(s, 'input:checked:not(:disabled):not([data-alt]):not([role="switch"])').filter(live).forEach(function (i) {
        var c = i.closest('.choice'); if (!c || !c.hasAttribute('data-price')) return;
        var p = c.dataset.price; if (p === '') open = true; else sum += +p;
        rows.push({ pics: $$(c, '.choice-pic').slice(0, 2), name: label(i), n: 1, p: p === '' ? null : +p }); });
      $$(s, '.choice.is-count.is-on').forEach(function (c) { if (c.closest('[hidden]')) return;
        var i = c.querySelector('input[type=number]'), n = +i.value || 0; if (!n) return;
        var p = c.dataset.price; if (p === undefined || p === '') open = true; else sum += +p * n;
        rows.push({ pics: $$(c, '.choice-pic').slice(0, 1), name: label(i), n: n, p: p === undefined || p === '' ? null : +p * n }); });
      var need = s.dataset.need, needIn = need && form.querySelector('input[name="' + need + '"]:checked:not(:disabled)');
      if (nm && s.dataset.nameCounts) { if (nm.dataset.base == null) nm.dataset.base = nm.textContent;
        nm.textContent = !needIn && rows.length ? T(s.dataset.nameCounts) : nm.dataset.base; }
      var card = form.querySelector('.order-basket');
      /* THE PLACE KEPT (2026-12-10, Michael: «нажимаю на карточку — сайт резко фокусируется»): the plate comes, goes or grows above the
         steps; the step stays where the visitor sees it — the page is moved by the same amount, at once */
      var was = card && !card.hidden ? card.offsetHeight : 0, r0 = ready && s.getBoundingClientRect(), top0 = r0 && r0.top < innerHeight && r0.bottom > 0 ? r0.top : null;   /* only while the step is on screen: a Buy far above it moves nothing */
      var keep = function () { if (top0 === null) return; var d = s.getBoundingClientRect().top - top0;
        if (d && (card ? card.offsetHeight : 0) !== was) window.scrollBy({ top: d, behavior: 'instant' }); };
      if (!rows.length || s.classList.contains('is-locked')) { if (card) { card.hidden = true; keep(); } return; }
      if (!card) { card = document.createElement('div'); card.className = 'plate order-basket'; s.parentNode.insertBefore(card, s.parentNode.firstElementChild); }
      if (val) val.innerHTML = needIn ? labelHtml(needIn) : '';
      /* the second price (THE SECOND PRICE below): the hryvnia of a € form charged in hryvnia, or the € of a form in another currency */
      var uah = +form.dataset.uahRate, rt = +form.dataset.rate, grn = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
      var alt = function (n) { if (n == null) return '';
        var t = cur === 'EUR' ? (uah ? grn.format(Math.round(n * uah)) + '\u00a0грн' : '') : (rt ? '€' + Math.round(n) : '');
        return t ? '<span class="price-alt t-small">' + t + '</span>' : ''; };
      var price = function (n) { return '<span class="order-basket-p">' + eur(n) + alt(n) + '</span>'; };
      card.hidden = false;
      card.innerHTML = '<p class="order-basket-title">' + esc(T('Your order')) + '</p><ul>' + rows.map(function (r) {
        return '<li><span class="order-basket-pic">' + r.pics.map(function (p) { var c = p.cloneNode(true); c.removeAttribute('id'); if (c.tagName === 'IMG') c.alt = ''; return c.outerHTML; }).join('') + '</span>'
          + '<span class="order-basket-name">' + esc(r.name) + (r.n > 1 ? ' <b>× ' + r.n + '</b>' : '') + '</span>' + price(r.p) + '</li>'; }).join('') + '</ul>'
        + (rows.length > 1 ? '<p class="order-basket-total"><span>' + esc(T('Total')) + '</span>' + price(open ? null : sum) + '</p>' : '');
      keep();
    };

    var ready = false;   /* the first pass draws the form as it is — nothing slides in on load */
    function update() {
      var on = !!(alt && alt.checked);
      /* Fold / unfold: the height is set from the content, the class runs the transition
         (section.css «The alternative on»); open, the height is let go again. */
      var fold = function (g, open, cls) {
        if (g.classList.contains(cls) === (cls === 'is-shown' ? open : !open)) return;
        g.style.maxHeight = g.scrollHeight + 'px'; void g.offsetHeight;
        g.classList.toggle(cls, cls === 'is-shown' ? open : !open);
        if (open) setTimeout(function () { if (g.classList.contains(cls) === (cls === 'is-shown')) g.style.maxHeight = 'none'; }, 450);
      };
      $$(form, '[data-alt-off]').forEach(function (g) { fold(g, !on, 'is-off'); $$(g, 'input').forEach(function (i) { i.disabled = on; }); });
      $$(form, '[data-alt-show]').forEach(function (g) { fold(g, on, 'is-shown');
        if (!on) $$(g, '.choice.is-count input[type=number]').forEach(function (i) { i.value = 0; }); });   /* put away, its counts go back to 0 — they are not in the order */
      $$(form, '[data-alt-skip]').forEach(function (s) { s.hidden = on; });
      var land = form.querySelector('select[name="country"]');
      if (land) $$(form, '[data-country]').forEach(function (g) {
        var off = g.dataset.country.split(/\s+/).indexOf(land.value) < 0; g.hidden = off;
        $$(g, 'input').forEach(function (i) { i.disabled = off;
          if (off && i.checked && i.type === 'radio') { i.checked = false;
            var to = $$(form, 'input[name="' + i.name + '"]').filter(live)[0]; if (to) to.checked = true; } }); });
      var again = false, whens = function () {
      $$(form, '[data-when]').forEach(function (g) { slide(g, cond(g.dataset.when), !ready); });
      /* an option a choice rules out: disabled; taken, the select moves to the first one left */
      $$(form, 'option[data-off-when]').forEach(function (o) { o.disabled = cond(o.dataset.offWhen);
        if (o.dataset.base == null) o.dataset.base = o.textContent;   /* data-off-note follows the name only while it is off */
        o.textContent = o.dataset.base + (o.disabled && o.dataset.offNote ? ' — ' + o.dataset.offNote : '');
        var sel = o.parentNode.closest('select') || o.parentNode;
        if (o.disabled && o.selected) { var to = [].filter.call(sel.options, function (x) { return !x.disabled; })[0]; if (to) sel.value = to.value; } });
      $$(form, '[data-when-not]').forEach(function (g) { slide(g, !cond(g.dataset.whenNot), !ready); });
      /* what is hidden so is not sent either: its fields go disabled (out of the FormData) */
      $$(form, '[data-when] :is(input, select, textarea), [data-when-not] :is(input, select, textarea)').forEach(function (i) {
        if (i.closest('[hidden]')) { if (!i.disabled) { i.disabled = true; i.dataset.whenOff = ''; } }
        else if ('whenOff' in i.dataset) { delete i.dataset.whenOff; if (!('hold' in i.dataset)) i.disabled = false; } });   /* data-hold: another script keeps it off (np.js until a city) */   /* only what it turned off itself — a field another script holds stays held */
      /* [data-pick-one]: a list down to one choice takes it — the only courier of a country */
      $$(form, '[data-pick-one]').forEach(function (l) { var rs = $$(l, 'input[type=radio]').filter(live);
        if (rs.length === 1 && !rs[0].checked && !('unpicked' in l.dataset)) { rs[0].checked = true; again = true; } });   /* not after the visitor let it go (choice.js TOGGLE) */
      };
      whens(); whens();   /* twice: what one pass turns on (a field enabled again, a choice taken by [data-pick-one]) is what the next pass reads — a row's question shows at once (2026-10-26: the courier's address stayed hidden after Pickup → Courier) */
      steps().forEach(function (s, i) { var n = s.querySelector('.num'); if (n) n.textContent = i + 1; });
      if (window.Choice) Choice.sync(form);
      steps().forEach(function (s) { var v = s.querySelector('.order-step-val'); if (v) v.innerHTML = stepVal(s, true); });

      /* THE PRODUCT'S STEP (2026-11-22): the bar shows what was chosen in the step that holds the product — the one with the
         alternative (data-alt), or one marked data-dock, else the first. The A1 landing's form opens with the colour now, and
         the bar showed the colour's picture: never the bundle with its tap, and with only cartridges it did not come up. */
      var first = (alt && alt.closest('.order-step')) || form.querySelector('.order-step[data-dock]') || steps()[0],
          pick = first && first.querySelector('input:checked:not(:disabled):not([data-alt])');
      /* HIDDEN UNTIL THE FORM IS TOUCHED (2026-11-04): a choice made by default (the A1's colour) does not bring the bar
         up — only the visitor's own first act in the form does (a tap, a key, Next); a reset hides it again. */
      /* EVERYTHING CHOSEN (2026-11-22, evening): the bar shows every card taken in the form — the A1's colour, the bundle
         with its tap, each counted cartridge — not the product step's alone (a tap chosen in the form did not show).
         A picture that a later card shows again goes (data-dock-key, else data-device-pic: the colour's A1 gives way to
         the bundle's, which already wears that colour). With the alternative on (filters only) the counts alone. */
      var wasOf = function (el) { var w = el && el.querySelector('.choice-was'); return w ? +(w.dataset.was || w.textContent.replace(/[^\d.]/g, '')) || 0 : 0; };   /* data-was: the struck price in € */
      var items = [], tail = [], was = 0;
      if (!on) steps().forEach(function (s) {
        $$(s, 'input:checked:not(:disabled):not([data-alt])').filter(live).forEach(function (i) {
          var card = i.closest('.choice'); if (!card) return;
          var ps = $$(card, '.choice-pic');
          /* a card with no picture can name one for the bar: data-dock-pic="…src" (AKVANTIS service: the van), or
             data-dock-mark — its own sign (.choice-mark: a partner's mark, dark and light) (2026-11-22) */
          var svc = !ps.length && (card.dataset.dockPic || 'dockMark' in card.dataset);   /* a service: always last in the bar (2026-11-24, Michael) */
          if (!ps.length && card.dataset.dockPic) { var im = document.createElement('img'); im.src = card.dataset.dockPic; im.alt = ''; if ('dockWide' in card.dataset) im.className = 'is-wide'; ps = [im]; }   /* data-dock-wide: a wide picture, twice the square (2026-12-06, the A1 landing's van) */
          if (!ps.length && 'dockMark' in card.dataset) ps = $$(card, '.choice-mark').slice(0, 1);
          if (!ps.length) return;
          (svc ? tail : items).push({ pics: ps, n: 1, name: label(i), rm: card.hasAttribute('data-price') || svc ? function () { i.checked = false; fire(i); } : null });
          var w0 = wasOf(card); if (w0) was += w0 - (+card.dataset.price || 0); }); });
      $$(form, '.choice.is-count.is-on').forEach(function (c) { if (c.closest('[hidden]')) return;
        var i = c.querySelector('input[type=number]'), n = +i.value || 0; if (!n) return;
        items.push({ pics: $$(c, '.choice-pic').slice(0, 1), n: n, name: label(i), rm: function () { i.value = 0; fire(i); if (window.Choice && Choice.sync) Choice.sync(c); } });
        var w = wasOf(c); if (w) was += (w - (+c.dataset.price || 0)) * n; });
      /* A CODE'S GIFT IN THE BAR (2026-11-24, Michael): .order-code[data-code-gift-pic="…src"] — while the code is taken its gift
         joins the pictures (A1 + van + prefilter I); the summary already names it (Gift · … · Free) */
      var gbox = form.querySelector('.order-code[data-code-gift-pic]');
      if (!on && gbox && giftOn()) { var gim = document.createElement('img'); gim.src = gbox.dataset.codeGiftPic; gim.alt = '';
        items.push({ pics: [gim], n: 1, name: T('Gift') + ': ' + T(form.dataset.codeGift) }); }
      items = items.concat(tail);
      var keyOf = function (p) { return p.dataset.dockKey || p.dataset.devicePic || ''; }, later = {};
      for (var ii = items.length - 1; ii >= 0; ii--) {
        items[ii].pics = items[ii].pics.filter(function (p) { var k = keyOf(p); if (!k) return true; if (later[k]) return false; later[k] = 1; return true; });
        if (!items[ii].pics.length) items.splice(ii, 1); }
      var priced = pick && pick.closest('[data-price]');   /* 2026-11-24: a pick with no price (the A1's colour alone, a hidden radio) is not an order — no empty «€0.00» bar */
      var chosen = ('touched' in form.dataset) && (on ? counted(first).length > 0 : !!priced || items.length > 0);
      if (dock) { dock.classList.toggle('is-on', chosen); document.body.classList.toggle('has-dock', chosen); }
      var sum = 0, open = false, off = 0, kg = 0, ship = 0;   /* off: the discounts taken (a negative data-price — trade-in); kg: data-kg of what is chosen; ship: the delivery's price */
      $$(form, 'input:checked:not(:disabled):not([data-alt])').filter(live).forEach(function (i) {
        var l = i.closest('[data-price], label'); if (!l || !l.closest('.order-step, .order-islands')) return;   /* Payment's islands count too (trade-in) */
        if (l.dataset.kg) kg += +l.dataset.kg;
        if (i.name === 'delivery' && l.dataset.price) ship = +l.dataset.price;
        if (l.hasAttribute('data-price')) { var p = l.dataset.price; if (p === '') open = true; else { sum += +p; if (+p < 0) off += +p; } }
        else if (i.type === 'radio' && l.closest('[data-priced]')) open = true;
      });
      var codeOff = +form.dataset.codeOff || 0;   /* a code taken (CODE below): € off the total */
      if (codeOff) { sum -= codeOff; off -= codeOff; }
      $$(form, '.choice.is-count.is-on').forEach(function (c) { if (c.closest('[hidden]')) return; kg += (+c.dataset.kg || 0) * +c.querySelector('input[type=number]').value; var p = c.dataset.price; if (p === undefined || p === '') open = true; else sum += +p * +c.querySelector('input[type=number]').value; });
      var sumTxt = open ? eur(null) : eur(sum);
      /* what the parcel is, for a carrier's quote (np.js): its weight and its worth without the delivery, € */
      form.dataset.kg = Math.round(kg * 10) / 10; form.dataset.goods = open ? '' : sum + codeOff - ship;
      form.dataset.sum = open || !chosen ? '' : sum;   /* the total in €, for the Google Pay sheet (WALLET) */
      var plan = valOf('payment'), inParts = plan && plan !== 'full';
      var review = toReview();   /* REVIEW: Trade-in, or a town off the installers' list, is checked before it is paid */
      var pay = form.querySelector('[data-pay]'); if (pay && !pay.classList.contains('is-loading')) word(pay).textContent = review ? T(valOf('tradein') === 'yes' ? 'Send for review' : 'Send the order') : inParts ? T('Apply for {n} payments', { n: plan }) : chosen ? T('Pay {sum}', { sum: sumTxt }) : T('Pay');
      /* [data-per-month="10"]: the total over that many parts, «408 грн / міс.» — the row's price on the right, as a
         delivery's (2026-11-03: was a line under the name with «· 10 × with monobank»; the name already says how many).
         [data-pay-total]: the whole sum, in the «Pay in full» row. Nothing chosen or a price on request: empty. */
      $$(form, '[data-per-month]').forEach(function (el) { var n = +el.dataset.perMonth;
        el.textContent = chosen && !open ? eur(Math.round(sum / n * 100) / 100) + ' ' + T('/ month') : ''; });
      $$(form, '[data-pay-total]').forEach(function (el) { el.textContent = chosen && !open ? sumTxt : ''; });
      var dl = form.querySelector('[data-summary]'), dt = form.querySelector('[data-summary-total]');   /* the total in a list of its own when there is one (the code stands between) */
      var rowsHtml = steps().slice(0, -1).map(function (s) { var v = stepVal(s, true);
          return v ? '<dt>' + esc(text(s.querySelector('.order-step-name'))) + '</dt><dd>' + v + '</dd>' : ''; }).join('')
        + (codeOff ? '<dt>' + esc(T('Code {code}', { code: form.dataset.code || '' })) + '</dt><dd>−' + eur(codeOff) + '</dd>' : '')
        + (giftOn() ? '<dt>' + esc(T('Gift')) + '</dt><dd>' + esc(T(form.dataset.codeGift)) + ' · ' + esc(T('Free')) + '</dd>' : '');
      var totalHtml = '<dt class="is-total">' + T('Total') + '</dt><dd class="is-total">' + (off && !open ? '<s class="choice-was">' + num(sum - off) + '</s>' : '') + sumTxt + '</dd>'
        /* form[data-uah-rate]: in Ukraine the invoice is in hryvnia — the sum the bank will show, said here first */
        + (form.dataset.uahRate && cur !== 'UAH' && valOf('country') === 'UA' && !open && chosen ? '<dt>' + T('Charged in hryvnia') + '</dt><dd>≈ ' + new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 }).format(sum * form.dataset.uahRate) + '</dd>' : '');
      if (dl && dt) { dl.innerHTML = rowsHtml; dt.innerHTML = totalHtml; } else if (dl) dl.innerHTML = rowsHtml + totalHtml;
      basket(first);
      gate();
      if (!dock || !chosen) return;
      /* THE BAR (2026-10-29): the pictures of everything taken — the bundle's, then each counted card's,
         «2×» on a picture when there are more than one — and the total, with the price it would have
         been (the struck prices of the cards, the trade-in and a code put back) struck small over it.
         No words: the steps and the summary say them. Each picture names itself (alt) for a reader. */
      var holder = dock.querySelector('.order-dock-pics'); holder.innerHTML = '';
      /* a plus between the pictures — A1 + K1 + 2× I (2026-11-22, evening) */
      var plus = function () { var x = document.createElement('span'); x.className = 'order-dock-plus'; x.setAttribute('aria-hidden', 'true');
        x.innerHTML = window.KitIcons ? KitIcons.svg('plus', { size: 12 }) : '<i data-icon="plus" data-size="12"></i>'; holder.appendChild(x); };
      items.forEach(function (it) { it.pics.forEach(function (p, k) { if (holder.firstChild) plus();
        var box = document.createElement('span'); box.className = 'order-dock-item';
        var c = p.cloneNode(true); c.removeAttribute('id'); if (c.tagName === 'IMG') c.alt = it.name; box.appendChild(c);
        if (it.n > 1 && k === 0) { var b = document.createElement('b'); b.className = 'order-dock-n'; b.textContent = it.n + '×'; box.appendChild(b); }
        /* REMOVE (2026-11-24, Michael): a black disc with a small × on the item's last picture — a popup asks first */
        if (it.rm && k === it.pics.length - 1) { var r = document.createElement('button'); r.type = 'button'; r.className = 'order-dock-rm';
          r.setAttribute('aria-label', T('Remove {name}', { name: it.name }));
          r.innerHTML = window.KitIcons ? KitIcons.svg('x', { size: 10 }) : '×';
          r.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation();
            ask({ title: T('Remove from the order?'), text: it.name, pics: it.pics, yes: T('Yes, remove') }, it.rm); });
          box.appendChild(r); box.classList.add('has-rm'); }
        holder.appendChild(box); }); });
      var nameEl2 = dock.querySelector('[data-dock="name"]'), subEl = dock.querySelector('[data-dock="sub"]');
      if (nameEl2) nameEl2.textContent = ''; if (subEl) subEl.textContent = '';
      var total = dock.querySelector('[data-dock="total"]');
      total.textContent = open ? eur(null) : eur(sum); total.classList.toggle('order-tbd', open);
      /* only the colour so far (no product, nothing priced): no «0 грн» — the sum waits for the product (2026-11-22) */
      var unpriced = !on && !pick && !open && !sum;
      if (unpriced) { total.textContent = ''; dock.querySelector('[data-dock="total-sub"]').textContent = ''; return; }
      var before = sum - off + was;   /* off is negative: the trade-in, a code */
      var tsub = dock.querySelector('[data-dock="total-sub"]');
      if (open) tsub.textContent = T('price on request');
      else if (before > sum + 0.004) tsub.innerHTML = '<s class="choice-was">' + num(before) + '</s>';
      else tsub.textContent = '';
    }

    /* SEGMENTS: .order-seg holds a radio group (sr-only); the kit's segmented tabs are drawn
       from it (Kit.segmented, kit.js) and a tab takes its radio — «Pickup | Courier» (2026-10-26). */
    $$(form, '.order-seg').forEach(function (g) {
      var rs = $$(g, 'input[type=radio]'), host = document.createElement('div'); g.appendChild(host);
      if (!window.Kit || !Kit.segmented) return;
      /* <label data-logo="../logos/monobank" data-logo-h="20"> → the tab is that logo (-dark / -light .svg), no words,
         on the standard 48 track (2026-10-31; was always the tall one) — the bank of a plan in parts; .order-seg[data-tall]
         asks for the 64 (segmented.css TALL) */
      var logos = rs.some(function (r) { return r.parentNode.dataset.logo; });
      var btns = Kit.segmented(host, rs.map(function (r) { var l = r.parentNode, ic = l.dataset.icon, lg = l.dataset.logo;   /* <label data-icon="truck"> → the tab's icon (icons.js) */
          return { label: lg ? '' : l.textContent.trim(), value: r.value,
            icon: lg ? '<span class="segment-logo"' + (l.dataset.logoH ? ' style="--logo-h:' + l.dataset.logoH + 'px"' : '') + '><img class="is-dark" src="' + lg + '-dark.svg" alt=""><img class="is-light" src="' + lg + '-light.svg" alt="">'
              + (l.dataset.logoOn ? '<img class="is-on" src="' + l.dataset.logoOn + '" alt="">' : '') + '</span>'
              : ic && window.KitIcons ? KitIcons.svg(ic, { size: 20 }) : null }; }),
        Math.max(0, rs.findIndex(function (r) { return r.checked; })),
        function (v, i) { rs[i].checked = true; rs[i].dispatchEvent(new Event('change', { bubbles: true })); });
      /* a form reset puts the radios back; the tabs follow (2026-11-03, CANCEL) */
      form.addEventListener('reset', function () { setTimeout(function () { var k = rs.findIndex(function (r) { return r.checked; }); if (k >= 0 && btns[k]) btns[k].click(); }, 0); });
      if (logos) { if ('tall' in g.dataset) host.classList.add('is-tall'); btns.forEach(function (b, i) { b.setAttribute('aria-label', rs[i].parentNode.textContent.trim()); }); }
      /* BRAND TABS (2026-10-26): <label data-tab-color="#000000" data-logo-on="…-white.svg"> — chosen, the plate
         under the tab takes the brand's colour and the logo its one-colour version (segmented.css BRAND) */
      if (rs.some(function (r) { return r.parentNode.dataset.tabColor; })) {
        host.classList.add('is-brand');
        var paint = function () { var on = rs.filter(function (r) { return r.checked; })[0];
          host.style.setProperty('--seg-thumb', (on && on.parentNode.dataset.tabColor) || ''); };
        rs.forEach(function (r) { r.addEventListener('change', paint); }); paint(); }
    });

    /* counts: kit/choice.js steps them and fires `input`, which recounts here. */

    /* steps */
    /* With the alternative on, the step needs a count over 0 (data-alt-hint says so). */
    var altOn = function (s) { return alt && alt.checked && s.contains(alt); };
    /* GATE (2026-10-26): a step's Next is disabled until the step is complete — its choice made
       (data-need) and every required field in it that is in use filled right (a field turned off
       or hidden by a condition does not count). A step with nothing to ask (Akvantis Club) stays open. */
    function gate() {
      steps().forEach(function (s) { var b = s.querySelector('[data-next]'); if (!b) return;
        var ok = passes(s) && $$(s, 'input[required], select[required], textarea[required]').every(function (f) {
          return f.disabled || f.closest('[hidden]') || f.validity.valid; });
        b.disabled = !ok; b.setAttribute('aria-disabled', String(!ok)); });
      /* Pay too (2026-10-29): with every option able to be let go (choice.js TOGGLE), a step's choice
         can be empty again — Pay waits until every step's data-need is met (the payment plan too). */
      var pay = form.querySelector('[data-pay]');
      if (pay && !pay.classList.contains('is-loading')) { var all = steps().every(passes); pay.disabled = !all; pay.setAttribute('aria-disabled', String(!all)); }
    }
    var passes = function (s) { var n = s.dataset.need; if (!n) return true;
      if (altOn(s)) return counted(s).length > 0;
      if ('needOrCount' in s.dataset && counted(s).length) return true;   /* data-need-or-count (2026-11-24): the choice, or anything counted in the step instead (the A1 landing's one basket) */
      if (!$$(form, 'input[name="' + n + '"]').filter(live).length) return true;   /* nothing to choose here now */
      return !!form.querySelector('input[name="' + n + '"]:checked:not(:disabled)'); };
    var hintOf = function (s) { return T((altOn(s) && s.dataset.altHint) || s.dataset.hint || 'Choose one first'); };
    var lock = function () { steps().forEach(function (s, i) {
      var off = i > reached, b = s.querySelector('.panel-title');
      b.disabled = off; s.classList.toggle('is-locked', off);
      if (off && b.getAttribute('aria-expanded') === 'true') acc(b, false); }); };
    var openStep = function (step) {
      steps().forEach(function (s) { acc(s.querySelector('.panel-title'), s === step); });
      /* glide.js when the page has it (2026-11-24): it follows the step while the one above folds shut — a scrollIntoView
         aimed once, at where the step was, and the page then slid back as the fold above closed («a reverse» on a phone) */
      setTimeout(function () { if (window.KitGlide) KitGlide(step); else step.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, window.KitGlide ? 30 : 260);
    };
    var hint = function (s, msg) {
      var h = s.querySelector('.order-hint');
      if (!msg) { if (h) h.remove(); return; }
      if (!h) { h = document.createElement('p'); h.className = 'field-error order-hint'; h.setAttribute('role', 'alert');
        s.querySelector('.panel-body > .sec-actions').before(h); }
      h.textContent = msg;
    };
    /* SKIP (2026-10-29): an optional step's «Skip» puts its counts back to 0 and goes on, as Next. */
    $$(form, '[data-skip]').forEach(function (b) { b.addEventListener('click', function () {
      var s = b.closest('.order-step');
      $$(s, '.choice.is-count input[type=number]').forEach(function (i) { if (+i.value) { i.value = 0; i.dispatchEvent(new Event('input', { bubbles: true })); } });
      if (window.Choice) Choice.sync(s);
      var n = s.querySelector('[data-next]'); if (n) n.click();
    }); });
    $$(form, '[data-next]').forEach(function (b) { b.addEventListener('click', function () {
      var all = steps(), s = b.closest('.order-step'), i = all.indexOf(s);
      if (!passes(s)) { hint(s, hintOf(s)); return; }
      hint(s, ''); reached = Math.max(reached, i + 1); lock();
      if (all[i + 1]) openStep(all[i + 1]);
    }); });

    var touch = function () { if (!('touched' in form.dataset)) { form.dataset.touched = ''; update(); } };
    form.addEventListener('pointerdown', function (e) { if (e.target.closest('.choice, button, input, select, textarea, label, a')) touch(); });
    form.addEventListener('keydown', function (e) { if (e.isTrusted) touch(); });
    form.addEventListener('change', function (e) { if (e.isTrusted) form.dataset.touched = ''; steps().forEach(function (s) { if (passes(s)) hint(s, ''); }); update(); lock(); });
    form.addEventListener('input', function (e) { if (e.isTrusted) form.dataset.touched = '';   /* the visitor's own, not a script's (a reset's clicks) */ steps().forEach(function (s) { if (passes(s)) hint(s, ''); }); update(); });
    update(); lock(); ready = true;

    /* DRAFT (2026-11-26, Michael: «gone to monobank's page and then back — the page where it was, on the form, the basket
       not reset»). The form is kept for this tab (sessionStorage, «kit-order:<page>#<form>»): every field's value and check,
       how far the steps were reached and the one open — written on each change and on sending. Coming back to the page
       by the browser's Back (a payment page, Privat24, the thanks page) puts it all back and brings the open step to the
       screen. A page kept whole by the browser (back-forward cache) needs none of it. A cancel (the bar's ×) forgets it. */
    var DK = 'kit-order:' + location.pathname + '#' + form.id, fields = function () { return $$(form, 'input, select, textarea'); };
    var keep = function () { try {
      var open = steps().filter(function (s) { return s.querySelector('.panel-title').getAttribute('aria-expanded') === 'true'; })[0];
      var f = fields().map(function (el) { if (!el.name || el.type === 'file' || el.type === 'password' || String(el.value).length > 20000) return null;
        return [el.name, el.type === 'checkbox' || el.type === 'radio' ? (el.checked ? 1 : 0) : el.value]; });
      var draft = JSON.stringify({ at: Date.now(), r: reached, o: open ? steps().indexOf(open) : -1, f: f });
      sessionStorage.setItem(DK, draft);   /* this tab only (2026-12-09, Michael: a basket that came back in a new tab two days on read as «Buy added everything») */
    } catch (e) {} };
    var kt = 0, keepSoon = function () { clearTimeout(kt); kt = setTimeout(keep, 250); };
    form.addEventListener('change', keepSoon); form.addEventListener('input', keepSoon);
    form.addEventListener('click', function (e) { if (e.target.closest('[data-next], .panel-title')) setTimeout(keep, 400); });
    form.addEventListener('submit', keep, true);
    form.addEventListener('reset', function () { try { sessionStorage.removeItem(DK); localStorage.removeItem(DK); } catch (e) {} });
    (function restore () {
      /* (2026-11-27 17:49, Michael: «coming back from the payment page everything is reset — keep the place and the basket»)
         Any return to the page puts the draft back — not only the browser's Back: the payment page's «back to the shop», the
         thanks page's link, a reload, the address typed again, another tab within KEEP_H hours. A paid order forgets it
         (thanks.html clears every «kit-order:» key), the bar's × too. The form inside a closed fold (the landing's «Замовлення»)
         opens its fold first, so the open step can come to the screen. */
      var d = null;
      try { localStorage.removeItem(DK); } catch (e) {}   /* the 48-hour copy of before 2026-12-09, gone */
      try { d = JSON.parse(sessionStorage.getItem(DK) || 'null'); } catch (e) {}
      if (!d || !d.f) return;
      var any = d.f.some(function (v) { return v && v[1] && v[1] !== '0' && v[1] !== 0; }) || (d.r || 0) > 0;
      if (!any) return;
      /* (18:50, Michael: «the page now scrolls to the form by itself on a desktop») — the basket always comes back, but the page is
         taken to the form only on a RETURN: the browser's Back, from a bank's page or the thanks page, or ?resume. A fresh visit or a
         reload stays where it opens (a reload keeps its own scroll). */
      var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}, ref = document.referrer || '';
      var back = nav.type === 'back_forward' || /[?&]resume\b/.test(location.search) || /thanks\.html/.test(ref)
        || /(^|\.)(monobank\.ua|mbnk\.biz|mono\.bank|privatbank\.ua|privat24\.ua|checkout\.stripe\.com)(\/|:|$)/.test(ref.replace(/^https?:\/\//, ''));
      var openFold = function () { if (!back) return; var fold = form.closest('.mfold'), ft = fold && fold.querySelector(':scope > button.panel-title');
        if (ft && ft.getAttribute('aria-expanded') !== 'true') ft.click(); };
      openFold();
      var put = function () { var all = fields(); d.f.forEach(function (v, k) { var el = all[k]; if (!v || !el || el.name !== v[0]) return;
        if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== !!v[1]) { el.checked = !!v[1]; el.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (el.value !== v[1]) { el.value = v[1]; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }); };
      form.dataset.touched = '';   /* the bar (DOCK) comes up as it was — it waits for the visitor's first touch */
      put(); update(); put();   /* twice: a choice shows the group the next field is in (data-when) */
      if (window.Choice) Choice.sync(form);
      reached = Math.max(reached, d.r || 0); update(); lock(); gate();
      var s = steps()[d.o];
      if (s) { steps().forEach(function (x) { acc(x.querySelector('.panel-title'), x === s); });
        var go = function () { if (!back) return; openFold(); s.scrollIntoView({ block: 'start' }); };   /* the fold may be built after this script (mobile-fold.js) */
        /* after the steps have folded (the first one shut above it moves it up) and again once the page's pictures are in */
        setTimeout(go, 700); addEventListener('load', function () { setTimeout(go, 700); }, { once: true }); }
      else { var toForm = function () { if (!back) return; openFold(); form.scrollIntoView({ block: 'start' }); };   /* no step open: the form itself */
        setTimeout(toForm, 700); addEventListener('load', function () { setTimeout(toForm, 700); }, { once: true }); }
    })();

    /* send */
    var send = form.querySelector('[type=submit]'), notice = form.querySelector('.notice'), sendTxt = send ? word(send).textContent : '';
    var mark = function (el, msg) {
      var box = el.closest('.field') || el.parentElement, line = box.querySelector('.field-error');
      if (!msg) { el.removeAttribute('aria-invalid'); if (line) line.remove(); return; }
      el.setAttribute('aria-invalid', 'true');
      if (!line) { line = document.createElement('span'); line.className = 'field-error'; line.id = form.id + '-' + el.name + '-error'; box.appendChild(line); }
      line.innerHTML = ICON + msg; el.setAttribute('aria-describedby', line.id);
    };
    $$(form, 'input, textarea').forEach(function (el) { el.addEventListener('input', function () { if (el.validity.valid) mark(el); }); });
    var tell = function (kind, text) { if (!notice) return;
      notice.className = 'notice' + (kind ? ' is-' + kind : ''); notice.setAttribute('role', kind === 'error' ? 'alert' : 'status');
      notice.querySelector('span').textContent = text; notice.hidden = false; };
    var busy = function (on) { if (!send) return; send.classList.toggle('is-loading', on); send.setAttribute('aria-busy', on);
      word(send).textContent = on ? T('Sending') : sendTxt; if (!on) update(); };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var via = form.dataset.via; delete form.dataset.via;   /* «gpay» when the Google Pay button sent it (WALLET) */
      var all = steps(), stuck = all.filter(function (s) { return !passes(s); })[0], first = null;
      if (stuck) { all.forEach(function (x) { acc(x.querySelector('.panel-title'), x === stuck); }); tell('error', hintOf(stuck) + '.'); return; }
      $$(form, 'input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea').forEach(function (el) {
        if (el.closest('[hidden]')) return;
        var v = el.validity, why = Object.keys(SAY).filter(function (k) { return v[k]; })[0];
        var msg = why ? SAY[why] : v.customError ? el.validationMessage : '';   /* a script's own word: «Choose from the list» */
        mark(el, msg); if (msg && !first) first = el; });
      reached = all.length - 1; lock();
      if (first) { var s = first.closest('.order-step');
        if (s && s.querySelector('.panel-title').getAttribute('aria-expanded') !== 'true') all.forEach(function (x) { acc(x.querySelector('.panel-title'), x === s); });
        setTimeout(function () { first.focus(); }, 300); return; }
      var lead = Object.fromEntries(new FormData(form)); lead.page = location.href; lead.lang = lang;
      /* REVIEW (2026-11-07): Trade-in ticked → the order (photos and all) goes to AKVANTIS to check; paid on thanks.html once approved.
         Before the wallet: Google Pay with Trade-in is sent for review too. */
      if (toReview()) {
        if (notice) notice.hidden = true; busy(true); word(send).textContent = T('Sending');
        fetch(form.dataset.reviewUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.order) throw new Error(j.error || r.status); return j; }); })
          .then(function (j) { location.assign('thanks.html?review=' + encodeURIComponent(j.order) + '#k=' + encodeURIComponent(j.key));   /* the key after # — never sent to a server or to analytics (2026-11-14, audit п.8) */ })
          .catch(function (e) { busy(false); tell('error', T('The order could not be sent ({why}). Please try again in a minute.', { why: e.message })); });
        return;
      }
      if (via === 'gpay' && gpay) { if (notice) notice.hidden = true; return gpay(lead); }   /* in the click's own turn — Google asks for that */
      if (notice) notice.hidden = true; busy(true);
      /* PAY (2026-10-26): form[data-pay-url="/api/pay"] — the order goes to the page's own worker, which
         counts the total itself, opens a monobank invoice and answers { pageUrl }; the buyer goes there. */
      /* PARTS (2026-10-26): a plan of N payments goes to form[data-parts-url] instead — monobank pushes
         the offer to the buyer's app; the form waits on <url>/state until it is approved or not. */
      var plan = valOf('payment');
      /* PRIVAT (2026-10-26): the plan with PrivatBank — the worker opens a payment there and answers the
         bank's page; the buyer logs in to Privat24 and confirms it on that page. */
      if (plan && plan !== 'full' && valOf('bank') === 'privat' && form.dataset.privatUrl) {
        busy(true); word(send).textContent = T('Opening PrivatBank');
        fetch(form.dataset.privatUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.url) throw new Error(j.error || r.status); return j; }); })
          .then(function (j) { location.assign(j.url); })
          .catch(function (e) { busy(false); tell('error', T('PrivatBank could not open the payment ({why}). Please try again in a minute.', { why: e.message })); });
        return;
      }
      if (plan && plan !== 'full' && form.dataset.partsUrl) {
        var base = form.dataset.partsUrl, tries = 0;
        var WHY = { EXCEEDED_SUM_LIMIT: 'the sum is over your limit', NOT_ENOUGH_MONEY_FOR_INIT_DEBIT: 'not enough money for the first payment',
          CLIENT_NOT_FOUND: 'no monobank client with this number', REJECTED_BY_CLIENT: 'you declined it in the app', CLIENT_PUSH_TIMEOUT: 'it was not confirmed in time',
          EXISTS_OTHER_OPEN_ORDER: 'another purchase in parts is still open', PAY_PARTS_ARE_NOT_ACCEPTABLE: 'this number of payments is not available' };
        busy(true); word(send).textContent = T('Sending to monobank');
        var wait = function (order) {
          word(send).textContent = T('Waiting for monobank');
          tell('', T('Confirm the purchase in the monobank app — we are waiting for the bank.'));
          fetch(base + '/state', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
            if (j.state === 'SUCCESS' || (j.state === 'IN_PROCESS' && j.sub === 'WAITING_FOR_STORE_CONFIRM'))
              return location.assign('thanks.html?order=' + encodeURIComponent(order) + '&parts=' + plan);
            if (j.state === 'FAIL') { busy(false); return tell('error', T('monobank did not approve it: {why}. You can pay in full instead.', { why: T(WHY[j.sub] || (j.sub || 'declined').toLowerCase().replace(/_/g, ' ')) })); }
            if (tries++ < 90) setTimeout(function () { wait(order); }, 2000);
            else { busy(false); tell('error', T('No answer from monobank yet. If you confirm it in the app, we will email you.')); }
          }).catch(function () { if (tries++ < 90) setTimeout(function () { wait(order); }, 2000); });
        };
        fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.order) throw new Error(j.error || r.status); return j; }); })
          .then(function (j) { wait(j.order); })
          .catch(function (e) { busy(false); tell('error', T('The request did not go through ({why}). Please try again in a minute.', { why: e.message })); });
        return;
      }
      if (form.dataset.payUrl) {
        busy(true); word(send).textContent = T('Opening payment');
        fetch(form.dataset.payUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.pageUrl) throw new Error(j.error || r.status); return j; }); })
          .then(function (j) { location.assign(j.pageUrl); })
          .catch(function (e) { busy(false); tell('error', T('The payment could not be opened ({why}). Please try again in a minute.', { why: e.message })); });
        return;
      }
      var url = form.dataset.endpoint;
      (url ? fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
              .then(function (r) { if (!r.ok) throw new Error(r.status); tell('success', T(form.dataset.thanks || 'Thank you — we will call you back.')); form.reset(); update(); })
           : new Promise(function (r) { setTimeout(r, 800); }).then(function () {
               console.info('[order] not sent — no data-endpoint:', lead);
               tell('', T('Preview: the request was not sent — the form is not connected yet.')); }))
        .catch(function () { tell('error', T('The request did not go through. Please try again in a minute.')); })
        .then(function () { busy(false); });
    });

    /* WALLET (2026-10-26, prototype): see the head of this file. Google Pay only — Apple Pay needs an Apple
       Developer account even to test. The button checks the form as Pay does, then opens Google's own
       sheet (pay.js, environment TEST — the visitor's real cards, a test token, nothing charged); the token
       goes to form[data-gpay-url] (the worker records the order) and the buyer to thanks.html?gpay=…  */
    var gpay = null;
    $$(form, '[data-wallet]').forEach(function (box) {
      var base = box.dataset.wallet || 'assets/logos/', client = null;
      var CARD = { type: 'CARD', parameters: { allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'], allowedCardNetworks: ['MASTERCARD', 'VISA'] } };
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-wallet'; b.setAttribute('aria-label', 'Google Pay'); b.hidden = true;   /* button.css WALLET */
      b.innerHTML = '<img class="on-white" src="' + base + 'google-pay-light.svg" alt=""><img class="on-black" src="' + base + 'google-pay-dark.svg" alt="">';
      b.addEventListener('click', function () { form.dataset.via = 'gpay'; if (form.requestSubmit) form.requestSubmit(); });
      box.appendChild(b);
      var s = document.createElement('script'); s.src = 'https://pay.google.com/gp/p/js/pay.js'; s.async = true;
      s.onload = function () { try { client = new google.payments.api.PaymentsClient({ environment: 'TEST' });
        client.isReadyToPay({ apiVersion: 2, apiVersionMinor: 0, allowedPaymentMethods: [CARD] }).then(function (r) { b.hidden = !r.result; }); } catch (e) {} };
      document.head.appendChild(s);
      gpay = function (lead) {
        var uah = !!form.dataset.uahRate, n = +form.dataset.sum || 0, total = uah ? Math.round(n * form.dataset.uahRate) : n;
        var req = { apiVersion: 2, apiVersionMinor: 0, merchantInfo: { merchantName: 'AKVANTIS' },
          allowedPaymentMethods: [Object.assign({}, CARD, { tokenizationSpecification: { type: 'PAYMENT_GATEWAY',
            parameters: { gateway: 'example', gatewayMerchantId: 'exampleGatewayMerchantId' } } })],   /* TEST: Google's example gateway */
          transactionInfo: { totalPriceStatus: 'FINAL', totalPrice: total.toFixed(2), currencyCode: uah ? 'UAH' : 'EUR', countryCode: uah ? 'UA' : 'DE' } };
        client.loadPaymentData(req).then(function (pd) {
          busy(true); word(send).textContent = T('Sending');
          lead.gpay = { token: pd.paymentMethodData.tokenizationData.token, card: pd.paymentMethodData.info || {}, description: pd.paymentMethodData.description || '' };
          if (!form.dataset.gpayUrl) { busy(false); return tell('', T('Preview: Google Pay gave a test token — the form is not connected here.')); }
          return fetch(form.dataset.gpayUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.order) throw new Error(j.error || r.status); return j; }); })
            .then(function (j) { location.assign('thanks.html?order=' + encodeURIComponent(j.order) + '&gpay=' + encodeURIComponent(j.sum)); });
        }).catch(function (err) { busy(false);
          if (err && err.statusCode === 'CANCELED') return;   /* closed the sheet — nothing to say */
          tell('error', T('Google Pay could not finish the payment ({why}). Please try again or pay by card.', { why: (err && (err.statusMessage || err.message)) || 'error' })); });
      };
    });

    /* RESET (2026-11-03): whatever empties the form — the bar's × (CANCEL), a request sent — leaves no
       old error, hint or «chosen by itself» behind; then everything recounts. */
    form.addEventListener('reset', function () { delete form.dataset.touched; setTimeout(function () {
      $$(form, '[data-pick-one]').forEach(function (o) { delete o.dataset.unpicked; });
      $$(form, '[aria-invalid]').forEach(function (el) { if (el.name) mark(el); });
      steps().forEach(function (s) { hint(s, ''); });
      update(); }, 0); });

    /* an input changed by the bar (REMOVE): the card's own listeners and the recount hear it */
    function fire (i) { i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }
    /* ASK (2026-11-03, a helper since 2026-11-24): the popup that confirms — «Keep» the default, Esc and a click past the
       plate; the confirming button does it — black, on the right; «Keep» pale on the left, no red (the A1 landing, 2026-11-25, Michael:
       «справа у нас всегда подтверждающее действие»; in the kit 2026-12-08). Used by CANCEL and REMOVE. */
    var pop = null, popId = (form.id || 'order') + '-ask';
    function ask (o, yesFn) {
      if (!pop) {
        pop = document.createElement('div'); pop.className = 'popup-overlay'; pop.hidden = true;
        pop.innerHTML = '<div class="popup is-start order-cancel-pop" role="alertdialog" aria-modal="true" aria-labelledby="' + popId + '-t" aria-describedby="' + popId + '-d">'
          + '<button class="icon-btn popup-close" type="button" data-keep>' + (window.KitIcons ? KitIcons.svg('x', { size: 16 }) : '×') + '</button>'   /* the ✕ = Keep (2026-11-04) */
          + '<div class="popup-header"><div class="popup-title" id="' + popId + '-t"></div><div class="order-ask-item"><span class="order-ask-pics" aria-hidden="true"></span><div class="popup-text" id="' + popId + '-d"></div></div></div>'
          + '<div class="popup-actions"><button class="btn btn-tertiary" type="button" data-keep></button><button class="btn btn-secondary" type="button" data-drop></button></div></div>';
        document.body.appendChild(pop);
      }
      pop.querySelector('.popup-title').textContent = o.title;
      var txt = pop.querySelector('.popup-text'); txt.textContent = o.text || ''; txt.hidden = !o.text;
      /* the item's pictures beside its name (2026-11-25, Michael: «давай сюда добавим еще картинку товара») — REMOVE passes them */
      var pics = pop.querySelector('.order-ask-pics'); pics.innerHTML = ''; (o.pics || []).forEach(function (p) {
        var b = document.createElement('span'); b.className = 'order-dock-item'; var c = p.cloneNode(true); c.removeAttribute('id'); b.appendChild(c); pics.appendChild(b); });
      pics.hidden = !pics.firstChild;
      var keep = pop.querySelector('.popup-actions [data-keep]'), go = pop.querySelector('[data-drop]'), back = document.activeElement;
      keep.textContent = T('Keep'); go.textContent = o.yes; pop.querySelector('.popup-close').setAttribute('aria-label', T('Close'));
      var end = function (yes) { pop.hidden = true; pop.onclick = null; document.removeEventListener('keydown', key, true);
        if (yes) yesFn(); else if (back && back.focus && document.contains(back)) back.focus(); };
      var key = function (e) {
        if (e.key === 'Escape') { e.preventDefault(); end(false); }
        else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === keep ? go : keep).focus(); } };   /* the focus stays in the popup */
      pop.onclick = function (e) { if (e.target === pop || e.target.closest('[data-keep]')) end(false); else if (e.target.closest('[data-drop]')) end(true); };
      document.addEventListener('keydown', key, true);
      pop.hidden = false; setTimeout(function () { keep.focus(); }, 0);
    }

    /* CANCEL (2026-11-03): see the head of this file. */
    if (dock) (function () {
      var x = dock.querySelector('[data-dock-cancel]');
      if (!x) { x = document.createElement('button'); x.type = 'button'; x.className = 'icon-btn icon-btn-md order-dock-x'; x.setAttribute('data-dock-cancel', ''); dock.appendChild(x); }
      if (!x.innerHTML.trim()) x.innerHTML = window.KitIcons ? KitIcons.svg('x', { size: 20 }) : '×';
      x.setAttribute('aria-label', T('Cancel the order'));
      var drop = function () {
        if (notice) notice.hidden = true;
        form.reset();
        setTimeout(function () {   /* after the reset's own listeners: back to the first step */
          reached = 0; lock();
          var first = steps()[0]; if (!first) return;
          var t = first.querySelector('.panel-title'); acc(t, true); if (t && t.focus) t.focus({ preventScroll: true });
        }, 0);
      };
      x.addEventListener('click', function () {
        ask({ title: T('Cancel the order?'), text: T('Everything you have chosen and filled in will be cleared.'), yes: T('Yes, cancel') }, drop);   /* «Так, скасувати» (2026-11-04; was «Cancel order») */
      });
    })();

    /* CODE (2026-10-26): [data-code-open] gives its place to the row with the field; × puts it back
       (the code cleared). Apply (inside the field, field.css .input-action) turns busy while the code is
       checked, then the field says how it went: .is-success (the check; the field read-only until ×)
       or .is-error, and a line under it. Typing again clears it. Taken, the code's € come off the
       total (form[data-code-off]; the old total struck over the new). Codes are not connected yet:
       form[data-demo-codes] «CODE:€ CODE:€» (default AKVANTIS20:20 FRIEND20:20 — the worker knows the
       same) pass; any other is not found.
       GIFT (2026-10-29: the A1 referral is cartridges, not money): .order-code[data-code-gift="Prefilter I × 1"] —
       a code taken takes nothing off; the summary gets a line «Gift · Prefilter I × 1 · Free» and the
       message says so, with [data-code-note] after it (what the friend gets). The € in data-demo-codes
       are then not read («FRIEND AKVANTIS» is enough). */
    $$(form, '.order-code').forEach(function (box) {
      var open = box.querySelector('[data-code-open]'), row = box.querySelector('.order-code-row'), f = row && row.querySelector('input:not([type=hidden])'),
          apply = box.querySelector('[data-code]'), close = box.querySelector('[data-code-close]'), field = box.querySelector('.input-action'),
          word = apply && apply.querySelector('span'), line = null;
      if (!open || !row || !field) return;
      var DEMO = {}; (form.dataset.demoCodes || 'AKVANTIS20:20 FRIEND20:20').toUpperCase().split(/\s+/).forEach(function (c) { var k = c.split(':'); DEMO[k[0]] = +k[1] || 0; });
      var kept = box.querySelector('[data-code-value]');   /* only a code taken is sent (name="code") — not one typed and left */
      var gift = box.dataset.codeGift || '';
      var take = function (code, eurOff) { if (kept) kept.value = code || ''; if (code) { form.dataset.code = code; if (gift) { form.dataset.codeGift = gift; delete form.dataset.codeOff; } else form.dataset.codeOff = String(eurOff); } else { delete form.dataset.code; delete form.dataset.codeOff; delete form.dataset.codeGift; }
        form.dispatchEvent(new Event('change', { bubbles: true })); };   /* order.js recounts: the line, the struck total */
      var state = function (kind, msg) {
        field.classList.toggle('is-success', kind === 'success'); field.classList.toggle('is-error', kind === 'error');
        if (kind === 'error') f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
        f.readOnly = kind === 'success'; apply.setAttribute('aria-label', kind === 'success' ? T('Applied') : T('Apply'));
        if (line) { line.remove(); line = null; }
        if (msg) { line = document.createElement('p'); line.className = kind === 'success' ? 'field-success' : 'field-error'; line.setAttribute('role', kind === 'error' ? 'alert' : 'status');
          line.innerHTML = '<i data-icon="' + (kind === 'success' ? 'circle-check' : 'circle-alert') + '" data-size="13"></i>' + esc(msg); box.appendChild(line);
          if (window.KitIcons && KitIcons.render) KitIcons.render(line); }
      };
      open.addEventListener('click', function () { slide(open, false); slide(row, true);
        if ('whenOff' in f.dataset) { delete f.dataset.whenOff; f.disabled = false; }   /* 2026-11-24: the closed row inside a [data-when-not] island had left the field off (WHEN) — it could not be typed in */
        f.focus(); });   /* the link gives way to the field, as a fold (2026-10-31) */
      close.addEventListener('click', function () { slide(row, false); slide(open, true); f.value = ''; state(''); take(''); open.focus(); });
      form.addEventListener('reset', function () { setTimeout(function () { if (form.dataset.code || !row.hidden) { slide(row, false); slide(open, true); f.value = ''; state(''); take(''); } }, 0); });   /* CANCEL: the code put back */
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply.click(); } });
      f.addEventListener('input', function () { if (field.classList.contains('is-error')) state(''); });
      apply.addEventListener('click', function () {
        if (!f.value.trim()) { state('error', T('Type the code first')); f.focus(); return; }
        state(''); apply.style.minWidth = apply.offsetWidth + 'px'; apply.classList.add('is-loading'); apply.setAttribute('aria-busy', 'true'); apply.setAttribute('aria-label', T('Checking'));   /* the ring alone, no word (field.css) */
        setTimeout(function () { apply.classList.remove('is-loading'); apply.removeAttribute('aria-busy'); apply.removeAttribute('aria-label'); apply.style.minWidth = '';
          var c = f.value.trim().toUpperCase();
          if (c in DEMO) { f.value = c; take(c, DEMO[c]);
            state('success', gift ? T('Code applied — {gift} is a gift', { gift: T(gift) }) + (box.dataset.codeNote ? ' ' + T(box.dataset.codeNote) : '') : T('Code applied — {sum} off', { sum: eur(DEMO[c]) })); }
          else state('error', T('We could not find this code')); }, 1200);
      });
    });

    /* a link that names an option chooses it on its way down: <a href="#order" data-choose="A1"> */
    $$(document, 'a[data-choose]').forEach(function (a) { a.addEventListener('click', function () {
      var i = form.querySelector('input[value="' + a.dataset.choose + '"]');
      if (alt && i !== alt) alt.checked = false;
      if (i) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }
      openStep(steps()[0]); }); });
  }

  var go = function () { $$(document, 'form.order-form').forEach(init); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* ═══ THE SECOND PRICE (2026-11-24, the A1 landing «THE HRYVNIA IN THE FORM»; in the kit 2026-12-08, Michael 09:35: «в корзине не
   отображаются 2 цены в режиме 2-х цен») ═══ A price in the form's own currency gets the other one under it, grey and smaller
   (.price-alt): a € form charged in hryvnia (form[data-uah-rate]) the hryvnia at that rate; a form counting in another currency
   (data-currency, data-rate) the € it stands for. Written again whenever the price is: the instalment per month ([data-per-month]),
   the full payment ([data-pay-total]), the order dock's total ([data-dock="total"]) and any [data-price-alt] on the page (the buy
   island's price). A price already carrying its .price-alt (written in the markup) is left as it is. One price only: html.no-price-alt. */
(function () {
  var run = function () {
    var form = document.querySelector('form.order-form'); if (!form) return;
    var cur = form.dataset.currency, rate = +form.dataset.rate, uah = +form.dataset.uahRate;
    var other = cur && cur !== 'EUR' && rate; if (!other && !uah) return;
    var grn = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
    var add = function (el) {
      if (!el || el.querySelector('.price-alt')) return;
      var t = el.textContent, per = /\/\s*\S+\s*$/.exec(t), s = document.createElement('span'), m, n;
      s.className = 'price-alt t-small';
      if (other) { m = t.match(/\d[\d\s\u00a0\u202f.,]*/); if (!m) return;
        n = parseFloat(m[0].replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')); if (!isFinite(n)) return;
        s.textContent = '€' + Math.round(n / rate) + (per ? ' ' + per[0] : ''); }
      else { m = t.match(/€\s?([\d\s.,]+)/); if (!m) return;
        n = parseFloat(m[1].replace(/\s/g, '').replace(',', '.')); if (!isFinite(n)) return;
        s.textContent = grn.format(Math.round(n * uah)) + '\u00a0грн' + (per ? ' ' + per[0] : ''); }
      el.appendChild(s);
    };
    var els = [].slice.call(form.querySelectorAll('[data-per-month], [data-pay-total]')).concat([document.querySelector('[data-dock="total"]')])
      .concat([].slice.call(document.querySelectorAll('[data-price-alt]'))).filter(Boolean);
    els.forEach(function (el) { add(el); new MutationObserver(function () { add(el); }).observe(el, { childList: true, characterData: true, subtree: true }); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
