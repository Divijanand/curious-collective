(function () {
  "use strict";
  var KEY = "ccWall.v1";
  var KIND = { worry: "Worry", hope: "Hope", question: "Question" };
  var STATUS = { new: "Not yet investigated", looking: "We are looking into it", answered: "Answered" };
  var NOTE_W = 250, ROW_H = 250;

  /* Placeholder notes. Real ones arrive only after a club member approves them. */
  var SEEDS = [
    { id: "s1", kind: "worry", text: "If I use AI for my essays, how will I know it is still my own thinking?", status: "looking", votes: 14, find: "Placeholder finding. We will say how we looked into this, what we learned, and what we changed." },
    { id: "s2", kind: "hope", text: "I hope it can help me understand lecture material I missed, without just giving answers.", status: "new", votes: 9 },
    { id: "s3", kind: "question", text: "Who decides what a model is allowed to say, and can I see the rules?", status: "answered", votes: 21, find: "Placeholder finding. A plain-language answer with sources will appear here." },
    { id: "s4", kind: "worry", text: "Will employers expect AI skills nobody has taught me?", status: "new", votes: 12 },
    { id: "s5", kind: "question", text: "How can I tell when an AI answer is made up?", status: "answered", votes: 17, find: "Placeholder finding. Our Alcatraz lesson on the board is the starting point." },
    { id: "s6", kind: "hope", text: "I would love a place to ask AI questions without feeling behind.", status: "new", votes: 6 },
    { id: "s7", kind: "worry", text: "I am not sure my data is safe when I paste class work into a chatbot.", status: "looking", votes: 11, find: "Placeholder finding. We are collecting the actual privacy policies to compare." },
    { id: "s8", kind: "question", text: "Does using AI count as cheating in my major?", status: "new", votes: 25 }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var wall = $("wall"), live = $("count");
  var state = { mine: [], votes: [], pos: {}, z: 10 };
  try {
    var sv = JSON.parse(localStorage.getItem(KEY)) || {};
    if (Array.isArray(sv.mine)) state.mine = sv.mine.filter(function (m) { return m && typeof m.id === "string" && typeof m.text === "string" && KIND[m.kind]; });
    if (Array.isArray(sv.votes)) state.votes = sv.votes;
    if (sv.pos && typeof sv.pos === "object") state.pos = sv.pos;
    if (typeof sv.z === "number") state.z = sv.z;
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; } }
  function say(m) { live.textContent = ""; setTimeout(function () { live.textContent = m; }, 30); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  var wide = window.matchMedia("(min-width: 861px)"), filter = "all", order = [];
  function notes() {
    var list = SEEDS.slice();
    state.mine.forEach(function (m) {
      if (m.status === "approved") list.push({ id: m.id, kind: m.kind, text: m.text, name: m.name, status: "new", votes: 0 });
      else if (m.status === "pending") list.push({ id: m.id, kind: m.kind, text: m.text, name: m.name, status: "new", votes: 0, pending: true });
    });
    return list;
  }

  /* ---------- render ---------- */
  function render() {
    var list = notes(); order = list.map(function (n) { return n.id; });
    wall.innerHTML = "";
    list.forEach(function (n, i) {
      var voted = state.votes.indexOf(n.id) > -1;
      var el = document.createElement("article");
      el.className = "n"; el.dataset.id = n.id; el.dataset.kind = n.kind; el.dataset.status = n.status; el.tabIndex = 0;
      if (n.pending) el.dataset.pending = "1";
      el.style.setProperty("--r", (((hash(n.id) % 5) - 2) * 0.8) + "deg"); el.style.setProperty("--i", i);
      var by = n.name ? "From " + esc(n.name) : "From a student";
      el.setAttribute("aria-label", KIND[n.kind] + ": " + n.text);
      el.innerHTML = '<span class="pin" aria-hidden="true"></span><p class="kind">' + KIND[n.kind] + '</p><p class="txt">' + esc(n.text) + '</p><p class="by">' + by + "</p>" +
        (n.pending ? '<p class="wait">Waiting for review. Only you can see this.</p>' :
          '<div class="nfoot"><button type="button" class="me" aria-pressed="' + voted + '" aria-label="Me too, ' + (n.votes + (voted ? 1 : 0)) + ' so far">Me too · ' + (n.votes + (voted ? 1 : 0)) + '</button><span class="st ' + n.status + '">' + STATUS[n.status] + "</span></div>" +
          (n.find ? "<details><summary>What we found</summary><p>" + esc(n.find) + "</p></details>" : ""));
      wall.appendChild(el);
    });
    applyFilter(); layout(); renderQueue();
  }

  function applyFilter(announce) {
    var shown = 0;
    wall.querySelectorAll(".n").forEach(function (el) {
      var ok = filter === "all" || (filter === "answered" ? el.dataset.status === "answered" : el.dataset.kind === filter);
      el.hidden = !ok; if (ok) shown++;
    });
    if (announce) say("Showing " + shown + " note" + (shown === 1 ? "" : "s") + ".");
  }

  /* ---------- layout (free board on wide screens, a stack on narrow ones) ---------- */
  function layout() {
    var free = wide.matches; wall.classList.toggle("free", free);
    wall.querySelectorAll(".n").forEach(function (el) { el.style.left = el.style.top = ""; });
    if (!free) { wall.style.minHeight = ""; return; }
    var W = wall.clientWidth, usable = W - 32 - NOTE_W, cols = Math.max(1, Math.floor((W - 32) / (NOTE_W + 24)));
    var rows = Math.ceil(order.length / cols), rowH = 250;
    wall.querySelectorAll(".n").forEach(function (el) { rowH = Math.max(rowH, el.offsetHeight + 34); });
    wall.style.minHeight = Math.max(640, rows * rowH + 60) + "px";
    wall.querySelectorAll(".n").forEach(function (el) {
      var id = el.dataset.id, i = order.indexOf(id), p = state.pos[id], x, y;
      if (p) { x = p[0] * Math.max(usable, 0); y = p[1]; }
      else { var c = i % cols; x = 16 + (cols === 1 ? 0 : c * usable / (cols - 1)); y = 28 + Math.floor(i / cols) * rowH + (c % 2) * 20; }
      el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px";
    });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function savePos(el) {
    var usable = Math.max(wall.clientWidth - 32 - NOTE_W, 1);
    state.pos[el.dataset.id] = [clamp(parseFloat(el.style.left) / usable, 0, 1), parseFloat(el.style.top)]; save();
  }
  function bump(el) { state.z++; el.style.zIndex = state.z; }

  /* ---------- drag and keyboard move ---------- */
  var drag = null;
  wall.addEventListener("pointerdown", function (e) {
    if (!wall.classList.contains("free") || e.button !== 0) return;
    var el = e.target.closest(".n");
    if (!el || e.target.closest("button, summary, details, input, a")) return;
    drag = { el: el, dx: e.clientX - el.offsetLeft - wall.getBoundingClientRect().left, dy: e.clientY - el.offsetTop - wall.getBoundingClientRect().top };
    el.setPointerCapture(e.pointerId); el.classList.add("drag"); bump(el);
  });
  wall.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var r = wall.getBoundingClientRect();
    drag.el.style.left = clamp(e.clientX - r.left - drag.dx, 0, wall.clientWidth - NOTE_W) + "px";
    drag.el.style.top = clamp(e.clientY - r.top - drag.dy, 0, wall.clientHeight - 80) + "px";
  });
  function endDrag() { if (!drag) return; drag.el.classList.remove("drag"); savePos(drag.el); drag = null; }
  wall.addEventListener("pointerup", endDrag); wall.addEventListener("pointercancel", endDrag);

  wall.addEventListener("keydown", function (e) {
    var el = e.target; if (!el.classList || !el.classList.contains("n") || !wall.classList.contains("free")) return;
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
    e.preventDefault(); var step = e.shiftKey ? 60 : 20;
    el.style.left = clamp(el.offsetLeft + d[0] * step, 0, wall.clientWidth - NOTE_W) + "px";
    el.style.top = clamp(el.offsetTop + d[1] * step, 0, wall.clientHeight - 80) + "px";
    bump(el); savePos(el);
  });

  /* ---------- votes ---------- */
  wall.addEventListener("click", function (e) {
    var b = e.target.closest(".me"); if (!b) return;
    var id = b.closest(".n").dataset.id, i = state.votes.indexOf(id);
    if (i > -1) state.votes.splice(i, 1); else state.votes.push(id);
    save();
    var n = notes().filter(function (x) { return x.id === id; })[0], v = state.votes.indexOf(id) > -1, c = n.votes + (v ? 1 : 0);
    b.setAttribute("aria-pressed", v); b.textContent = "Me too · " + c; b.setAttribute("aria-label", "Me too, " + c + " so far");
    say(v ? "Counted. " + c + " people say me too." : "Removed. " + c + " people say me too.");
  });

  /* ---------- filters ---------- */
  $("filters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    filter = b.dataset.f;
    $("filters").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    applyFilter(true);
  });

  /* ---------- form ---------- */
  var form = $("form"), text = $("text"), err = $("err");
  text.addEventListener("input", function () { $("left").textContent = 280 - text.value.length; });
  $("showName").addEventListener("change", function () { $("nameField").hidden = !this.checked; if (this.checked) $("name").focus(); });
  function fail(msg, field) { err.textContent = msg; err.hidden = false; field.setAttribute("aria-invalid", "true"); field.focus(); }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); err.hidden = true; text.removeAttribute("aria-invalid"); $("consent").removeAttribute("aria-invalid");
    var t = text.value.trim();
    if (t.length < 8) return fail("Write a few more words so we understand your note.", text);
    if (!$("consent").checked) return fail("Tick the box to confirm a club member will read your note first.", $("consent"));
    window.CCBusy.run(form.querySelector('button[type="submit"]'), function () {
    var name = $("showName").checked ? $("name").value.trim().slice(0, 30) : "";
    var kind = form.elements.kind.value;
    var twin = state.mine.some(function (m) { return m.kind === kind && m.text === t && m.status === "pending"; });   // the same note twice is pinned once
    if (!twin) {
      state.mine.push({ id: "m" + Date.now(), kind: kind, text: t, name: name, status: "pending" });
      if (!save()) { state.mine.pop(); $("confirm").hidden = true; return fail("Your note couldn\u2019t be saved: the browser\u2019s storage is full or blocked. Your text is still here. Copy it somewhere safe, then try again.", text); }
    }
    render();
    if (window.CCDraft) window.CCDraft.clear([text, $("name"), $("showName")].concat([].slice.call(form.querySelectorAll('input[name="kind"]'))));
    form.reset(); $("nameField").hidden = true; $("left").textContent = 280;
    var c = $("confirm"); c.hidden = false;
    c.textContent = "Thank you. Your note is on the wall with a dashed edge while it waits for review. Only you can see it, and it stays on this device in the prototype.";
    c.focus(); say("Your note was pinned and is waiting for review.");
    });
  });

  /* ---------- reviewer demo ---------- */
  var REASONS = ["Contains personal details", "Abuse or harassment", "Spam", "Off topic"];
  function renderQueue() {
    var q = $("queue"); q.innerHTML = "";
    $("queueEmpty").hidden = state.mine.length > 0;
    state.mine.forEach(function (m) {
      var li = document.createElement("li"), s;
      if (m.status === "pending") s = "Waiting for review";
      else if (m.status === "approved") s = "Published on the wall";
      else s = "Not published: " + m.reason + ". You can pin an edited version.";
      var acts = m.status === "pending"
        ? '<button type="button" data-a="approve">Approve</button><label class="sr" for="r-' + m.id + '">Reason for declining</label><select id="r-' + m.id + '">' + REASONS.map(function (r) { return "<option>" + r + "</option>"; }).join("") + '</select><button type="button" data-a="decline">Decline</button>'
        : '<button type="button" data-a="delete">Delete this note</button>';
      li.dataset.id = m.id;
      li.innerHTML = "<blockquote>" + esc(m.text) + '</blockquote><p class="s">' + s + '</p><div class="acts">' + acts + "</div>";
      q.appendChild(li);
    });
  }
  $("queue").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-a]"); if (!b) return;
    var li = b.closest("li"), m = state.mine.filter(function (x) { return x.id === li.dataset.id; })[0], a = b.dataset.a;
    if (a === "approve") { m.status = "approved"; say("Note approved and published to the wall."); }
    else if (a === "decline") { m.status = "declined"; m.reason = li.querySelector("select").value; say("Note declined: " + m.reason + "."); }
    else { state.mine.splice(state.mine.indexOf(m), 1); say("Note deleted."); }
    save(); render();
    var next = $("queue").querySelector("li" + (a === "delete" ? "" : '[data-id="' + m.id + '"]') + " button, summary");
    (next || $("demo").querySelector("summary")).focus();
  });

  wide.addEventListener("change", layout);
  window.addEventListener("resize", function () { if (wide.matches) layout(); });
  render();
})();
(window.CCOk = window.CCOk || {})["wall.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
