/* ═══ ISLANDS — the row at the foot of the window (2026-12-07, from the A1 landing; islands.css) ═══
   KitIslands.init({ buy, tel, links, t, buyLabel, callLabel, go, form }) builds the row round a page's buy island:
     buy        the buy island already in the page (.island-buy: .island-buy-txt + .btn), required
     tel        a tel: link to copy into the call island (its words are the number; an <svg> in it is the phone sign), optional
     links      messenger links to copy after the number (a.is-viber / a.is-telegram / a.is-whatsapp …), optional
     t          the page's translate function for the labels below, optional
     buyLabel   the folded buy island's label («Buy»), callLabel the call island's («Contact us»)
     go         { href, label } — the order dock's way to the form (.order-dock-go: «Checkout», to #order), shown while something is in
                the basket and the form is not on screen (body.islands-basket, not .islands-in-form); a tap anywhere on the dock but its ×,
                a link or a button goes there too. Optional
     form       the page's order section: while it is on screen (its top within 90 % of the window) body.islands-in-form —
                the order dock shown as the form's own (no «Checkout», no tap to the form). Optional
   THE BAR FROM THE FIRST SCREEN (2026-12-08 10:41, Michael: «bottom-бар появляется сразу при старте страницы, в hero — иначе не видно
   цену; у всех типов один тип появления»): the row is there from the page's start, the hero included, and comes in one way only —
   the whole row with every island in it (the buy island or the order dock, the call, the AI drop's plate; the corner drop with it,
   ai.css) rising from below as one, 48 past its height, 1 s, faded in .6 s (THE ROW WAITS); its islands hold still meanwhile, so
   nothing in it lags behind. Every width, empty or with a basket, with the drop or without. A bar with no row (no tel) rises the
   same way on its own. KitIslands.out(true) still sends the row away for a page that wants it gone for a while.
   THE OPTIONS (2026-12-08, Michael): the phone or none (tel; KitIslands.phone(on) shows or hides a built call island — the buy
   island takes the row then), one price or two (the markup: .price-alt in .island-buy-txt's .t-title, the second under the first),
   the basket empty or full (body.islands-basket with the order dock on: .has-dock and .order-dock.is-on, order.js).
   With no tel the row is the buy island alone. Returns { row, call, place, set } — place() re-measures the row's offsets for the
   kit's order dock (--island-dock-*, --island-dx, --island-slot-*), set(on) opens or closes the call.
   KitIslands.out(on) sends the whole row out (body.islands-out: a page's hero holds its own Buy) or brings it back; the first
   call settles where the row is (body.islands-set; body.islands-new for one frame, so the order dock takes that place at once).
   Also here: the shade under the row while a bar is up (.islands-shade, body.islands-shade-on) and the order dock's pictures
   scrolling sideways with faded edges (.order-dock-pics.is-more-l / .is-more-r). */
(function () {
  var B = function () { return document.body.classList; };

  /* the first look, and out / back (the A1 landing's «ONE BUY ON SCREEN», «THE BAR COMES IN ONE WAY») */
  var out = function (on) {
    var b = B();
    if (!b.contains('islands-set')) { b.add('islands-set', 'islands-new');
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.remove('islands-new'); }); }); }
    if (b.contains('islands-out') === !!on) return false;
    b.toggle('islands-out', !!on); return true;
  };

  /* THE SHADE UNDER THE ROW (2026-11-24): while the buy island or the order dock is up, the foot of the screen darkens a little,
     from below. A bar counts as up while it takes clicks (both turn pointer-events off when they slide away). */
  var shade = function () {
    var bars = [].slice.call(document.querySelectorAll('.island-buy, .order-dock')); if (!bars.length) return;
    var sh = document.createElement('div'); sh.className = 'islands-shade'; sh.setAttribute('aria-hidden', 'true'); document.body.appendChild(sh);
    /* the shade's foot for Safari 26 (2026-12-02): a 2 px line at the screen's very edge, under the browser's own bar */
    var edge = document.createElement('div'); edge.className = 'islands-shade-edge'; edge.setAttribute('aria-hidden', 'true'); document.body.appendChild(edge);
    var raf = 0, check = function () { raf = 0;
      var up = bars.some(function (b) { var s = getComputedStyle(b); return !b.hidden && s.display !== 'none' && s.pointerEvents !== 'none' && +s.opacity > 0; });
      B().toggle('islands-shade-on', up); };
    var soon = function () { if (!raf) raf = requestAnimationFrame(check); };
    var mo = new MutationObserver(soon);
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    bars.forEach(function (b) { mo.observe(b, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] }); });
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
    check();
  };

  /* THE DOCK'S PICTURES (2026-11-24): on a phone they scroll sideways when they do not fit; the edge they go on past fades */
  var pics = function () {
    var p = document.querySelector('.order-dock-pics'); if (!p) return;
    var edge = function () { var m = p.scrollWidth - p.clientWidth;
      p.classList.toggle('is-more-l', m > 2 && p.scrollLeft > 2); p.classList.toggle('is-more-r', m > 2 && p.scrollLeft < m - 2); };
    p.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge);
    new MutationObserver(function () { requestAnimationFrame(edge); }).observe(p, { childList: true, subtree: true }); edge();
  };

  /* THE CALL ISLAND (2026-11-24, the A1 landing) — beside the buy island a round plate with the phone. A tap: it opens into the
     number and the messengers in their own colours while the buy island folds into a black circle with the bag; a tap on that
     circle turns it back. Both widths move, so it is one movement. It comes with the buy island the first time and stays. */
  var init = function (o) {
    o = o || {}; var bar = o.buy; if (!bar) return null;
    var T = o.t || function (s) { return s; };
    shade(); pics(); go(o.go, T); inForm(o.form);
    /* .no-buy: no button on show — a tap on the island does what it would (2026-12-08) */
    bar.addEventListener('click', function (e) { if (!bar.classList.contains('no-buy') || e.target.closest('a, button')) return;
      var b = bar.querySelector('.btn[href], .btn'); if (b) b.click(); });
    var src = o.tel, svg = src && src.querySelector('svg');
    if (!src || !svg) {
      /* no row: the buy island alone rises from below once the page has drawn its first frame (islands.css «THE BAR FROM THE FIRST SCREEN») */
      out(false); bar.classList.add('is-away'); bar.inert = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.remove('is-away'); }); });
      return { row: null, call: null, place: function () {}, set: function () {} };
    }
    var isl = document.createElement('div'); isl.className = 'island-call is-away'; isl.setAttribute('role', 'region'); isl.setAttribute('aria-label', T(o.callLabel || 'Contact us'));
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'island-call-open';
    btn.setAttribute('aria-label', T(o.callLabel || 'Contact us')); btn.setAttribute('aria-expanded', 'false'); btn.appendChild(svg.cloneNode(true));
    var row = document.createElement('div'); row.className = 'island-call-row';
    /* the number: the link copied, its words in .island-call-num (the page's own classes left behind) */
    var tel = src.cloneNode(true); tel.className = 'island-call-tel'; tel.removeAttribute('title');
    [].forEach.call(tel.children, function (c) { if (c.tagName.toLowerCase() !== 'svg') c.className = 'island-call-num'; });
    row.appendChild(tel);
    [].forEach.call(o.links || [], function (a) { row.appendChild(a.cloneNode(true)); });
    isl.appendChild(btn); isl.appendChild(row);
    /* one row for the islands (2026-11-24): centred together, 32 from the edges at most */
    var foot = document.createElement('div'); foot.className = 'islands-row is-pre'; bar.parentNode.insertBefore(foot, bar); foot.appendChild(bar); foot.appendChild(isl);
    B().add('has-island-call');
    var face = document.createElement('button'); face.type = 'button'; face.className = 'island-buy-face'; face.setAttribute('aria-label', T(o.buyLabel || 'Buy'));
    face.innerHTML = '<i data-icon="shopping-bag" data-size="24"></i>'; if (window.KitIcons && KitIcons.render) KitIcons.render(face); bar.appendChild(face);
    var dock = document.querySelector('.order-dock');
    var place;
    /* .is-morph keeps the buy island's words and button from being squeezed while its width moves */
    var open = false, tw = 0;
    var set = function (on) {
      var was = open; open = on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); row.inert = !on;
      if (on !== was) { clearTimeout(tw); bar.classList.add('is-morph'); tw = setTimeout(function () { bar.classList.remove('is-morph'); }, 500); }
      /* WITH SOMETHING IN THE BASKET (2026-11-28): the fold starts from the order dock itself — its place and width are taken, the
         buy island (its words hidden) is drawn there and folds to the black circle in the circle's own place */
      var dk = dock, b = B();
      var fromDock = on && !was && dk && dk.classList.contains('is-on') && b.contains('islands-basket') && b.contains('has-dock') && bar.animate;
      var D = fromDock ? dk.getBoundingClientRect() : null;
      /* …and back (2026-11-28): the black circle opens out into the order dock — it grows from the circle's place and width to its
         own, black to white, its contents coming in once it has room; the buy island steps out at once */
      var toDock = !on && was && dk && dk.classList.contains('is-on') && b.contains('islands-basket') && b.contains('has-dock') && dk.animate;
      var C = toDock ? bar.getBoundingClientRect() : null;
      var I0 = toDock ? isl.getBoundingClientRect() : null;
      if (toDock) {
        /* for the half-second the buy island is gone at once and the dock has no fades of its own (inline: a drawn motion is
           outranked by a CSS transition otherwise) */
        b.add('islands-call-closing'); bar.style.setProperty('transition', 'none', 'important'); bar.style.setProperty('opacity', '0', 'important');
        dk.style.setProperty('transition', 'none', 'important');
        isl.style.setProperty('transition', 'none', 'important');
        clearTimeout(set._ct); set._ct = setTimeout(function () { b.remove('islands-call-closing'); bar.style.removeProperty('opacity'); bar.style.removeProperty('transition'); dk.style.removeProperty('transition'); isl.style.removeProperty('transition'); }, 520);
      }
      b.toggle('islands-call-open', on);
      if (toDock && C.width) {
        /* the row's places set at once and the dock measured where it lands — so it starts the same frame. Drawn with a clip, not a
           width: on a phone the dock is pinned left and right */
        place();
        var T2 = dk.getBoundingClientRect(), cut = Math.max(0, Math.round(T2.width - C.width)), rr = Math.round(T2.height / 2) + 'px';
        dk.animate([{ translate: Math.round(C.left - T2.left) + 'px 0', clipPath: 'inset(0 ' + cut + 'px 0 0 round ' + rr + ')', backgroundColor: '#121212', opacity: 1 },
                    { translate: '0 0', clipPath: 'inset(0 0 0 0 round ' + rr + ')', backgroundColor: 'rgba(252, 255, 254, .97)', opacity: 1 }],
                   { duration: 450, easing: 'cubic-bezier(.2, 0, 0, 1)' });
        /* (2026-12-05) the call is drawn the same way: put in its place at once, then moved from where it stood to where it stands,
           its extra width taken back out of the row (the margin) so nothing beside it moves */
        if (I0 && isl.animate) { var I1 = isl.getBoundingClientRect(), dw = Math.round(I0.width - I1.width);
          if (dw > 0) isl.animate([{ width: I0.width + 'px', marginRight: -dw + 'px', flexShrink: 0, translate: Math.round(I0.left - I1.left) + 'px 0' },
                                   { width: I1.width + 'px', marginRight: '0px', flexShrink: 0, translate: '0 0' }], { duration: 450, easing: 'cubic-bezier(.2, 0, 0, 1)' }); }
      }
      if (fromDock && D.width > 56) {
        var keep = bar.style.transition; bar.style.transition = 'none';
        var F = bar.getBoundingClientRect(); bar.style.transition = keep;
        bar.animate([{ width: D.width + 'px', translate: Math.round(D.left - F.left) + 'px 0', backgroundColor: 'rgba(252, 255, 254, .97)' },
                     { width: '56px', translate: '0 0', backgroundColor: '#121212' }],
                    { duration: 450, easing: 'cubic-bezier(.2, 0, 0, 1)' });
      }
    };
    btn.addEventListener('click', function () { set(true); });
    face.addEventListener('click', function () { set(false); });
    /* the first time it rises with the buy island — the whole row as one — and stays from then on */
    var shown = false;
    var sync = function () { var up = !bar.classList.contains('is-away'); B().toggle('islands-buy-away', !up);
      if (up && !shown) { shown = true; foot.classList.add('is-rising'); foot.classList.remove('is-pre'); setTimeout(function () { foot.classList.remove('is-rising'); }, 1100); }
      isl.classList.toggle('is-away', !shown); isl.inert = !shown; };
    document.addEventListener('click', function (e) { if (open && !isl.contains(e.target) && !face.contains(e.target)) set(false); });
    /* THE ORDER DOCK IN THE ROW (2026-11-25): in the buy island's place, its right end 8 before the phone, at least the buy island's
       width; it and the phone always in the middle of the window — the dock grows, both move apart evenly (--island-dx) */
    /* the row's offsets go on the elements that read them, and only when they change (2026-12-09): set on the page's root they
       made the whole page's styles count again, ~100 ms a time on a slow phone */
    var vals = {}, put = function (el, k, v) { if (!el || vals[k] === v) return; vals[k] = v; el.style.setProperty(k, v); };
    place = function () { var f = foot.getBoundingClientRect(), W = innerWidth;
      /* a page's own slot after the phone (.island-drop) takes its 8 + width at the row's end */
      var bd = foot.querySelector('.island-drop'), extra = bd && bd.offsetWidth ? bd.offsetWidth + 8 : 0;
      /* the phone's own place, read from the phone less the shift it has now and the move it is drawn with */
      var curDx = 0;
      try { var tfm = getComputedStyle(isl).transform; if (tfm && tfm !== 'none') curDx = new DOMMatrixReadOnly(tfm).m41; } catch (e) {}
      try { var tsl = getComputedStyle(isl).translate; if (tsl && tsl !== 'none') curDx += parseFloat(tsl) || 0; } catch (e) {}
      /* the call's 56 + 8, or nothing when the page shows no phone (KitIslands.phone(false)) */
      var cw = isl.hidden ? 0 : 64;
      var islL = isl.offsetWidth ? isl.getBoundingClientRect().left - curDx : f.right - 56 - extra;
      put(dock, '--island-dock-min', Math.round(f.width - cw - extra) + 'px');
      put(dock, '--island-dock-max', Math.round(Math.min(W - 24 - cw - extra, 960)) + 'px');   /* a computer: no wider than 960 */
      var dw = dock && dock.classList.contains('is-on') ? dock.offsetWidth : f.width - cw;
      var x = Math.round((W - dw - cw - extra) / 2 + dw + 8);   /* the phone's left with the row centred */
      put(dock, '--island-dock-r', (W - x + 8) + 'px');
      put(foot, '--island-dx', (x - islL) + 'px');
      /* a phone: the order dock on the buy island's own place */
      if (W < 768 && !B().contains('islands-call-open')) { var bb = bar.getBoundingClientRect(); put(dock, '--island-slot-l', Math.round(bb.left) + 'px'); put(dock, '--island-slot-w', bar.offsetWidth + 'px'); } };
    var pr = 0, soon = function () { if (!pr) pr = requestAnimationFrame(function () { pr = 0; place(); }); };
    set(false);
    addEventListener('resize', soon); place();
    if (dock && window.ResizeObserver) { var ro = new ResizeObserver(soon); ro.observe(dock); ro.observe(foot); }
    new MutationObserver(soon).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ['class'] }); sync();
    /* THE BAR FROM THE FIRST SCREEN (2026-12-08): out at once, its islands in their places with no motion of their own, then the
       whole row rises as one once the page has drawn its first frame */
    var still = [bar, isl, foot]; still.forEach(function (e) { e.style.transition = 'none'; });
    out(true); bar.classList.remove('is-away'); bar.inert = false; sync();
    void foot.offsetWidth; still.forEach(function (e) { e.style.transition = ''; });
    requestAnimationFrame(function () { requestAnimationFrame(function () { requestAnimationFrame(function () { out(false); }); }); });
    /* the phone shown or not (2026-12-08): the call island stays built; hidden, the buy island and the order dock take the row */
    phone = function (on) { if (!on) set(false); isl.hidden = !on; B().toggle('has-island-call', !!on); place(); };
    return { row: foot, call: isl, place: place, set: set, phone: phone };
  };

  /* THE DOCK'S WAY TO THE FORM (2026-11-23 / 11-24, the A1 landing; in the kit 2026-12-08): «Checkout» at the dock's end, and a tap
     anywhere on the dock but its ×, a link or a button does what it does — not while the form itself is on screen */
  var go = function (g, T) {
    var dock = document.querySelector('.order-dock'); if (!g || !dock) return;
    if (!dock.querySelector('.order-dock-go')) { var a = document.createElement('a'); a.className = 'btn btn-secondary order-dock-go';
      a.href = g.href || '#order'; a.textContent = T(g.label || 'Checkout'); dock.appendChild(a); }
    dock.addEventListener('click', function (e) {
      if (B().contains('islands-in-form') || e.target.closest('.order-dock-x, a, button')) return;
      var a = dock.querySelector('.order-dock-go'); if (a) a.click();
    });
  };

  /* the order section on screen (2026-11-24, the A1 landing's «the form's own dock only there»; the kit's 2026-12-08) */
  var inForm = function (f) {
    if (!f) return; var raf = 0;
    var check = function () { raf = 0; B().toggle('islands-in-form', f.getBoundingClientRect().top < innerHeight * 0.9); };
    var soon = function () { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); check();
  };

  /* TYPING ON A PHONE (2026-12-10, Michael: «bottom bar поднимается вместе с клавиатурой и налазит на дроп-лист»): while a field that
     brings up the keyboard has the focus, the whole row steps down out of the way (body.islands-typing, as body.islands-out) and comes
     back once no such field has it. A touch screen only; the AI chat's own field is the row's, so it does not count. */
  (function () {
    var touch = matchMedia('(hover: none) and (pointer: coarse)'), t = 0;
    var typed = function (el) { return !!(el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=hidden]), textarea, select, [contenteditable="true"]')
      && !el.closest('.islands-row, .order-dock, .ai-drop')); };
    document.addEventListener('focusin', function (e) { if (!touch.matches || !typed(e.target)) return; clearTimeout(t); B().add('islands-typing'); });
    document.addEventListener('focusout', function (e) { if (!typed(e.target)) return; clearTimeout(t);
      t = setTimeout(function () { if (!typed(document.activeElement)) B().remove('islands-typing'); }, 150); });
  })();

  var phone = function () {};
  window.KitIslands = { init: init, out: out, phone: function (on) { phone(on); } };
})();
