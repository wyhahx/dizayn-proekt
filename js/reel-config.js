/* «Квартира 68 м²» — конфиг scroll-истории.
   Тексты и картинки лежат в index.html, здесь — только параметры движения. */
window.REEL_CONFIG = {
  scenes: ['bedroom', 'kitchen', 'hall', 'kids', 'bath', 'sanitary'],

  motion: {
    // вход сцены: фото приближается и проявляется
    inScaleFrom: 1.12,
    inScaleTo: 1.0,
    // уход сцены: фото продолжает медленный наезд
    outScaleTo: 1.06,
    crossfade: true,
    // сдвиг кадра по горизонтали (pan), px на сцену
    pan: 26,
    scrub: 0.7,
    ease: 'none'
  },

  // упрощённый мобильный режим: те же сцены, но без pan
  mobile: { pan: 0, scrub: 0.5 },

  // статичный режим (prefers-reduced-motion): все сцены друг под другом
  reduceQuery: '(prefers-reduced-motion: reduce)'
};
