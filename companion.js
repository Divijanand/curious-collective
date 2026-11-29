/* Companion token: your board token and progress ring in the header of every page. Reads the board's saved state. */
(function () {
  "use strict";
  var KEY = "ccBoard.v1", DOABLE = [1, 3, 5, 9, 11, 13, 17, 19, 21, 22, 23], STAMPS = 14;
  var host = document.querySelector(".site-head .wrap");
  if (!host) return;
  var R = 15, C = 2 * Math.PI * R;
  var a = document.createElement("a");
  a.className = "companion"; a.href = "board.html#passport";
  a.innerHTML = '<span class="cring"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><circle cx="20" cy="20" r="' + R + '" class="trk"/><circle cx="20" cy="20" r="' + R + '" class="val" stroke-dasharray="0 ' + C.toFixed(1) + '" transform="rotate(-90 20 20)"/></svg><span class="ct" data-shape="disc"></span></span><span class="cn"></span>';
  host.appendChild(a);
  var last = -1;
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function update() {
    var s = read(), done = (Array.isArray(s.done) ? s.done : []).filter(function (n) { return DOABLE.indexOf(n) > -1; }).length, stamps = Object.keys(s.stamps || {}).length;
    a.querySelector(".ct").dataset.shape = s.token || "disc";
    a.querySelector(".val").setAttribute("stroke-dasharray", (C * done / DOABLE.length).toFixed(1) + " " + C.toFixed(1));
    a.querySelector(".cn").textContent = done + "/" + DOABLE.length;
    a.setAttribute("aria-label", "Your passport: " + done + " of " + DOABLE.length + " squares finished, " + stamps + " of " + STAMPS + " stamps. Open passport.");
    if (last !== -1 && done > last && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) { var t = a.querySelector(".ct"); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop"); }
    last = done;
  }
  a.addEventListener("click", function (e) { if (/board\.html$/.test(location.pathname)) { e.preventDefault(); window.dispatchEvent(new CustomEvent("cc:passport")); } });
  window.addEventListener("storage", function (e) { if (e.key === KEY) update(); });
  window.addEventListener("cc:progress", update);
  update();
})();
