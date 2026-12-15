/* Анимации при скролле для инфо-блоков: прогресс-линия, бегущая строка,
   счётчики, появление элементов, палитра, линия этапов. */
(function () {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // тонкая линия прогресса скролла вверху
  var bar = document.querySelector('.progress i');
  if (bar) {
    gsap.set(bar, { scaleX: 0 });
    gsap.to(bar, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
    });
  }

  // бегущая строка материалов едет при прокрутке
  var tape = document.querySelector('.tape-track');
  if (tape) {
    gsap.fromTo(tape, { xPercent: 0 }, {
      xPercent: -24, ease: 'none',
      scrollTrigger: { trigger: '.tape', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });
  }

  // счётчики в блоке цифр
  Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), function (el) {
    var to = parseFloat(el.getAttribute('data-count'));
    if (isNaN(to)) return;
    var obj = { v: 0 };
    gsap.to(obj, {
      v: to, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
      onUpdate: function () { el.textContent = Math.round(obj.v); }
    });
  });

  // появление блоков при прокрутке
  Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), function (el) {
    var mode = el.getAttribute('data-reveal');
    var delay = parseFloat(el.getAttribute('data-delay') || '0') || 0;

    if (mode === 'swatch') {
      var fill = el.querySelector('i');
      var stl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' }
      });
      stl.fromTo(el, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 0);
      if (fill) stl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: 'power3.out' }, 0.08);
    } else {
      gsap.fromTo(el, { autoAlpha: 0, y: 26 }, {
        autoAlpha: 1, y: 0, duration: 0.8, delay: delay, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' }
      });
    }
  });

  // линия этапов растёт по мере прокрутки
  var stepLine = document.querySelector('.steps-line');
  if (stepLine) {
    gsap.fromTo(stepLine, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.steps-list', start: 'top 72%', end: 'bottom 68%', scrub: 0.5 }
    });
  }
})();
