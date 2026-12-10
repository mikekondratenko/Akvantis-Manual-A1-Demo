/* ────────────────────────────────────────────────────────────────────────
   BUY → COUNT (2026-12-08, Michael 13:42 — from the A1 landing's cartridge cards, landing.js «ONE BASKET»)

   A product card's «Buy» puts one in the basket; then the card shows − n + in the button's place, and − down to 0 brings
   «Buy» back. Only the card's behaviour lives here. What a count means — the order form's fields, the finish that goes with it,
   the price, the bottom bar's basket — is the page's own: it hands KitBuy two functions, so its order logic stays where it is.

   Markup, in a card's .sec-actions (KitBuy builds the counter itself when a card has only the button):
     <a class="btn btn-secondary" href="#order" data-add="K1">Buy</a>
     <div class="stepper product-count" hidden>
       <button class="stepper-btn" type="button" data-card-step="-1" aria-label="Less"><i data-icon="minus"></i></button>
       <span class="product-count-n t-title" aria-live="polite">1</span>
       <button class="stepper-btn" type="button" data-card-step="1" aria-label="More"><i data-icon="plus"></i></button>
     </div>

   KitBuy.init({ get: function (code) → n, set: function (code, n, card), max: 20 })
     get / set — where the counts are (a page's form); without them KitBuy keeps the counts itself.
     Nothing happens before init: a page that counts on its own (the A1 landing today) does not load or call it.
   KitBuy.sync() — after a count changed somewhere else (the form itself): every card shows its own count again.
   Event: 'kit-buy' on the card after each change, detail { code, n }.
   A card with .is-unavailable (section.css «UNAVAILABLE») is never counted: its button stays, no − n +, a click does nothing.
   The look: section.css «BUY → COUNT» (.product-count, 144 wide, the kit's stepper).
   ──────────────────────────────────────────────────────────────────────── */
(function () {
  var cfg = null, own = {};
  var T = function (w) { return (window.KitLang && KitLang.t && KitLang.t(w)) || w; };
  var max = function () { return (cfg && +cfg.max) || 20; };
  var getN = function (code) { return cfg.get ? (+cfg.get(code) || 0) : (own[code] || 0); };
  var setN = function (code, n, card) {
    n = Math.max(0, Math.min(max(), n));
    if (cfg.set) cfg.set(code, n, card); else own[code] = n;
    return n;
  };
  function counter(btn) {
    var st = btn.parentNode.querySelector('.product-count');
    if (st) return st;
    st = document.createElement('div'); st.className = 'stepper product-count'; st.hidden = true;
    st.innerHTML = '<button class="stepper-btn" type="button" data-card-step="-1" aria-label="' + T('Less') + '"><i data-icon="minus"></i></button>' +
      '<span class="product-count-n t-title" aria-live="polite">1</span>' +
      '<button class="stepper-btn" type="button" data-card-step="1" aria-label="' + T('More') + '"><i data-icon="plus"></i></button>';
    btn.after(st);
    return st;
  }
  function sync() {
    if (!cfg) return;
    [].forEach.call(document.querySelectorAll('.sec-actions > [data-add]'), function (b) {
      if (b.closest('.is-unavailable')) { b.hidden = false; var gone = b.parentNode.querySelector('.product-count'); if (gone) gone.hidden = true; return; }
      var n = getN(b.dataset.add), st = counter(b);
      b.hidden = n > 0; st.hidden = n < 1;
      st.querySelector('.product-count-n').textContent = n;
      st.querySelector('[data-card-step="1"]').disabled = n >= max();
    });
  }
  document.addEventListener('click', function (e) {
    if (!cfg) return;
    var t = e.target.closest && e.target.closest('.sec-actions > [data-add], .product-count [data-card-step]'); if (!t) return;
    var acts = t.closest('.sec-actions'), b = acts && acts.querySelector(':scope > [data-add]'); if (!b) return;
    e.preventDefault();
    var card = b.closest('.product-card, .card'), code = b.dataset.add, add = t === b;
    if (b.disabled || (card && card.classList.contains('is-unavailable'))) return;
    var n = setN(code, getN(code) + (add ? 1 : +t.dataset.cardStep), card);
    sync();
    /* the focus stays on the card: on + once «Buy» has gone, back on «Buy» once the count is 0 */
    if (add && n > 0) { var plus = acts.querySelector('.product-count [data-card-step="1"]'); if (plus) plus.focus({ preventScroll: true }); }
    else if (n < 1) b.focus({ preventScroll: true });
    if (card) card.dispatchEvent(new CustomEvent('kit-buy', { bubbles: true, detail: { code: code, n: n } }));
  });
  document.addEventListener('kit-unavailable', sync);   /* a card turned unavailable or back (section.js, a finish not on sale) */
  window.KitBuy = { init: function (o) { cfg = o || {}; sync(); }, sync: sync };
})();
