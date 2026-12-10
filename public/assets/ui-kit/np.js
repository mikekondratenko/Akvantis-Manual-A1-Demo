/* np.js — choosing a Nova Poshta branch or parcel locker in a form, from the carrier's own
   list (2026-10-26). The kit's field (field.css «SUGGEST»), Nova Poshta's public JSON API.

   MARKUP  <div class="np-pick" data-np="branch|locker" [data-np-endpoint] [data-np-weight="9"]
                [data-np-size="38x37x14"]>
             <div class="field suggest"> label · input[data-np-city] · ul.suggest-list </div>
             <div class="field suggest"> label · input[data-np-point][name][required] · ul </div>
             <input type="hidden" data-np-ref name="…_ref">
           </div>
   CITY    typed (Ukrainian — «Київ», «Львів»), searched with Address.searchSettlements; only
           places with branches are offered.
   POINT   once a city is taken: Address.getWarehouses of that place, filtered as typed (a number
           or a street). branch = post and cargo branches; locker = Nova Poshta parcel lockers.
           data-np-weight (kg) and data-np-size (cm, any order) leave out the points that cannot
           take the parcel — a branch «до 10 кг», a locker whose cell is too small.
   FILTER  also out: a locker «ТІЛЬКИ ДЛЯ МЕШКАНЦІВ» (residents only) and a point not working.
   VALUE   the point's line goes in the visible field (the order reads it), its Ref in the
           hidden one. Typed over and not taken from the list, the field says «Choose from the
           list» (a custom validity — order.js shows it on send).
   CITY    data-np="city": the place alone (the courier's city), then its street from the list
           (input[data-np-street], see STREET), the house and the flat by hand.
   QUOTE   label[data-np-quote] — Nova Poshta's price and date for the place, see QUOTE below.
   KEY     no API key: searchSettlements and getWarehouses answer without one. The endpoint is
           Nova Poshta's by default; a page with a worker points data-np-endpoint at its own
           proxy (where a key can be added and answers cached). */
(function () {
  var API = 'https://api.novaposhta.ua/v2.0/json/';
  var TYPES = { branch: ['841339c7-591a-42e2-8233-7a0a00f0ed6f', '9a68df70-0267-42a8-bb5c-37f427e36ee4'],   /* post · cargo branch */
                locker: ['f9316480-5f2d-425d-bc2c-ac7cd29decf0'] };                                          /* Nova Poshta parcel locker */
  var T = function (s) { return (window.KitLang && KitLang.t && KitLang.t(s)) || s; };   /* the words, as in order.js */
  var esc = function (t) { var d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; };

  function call(url, method, props, signal) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: signal,
      body: JSON.stringify({ apiKey: '', modelName: 'Address', calledMethod: method, methodProperties: props }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.success) throw new Error((j.errors || []).join(' ') || 'Nova Poshta'); return j.data; });
  }

  /* One combobox: an input, its list, a source (q → Promise of [{line, sub, value}]), and what
     to do when one is taken. ↑ ↓ move, Enter takes, Esc closes. */
  function combo(input, list, source, onPick, opts) {
    var box = input.closest('.suggest'), items = [], active = -1, timer, ctl, picked = null;
    var id = input.id || (input.id = 'np-' + Math.random().toString(36).slice(2, 8));
    list.id = id + '-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', list.id); input.setAttribute('aria-expanded', 'false'); input.autocomplete = 'off';
    var open = function (on) { list.hidden = !on; input.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    var opts_ = function () { return list.querySelectorAll('.suggest-opt'); };   /* the options only — a heading or a note may stand among them */
    var mark = function (i) { active = i; [].forEach.call(opts_(), function (li, j) { li.classList.toggle('is-active', j === i);
      if (j === i) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } }); };
    /* the letters typed, bold in each name (2026-11-25); a heading over the list and a note under it (opts.head / opts.foot,
       text or q → text), and an empty list that can say more than words (opts.emptyHtml → HTML) */
    var lit = function (t, q) { var e = esc(t); if (!q) return e; var i = t.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) return e;
      return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
    var say = function (v, q) { return typeof v === 'function' ? v(q) : v; };
    var draw = function (q) {
      var head = say(opts.head, q), foot = say(opts.foot, q), empty = opts.emptyHtml && opts.emptyHtml(q);
      list.innerHTML = items.length ? (head ? '<li class="suggest-head" role="presentation">' + esc(head) + '</li>' : '') + items.map(function (it, i) {
        return '<li class="suggest-opt" role="option" id="' + id + '-o' + i + '"><b>' + lit(it.title || it.line, q) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</li>'; }).join('')
        + (foot ? '<li class="suggest-note" role="presentation">' + esc(foot) + '</li>' : '')
        : (empty ? '<li class="suggest-empty">' + empty + '</li>' : '<li class="suggest-empty">' + esc(opts.empty) + '</li>');
      active = -1; open(true);
    };
    var take = function (i) { var it = items[i]; if (!it) return; picked = it; input.value = it.line; input.setCustomValidity(''); open(false); onPick(it);
      input.dispatchEvent(new Event('input', { bubbles: true })); };
    /* all: the whole list, as a dropdown — a click into the field, before a letter is typed or
       after one was taken (2026-10-31). A source that has nothing to show for no words
       (opts.blank false — the streets) still waits for its letters. */
    var run = function (all) {
      var q = all ? '' : input.value.trim(); if (ctl) ctl.abort();
      if (all ? opts.blank === false : q.length < (opts.min || 0)) { items = []; open(false); return; }
      ctl = new AbortController(); box.classList.add('is-busy');
      Promise.resolve().then(function () { return source(q, ctl.signal); }).then(function (r) { items = r; draw(q); })
        .then(function () { if (picked) items.forEach(function (it, i) { if (it.line === picked.line) mark(i); }); })   /* the one taken, marked in the full list */
        .catch(function (e) { if (e.name !== 'AbortError') { items = []; list.innerHTML = '<li class="suggest-empty">' + esc(T('Nova Poshta does not answer — try again in a minute')) + '</li>'; open(true); } })
        .then(function () { box.classList.remove('is-busy'); });
    };
    input.addEventListener('input', function (e) { if (!e.isTrusted) return;   /* our own event after a pick */
      picked = null; input.setCustomValidity(input.value.trim() && !opts.free ? T('Choose from the list') : ''); onPick(null);   /* opts.free: what is typed counts too (2026-11-25) */
      clearTimeout(timer); timer = setTimeout(run, 250); });
    /* A click or the focus opens the list (2026-10-31): the whole one when the field is empty or
       holds a choice, the matches when something was typed and not taken. */
    var show = function () { if (input.disabled || !list.hidden) return; run(!!picked || !input.value.trim()); };
    input.addEventListener('focus', show);
    input.addEventListener('click', show);
    input.addEventListener('keydown', function (e) {
      if (list.hidden) { if (e.key === 'ArrowDown') { run(!!picked || !input.value.trim()); e.preventDefault(); } return; }
      if (e.key === 'ArrowDown') { mark(Math.min(items.length - 1, active + 1)); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { mark(Math.max(0, active - 1)); e.preventDefault(); }
      else if (e.key === 'Enter') { if (active >= 0) { take(active); e.preventDefault(); } }
      else if (e.key === 'Escape') { open(false); }
    });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* keep the focus in the field */
    list.addEventListener('click', function (e) { if (e.target.closest('a')) return;   /* a link in the empty note — a call, a messenger */
      var li = e.target.closest('.suggest-opt'); if (li) take([].indexOf.call(opts_(), li)); });
    input.addEventListener('blur', function () { setTimeout(function () { open(false); }, 180); });
    /* a tap anywhere else closes the list (2026-12-10, 8.36: on an iPhone a tap on the page does not take the focus from the field,
       so the list stayed open over the next field — the street) */
    document.addEventListener('pointerdown', function (e) { if (list.hidden || box.contains(e.target)) return;
      clearTimeout(timer); if (ctl) ctl.abort(); open(false); }, true);
    return { reset: function () { picked = null; items = []; input.value = ''; input.setCustomValidity(''); open(false); } };
  }

  /* A PLACE IN TWO LINES (2026-11-25): the name, and under it the kind, the district and the region — two «Олександрівка»
     told apart at a glance; the field still takes the full line (Present) */
  var place2 = function (a) { return { line: a.Present, title: a.MainDescription || a.Present, value: a,
    sub: [a.SettlementTypeCode, [a.Region && a.Region + ' ' + (a.RegionTypesCode || 'р-н'), a.Area && a.Area + ' ' + (a.ParentRegionCode || 'обл.')].filter(Boolean).join(', ')].filter(Boolean).join(' · ') }; };
  /* POPULAR (2026-10-31) — what the city field lists before a letter is typed: the largest places,
     each asked for once by its name (searchSettlements has no «all») and kept for the page. */
  var BIG = ['Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя', 'Вінниця', 'Полтава', 'Івано-Франківськ', 'Чернівці'], big;
  function popular(url) {
    if (!big) big = Promise.all(BIG.map(function (n) {
      return call(url, 'searchSettlements', { CityName: n, Limit: '5', Page: '1' }).then(function (d) {
        return ((d[0] && d[0].Addresses) || []).filter(function (a) { return a.MainDescription === n && a.Warehouses > 0; })[0]; }).catch(function () { return null; }); }))
      .then(function (r) { r = r.filter(Boolean); if (!r.length) big = null; return r; });
    return big.then(function (r) { return r.map(place2); });
  }

  /* KitCombo (2026-11-25, the A1 landing's AKVANTIS Service towns): the same combobox for any list — the Nova Poshta flow
     (a list on focus, a heading and a note, the letters in bold, two lines a place, a note when nothing matches) over a source
     of your own: KitCombo(input, list, q → [{ line, title, sub }], onPick, { head, foot, empty, emptyHtml, min, free }) */
  window.KitCombo = combo;

  function init(root) {
    var url = root.dataset.npEndpoint || API, kind = root.dataset.np === 'locker' ? 'locker' : 'branch';
    var kg = parseFloat(root.dataset.npWeight) || 0;
    var size = (root.dataset.npSize || '').split(/[x×]/).map(Number).filter(Boolean).sort(function (a, b) { return a - b; });
    var city = root.querySelector('[data-np-city]'), point = root.querySelector('[data-np-point]'), ref = root.querySelector('[data-np-ref]');
    var form = root.closest('form'), place = null;
    /* A place chosen here is the place of every Nova Poshta row that has none yet (a branch → the
       locker, the courier), and the place the prices are asked for (QUOTE, below). */
    var tell = function (p) { var r = form && form.querySelector('[data-np-city-ref]'); if (r) r.value = p ? p.DeliveryCity : '';
      if (form) form.dispatchEvent(new CustomEvent('np-city', { detail: { place: p, from: root } })); };
    var fits = function (w) {
      var max = +w.PlaceMaxWeightAllowed || +w.TotalMaxWeightAllowed || 0;
      if (kg && max && max < kg) return false;
      var d = w.ReceivingLimitationsOnDimensions;
      if (size.length === 3 && d && d.Width) { var c = [d.Width, d.Height, d.Length].map(Number).sort(function (a, b) { return a - b; });
        if (size[0] > c[0] || size[1] > c[1] || size[2] > c[2]) return false; }
      if (/тільки для/i.test(w.Description)) return false;   /* «ТІЛЬКИ ДЛЯ МЕШКАНЦІВ» — a locker behind a door */
      return w.WarehouseStatus === 'Working' || !w.WarehouseStatus;
    };
    var pointBox = point && combo(point, point.parentNode.querySelector('.suggest-list'), function (q, signal) {
      if (!place) return Promise.resolve([]);   /* no city yet — nothing to list */
      return Promise.all(TYPES[kind].map(function (t) {
        return call(url, 'getWarehouses', { SettlementRef: place.Ref, TypeOfWarehouseRef: t, FindByString: q, Limit: '300', Page: '1' }, signal); }))
        .then(function (rs) { return [].concat.apply([], rs).filter(fits).sort(function (a, b) {   /* the number typed first: «55» → №55, then №55…, then the streets */
          var r = function (w) { return w.Number === q ? 0 : String(w.Number).indexOf(q) === 0 ? 1 : 2; };
          return r(a) - r(b) || a.Number - b.Number; }).slice(0, 60)
          .map(function (w) { var parts = w.Description.split(': '), limit = (parts[0].match(/\(([^)]*)\)/) || [])[1];
            /* «№12 · вул. Родини Бунге, 8», and under it what the point says of itself — «до 30 кг на одне місце» */
            return { line: '№' + w.Number + ' · ' + (parts.slice(1).join(': ') || w.ShortAddress), sub: limit || '', value: w.Ref }; }); });
    }, function (it) { ref.value = it ? it.value : ''; }, { min: 0, empty: kind === 'locker' ? T('No parcel locker here takes this parcel — try a branch') : T('Nothing found — try the number or the street') });
    /* Held until a city is taken: disabled, and data-hold tells order.js (which turns hidden
       fields off and back on) to leave it off when the row opens. */
    var street = root.querySelector('[data-np-street]'), sref = root.querySelector('[data-np-street-ref]');
    var hold = function (on) { [point, street].forEach(function (f) { if (!f) return; f.disabled = on; if (on) f.dataset.hold = ''; else delete f.dataset.hold; }); };
    /* STREET (2026-10-29): data-np="city" with an input[data-np-street] — the courier's street, from
       Nova Poshta's own list of the place's streets (Address.searchSettlementStreets, no key); its Ref
       in [data-np-street-ref]. The house and the flat are plain fields beside it. */
    var streetBox = street && combo(street, street.parentNode.querySelector('.suggest-list'), function (q, signal) {
      if (!place) return Promise.resolve([]);
      return call(url, 'searchSettlementStreets', { StreetName: q, SettlementRef: place.Ref, Limit: '50' }, signal).then(function (d) {
        return ((d[0] && d[0].Addresses) || []).map(function (a) { return { line: a.Present, value: a.SettlementStreetRef }; }); });
    }, function (it) { if (sref) sref.value = it ? it.value : ''; }, { min: 2, blank: false, empty: T('No such street in this place — check the spelling') });
    hold(true);
    if (form) form.addEventListener('np-city', function (e) {   /* another row named the place: take it if this one has none */
      var p = e.detail.place; if (e.detail.from === root || !p || place) return;
      place = p; city.value = p.Present; city.setCustomValidity(''); hold(false); if (point) point.required = true; if (street) street.required = true;
    });
    var cityBox = combo(city, city.parentNode.querySelector('.suggest-list'), function (q, signal) {
      if (!q) return popular(url);   /* nothing typed yet: the largest places, to pick with one tap */
      return call(url, 'searchSettlements', { CityName: q, Limit: '20', Page: '1' }, signal).then(function (d) {
        return ((d[0] && d[0].Addresses) || []).filter(function (a) { return a.Warehouses > 0; }).map(place2); });
    }, function (it) {
      place = it ? it.value : null; if (pointBox) { pointBox.reset(); ref.value = ''; } if (streetBox) { streetBox.reset(); if (sref) sref.value = ''; }
      hold(!place); if (point) point.required = true;
      if (place && (point || street)) setTimeout(function () { (point || street).focus(); }, 0);
      tell(place);
    }, { min: 2, empty: T('No such place with a Nova Poshta branch — type it in Ukrainian: Київ, Львів…'),
      /* 2026-11-25 (the team: «people thought those ten were the only places Nova Poshta goes»): over the ten, «Popular cities»;
         under them, that every place with a branch is there; nothing found → the page's own help ([data-np-help], if any) */
      head: function (q) { return q ? '' : T('Popular cities'); },
      foot: function (q) { return q ? '' : T('We deliver to every place with a Nova Poshta branch — just start typing its name'); },
      emptyHtml: function () { var h = document.querySelector('[data-np-help]'); return h ? h.innerHTML : ''; } });
  }

  /* ── QUOTE (2026-10-26) ── a row label[data-np-quote="WarehouseWarehouse | WarehousePostomat |
     WarehouseDoors"] gets Nova Poshta's own price and date for the place chosen, the parcel's
     weight (form[data-kg]) and worth (form[data-goods], €, declared in hryvnia): the price in
     its .choice-price and in its data-price (€, the form's rate back), the day in [data-np-term].
     From form[data-np-sender] (a city Ref; Kyiv when the form names none — the A1 landing sends from Dnipro, docs 4.2 D2). Asked again
     only when the place, the weight or the worth changes. data-np-free: only the day is asked for —
     the price stays the row's own (2026-11-03: the branch and the parcel locker, free — on the company;
     the courier is paid, Nova Poshta's tariff, «Nova Poshta tariff» until the city is chosen). */
  var KYIV = '8d5a980d-391c-11dd-90d9-001a92567626';
  function quotes(form) {
    var rows = [].slice.call(form.querySelectorAll('[data-np-quote]')); if (!rows.length) return;
    var refEl = form.querySelector('[data-np-city-ref]'), to = refEl && refEl.value;
    var rate = +form.dataset.rate || +form.dataset.uahRate || 48, kg = Math.max(0.5, +form.dataset.kg || 0.5);
    var worth = Math.max(1, Math.round((+form.dataset.goods || 0) * rate)), key = [to, kg, worth].join('|');
    if (!to || form.dataset.npQuoted === key) return;
    form.dataset.npQuoted = key;
    var url = form.dataset.npEndpoint || API, from = form.dataset.npSender || KYIV, lang = document.documentElement.lang || 'en';
    var money = function (uah) { return form.dataset.currency === 'UAH'
      ? new Intl.NumberFormat(lang, { style: 'currency', currency: 'UAH', maximumFractionDigits: 0 }).format(Math.round(uah))
      : '€' + (uah / rate).toFixed(2); };   /* the euro as the form writes it, «€5.29», in every language (2026-10-29: was «5,29 €» in Ukrainian) */
    /* DISPATCH DAY (2026-11-05, the client's logistics: «до 15:00 — відправка день в день»): form[data-np-cutoff="15"] —
       an order before that hour, Kyiv time, leaves today, after it tomorrow; the date asked of Nova Poshta is that day's */
    var cut = +form.dataset.npCutoff, sent = '';
    if (cut) { var kv = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
      if (kv.getHours() >= cut) kv.setDate(kv.getDate() + 1);
      /* form[data-np-weekdays="12345"]: the days the warehouse sends (Mon = 1 … Sun = 7) — after Friday's cut-off,
         Monday (2026-11-05, the client's warehouse: no dispatch on Saturday) */
      var wd = form.dataset.npWeekdays;
      if (wd) for (var i = 0; i < 7 && wd.indexOf(String(kv.getDay() || 7)) < 0; i++) kv.setDate(kv.getDate() + 1);
      sent = ('0' + kv.getDate()).slice(-2) + '.' + ('0' + (kv.getMonth() + 1)).slice(-2) + '.' + kv.getFullYear(); }
    var doc = function (method, svc) { var mp = { CitySender: from, CityRecipient: to, ServiceType: svc, Weight: String(kg),
        Cost: String(worth), CargoType: 'Parcel', SeatsAmount: '1' }; if (sent && method === 'getDocumentDeliveryDate') mp.DateTime = sent;
      var body = JSON.stringify({ apiKey: '', modelName: 'InternetDocument', calledMethod: method, methodProperties: mp });
      var ask = function (to) { return fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body }).then(function (r) { if (!r.ok) throw new Error('np ' + r.status); return r.json(); }); };
      /* the page's own endpoint (form[data-np-endpoint] — the worker, with the cabinet's key: the contract tariff);
         not there (a page opened from disk, a local server) → Nova Poshta's public API, the public tariff (2026-11-05) */
      return ask(url).catch(function (e) { if (url === API) throw e; return ask(API); })
      .then(function (j) { if (!j.success || !j.data || !j.data[0]) throw new Error('quote'); return j.data[0]; }); };
    rows.forEach(function (row) {
      /* form[data-np-pickup="doors"]: Nova Poshta collects from the sender's address (2026-11-05, the warehouse's
         street in Dnipro), so the parcel's way starts at «Doors», not at a branch */
      var svc = row.dataset.npQuote, price = row.querySelector('.choice-price'), term = row.querySelector('[data-np-term]');
      if (form.dataset.npPickup === 'doors') svc = svc.replace(/^Warehouse/, 'Doors');
      row.classList.add('is-quoting');
      Promise.all([doc('getDocumentPrice', svc), doc('getDocumentDeliveryDate', svc).catch(function () { return null; })]).then(function (r) {
        if (form.dataset.npQuoted !== key) return;   /* asked again since */
        var uah = +r[0].Cost; if (!row.hasAttribute('data-np-free')) { row.dataset.price = String(Math.round(uah / rate * 100) / 100);
        if (price) { price.textContent = money(uah); price.classList.remove('order-tbd'); } }
        var d = r[1] && r[1].DeliveryDate && r[1].DeliveryDate.date;
        if (term && d) term.textContent = T('Delivery {date}').replace('{date}', new Date(d.slice(0, 10) + 'T12:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'long' }));
        form.dispatchEvent(new Event('change', { bubbles: true }));   /* order.js recounts */
      }).catch(function () { delete form.dataset.npQuoted; }).then(function () { row.classList.remove('is-quoting'); });
    });
  }

  var go = function () {
    [].forEach.call(document.querySelectorAll('.np-pick'), init);
    [].forEach.call(document.querySelectorAll('form'), function (f) {
      if (!f.querySelector('[data-np-quote]')) return;
      var t; var later = function () { clearTimeout(t); t = setTimeout(function () { quotes(f); }, 400); };
      f.addEventListener('change', later); f.addEventListener('input', later); f.addEventListener('np-city', later);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
