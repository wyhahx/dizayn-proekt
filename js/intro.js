/* Простой экран загрузки LUVA.
   Ничего не блокирует: скролл и сцены работают сразу.
   Показ ~1.4 с, потом плавно скрывается. Клик — пропустить.
   При prefers-reduced-motion не показывается. */
(function () {
  'use strict';

  var loader = document.getElementById('loader');
  if (!loader) return;

  var force = /[?&]intro=force/.test(location.search);
  var reduce = !force && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    if (loader.parentNode) loader.parentNode.removeChild(loader);
    return;
  }

  var closed = false;
  function close() {
    if (closed) return;
    closed = true;
    loader.classList.add('is-done');
    window.setTimeout(function () {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, 650);
  }

  var timer = window.setTimeout(close, 1400);
  loader.addEventListener('click', function () { window.clearTimeout(timer); close(); });
})();
