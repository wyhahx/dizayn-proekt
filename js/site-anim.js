/* «Квартира 68 м²»: умный автозапуск видео в герое (с анимированным WebP-фолбэком),
   плавный скролл Lenis, параллакс фона и героя, появление заголовков по словам. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- видео в герое: видео, если играет; иначе анимированный луп ---------- */
  var video = document.querySelector('.hero__video');
  var fallback = document.querySelector('.hero__fallback');
  var fallbackOn = false;
  var videoOn = false;
  var bootAt = Date.now();
  var lastTry = 0;

  function isPlaying() {
    return !!video && !video.paused && !video.ended && video.readyState >= 2 && video.currentTime > 0;
  }
  function setFallback(on) {
    if (on === fallbackOn || !fallback) return;
    fallbackOn = on;
    if (on) {
      if (!fallback.getAttribute('src')) fallback.src = 'img/plan-loop.webp';
      fallback.classList.add('is-on');
    } else {
      fallback.classList.remove('is-on');
    }
  }
  function setVideo(on) {
    if (on === videoOn || !video) return;
    videoOn = on;
    video.classList.toggle('is-on', on);
    if (on) setFallback(false);
  }
  function tryPlay() {
    if (!video || isPlaying()) return;
    lastTry = Date.now();
    try {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
    } catch (e) {}
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  function tick() {
    if (!video) return;
    if (isPlaying()) { setVideo(true); return; }
    if (videoOn) setVideo(false);
    if (!fallbackOn && Date.now() - bootAt > 650) setFallback(true);
    if (Date.now() - lastTry > 2000) tryPlay();
  }
  if (video) {
    video.addEventListener('playing', function () { if (isPlaying()) setVideo(true); });
    video.addEventListener('timeupdate', function () { if (isPlaying()) setVideo(true); });
    video.addEventListener('pause', function () { if (!isPlaying()) setVideo(false); });
    video.addEventListener('error', function () { setVideo(false); setFallback(true); }, true);
    tryPlay();
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { tryPlay(); try { video.play().catch(function () {}); } catch (e) {} }
    });
    window.addEventListener('pageshow', tryPlay);
    window.addEventListener('touchstart', function () { if (!isPlaying()) tryPlay(); }, { passive: true });
    window.addEventListener('pointerdown', function () { if (!isPlaying()) tryPlay(); }, { passive: true });
    window.addEventListener('click', function () { if (!isPlaying()) tryPlay(); });
    window.setInterval(tick, 350);
    tick();
  }

  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST) return;
  gsap.registerPlugin(ST);

  /* ---------- плавный скролл Lenis ---------- */
  var lenis = null;
  if (window.Lenis) {
    document.documentElement.classList.add('lenis');
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: 0, duration: 1.3 });
      });
    });
  }

  if (reduce) return;

  function splitWords(el) {
    var out = [];
    (function walk(node) {
      var n = node.firstChild;
      while (n) {
        var next = n.nextSibling;
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement('span');
            s.className = 'w';
            s.textContent = p;
            out.push(s);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
        n = next;
      }
    })(el);
    return out;
  }

  /* ---------- фон: параллакс ---------- */
  var bg = document.querySelector('.bg');
  if (bg) gsap.to(bg, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true } });

  /* ---------- герой: вход после заставки ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var heroItems = Array.prototype.slice.call(hero.querySelectorAll('[data-enter]')).filter(function (el) {
      return !el.classList.contains('hero__line');
    });
    var heroWords = [];
    Array.prototype.forEach.call(hero.querySelectorAll('.hero__line'), function (l) {
      heroWords = heroWords.concat(splitWords(l));
    });
    gsap.set(heroItems, { opacity: 0, y: 26 });
    if (heroWords.length) gsap.set(heroWords, { opacity: 0, yPercent: 115 });
    gsap.set('.hero__media', { opacity: 0, scale: 1.09 });
    gsap.set('.hero__side', { opacity: 0 });

    var played = false;
    function playHeroIntro() {
      if (played) return;
      played = true;
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to('.hero__media', { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0)
        .to(heroWords, { opacity: 1, yPercent: 0, duration: 1.05, stagger: 0.09 }, 0.15)
        .to(heroItems, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.45)
        .to('.hero__side', { opacity: 0.75, duration: 1.2 }, 0.85);
      ST.refresh();
    }
    var waited = 0;
    (function waitIntro() {
      if (!document.getElementById('intro')) { playHeroIntro(); return; }
      waited += 150;
      if (waited > 6500) { playHeroIntro(); return; }
      window.setTimeout(waitIntro, 150);
    })();

    /* герой: влёт внутрь 3D-квартиры и раскрытие всей планировки */
    hero.style.height = '220vh';
    gsap.set('.plan', { autoAlpha: 0 });
    gsap.set('.plan__img', { scale: 1.5 });
    gsap.set('.plan__head > *', { opacity: 0, y: 24 });
    gsap.set('.plan__label', { opacity: 0, scale: 0.55, y: 12 });
    gsap.set('.plan__hint', { opacity: 0 });

    var fly = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        invalidateOnRefresh: true
      }
    });
    fly.to('.hero__inner', { yPercent: -12, opacity: 0, duration: 0.32, ease: 'power1.in' }, 0)
       .to('.hero__foot, .hero__side', { opacity: 0, duration: 0.18 }, 0)
       .to('.hero__veil', { opacity: 0, duration: 0.3 }, 0.08)
       .to('.hero__media', { scale: 3.1, duration: 0.78, ease: 'power2.in' }, 0.1)
       .to('.hero__media', { opacity: 0, duration: 0.12 }, 0.74)
       .set('.plan', { autoAlpha: 1 }, 0.74)
       .to('.plan__img', { scale: 1, duration: 0.42, ease: 'power2.out' }, 0.74)
       .to('.plan__head > *', { opacity: 1, y: 0, duration: 0.2, stagger: 0.05, ease: 'power3.out' }, 0.86)
       .to('.plan__label', { opacity: 1, scale: 1, y: 0, duration: 0.18, stagger: 0.035, ease: 'back.out(1.8)' }, 0.88)
       .to('.plan__hint', { opacity: 1, duration: 0.15 }, 0.96);
  }

  /* ---------- заголовки инфо-секций: появление по словам ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.sec-head h2'), function (h) {
    var words = splitWords(h);
    if (!words.length) return;
    gsap.set(words, { opacity: 0, yPercent: 70 });
    gsap.to(words, {
      opacity: 1, yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: h, start: 'top 86%', once: true }
    });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  window.addEventListener('load', function () { ST.refresh(); });
})();
