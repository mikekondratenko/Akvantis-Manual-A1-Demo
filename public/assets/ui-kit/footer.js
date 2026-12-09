/* ─────────────────────────────────────────────────────────────────────────────
   footer.js — the footer's own motions (2026-12-06), apart from section.js so a page with a footer and no sections (a legal
   page) wears them too. FOOTER FOLDS: section.css «FOLDS ON A PHONE».
   ───────────────────────────────────────────────────────────────────────────── */
/* ── FOOTER FOLDS (2026-12-06, from the A1 landing — Michael 2026-11-27 14:57) ── section.css «FOLDS ON A PHONE»: in a
   `.sec-footer.is-folds` each column's title becomes a button with the kit's plus, its links a fold under it; the first one open.
   The button opens and closes only on a phone; from 768 it is the column's plain title. */
(function () {
  var PLUS = '<i data-icon="plus" data-size="24" class="sec-footer-fold-sign"></i>';
  [].forEach.call(document.querySelectorAll('.sec-footer.is-folds .sec-footer-col'), function (col, i) {
    var b = col.querySelector(':scope > b'); if (!b || col.querySelector('.sec-footer-fold')) return;
    var id = 'sec-footer-links-' + i, btn = document.createElement('button'), box = document.createElement('div'), inner = document.createElement('div');
    btn.type = 'button'; btn.className = 'sec-footer-fold'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    box.className = 'sec-footer-links'; box.id = id; inner.className = 'sec-footer-links-in';
    while (b.nextSibling) inner.appendChild(b.nextSibling);
    col.insertBefore(btn, b); btn.appendChild(b); btn.insertAdjacentHTML('beforeend', PLUS);
    box.appendChild(inner); col.appendChild(box);
    if (window.KitIcons && KitIcons.render) KitIcons.render(btn);
    if (i === 0) { btn.setAttribute('aria-expanded', 'true'); col.classList.add('is-open'); }
    btn.addEventListener('click', function () {
      if (!matchMedia('(max-width: 767px)').matches) return;
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false'); col.classList.toggle('is-open', open);
    });
  });
})();
