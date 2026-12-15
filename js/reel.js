/* Scroll-история «Квартира 68 м²»: сцены сменяют друг друга по скроллу.
   Переход «из комнаты в комнату»: следующая сцена открывается шторкой справа налево
   (как дверной проём), кадр внутри плавно отъезжает на камеру, карточка и подписи
   выезжают следом. Всё через GSAP ScrollTrigger (scrub), без автозапусков.
   Разметка: .reel > .reel-sticky > .slide (img + .slide-card) */
(function () {
  'use strict';

  var CFG = window.REEL_CONFIG;
  if (!CFG) return;

  var isMobile = window.matchMedia('(max-width: 820px)').matches;

  function boot() {
    var reel = document.querySelector('.reel');
    if (!reel) return;

    var slides = Array.prototype.slice.call(reel.querySelectorAll('.slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-reel-dot]'));
    var counter = document.querySelector('[data-reel-counter]');

    gsap.registerPlugin(ScrollTrigger);

    // высота секции: по одному экрану на сцену
    var n = slides.length;
    reel.style.height = (n * 100) + 'vh';

    var M = isMobile ? Object.assign({}, CFG.motion, CFG.mobile) : CFG.motion;

    var lastActive = -1;
    function setActive(i) {
      dots.forEach(function (d, k) {
        d.classList.toggle('is-on', k === i);
        d.classList.toggle('is-past', k < i);
      });
      if (counter) {
        counter.textContent = ('0' + (i + 1)) + ' / ' + ('0' + n);
        if (lastActive !== -1 && lastActive !== i && window.gsap) {
          gsap.fromTo(counter, { y: 7, opacity: 0.25 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: true });
        }
      }
      lastActive = i;
    }
    setActive(0);

    gsap.context(function () {
      var tl = gsap.timeline({
        defaults: { ease: M.ease },
        scrollTrigger: {
          trigger: reel,
          start: 'top top',
          end: 'bottom bottom',
          scrub: M.scrub,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var p = self.progress * n;
            var i = Math.min(n - 1, Math.floor(p));
            setActive(i);
          }
        }
      });

      var hint = reel.querySelector('.scroll-hint');
      if (hint) tl.to(hint, { autoAlpha: 0, y: 12, duration: 0.25, ease: 'power1.in' }, 0.06);

      var WIPE = 0.42;      // длительность шторки перехода (в единицах одной сцены)
      var LEAD = 0.22;      // насколько раньше стартует вход следующей сцены

      slides.forEach(function (slide, i) {
        var img = slide.querySelector('.slide-img');
        var card = slide.querySelector('.slide-card');
        var bits = card ? Array.prototype.slice.call(card.querySelectorAll('.num, h2, .sub, .tags span')) : [];
        var dir = (i % 2 ? 1 : -1);
        var t0 = i;

        if (i === 0) {
          gsap.set(slide, { autoAlpha: 1, zIndex: 2, clipPath: 'inset(0% 0% 0% 0%)' });
          gsap.set(img, { scale: M.inScaleTo, xPercent: 0, y: 0 });
          gsap.set(card, { opacity: 1, y: 0, x: 0 });
          gsap.set(bits, { opacity: 1, y: 0 });
        } else {
          // стартовое состояние приходящей сцены: за правой кромкой экрана
          gsap.set(slide, { autoAlpha: 0, zIndex: 1, clipPath: 'inset(0% 0% 0% 100%)' });
          gsap.set(img, { scale: M.inScaleFrom + 0.08, xPercent: 10, y: dir * 12 });
          gsap.set(card, { opacity: 0, y: 30, x: 44 });
          gsap.set(bits, { opacity: 0, y: 16 });

          // вход: шторка открывается справа налево, как дверь в следующую комнату
          tl.to(slide, { autoAlpha: 1, zIndex: 2, duration: 0.01 }, t0 - LEAD);
          tl.to(slide, { clipPath: 'inset(0% 0% 0% 0%)', duration: WIPE, ease: 'power3.inOut' }, t0 - LEAD);
          tl.fromTo(img,
            { scale: M.inScaleFrom + 0.08, xPercent: 10, y: dir * 12 },
            { scale: M.inScaleTo, xPercent: 0, y: 0, duration: 1.15, ease: 'power1.out' }, t0 - LEAD + 0.08);
          tl.to(card, { opacity: 1, y: 0, x: 0, duration: 0.3, ease: 'power3.out' }, t0 + 0.02);
          tl.to(bits, { opacity: 1, y: 0, duration: 0.24, stagger: 0.055, ease: 'power2.out' }, t0 + 0.06);
        }

        if (i < n - 1) {
          // уход: камера медленно наезжает, карточка уходит, потом сцену накрывает шторка следующей
          tl.to(img, { scale: M.outScaleTo + 0.04, duration: 1.0, ease: 'none' }, t0);
          tl.to(card, { opacity: 0, y: -18, x: -34, duration: 0.22, ease: 'power1.in' }, t0 + 1 - LEAD - 0.12);
          tl.to(bits, { opacity: 0, y: -12, duration: 0.14, stagger: 0.02, ease: 'power1.in' }, t0 + 1 - LEAD - 0.16);
          tl.set(slide, { autoAlpha: 0, zIndex: 1 }, t0 + 1 + WIPE - LEAD + 0.02);
        }
      });

      // финальная плашка тоже открывается шторкой
      var outro = document.querySelector('.reel-outro');
      if (outro) {
        var outBits = Array.prototype.slice.call(outro.children);
        gsap.set(outro, { autoAlpha: 0, clipPath: 'inset(0% 0% 0% 100%)' });
        gsap.set(outBits, { opacity: 0, y: 22 });
        var ot = n - 1 + 1 - LEAD;
        tl.to(outro, { autoAlpha: 1, duration: 0.01 }, ot);
        tl.to(outro, { clipPath: 'inset(0% 0% 0% 0%)', duration: WIPE, ease: 'power3.inOut' }, ot);
        tl.to(outBits, { opacity: 1, y: 0, duration: 0.26, stagger: 0.07, ease: 'power2.out' }, ot + 0.2);
      }
    }, reel);

    window.addEventListener('orientationchange', function () {
      setTimeout(function () { ScrollTrigger.refresh(); }, 300);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
