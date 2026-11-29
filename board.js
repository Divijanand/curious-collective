(function () {
  "use strict";
  var B = window.BOARD, SQ = B.squares, N = SQ.length;
  var KEY = "ccBoard.v1";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var narrow = window.matchMedia("(max-width: 860px)");
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function (e) { reduced = e.matches; });
  var TYPE_LABEL = { start: "Start", learn: "Learn", question: "Question", build: "Build", chance: "Chance", resource: "Resource", utility: "Feed", tax: "Toll", jail: "Lesson", community: "Community", park: "Open idea", rest: "Feedback", events: "Events", people: "People" };
  var CORNER = { start: "Start", jail: "Visit", park: "Free", rest: "Rest" };
  var FACT_ROWS = [["level", "Level"], ["minutes", "Time"], ["know", "You should know"], ["tools", "Tools"], ["cost", "Cost"], ["field", "Good for"]];

  var $ = function (id) { return document.getElementById(id); };
  var ring = $("ring"), board = $("board"), tokenEl = $("token"), card = $("card"), cardBody = $("cardBody"), live = $("live");
  var pane = document.querySelector(".control-pane");
  var tiles = [], items = [];

  /* ---------- state ---------- */
  var state = { pos: 0, token: "disc", field: "undecided", done: [], deck: [], deckIdx: 0, concern: 0, stamps: {}, streak: { n: 0, last: "" }, cvotes: {}, cdeck: [], cidx: 0, fogDone: {}, alcDone: [] };
  function kind(v) { return Array.isArray(v) ? "array" : v === null ? "null" : typeof v; }
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) Object.keys(state).forEach(function (k) { if (kind(saved[k]) === kind(state[k])) state[k] = saved[k]; }); } catch (e) {}
  /* a square, token or field that no longer exists falls back to the start */
  if (!SQ[state.pos]) state.pos = 0;
  if (!B.tokens.some(function (t) { return t.id === state.token; })) state.token = "disc";
  if (!B.fields[state.field]) state.field = "undecided";
  state.done = state.done.filter(function (n) { return !!SQ[n]; });
  if (typeof state.streak.n !== "number") state.streak = { n: 0, last: "" };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  if (window.BoardFog) B.fog = window.BoardFog.cards;
  if (state.deck.length !== B.fog.length) { state.deck = shuffle(B.fog.map(function (_, i) { return i; })); state.deckIdx = 0; }
  function say(msg) { live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 30); }
  function isDone(n) { return state.done.indexOf(n) > -1; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- build the ring ---------- */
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
  var HOUSE = '<svg class="house" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 15 8h-2v7H3V8H1z" fill="#7E4B26"/></svg>';
  SQ.forEach(function (s) {
    var c = cell(s.n), li = document.createElement("li");
    li.style.gridColumn = c[0]; li.style.gridRow = c[1]; li.style.setProperty('--i', s.n);
    var b = document.createElement("button");
    b.type = "button"; b.className = "sq"; b.dataset.type = s.type; b.dataset.n = s.n; if (CORNER[s.type]) b.dataset.corner = CORNER[s.type];
    b.innerHTML = '<span class="strip"></span><span class="nm">' + esc(s.name) + "</span>" + HOUSE;
    b.addEventListener("click", function () { openSquare(s.n, true); });
    b.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === "Home") d = -s.n; if (e.key === "End") d = N - 1 - s.n;
      if (d === undefined) return;
      e.preventDefault(); focusTile((s.n + d + N) % N);
    });
    li.appendChild(b); ring.appendChild(li); tiles.push(b);
  });
  if (window.CCArt) window.CCArt.whenReady(function () {
    tiles.forEach(function (btn, i) {
      var u = window.CCArt.tile(i, SQ); if (!u) return;
      var img = document.createElement("img"); img.className = "ti"; img.alt = ""; img.decoding = "async"; img.src = u;
      img.addEventListener("error", function () { img.remove(); btn.classList.remove("has-art"); });
      btn.appendChild(img); btn.classList.add("has-art");
    });
  });
  function focusTile(n) { tiles.forEach(function (t, i) { t.tabIndex = i === n ? 0 : -1; }); tiles[n].focus(); }

  /* ---------- list view ---------- */
  var list = $("sqList");
  SQ.forEach(function (s) {
    var li = document.createElement("li");
    li.innerHTML = "<div></div><div><div class='meta'><span class='chip plain'>" + TYPE_LABEL[s.type] + "</span>" + (s.level ? "<span class='chip'>" + esc(s.level) + "</span>" : "") + "<span class='chip done-chip' hidden>Finished</span></div><h3>" + esc(s.name) + "</h3><p>" + esc(s.summary) + "</p></div>";
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "open"; btn.textContent = "Open card"; btn.setAttribute("aria-label", "Open " + s.name + " (square " + s.n + ")");
    btn.addEventListener("click", function () { openSquare(s.n, true); });
    li.appendChild(btn); list.appendChild(li); items.push(li);
  });
  // first child placeholder div is used for the counter ::before; remove to keep grid columns right
  items.forEach(function (li) { li.removeChild(li.firstChild); });

  /* ---------- controls ---------- */
  $("tokenPick").innerHTML = B.tokens.map(function (t) {
    return '<span><input type="radio" name="tok" id="tok-' + t.id + '" value="' + t.id + '"><label for="tok-' + t.id + '"><span class="shape ' + t.id + '"></span>' + t.label + "</label></span>";
  }).join("");
  $("fieldPick").innerHTML = Object.keys(B.fields).map(function (k) { return '<option value="' + k + '">' + B.fields[k].label + "</option>"; }).join("");
  document.querySelectorAll('input[name="tok"]').forEach(function (r) {
    r.addEventListener("change", function () { state.token = r.value; save(); render(); try { window.dispatchEvent(new CustomEvent("cc:progress")); } catch (e) {} });
  });
  $("fieldPick").addEventListener("change", function (e) { state.field = e.target.value; save(); render(); say("Suggested squares updated for " + B.fields[state.field].label + "."); });

  /* ---------- render state ---------- */
  var groups = { learn: [], question: [], build: [] };
  SQ.forEach(function (s) { if (groups[s.type]) groups[s.type].push(s.n); });
  var totalDoable = groups.learn.length + groups.question.length + groups.build.length;
  function render() {
    document.querySelectorAll('input[name="tok"]').forEach(function (r) { r.checked = r.value === state.token; });
    $("fieldPick").value = state.field;
    tokenEl.dataset.shape = state.token;
    var sug = B.fields[state.field].suggest;
    tiles.forEach(function (t, i) {
      var s = SQ[i], done = isDone(i), g = groups[s.type];
      t.dataset.done = done ? "1" : "0";
      t.dataset.hotel = g && g.every(isDone) ? "1" : "0";
      t.dataset.suggest = sug.indexOf(i) > -1 ? "1" : "0";
      t.tabIndex = i === state.pos ? 0 : -1;
      t.setAttribute("aria-label", s.name + ", " + TYPE_LABEL[s.type] + (done ? ", finished" : "") + (sug.indexOf(i) > -1 ? ", suggested for your field" : "") + (i === state.pos ? ", your token is here" : ""));
    });
    items.forEach(function (li, i) {
      li.dataset.here = i === state.pos ? "1" : "0";
      li.querySelector(".done-chip").hidden = !isDone(i);
    });
    var doneCount = state.done.filter(function (n) { return groups[SQ[n].type]; }).length;
    $("progress").textContent = "Finished " + doneCount + " of " + totalDoable + " notebooks and essays.";
    $("here").textContent = "You are on " + SQ[state.pos].name + ".";
    var st = Object.keys(state.stamps).length;
    $("stats").textContent = "Stamps: " + st + " of " + STAMPS.length + ". Streak: " + state.streak.n + " day" + (state.streak.n === 1 ? "" : "s") + ".";
  }

  /* ---------- token movement ---------- */
  function placeToken(n) {
    // offset* ignores the load-in transform on the squares, so the token lands correctly mid-animation
    var li = ring.children[n];
    var x = li.offsetLeft + li.offsetWidth * 0.62 - tokenEl.offsetWidth / 2, y = li.offsetTop + li.offsetHeight * 0.4 - tokenEl.offsetHeight / 2; // slightly up and right so names stay readable
    tokenEl.style.transform = "translate(" + x + "px," + y + "px)";
  }
  var busy = false, idleTimer;
  function wake() { tokenEl.classList.remove("idle"); clearTimeout(idleTimer); idleTimer = setTimeout(function () { tokenEl.classList.add("idle"); }, 6000); }
  function stepTo(target, done) {
    if (reduced) { state.pos = target; save(); placeToken(target); render(); done(); return; }
    busy = true; setRoll(false);
    (function step() {
      if (state.pos === target) { busy = false; setRoll(true); save(); render(); done(); return; }
      state.pos = (state.pos + 1) % N;
      placeToken(state.pos);
      tokenEl.classList.remove("hop"); void tokenEl.offsetWidth; tokenEl.classList.add("hop");
      render(); setTimeout(step, 240);
    })();
  }

  /* ---------- dice ---------- */
  var PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  var dice = [$("die1"), $("die2")];
  dice.forEach(function (d) { for (var i = 0; i < 9; i++) d.appendChild(document.createElement("i")); });
  function face(d, v) { var p = d.children; for (var i = 0; i < 9; i++) p[i].className = PIPS[v].indexOf(i) > -1 ? "on" : ""; }
  face(dice[0], 3); face(dice[1], 4);
  function rnd() { return 1 + Math.floor(Math.random() * 6); }
  var rolling = false;
  function setRoll(on) { $("roll").setAttribute("aria-disabled", on ? "false" : "true"); }
  $("roll").addEventListener("click", function () {
    if (busy || rolling) return;
    wake();
    var a = rnd(), b = rnd(), total = a + b;
    function land() {
      face(dice[0], a); face(dice[1], b);
      dice.forEach(function (d) { d.classList.remove("rolling"); d.classList.remove("settle"); void d.offsetWidth; d.classList.add("settle"); });
      var from = state.pos, target = (state.pos + total) % N;
      say("You rolled " + a + " and " + b + ", " + total + " in all. Moving to " + SQ[target].name + (from + total >= N ? ", passing Holloway Ave." : "."));
      stepTo(target, function () { fromRoll = true; setTimeout(function () { openSquare(state.pos, false); }, reduced ? 0 : 250); });
    }
    if (reduced) { land(); return; }
    rolling = true; setRoll(false);
    dice.forEach(function (d) { d.classList.add("rolling"); });
    var iv = setInterval(function () { face(dice[0], rnd()); face(dice[1], rnd()); }, 70);
    setTimeout(function () { clearInterval(iv); rolling = false; setRoll(true); land(); }, 700);
  });

  /* ---------- cards ---------- */
  function band(s, extra) {
    return '<div class="band"><span>' + TYPE_LABEL[s.type] + (extra ? " · " + esc(extra) : "") + '</span><button type="button" class="x" data-close aria-label="Close card" style="background:none;border:0;font:600 1.4rem/1 var(--sans);cursor:pointer;color:inherit">&times;</button></div>';
  }
  function facts(s) {
    var rows = FACT_ROWS.filter(function (r) { return s[r[0]]; }).map(function (r) { return "<dt>" + r[1] + "</dt><dd>" + esc(s[r[0]]) + "</dd>"; });
    return rows.length ? '<dl class="facts">' + rows.join("") + "</dl>" : "";
  }
  function linkBtn(s) { return s.link ? '<a class="btn primary" href="' + s.link + '">Visit the page</a>' : ""; }
  function focusTitle() { var h = $("cardTitle"); if (h) { h.tabIndex = -1; h.focus(); } }
  var artFor = null;
  function addCardArt() {
    var n = artFor; artFor = null;
    if (n === null || !window.CCArt) return;
    var u = window.CCArt.card(n, SQ), band = cardBody.querySelector(".band"); if (!u || !band) return;
    var img = document.createElement("img"); img.className = "cardart"; img.alt = SQ[n].artAlt || ""; img.decoding = "async"; img.src = u;
    img.addEventListener("error", function () { img.remove(); });
    band.insertAdjacentElement("afterend", img);
  }
  function show(html, type) {
    var wasOpen = card.open;
    cardBody.dataset.type = type; cardBody.className = "card";
    cardBody.innerHTML = html;
    addCardArt();
    if (wasOpen) focusTitle();
    if (!card.open) {
      var a = document.activeElement;
      returnTo = a && a !== document.body && a.getAttribute("aria-disabled") !== "true" && !card.contains(a) ? a : (fromRoll ? $("roll") : tiles[state.pos]);
      fromRoll = false;
      card.showModal();
    }
  }
  var returnTo = null, fromRoll = false;
  function closeCard() { if (card.open) card.close(); }
  card.addEventListener("click", function (e) { if (e.target === card || (e.target.closest && e.target.closest("[data-close]"))) closeCard(); });

  var SEND = { concern: "Send my concern", pitch: "Send my pitch", feedback: "Send my feedback" };
  function formCard(s, title, intro, label, doneMsg, key) {
    show(band(s) + '<h2 id="cardTitle">' + title + "</h2><p>" + intro + '</p><form id="f"><label for="ta">' + label + '</label><textarea id="ta" required maxlength="500"></textarea><p class="proto">Prototype: nothing is sent anywhere yet, and it stays on this device. Please leave out names and personal details.</p><div class="actions"><button class="btn primary" type="submit">' + SEND[key] + '</button> <button class="btn" type="button" data-close>Close</button></div></form>', s.type);
    $("f").addEventListener("submit", function (e) {
      e.preventDefault();
      window.CCBusy.run($("f").querySelector('button[type="submit"]'), function () {
      var box = $("ta"), text = box.value.trim();
      try {
        var all; try { all = JSON.parse(localStorage.getItem("ccBoard.sub") || "[]"); } catch (er) {}
        if (!Array.isArray(all)) all = [];
        if (!all.some(function (x) { return x && x.k === key && x.t === text; })) all.push({ k: key, t: text, d: Date.now() });   // sending the same words twice keeps one copy
        localStorage.setItem("ccBoard.sub", JSON.stringify(all));
      } catch (er) {
        var warn = $("saveErr");
        if (!warn) { warn = document.createElement("p"); warn.id = "saveErr"; warn.className = "error"; warn.setAttribute("role", "alert"); $("f").appendChild(warn); }
        warn.textContent = "This couldn\u2019t be saved: the browser\u2019s storage is full or blocked. Your text is still in the box. Copy it somewhere safe, then try again.";
        return;
      }
      if (window.CCDraft) window.CCDraft.clear([box]);
      cardBody.innerHTML = band(s) + '<h2 id="cardTitle">Thank you</h2><p>' + doneMsg + '</p><div class="actions"><button class="btn primary" type="button" data-close>Close</button></div>';
      focusTitle(); say("Submitted. " + doneMsg);
      });
    });
  }

  function openSquare(n, jump) {
    var s = SQ[n]; artFor = n;
    if (jump && n !== state.pos && !busy) { state.pos = n; save(); placeToken(n); render(); }
    wake();
    var ph = '<span class="badge">Placeholder content</span>';
    if (s.activity) { activityCard(s); return; }
    switch (s.type) {
      case "learn": case "build": case "question":
        var d = isDone(n);
        show(band(s, s.level || s.kind) + '<h2 id="cardTitle">' + esc(s.name) + "</h2><p>" + esc(s.summary) + "</p>" + (s.type === "question" ? '<dl class="facts"><dt>Format</dt><dd>' + esc(s.kind) + "</dd><dt>Time</dt><dd>" + esc(s.minutes) + "</dd></dl>" : facts(s)) + ph +
          '<div class="actions">' + linkBtn(s) + ' <button type="button" class="btn" id="doneBtn" aria-pressed="' + d + '">' + (d ? "Finished (undo)" : "Mark as finished") + '</button> <button type="button" class="btn" data-close>Close</button></div>', s.type);
        $("doneBtn").addEventListener("click", function () {
          var i = state.done.indexOf(n);
          if (i > -1) state.done.splice(i, 1); else state.done.push(n);
          save(); render();
          var nowDone = isDone(n);
          this.textContent = nowDone ? "Finished (undo)" : "Mark as finished"; this.setAttribute("aria-pressed", nowDone);
          say(nowDone ? s.name + " marked finished. A house now stands on the square." : s.name + " marked not finished.");
        });
        break;
      case "chance": drawFog(s); break;
      case "community":
        var c = B.concerns[state.concern % B.concerns.length];
        show(band(s) + '<h2 id="cardTitle">Town Hall</h2><blockquote class="quote">' + esc(c.text) + "</blockquote><p><strong>What we found:</strong> " + esc(c.finding) + "</p>" + ph + '<div class="actions"><button class="btn" type="button" id="nextC">Another concern</button> <button class="btn primary" type="button" id="addC">Add yours</button> <a class="btn" href="wall.html">See the whole wall</a> <button class="btn" type="button" data-close>Close</button></div>', s.type);
        $("nextC").addEventListener("click", function () { state.concern++; save(); openSquare(n, false); });
        $("addC").addEventListener("click", function () { formCard(s, "Tell us what concerns you", "A club member reads every submission before anything is shown publicly.", "Your concern about AI", "Your concern was saved on this device. In the real site it goes to a club member for review.", "concern"); });
        break;
      case "jail": alcatraz(s); break;
      case "park": formCard(s, "Golden Gate Park", "Pitch a project or essay. Rough is fine. There are no wrong answers.", "Your idea", "Your idea was saved on this device. In the real site it goes to the club.", "pitch"); break;
      case "rest": formCard(s, "Lake Merced", "Take a breath. What worked on this board, and what confused you?", "Your feedback", "Thanks. That helps us fix it before Friday.", "feedback"); break;
      case "tax": toll(s); break;
      default:
        show(band(s) + '<h2 id="cardTitle">' + esc(s.name) + "</h2><p>" + esc(s.summary) + "</p>" + ph + '<div class="actions">' + linkBtn(s) + ' <button type="button" class="btn" data-close>Close</button></div>', s.type);
    }
  }

  /* ---------- activities, stamps, passport ---------- */
  var STAMPS = [
    { key: "temp", label: "Ocean Avenue: turn the dial", sq: 1 },
    { key: "prompt", label: "Haight Street: spot the risky prompt", sq: 9 },
    { key: "missing", label: "The Mission: who is missing?", sq: 11 },
    { key: "deck", label: "Town Hall: answer a community card", sq: 10 },
    { key: "chart", label: "Sunset District: read the chart", sq: 3 },
    { key: "knn", label: "Richmond District: a model that can memorize", sq: 5 },
    { key: "both", label: "North Beach: hear both sides", sq: 13 },
    { key: "nextword", label: "Marina: the next word", sq: 17 },
    { key: "agent", label: "Presidio: build an agent", sq: 19 },
    { key: "tests", label: "Sutro Tower: test the agent", sq: 21 },
    { key: "brief", label: "Twin Peaks: plan a project", sq: 22 },
    { key: "ship", label: "Golden Gate Bridge: before you ship", sq: 23 },
    { key: "fog", label: "Fog Cards: finish five", sq: 2, noDone: true },
    { key: "alcatraz", label: "Alcatraz: clear all four cases", sq: 8, noDone: true }
  ];
  var BADGES = [
    { name: "Learner", sqs: [1, 3, 5] },
    { name: "Questioner", sqs: [9, 11, 13] },
    { name: "Builder", sqs: [17, 19, 21, 22, 23] }
  ];
  function ymd(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function bumpStreak() {
    var t = ymd(new Date()), y = ymd(new Date(Date.now() - 864e5));
    if (state.streak.last === t) return;
    state.streak.n = state.streak.last === y ? state.streak.n + 1 : 1; state.streak.last = t;
  }
  function complete(key) {
    var first = !state.stamps[key], def = STAMPS.filter(function (x) { return x.key === key; })[0];
    bumpStreak();
    if (first) {
      state.stamps[key] = ymd(new Date());
      if (def.sq !== 10 && !def.noDone && !isDone(def.sq)) state.done.push(def.sq);
    }
    save(); render();
    try { window.dispatchEvent(new CustomEvent("cc:progress")); } catch (e) {}
    var slot = cardBody.querySelector(".stamp-slot");
    if (first && slot) { slot.innerHTML = '<div class="stamp" role="status"><span aria-hidden="true">&#9733;</span> Stamp earned: ' + esc(def.label) + "</div>"; say("Stamp earned. " + def.label + "."); }
  }
  function touch() {
    bumpStreak(); save(); render();
    try { window.dispatchEvent(new CustomEvent("cc:progress")); } catch (e) {}
  }
  function fogCtx(root, card) {
    return { root: root, card: card, esc: esc, say: say, state: state, save: save, complete: complete, touch: touch, SQ: SQ,
      open: function (n) { closeCard(); state.pos = n; save(); placeToken(n); render(); setTimeout(function () { openSquare(n, false); }, 100); },
      travel: function (n) { goTo(n); } };
  }
  function activityCard(s) {
    var isDeck = s.activity === "deck";
    show(band(s, isDeck ? "Community deck" : "Activity") + '<h2 id="cardTitle">' + esc(isDeck ? "Town Hall: what do you think?" : s.name) + '</h2><div class="stamp-slot"></div><div id="act"></div><div class="actions">' + (s.link && !isDeck ? '<a class="btn" href="' + s.link + '">Open the full ' + (s.type === "learn" ? "notebook" : "essay") + "</a> " : "") + '<button type="button" class="btn" data-close>Close</button></div>', s.type);
    var root = $("act");
    window.BoardActivities[s.activity]({ root: root, esc: esc, say: say, state: state, save: save, complete: complete, BOARD: B, again: function () { openSquare(s.n, false); } });
    var def = STAMPS.filter(function (x) { return x.sq === s.n; })[0];
    if (def && state.stamps[def.key]) { var slot = cardBody.querySelector(".stamp-slot"); slot.innerHTML = '<div class="stamp done"><span aria-hidden="true">&#9733;</span> Stamp earned</div>'; }
  }
  function nextSquare() {
    var pool = B.fields[state.field].suggest.concat([1, 9, 11, 3, 13, 5, 17, 19, 21, 22, 23]);
    for (var i = 0; i < pool.length; i++) if (!isDone(pool[i])) return pool[i];
    return 16;
  }
  function goTo(n) {
    closeCard();
    if (n === state.pos) { setTimeout(function () { openSquare(n, false); }, 80); return; }
    stepTo(n, function () { setTimeout(function () { openSquare(state.pos, false); }, reduced ? 0 : 250); });
  }
  function passport() {
    var s0 = { type: "start" }, n = nextSquare(), g = function (t) { var a = groups[t]; return a.filter(isDone).length + " of " + a.length; };
    show(band(s0, "Passport") + '<h2 id="cardTitle">Your passport</h2><p class="streakline"><strong>Streak:</strong> ' + state.streak.n + " day" + (state.streak.n === 1 ? "" : "s") + (state.streak.n ? ". Come back tomorrow to keep it going." : ". Finish an activity to start one.") + '</p><ul class="stamps" role="list">' +
      STAMPS.map(function (x) { var has = !!state.stamps[x.key]; return '<li data-has="' + has + '"><span aria-hidden="true">' + (has ? "&#9733;" : "&#9734;") + "</span> " + esc(x.label) + '<span class="sr">, ' + (has ? "stamped" : "not yet") + "</span></li>"; }).join("") +
      '</ul><p class="streakline"><strong>Fog Cards finished:</strong> ' + Object.keys(state.fogDone || {}).length + ' of ' + B.fog.length + '. <strong>Alcatraz cases cleared:</strong> ' + (state.alcDone || []).length + ' of 4.</p><dl class="facts"><dt>Learn</dt><dd>' + g("learn") + "</dd><dt>Question</dt><dd>" + g("question") + "</dd><dt>Build</dt><dd>" + g("build") + '</dd></dl><p class="badges">' + BADGES.map(function (x) { var ok = x.sqs.every(isDone); return '<span class="badge2" data-ok="' + ok + '">' + x.name + (ok ? " (earned)" : " (" + x.sqs.filter(isDone).length + " of " + x.sqs.length + ")") + '</span>'; }).join(' ') + '</p><p>Next suggestion: <strong>' + esc(SQ[n].name) + '</strong></p><div class="actions"><button type="button" class="btn primary" id="goNext">Take me there</button> <button type="button" class="btn" data-close>Close</button></div>', "start");
    $("goNext").addEventListener("click", function () { goTo(n); });
  }
  $("suggest").addEventListener("click", function () { var n = nextSquare(); say("Suggested next: " + SQ[n].name + "."); goTo(n); });
  $("passport").addEventListener("click", passport);
  window.addEventListener("cc:passport", passport);

  function drawFog(s) {
    if (state.deckIdx >= state.deck.length) { state.deck = shuffle(state.deck); state.deckIdx = 0; }
    var f = B.fog[state.deck[state.deckIdx++]]; save();
    show(band(s, f.kind) + '<h2 id="cardTitle">Fog Card</h2><div class="stamp-slot"></div><div id="act"></div><div class="actions"><button type="button" class="btn" data-close>Close card</button></div>', "chance");
    window.BoardFog.fog(fogCtx($("act"), f));
  }

  function alcatraz(s) {
    show(band(s, "Hallucination lab") + '<h2 id="cardTitle">Alcatraz</h2><div class="stamp-slot"></div><div id="act"></div>', "jail");
    window.BoardFog.alcatraz(fogCtx($("act"), null));
  }

  function toll(s) {
    show(band(s) + '<h2 id="cardTitle">Bridge Toll: the token tax</h2><p>Language models read and write in tokens, small chunks of text. A page of writing is roughly 700 tokens, and longer conversations cost more to run. Type a sentence to see a rough count.</p><label for="tk">Your sentence</label><textarea id="tk" maxlength="500"></textarea><p id="tkOut" aria-live="polite"><strong>About 0 tokens.</strong></p><p class="proto">A rough estimate from word count. A real tokenizer will give a different number.</p><div class="actions"><button type="button" class="btn" data-close>Close</button></div>', "tax");
    $("tk").addEventListener("input", function (e) {
      var w = e.target.value.trim().split(/\s+/).filter(Boolean).length, t = Math.round(w * 1.3);
      $("tkOut").innerHTML = "<strong>About " + t + " token" + (t === 1 ? "" : "s") + ".</strong>";
    });
  }

  card.addEventListener("close", function () {
    wake();
    if (returnTo && document.body.contains(returnTo) && returnTo.offsetParent !== null) returnTo.focus();
  });

  /* ---------- view switch and layout ---------- */
  var chosen = "board";
  function applyView() {
    var view = narrow.matches ? "list" : chosen;
    $("boardView").hidden = view !== "board"; $("listView").hidden = view !== "list";
    (view === "board" ? $("centerPanel") : $("listControls")).appendChild(pane);
    $("vBoard").setAttribute("aria-pressed", chosen === "board"); $("vList").setAttribute("aria-pressed", chosen === "list");
    if (view === "board") requestAnimationFrame(function () { placeToken(state.pos); });
  }
  $("vBoard").addEventListener("click", function () { chosen = "board"; applyView(); });
  $("vList").addEventListener("click", function () { chosen = "list"; applyView(); });
  narrow.addEventListener("change", applyView);
  window.addEventListener("resize", function () { placeToken(state.pos); });

  render(); applyView(); wake();
  // Arriving from the homepage preview: ?sq=12 lands the token on that square and opens its card.
  var m = /[?&]sq=(\d+)/.exec(location.search);
  if (m && SQ[+m[1]]) { state.pos = +m[1]; save(); render(); requestAnimationFrame(function () { placeToken(state.pos); }); setTimeout(function () { openSquare(state.pos, false); }, 600); }
  if (location.hash === "#passport") setTimeout(passport, 500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeToken(state.pos); });
})();
(window.CCOk = window.CCOk || {})["board.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
