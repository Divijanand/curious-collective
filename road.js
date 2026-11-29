/* A scrapbook road that winds around the page's sections, with a little cable car that rides it to wherever
   your mouse is, past stop signs, crosswalks and San Francisco cutouts (road-art.js).
   Purely decorative: it never takes clicks, is hidden from screen readers, and cutouts only go in empty space.
   On touch screens the car follows your scrolling. Under reduced motion everything stays still. */
(function () {
  "use strict";
  var main = document.getElementById("main"), foot = document.querySelector(".foot"), ART = window.ROAD_ART;
  if (!main || !ART) return;
  var NS = "http://www.w3.org/2000/svg";
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Speeds in pixels per second. Crossings are slow so you can watch the car ride them. */
  var SPEED_ACROSS = 210, SPEED_DOWN = 780, STOP_PAUSE = 0.45;

  if (!document.querySelector("link[data-road-font]")) {
    var font = document.createElement("link"); font.rel = "stylesheet"; font.setAttribute("data-road-font", "1");
    font.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap"; document.head.appendChild(font);
  }

  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "road"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
  svg.innerHTML = '<path class="road-line" fill="none"/><g class="road-walks"></g><g class="road-stickers"></g>' +
    '<g class="road-car"><g class="car-tilt"><g class="car-bob">' + ART.car + "</g></g></g>";
  document.body.appendChild(svg);
  var line = svg.querySelector(".road-line"), walks = svg.querySelector(".road-walks"), layer = svg.querySelector(".road-stickers"),
      car = svg.querySelector(".road-car"), tilt = svg.querySelector(".car-tilt"), bob = svg.querySelector(".car-bob");

  var pts = [], len = [], total = 0, marks = [], narrow = false, order = pageOffset();
  var s = 0, goal = 0, v = 0, facing = 1, raf = null, mouse = null, last = 0, waitLeft = 0;

  function pageOffset() { var n = 0, p = location.pathname; for (var i = 0; i < p.length; i++) n += p.charCodeAt(i); return n % ART.items.length; }
  function add(x, y) {
    var prev = pts[pts.length - 1];
    if (prev) { var d = Math.hypot(x - prev[0], y - prev[1]); if (d < 0.5) return; total += d; }
    pts.push([x, y]); len.push(total);
  }

  /* ---------- the road itself ---------- */
  function build() {
    svg.style.height = "0px";                                   // measure the page without the overlay
    var W = document.documentElement.clientWidth;
    narrow = W < 760;
    var left = Infinity, right = -Infinity;                     // keep clear of the widest content column on the page
    [].forEach.call(main.querySelectorAll(".wrap"), function (w) {
      var r = w.getBoundingClientRect(), cs = getComputedStyle(w);
      if (!r.width) return;
      left = Math.min(left, r.left + parseFloat(cs.paddingLeft)); right = Math.max(right, r.right - parseFloat(cs.paddingRight));
    });
    if (left === Infinity) { left = 24; right = W - 24; }
    var xl = narrow ? 8 : Math.max(16, left - 34), xr = narrow ? W - 8 : Math.min(W - 16, right + 34);
    var amp = narrow ? 2.5 : Math.min(10, Math.max(4, (left - 20) / 4));
    var top = main.getBoundingClientRect().top + scrollY + 18;
    var end = (foot ? foot.getBoundingClientRect().top + scrollY : main.getBoundingClientRect().bottom + scrollY) - 18;
    var seams = [];
    if (!narrow) [].forEach.call(main.children, function (el) {
      var b = el.getBoundingClientRect(), y = b.top + scrollY;
      if (b.height > 90 && y > top + 160 && y < end - 120 && (!seams.length || y - seams[seams.length - 1] > 220)) seams.push(y);
    });

    pts = []; len = []; total = 0;
    var side = 0, y = top, crossings = [];
    function down(to) { var x = side ? xr : xl; for (; y < to; y += 7) add(x + Math.sin(y / 34) * amp, y); }
    seams.forEach(function (seam) {
      down(seam - 14);
      var a = (side ? xr : xl) + Math.sin(y / 34) * amp, b = side ? xl : xr, span = b - a, dir = span > 0 ? 1 : -1;
      var steps = Math.max(30, Math.round(Math.abs(span) / 7)), loopAt = Math.round(steps * 0.56), R = 13, from = pts.length;
      for (var i = 0; i <= steps; i++) {
        var t = i / steps, x = a + span * t;
        var wy = seam - 9 + Math.sin(t * Math.PI * Math.max(2, Math.round(Math.abs(span) / 150))) * 7;
        add(x, wy);
        if (i === loopAt) for (var k = 1; k <= 28; k++) {
          var th = (k / 28) * Math.PI * 2;
          add(x + dir * Math.sin(th) * R, wy - (1 - Math.cos(th)) * R);
        }
      }
      crossings.push([from, pts.length - 1]);
      side = 1 - side; y = seam + 6;
    });
    down(end);

    var d = "";
    for (var j = 0; j < pts.length; j++) d += (j ? "L" : "M") + pts[j][0].toFixed(1) + " " + pts[j][1].toFixed(1);
    line.setAttribute("d", d);
    svg.setAttribute("width", W); svg.style.width = W + "px"; svg.style.height = Math.ceil(end + 30) + "px";

    decorate(W, top, end, crossings);
    s = Math.min(s, total); goal = Math.min(goal, total);
    retarget(); draw();
  }

  /* ---------- crosswalks and cutouts ---------- */
  function obstacles() {
    var boxes = [], sx = scrollX, sy = scrollY;
    function push(r, pad) { if (r.width > 2 && r.height > 2) boxes.push([r.left + sx - pad, r.top + sy - pad, r.right + sx + pad, r.bottom + sy + pad]); }
    var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), n, range = document.createRange();
    while ((n = walker.nextNode())) {
      var el = n.parentElement;
      if (!n.textContent.trim() || !el.offsetParent || el.closest(".sr,[hidden]")) continue;
      range.selectNodeContents(n);
      [].forEach.call(range.getClientRects(), function (r) { push(r, 10); });
    }
    [].forEach.call(main.querySelectorAll("img,svg,button,input,select,textarea,.btn,.chip,.arch,.mini,.board,.wall,.mcard,.pv-result,.peek,.callout,.qresult,.path,.plot,.entry h3,.pathpanel,.mediatools,.filters,.today .tr,.flag,.loop"), function (el) {
      if (el.offsetParent || el.tagName === "svg") push(el.getBoundingClientRect(), 10);
    });
    return boxes;
  }
  function decorate(W, top, end, crossings) {
    walks.innerHTML = ""; layer.innerHTML = ""; marks = [];
    var boxes = obstacles(), taken = [];

    /* crosswalk stripes painted across the road */
    function crosswalk(i) {
      var a = pts[i - 3], b = pts[i + 3]; if (!a || !b) return;
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, g = "";
      for (var k = -2; k <= 2; k++) g += '<rect x="' + (k * 6 - 1.6) + '" y="-8" width="3.2" height="16" rx="1"/>';
      walks.insertAdjacentHTML("beforeend", '<g transform="translate(' + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + ") rotate(" + ang.toFixed(1) + ')">' + g + "</g>");
    }
    crossings.forEach(function (c) { crosswalk(Math.round(c[0] + (c[1] - c[0]) * 0.3)); });
    for (var q = 50; q < pts.length - 10; q += 150) crosswalk(q);

    function free(x0, y0, x1, y1) {
      if (x0 < 2 || x1 > W - 2 || y0 < top - 6 || y1 > end + 22) return false;
      var i;
      for (i = 0; i < boxes.length; i++) { var o = boxes[i]; if (x0 < o[2] && x1 > o[0] && y0 < o[3] && y1 > o[1]) return false; }
      for (i = 0; i < taken.length; i++) { var t = taken[i]; if (x0 < t[2] + 24 && x1 > t[0] - 24 && y0 < t[3] + 36 && y1 > t[1] - 36) return false; }
      for (i = 0; i < pts.length; i += 2) { var p = pts[i]; if (p[0] > x0 - 5 && p[0] < x1 + 5 && p[1] > y0 - 5 && p[1] < y1 + 5) return false; }
      return true;
    }

    /* Walk down the road; beside each spot, try the next cutout at a few sizes and offsets. */
    var next = order, gapY = narrow ? 420 : 150, scales = narrow ? [0.62, 0.5] : [1, 0.82, 0.66, 0.52], lastS = -1e9, flip = 1;
    for (var i = 4; i < pts.length; i += 6) {
      if (len[i] - lastS < gapY) continue;
      var placed = false;
      for (var tries = 0; tries < 4 && !placed; tries++) {
        var item = ART.items[(next + tries) % ART.items.length];
        for (var si = 0; si < scales.length && !placed; si++) {
          var w = item.w * scales[si], h = item.h * scales[si];
          var spots = [[-w - 14, -h / 2], [14, -h / 2], [-w / 2, 14], [-w / 2, -h - 18], [50, -h / 2], [-w - 56, -h / 2], [130, -h / 2], [-w - 140, -h / 2]];
          if (flip < 0) spots = [spots[1], spots[0], spots[3], spots[2], spots[4], spots[5], spots[6], spots[7]];
          for (var k = 0; k < spots.length && !placed; k++) {
            var x = pts[i][0] + spots[k][0], yy = pts[i][1] + spots[k][1];
            if (!free(x, yy, x + w, yy + h)) continue;
            var angle = ((layer.childNodes.length * 37) % 13) - 6;   // pasted in slightly crooked, the same every time
            layer.insertAdjacentHTML("beforeend", '<g class="cut" data-name="' + item.name + '" transform="translate(' + x.toFixed(1) + " " + yy.toFixed(1) + ") rotate(" + angle + " " + (w / 2).toFixed(1) + " " + (h / 2).toFixed(1) + ") scale(" + scales[si] + ')"><g class="cut-in">' + item.svg + "</g></g>");
            taken.push([x, yy, x + w, yy + h]);
            marks.push({ at: len[i], el: layer.lastChild.firstChild, stop: !!item.stop });
            placed = true; lastS = len[i]; next = (next + tries + 1) % ART.items.length; flip = -flip;
          }
        }
      }
    }
    marks.sort(function (a, b) { return a.at - b.at; });
  }

  /* ---------- the ride ---------- */
  function nearest(x, y) {
    var best = 0, bd = Infinity;
    for (var i = 0; i < pts.length; i++) {
      var dx = pts[i][0] - x, dy = (pts[i][1] - y) * 1.6;
      var q = dx * dx + dy * dy;
      if (q < bd) { bd = q; best = i; }
    }
    return len[best] || 0;
  }
  function at(dist) {
    var lo = 0, hi = len.length - 1;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (len[mid] < dist) lo = mid + 1; else hi = mid; }
    var i = Math.max(1, lo), a = pts[i - 1], b = pts[i] || a, seg = len[i] - len[i - 1] || 1;
    var t = Math.max(0, Math.min(1, (dist - len[i - 1]) / seg));
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dy: b[1] - a[1] };
  }
  /* is the stretch around this point running sideways? (looks a little ahead, so loops count as part of a crossing) */
  function sideways(dist) { var a = at(Math.max(0, dist - 45)), b = at(Math.min(total, dist + 45)); return Math.abs(b.y - a.y) < 55; }

  function draw() {
    if (!pts.length) return;
    var p = at(s), across = sideways(s), lean = 0;
    if (across && Math.abs(p.dx) > 0.5) { if (v > 8) facing = p.dx * (goal >= s ? 1 : -1) >= 0 ? 1 : -1; lean = Math.max(-12, Math.min(12, Math.atan2(p.dy, Math.abs(p.dx)) * 180 / Math.PI * 0.6)); }
    car.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + (p.y - 6).toFixed(1) + ")" + (narrow ? " scale(.55)" : ""));
    tilt.setAttribute("transform", "scale(" + facing + " 1) rotate(" + lean.toFixed(1) + ")");
  }
  function ring(el) { el.classList.remove("ring"); void el.getBoundingClientRect(); el.classList.add("ring"); }

  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (waitLeft > 0) { waitLeft -= dt; v = 0; draw(); raf = requestAnimationFrame(tick); return; }
    var gap = goal - s, dist = Math.abs(gap);
    if (dist < 0.8) { s = goal; v = 0; draw(); bob.classList.remove("moving"); raf = null; return; }   // parked: nothing keeps running
    var limit = sideways(s) ? SPEED_ACROSS : SPEED_DOWN;
    var want = Math.min(limit, 40 + dist * 2.4);                   // slows as it arrives
    v += (want - v) * Math.min(1, dt * (want < v ? 9 : 3.2));       // pulls away gently, brakes sooner
    var move = Math.min(dist, v * dt) * (gap > 0 ? 1 : -1), from = s;
    s += move;
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      if ((from < m.at && s >= m.at) || (from > m.at && s <= m.at)) {
        ring(m.el);
        if (m.stop && Math.abs(goal - m.at) > 60) { s = m.at; waitLeft = STOP_PAUSE; v = 0; break; }
      }
    }
    draw(); raf = requestAnimationFrame(tick);
  }
  function retarget() {
    if (mq.matches || !pts.length) return;
    goal = mouse ? nearest(mouse[0] + scrollX, mouse[1] + scrollY) : nearest(0, scrollY + innerHeight * 0.45);
    /* if the car was left far off screen, bring it to just outside the view and let it ride in */
    var here = at(s).y, off = here < scrollY - 500 || here > scrollY + innerHeight + 500;
    if (off && Math.abs(goal - s) > 900) s = goal + (goal > s ? -650 : 650);
    if (Math.abs(goal - s) > 0.8 && !raf) { last = performance.now(); bob.classList.add("moving"); raf = requestAnimationFrame(tick); }
  }

  window.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; mouse = [e.clientX, e.clientY]; retarget(); }, { passive: true });
  window.addEventListener("scroll", retarget, { passive: true });
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(build, 220); }
  window.addEventListener("resize", later);
  window.addEventListener("load", later);
  if ("ResizeObserver" in window) new ResizeObserver(later).observe(main);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  build();
})();
