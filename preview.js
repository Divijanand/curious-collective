(function () {
  "use strict";
  var B = window.BOARD, SQ = B.squares, N = SQ.length;
  var root = document.getElementById("pv");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var ring = $("pvRing"), token = $("pvToken"), mini = $("pvMini"), live = $("pvLive");
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var TYPE_LABEL = { start: "Start", learn: "Learn", question: "Question", build: "Build", chance: "Chance", resource: "Resource", utility: "Feed", tax: "Toll", jail: "Lesson", community: "Community", park: "Open idea", rest: "Feedback", events: "Events", people: "People" };

  function cell(n) {
    if (n === 0) return [1, 9];
    if (n <= 7) return [1, 9 - n];
    if (n === 8) return [1, 1];
    if (n <= 15) return [n - 7, 1];
    if (n === 16) return [9, 1];
    if (n <= 23) return [9, n - 15];
    if (n === 24) return [9, 9];
    return [33 - n, 9];
  }
  var tiles = SQ.map(function (s) {
    var c = cell(s.n), li = document.createElement("li");
    li.dataset.type = s.type; li.style.gridColumn = c[0]; li.style.gridRow = c[1];
    ring.appendChild(li); return li;
  });

  try { var saved = JSON.parse(localStorage.getItem("ccBoard.v1")); token.dataset.shape = (saved && saved.token) || "disc"; } catch (e) { token.dataset.shape = "disc"; }
  var pos = 0, busy = false, userPaused = false, visible = true, timer = null;
  function place() {
    var li = tiles[pos];
    token.style.transform = "translate(" + (li.offsetLeft + li.offsetWidth * 0.5 - token.offsetWidth / 2) + "px," + (li.offsetTop + li.offsetHeight * 0.55 - token.offsetHeight / 2) + "px)";
    tiles.forEach(function (t, i) { t.dataset.on = i === pos ? "1" : "0"; });
    $("pvName").textContent = SQ[pos].name; $("pvKind").textContent = TYPE_LABEL[SQ[pos].type];
  }
  function hop() { token.classList.remove("hop"); void token.offsetWidth; token.classList.add("hop"); }
  function step() { pos = (pos + 1) % N; place(); if (!mq.matches) hop(); }

  /* Ambient walk: one slow step at a time, only while visible, unpaused and motion is allowed. */
  function shouldWalk() { return !busy && !userPaused && visible && !document.hidden && !mq.matches; }
  function tick() { if (shouldWalk()) step(); }
  function startTimer() { if (!timer) timer = setInterval(tick, 900); }
  function stopTimer() { clearInterval(timer); timer = null; }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.2 }).observe(mini);
  if (!mq.matches) startTimer();
  mq.addEventListener("change", function () { if (mq.matches) { stopTimer(); setPauseLabel(); } else if (!userPaused) startTimer(); setPauseLabel(); });

  var pause = $("pvPause");
  function setPauseLabel() {
    var moving = !userPaused && !mq.matches;
    pause.textContent = moving ? "Pause animation" : "Play animation";
    pause.setAttribute("aria-pressed", moving ? "false" : "true");
  }
  pause.addEventListener("click", function () {
    if (mq.matches) { /* reduced motion: the button plays one step at a time instead */ step(); return; }
    userPaused = !userPaused; if (!userPaused) startTimer(); setPauseLabel();
  });
  if (mq.matches) pause.textContent = "Move one square";
  else setPauseLabel();

  /* Roll */
  var PIP = function () { return 1 + Math.floor(Math.random() * 6); };
  var rollBtn = $("pvRoll"), result = $("pvResult");
  function setRoll(on) { rollBtn.setAttribute("aria-disabled", on ? "false" : "true"); }
  rollBtn.addEventListener("click", function () {
    if (busy) return;
    busy = true; setRoll(false);
    var a = PIP(), b = PIP(), total = a + b, target = (pos + total) % N;
    result.innerHTML = "<p>Rolled " + a + " and " + b + ", " + total + " in all.</p>";
    live.textContent = "Rolled " + a + " and " + b + ", " + total + " in all.";
    function done() {
      busy = false; setRoll(true);
      var s = SQ[pos];
      result.innerHTML = "<p><strong>" + s.name + "</strong> (" + TYPE_LABEL[s.type] + ")</p><p>" + s.summary + '</p><p><a href="board.html?sq=' + s.n + '">Open this square on the board</a></p>';
      live.textContent = "You landed on " + s.name + ". " + s.summary;
    }
    if (mq.matches) { pos = target; place(); done(); return; }
    (function walk() { if (pos === target) { done(); return; } step(); setTimeout(walk, 240); })();
  });

  window.addEventListener("resize", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  place();
})();
(window.CCOk = window.CCOk || {})["preview.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
