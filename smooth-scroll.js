// Smooth, slightly slowed page scroll (Lenis). Skips when reduced-motion.
(function () {
  if (typeof Lenis === 'undefined') return;

  var BASE_DURATION = 1.0;
  var REVERSE_DURATION = 0.88;
  // On direction change, keep this fraction of leftover travel (lower = snappier reverse).
  var REVERSE_KEEP = 0.55;
  var lastSign = 0;

  var lenis = new Lenis({
    duration: BASE_DURATION,
    easing: function (t) {
      return Math.min(1, 1.001 - Math.pow(2, -10 * t));
    },
    smoothWheel: true,
    wheelMultiplier: 1,
    syncTouch: false,
    autoRaf: true,
    respectReducedMotion: true,
  });

  // Same-direction coast stays as-is; reverse sheds a bit of opposing momentum.
  lenis.on('virtual-scroll', function (data) {
    var dy = data.deltaY;
    var sign = dy === 0 ? 0 : dy > 0 ? 1 : -1;
    if (sign && lastSign && sign !== lastSign) {
      var a = lenis.animatedScroll;
      var t = lenis.targetScroll;
      lenis.targetScroll = a + (t - a) * REVERSE_KEEP;
      lenis.options.duration = REVERSE_DURATION;
    } else {
      lenis.options.duration = BASE_DURATION;
    }
    if (sign) lastSign = sign;
  });

  window.__lenis = lenis;
})();
