/* ═══ PAY MARKS (2026-12-07, from the A1 landing; button.css «PAY MARKS ON A BUTTON») ═══
   Every .pay-roll with two marks or more: every 3 s the shown mark (.is-on) slides up and out (.is-out) while the next comes up from
   below, put there first unseen (.is-reset). Paused while the button is off screen or the tab hidden; reduced motion: the first stays. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var start = function () {
    [].forEach.call(document.querySelectorAll('.pay-roll'), function (roll) {
      if (roll._pay) return; roll._pay = true;
      var marks = [].slice.call(roll.children); if (marks.length < 2) return;
      var i = 0, seen = true;
      var step = function () {
        if (!seen || document.hidden) return;
        var cur = marks[i], nxt = marks[(i + 1) % marks.length];
        nxt.classList.add('is-reset'); nxt.classList.remove('is-out', 'is-on'); void nxt.offsetWidth; nxt.classList.remove('is-reset');
        cur.classList.remove('is-on'); cur.classList.add('is-out'); nxt.classList.add('is-on');
        i = (i + 1) % marks.length;
      };
      setInterval(step, 3000);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(roll);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
