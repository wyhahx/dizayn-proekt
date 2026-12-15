/* Простой экран загрузки LUVA.
   Ничего не блокирует: скролл и сцены работают сразу.
   Показ ~3.8 с: комета падает к L, затем проявляются L-U-V-A. Клик — пропустить.
   При prefers-reduced-motion не показывается. */
(function () {
  'use strict';

  var loader = document.getElementById('loader');
  if (!loader) return;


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

  var timer = window.setTimeout(close, 3800);
  loader.addEventListener('click', function () { window.clearTimeout(timer); close(); });
})();
