/* Заставка LUVA по образцу Crystal Cleaning: тёмный фон, свет, лучи, блик, заливка.
   Закрывается сама через 5.2 с, а также по клику, колесу, касанию или любой клавише.
   Ничего не блокирует: скролл и сцены работают сразу. */
(function () {
  'use strict';

  var intro = document.getElementById('intro');
  var flood = document.getElementById('flood');
  if (!intro) return;

  var done = false;
  function close() {
    if (done) return;
    done = true;
    intro.classList.add('closing');
    if (flood) {
      flood.style.animation = 'none';
      flood.style.transition = 'opacity .95s ease, filter .95s ease';
      window.requestAnimationFrame(function () {
        flood.style.opacity = '0';
        flood.style.filter = 'blur(16px)';
      });
    }
    window.setTimeout(function () {
      if (intro.parentNode) intro.parentNode.removeChild(intro);
      if (flood && flood.parentNode) flood.parentNode.removeChild(flood);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }, 1000);
  }

  window.setTimeout(close, 5200);
  intro.addEventListener('click', close);
  window.addEventListener('wheel', close, { once: true, passive: true });
  window.addEventListener('touchstart', close, { once: true, passive: true });
  window.addEventListener('keydown', close, { once: true });
})();
