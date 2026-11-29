/* Loading states, following the charles-ux-animation timing rules:
   nothing flashes for fast loads (a state appears only after 300ms) and once shown it stays at least 500ms.
   Add ?slow=1 to any page address to preview every skeleton and busy button. */
(function () {
  "use strict";
  var SHOW_AFTER = 300, HOLD = 500;
  var demo = /[?&]slow=1\b/.test(location.search);
  var root = document.documentElement;

  /* ---------- images: shimmer in the picture's own space until it arrives ---------- */
  function watch(img) {
    if (img.dataset.watched) return; img.dataset.watched = "1";
    if (img.complete) return;
    var shownAt = 0, timer = setTimeout(function () { if (!img.complete) { img.classList.add("is-loading"); shownAt = Date.now(); } }, SHOW_AFTER);
    function done() {
      clearTimeout(timer);
      if (!shownAt) return;
      setTimeout(function () { img.classList.remove("is-loading"); img.classList.add("has-loaded"); }, Math.max(0, HOLD - (Date.now() - shownAt)));
    }
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === "IMG") watch(n);
        else if (n.querySelectorAll) [].forEach.call(n.querySelectorAll("img"), watch);
      });
    });
  }).observe(root, { childList: true, subtree: true });

  /* ---------- buttons: busy state for anything that takes time ----------
     CCBusy.run(button, action) disables repeat presses at once, keeps the button's size,
     shows a spinner only if the work takes longer than 300ms, and holds it 500ms. */
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  window.CCBusy = {
    demo: demo,
    run: function (button, action) {
      if (!button || button.dataset.busy) return Promise.resolve();
      button.dataset.busy = "1"; button.setAttribute("aria-disabled", "true");
      var shownAt = 0, timer = setTimeout(function () { shownAt = Date.now(); button.classList.add("is-busy"); button.setAttribute("aria-busy", "true"); }, SHOW_AFTER);
      function release() {
        clearTimeout(timer);
        var wait = shownAt ? Math.max(0, HOLD - (Date.now() - shownAt)) : 0;
        return sleep(wait).then(function () {
          delete button.dataset.busy; button.classList.remove("is-busy"); button.removeAttribute("aria-busy"); button.removeAttribute("aria-disabled");
        });
      }
      var work = (demo ? sleep(1400) : Promise.resolve());
      if (!demo) {                                   // nothing to wait for: act on the same frame as the press
        var result;
        try { result = action(); } catch (e) { release(); throw e; }
        return Promise.resolve(result).then(release, function (e) { return release().then(function () { throw e; }); });
      }
      return work.then(release).then(action);
    }
  };

  /* ---------- preview mode ---------- */
  if (demo) {
    root.classList.add("skel-demo");
    window.addEventListener("load", function () { setTimeout(function () { root.classList.remove("skel-demo"); }, 3500); });
  }
})();
(window.CCOk = window.CCOk || {})["loader.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
