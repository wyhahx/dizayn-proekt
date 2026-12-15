/* 3D-интро LUVA при загрузке страницы.
   Показывается ~2.4 с, потом плавно уходит. Клик / Esc / Space — пропустить.
   При prefers-reduced-motion не показывается вовсе. */
(function () {
  'use strict';

  var intro = document.getElementById('intro');
  if (!intro) return;

  var force = /[?&]intro=force/.test(location.search);
  var reduce = !force && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    if (intro.parentNode) intro.parentNode.removeChild(intro);
    return;
  }

  window.__introShown = true;
  document.documentElement.classList.add('intro-lock');

  var closed = false;
  function close() {
    if (closed) return;
    closed = true;
    intro.classList.add('is-done');
    document.documentElement.classList.remove('intro-lock');
    window.setTimeout(function () {
      if (intro.parentNode) intro.parentNode.removeChild(intro);
      window.__introClosed = true;
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, 850);
  }

  var timer = window.setTimeout(close, 2400);

  intro.addEventListener('click', function () { window.clearTimeout(timer); close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === ' ') { window.clearTimeout(timer); close(); }
  });
})();
