/* Clip-path reveal: project cards unfold downward and team photos rise inside their arch, once, as you scroll to them.
   Only things that start below the screen take part, so nothing already in view moves. Without this file, or with
   reduced motion on, everything simply shows. */
(function () {
  "use strict";
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq.matches) return;

  var waiting = [];
  function add(nodes, kind) {
    [].forEach.call(nodes, function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;   // already on screen
      el.classList.add("rv", kind);
      waiting.push(el);
    });
  }
  add(document.querySelectorAll(".entries .pentry"), "rv-down");
  add(document.querySelectorAll(".team .portrait"), "rv-arch");
  if (!waiting.length) return;

  /* When the reveal ends the classes come off, so the clip never trims a focus ring or a hover effect. */
  function finish(el) { el.classList.remove("rv", "rv-down", "rv-arch", "rv-in"); el.style.transitionDelay = ""; }
  function show(el, delay) {
    el.style.transitionDelay = delay + "ms";
    el.classList.add("rv-in");
    el.addEventListener("transitionend", function end(e) {
      if (e.target !== el || e.propertyName !== "clip-path") return;
      el.removeEventListener("transitionend", end); finish(el);
    });
    setTimeout(function () { finish(el); }, delay + 900);              // in case the end event never arrives
  }

  /* Measured by hand: some browsers treat a fully clipped element as never coming into view. */
  var queued = false;
  function check() {
    queued = false;
    var line = window.innerHeight * 0.9, atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2, n = 0;
    waiting = waiting.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom <= 0) { finish(el); return false; }                    // jumped past it
      if (r.top < line || atEnd) { show(el, Math.min(n++, 5) * 70); return false; }
      return true;
    });
    if (!waiting.length) stop();
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(check); } }
  function all() { waiting.forEach(finish); waiting = []; stop(); }
  function stop() { window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("beforeprint", all);
  mq.addEventListener("change", function () { if (mq.matches) all(); });
  /* Keyboard focus inside a hidden card shows it at once. */
  document.addEventListener("focusin", function (e) {
    var card = e.target.closest(".pentry, .mcard");
    if (!card) return;
    waiting = waiting.filter(function (el) { if (el !== card && !card.contains(el)) return true; finish(el); return false; });
    if (card.classList.contains("rv")) finish(card);
  });
})();
