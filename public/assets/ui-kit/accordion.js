/* ─────────────────────────────────────────────────────────────────────────────
   Accordion — the collapsible plate's behaviour, one source (2026-10-12)

   The look is panel.css (+ page.css on a page). Until today the four lines that open it
   lived in three copies: the passport's app.js, the preview's inline script, and the
   landing's landing.js. This is the one.

     <div class="plate">
       <button class="panel-title" type="button" aria-expanded="false" aria-controls="q1">
         <span>Question</span><svg class="panel-chevron">…</svg></button>
       <div class="panel-fold" id="q1" data-open="false" inert>
         <div class="panel-body"><p>Answer</p></div></div>
     </div>

   Contract: the button's aria-expanded, the fold's data-open (panel.css animates its height
   on it, «FOLD BY HEIGHT») and `inert` on a closed fold, so a Tab cannot land inside it. `data-accordion="one"`
   on a container keeps one open at a time inside it.

   Runs itself on every `button.panel-title[aria-controls]` once the page is parsed; a page
   that adds plates later calls `Accordion.bind(root)`. No dependency, no kit.js.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  function set(btn, open) {
    var fold = document.getElementById(btn.getAttribute('aria-controls'));
    if (!fold) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    fold.dataset.open = open ? 'true' : 'false';
    fold.inert = !open;
  }
  function bind(root) {
    (root || document).querySelectorAll('button.panel-title[aria-controls]').forEach(function (btn) {
      if (btn.dataset.accordionBound) return;
      btn.dataset.accordionBound = '1';
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        var group = btn.closest('[data-accordion="one"]');
        if (open && group) group.querySelectorAll('button.panel-title[aria-expanded="true"]').forEach(function (b) { if (b !== btn) set(b, false); });
        set(btn, open);
        btn.dispatchEvent(new CustomEvent('accordion', { bubbles: true, detail: { open: open } }));
      });
    });
  }
  /* FOLD BY HEIGHT (2026-12-05, from the A1 landing; panel.css «FOLD BY HEIGHT») — every .panel-fold on the page, however its
     data-open is flipped (this file, a page's own script, MobileFold), opens and closes by its height in pixels: open — from 0 to the
     content's height, then auto (.is-done); close — from its height to 0. Folds added later are picked up too. */
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wait(f) { if (RM) return 0; var d = parseFloat(getComputedStyle(f).transitionDuration) || 0; return d * 1000 + 20; }
  function go(f) {
    var open = f.getAttribute('data-open') === 'true';
    if (open === f.__open) return; f.__open = open;
    clearTimeout(f.__t);
    if (open) {
      f.classList.remove('is-done'); f.style.height = '0px'; void f.offsetHeight;
      f.style.height = f.scrollHeight + 'px';
      f.__t = setTimeout(function () { f.classList.add('is-done'); f.style.height = ''; }, wait(f));
    } else {
      f.style.height = f.offsetHeight + 'px'; f.classList.remove('is-done'); void f.offsetHeight;
      f.style.height = '0px';
      f.__t = setTimeout(function () { f.style.height = ''; }, wait(f));
    }
  }
  function watch(f) {
    if (f.__watched) return; f.__watched = true; f.classList.add('is-px');
    f.__open = f.getAttribute('data-open') === 'true'; if (f.__open) f.classList.add('is-done');
    new MutationObserver(function () { go(f); }).observe(f, { attributes: true, attributeFilter: ['data-open'] });
  }
  function folds() { [].forEach.call(document.querySelectorAll('.panel-fold'), watch); }
  function start() {
    bind(); folds();
    new MutationObserver(function (m) { if (m.some(function (r) { return r.addedNodes.length; })) folds(); })
      .observe(document.body, { childList: true, subtree: true });
  }
  window.Accordion = { bind: bind, set: set };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
