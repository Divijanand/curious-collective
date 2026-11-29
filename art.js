/* Placeholder and final art loader. Looks up art/manifest.json once and only requests files listed there,
   so a missing image never causes a failed request. With no art, the site looks exactly as it does today. */
window.CCArt = (function () {
  "use strict";
  var base = (function () { var s = document.currentScript; return s ? s.src.replace(/[^\/]*$/, "") : ""; })();
  var files = {}, ready = false, waiting = [];
  var TOKENS = ["disc", "block", "peak", "gem"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function lookup(dir, stem, exts) {
    for (var i = 0; i < exts.length; i++) { var p = dir + "/" + stem + "." + exts[i]; if (files[p]) return base + "art/" + p; }
    return null;
  }
  /* Repeated squares share one illustration: every Fog Card uses square 2, every Town Hall uses square 10. */
  function canon(n, SQ) {
    if (!SQ || !SQ[n]) return n;
    return SQ[n].type === "chance" ? 2 : SQ[n].type === "community" ? 10 : n;
  }
  function tile(n, SQ) { return lookup("tiles", "tile-" + pad(canon(n, SQ)), ["svg", "png", "webp"]); }
  function card(n, SQ) { return lookup("cards", "card-" + pad(canon(n, SQ)), ["webp", "png", "svg"]); }

  function globals() {
    var root = document.documentElement;
    TOKENS.forEach(function (t) {
      var u = lookup("tokens", "token-" + t, ["svg", "png"]);
      if (u) { root.style.setProperty("--tok-" + t, 'url("' + u + '")'); root.classList.add("art-token-" + t); }
    });
    var hero = lookup("hero", "hero-arch", ["webp", "png", "jpg", "svg"]), arch = document.querySelector(".arch");
    if (hero && arch) { arch.style.backgroundImage = 'url("' + hero + '")'; arch.classList.add("has-art"); arch.removeAttribute("role"); arch.removeAttribute("aria-label"); arch.setAttribute("aria-hidden", "true"); }
  }

  fetch(base + "art/manifest.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : { files: [] }; })
    .catch(function () { return { files: [] }; })
    .then(function (m) {
      (m.files || []).forEach(function (f) { files[f] = 1; });
      ready = true; globals();
      waiting.splice(0).forEach(function (fn) { fn(); });
    });

  return {
    tile: tile, card: card,
    whenReady: function (fn) { if (ready) fn(); else waiting.push(fn); },
    isReady: function () { return ready; }
  };
})();
