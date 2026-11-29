/* Makes the ordinary pages feel alive, with a purpose for each piece. Everything is progressive enhancement:
   the pages read fine without this file. Each feature switches itself off under reduced motion. */
(function () {
  "use strict";
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = mq.matches; mq.addEventListener("change", function (e) { reduced = e.matches; });
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function state() { try { return JSON.parse(localStorage.getItem("ccBoard.v1")) || {}; } catch (e) { return {}; } }
  function whenVisible(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.35 });
    io.observe(el);
  }
  /* Types text into el one character at a time; under reduced motion it just appears. */
  function typeInto(el, text, done) {
    if (reduced) { el.textContent = text; if (done) done(); return; }
    var i = 0; el.textContent = "";
    (function tick() { el.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 22 + Math.random() * 30); else if (done) done(); })();
  }

  /* ---------- Team cards: photo on the front, summary and LinkedIn on the back ---------- */
  if (window.TEAM) $$(".team").forEach(function (ul) {
    ul.removeAttribute("aria-busy");
    ul.innerHTML = window.TEAM.map(function (m, i) {
      var who = m.name === "Name Surname" ? "team member " + (i + 1) : m.name;
      var link = /^https:\/\//.test(m.linkedin)
        ? '<a class="li-link" href="' + esc(m.linkedin) + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile of ' + esc(who) + ' (opens in a new tab)">LinkedIn</a>'
        : '<span class="li-soon">LinkedIn link coming soon</span>';
      var gh = /^https:\/\/github\.com\//.test(m.github || "")
        ? '<a class="li-link gh" href="' + esc(m.github) + '" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile of ' + esc(who) + ' (opens in a new tab)">GitHub</a>' : "";
      return '<li><div class="mcard" data-on="0">' +
        '<div class="mface front"><button type="button" class="turn photo" aria-label="Turn the card to read about ' + esc(who) + '">' + (m.photo ? '<img class="portrait" src="' + esc(m.photo) + '" alt="" width="600" height="800" loading="lazy">' : '<span class="portrait empty">Photo coming soon</span>') + '<span class="hint" aria-hidden="true">Turn card</span></button><strong>' + esc(m.name) + '</strong><span class="r">' + esc(m.role) + "</span></div>" +
        '<div class="mface back" inert><strong>' + esc(m.name) + '</strong><span class="r">' + esc(m.role) + "</span><p>" + esc(m.summary) + '</p><div class="mlinks">' + link + gh + '</div><button type="button" class="turn again" aria-label="Turn back to the photo of ' + esc(who) + '">Back to photo</button></div></div></li>';
    }).join("");
    $$(".mcard", ul).forEach(function (card) {
      var front = $(".front", card), back = $(".back", card);
      function set(on) {
        card.dataset.on = on ? "1" : "0";
        front.inert = on; back.inert = !on;               // only the visible side can be reached
        (on ? $(".again", back) : $(".photo", front)).focus({ preventScroll: true });
      }
      $(".photo", front).addEventListener("click", function () { set(true); });
      back.addEventListener("click", function (e) { if (!e.target.closest("a")) set(false); });
      card.addEventListener("keydown", function (e) { if (e.key === "Escape" && card.dataset.on === "1") set(false); });
    });
  });

  /* ---------- Homepage ---------- */
  if (page === "index") {
    var B = window.BOARD;
    /* Today's pick: one activity from the board, the same for everyone that day. */
    var hero = $(".hero");
    if (B && hero) {
      var seen = {}, acts = B.squares.filter(function (s) { if (!s.activity || seen[s.activity]) return false; seen[s.activity] = 1; return true; });
      var day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), s = acts[day % acts.length];
      var labels = { learn: "Learn", question: "Question", build: "Build", community: "Community" };
      var sec = document.createElement("section");
      sec.className = "today"; sec.setAttribute("aria-labelledby", "todayh");
      sec.innerHTML = '<div class="wrap"><div class="tl"><h2 id="todayh">Today on the board</h2><p class="tname">' + esc(s.name) + ' <span class="chip">' + labels[s.type] + '</span></p></div><div class="tr"><p>' + esc(s.summary || "A quick activity.") + '</p><a class="btn primary" href="board.html?sq=' + s.n + '">Try it now</a><p class="tnote">A new square every day.</p></div></div>';
      hero.insertAdjacentElement("afterend", sec);
    }

    /* Live previews inside "Three ways to take part" */
    var ways = $$(".ways li");
    if (ways.length === 3) {
      var peeks = [
        '<div class="peek code" aria-hidden="true"><code><span class="c1"></span></code><code><span class="c2"></span></code><code><span class="c3"></span></code></div>',
        '<div class="peek heads" aria-hidden="true"><span class="h on">Why we ask before we build</span><span class="h">Agents, explained for non-coders</span><span class="h">A conversation with a skeptic</span></div>',
        '<div class="peek ladder" aria-hidden="true"><span class="st on">Concept</span><span class="st">Prototype</span><span class="st">Live</span></div>'
      ];
      ways.forEach(function (li, i) { li.insertAdjacentHTML("beforeend", peeks[i]); });
      var lines = ['df = pd.read_csv("fog_days.csv")', "df.describe()", "# Which days are missing?"], cs = ["c1", "c2", "c3"];
      whenVisible(ways[0], function () {
        (function go(i) { if (i >= 3) return; typeInto($("." + cs[i], ways[0]), lines[i], function () { setTimeout(function () { go(i + 1); }, 200); }); })(0);
      });
      var hs = $$(".h", ways[1]), hi = 0;
      if (!reduced) setInterval(function () {
        if (document.hidden || reduced) return;
        hs[hi].classList.remove("on"); hi = (hi + 1) % hs.length; hs[hi].classList.add("on");
      }, 2800);
    }
  }

  /* ---------- Learn: path steps tied to your board progress, and notebook peeks ---------- */
  if (page === "learn") {
    var path = $("ol.path");
    if (path) {
      var STEPS = [
        { t: "Python and data basics", sq: [[1, "Ocean Avenue"], [3, "Sunset District"]], d: "Start by running code and reading a table. No experience needed." },
        { t: "Machine learning", sq: [[5, "Richmond District"], [11, "The Mission"]], d: "Train a small model, then ask whether you can trust it and who is missing from the data." },
        { t: "Deep learning", sq: [], d: "Notebooks for this step are still being written. Check back soon." },
        { t: "LLM systems", sq: [[17, "Marina"], [9, "Haight Street"]], d: "How language models pick words, and how to ask them things they can answer." },
        { t: "AI agents", sq: [[19, "Presidio"], [21, "Sutro Tower"], [22, "Twin Peaks"]], d: "Give a model tools, test what it does, and plan a real project." },
        { t: "Responsible deployment", sq: [[23, "Golden Gate Bridge"], [10, "Town Hall"]], d: "The questions to answer before anything ships, and the community's own views." }
      ];
      var done = [].concat(state().done || []);
      var panel = document.createElement("div"); panel.className = "pathpanel"; panel.id = "pathPanel"; panel.setAttribute("role", "region"); panel.setAttribute("aria-live", "polite"); panel.setAttribute("aria-label", "Step details");
      path.insertAdjacentElement("afterend", panel);
      $$("li", path).forEach(function (li, i) {
        var st = STEPS[i], doable = st.sq.filter(function (x) { return x[0] !== 10; }), n = doable.filter(function (x) { return done.indexOf(x[0]) > -1; }).length;
        li.innerHTML = '<button type="button" class="stepbtn" aria-pressed="false" aria-controls="pathPanel"><span class="sname">' + esc(st.t) + "</span>" + (doable.length ? '<span class="sprog"><i style="width:' + Math.round(100 * n / doable.length) + '%"></i></span><span class="sct">' + n + " of " + doable.length + " done</span>" : '<span class="sct">Coming soon</span>') + "</button>";
        $(".stepbtn", li).addEventListener("click", function () {
          $$(".stepbtn", path).forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); this.setAttribute("aria-pressed", "true");
          panel.innerHTML = "<h3>" + esc(st.t) + "</h3><p>" + esc(st.d) + "</p>" + (st.sq.length ? "<p>Try these on the board:</p><ul>" + st.sq.map(function (x) { return '<li><a href="board.html?sq=' + x[0] + '">' + esc(x[1]) + "</a></li>"; }).join("") + "</ul>" : "");
        });
      });
    }
    var SAMPLES = {
      Beginner: 'import pandas as pd\ndf = pd.read_csv("fog_days.csv")\ndf.head()',
      Intermediate: "from sklearn.neighbors import KNeighborsClassifier\nmodel = KNeighborsClassifier(n_neighbors=5)\nmodel.fit(X_train, y_train)\nmodel.score(X_test, y_test)",
      Advanced: "agent = Agent(tools=[search, calculator])\nresult = agent.run(task)\nprint(result.steps)  # where did it go wrong?"
    };
    $$("#list .entry").forEach(function (li) {
      var lvl = li.dataset.level, host = $(".linkrow", li); if (!host || !SAMPLES[lvl]) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "peekbtn"; b.setAttribute("aria-expanded", "false"); b.textContent = "Peek at the first cell";
      var pre = document.createElement("pre"); pre.className = "cellpeek"; pre.hidden = true; pre.innerHTML = '<span class="cap">Sample cell, not the real notebook</span><code></code>';
      host.insertAdjacentElement("beforebegin", b); host.insertAdjacentElement("beforebegin", pre);
      var typed = false;
      b.addEventListener("click", function () {
        var open = pre.hidden; pre.hidden = !open; b.setAttribute("aria-expanded", open); b.textContent = open ? "Hide the cell" : "Peek at the first cell";
        if (open && !typed) { typed = true; typeInto($("code", pre), SAMPLES[lvl]); }
      });
    });
  }

  /* ---------- Projects: where each project really is ---------- */
  if (page === "projects") {
    var STAGES = ["Concept", "In progress", "Prototype", "Live"];
    $$(".entries .entry").forEach(function (li) {
      var chip = $(".chip", li); if (!chip) return;
      var i = STAGES.indexOf(chip.textContent.trim()); if (i < 0) return;
      var ladder = document.createElement("ol"); ladder.className = "stageline"; ladder.setAttribute("aria-label", "Stage " + (i + 1) + " of " + STAGES.length + ": " + STAGES[i]);
      ladder.innerHTML = STAGES.map(function (n, k) { return '<li data-s="' + (k < i ? "past" : k === i ? "now" : "next") + '" style="--d:' + k * 160 + 'ms"><span>' + n + "</span></li>"; }).join("");
      chip.insertAdjacentElement("afterend", ladder);
      whenVisible(ladder, function () { ladder.classList.add("go"); });
    });
  }

  /* ---------- Media: filter by kind, and Surprise me ---------- */
  if (page === "media") {
    var entries = $$(".entries .entry"), kinds = [];
    entries.forEach(function (li) { var c = $(".chip", li); if (c && kinds.indexOf(c.textContent) < 0) kinds.push(c.textContent); });
    var box = document.createElement("div"); box.className = "mediatools";
    box.innerHTML = '<div class="filters" role="group" aria-label="Filter by kind"><button type="button" aria-pressed="true" data-k="all">All</button>' + kinds.map(function (k) { return '<button type="button" aria-pressed="false" data-k="' + esc(k) + '">' + esc(k) + "</button>"; }).join("") + '</div><button type="button" class="btn ghost" id="surprise">Surprise me</button><p class="sr" id="mlive" role="status" aria-live="polite"></p>';
    $(".entries").insertAdjacentElement("beforebegin", box);
    var cur = "all";
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-k]"); if (!b) return; cur = b.dataset.k;
      $$("[data-k]", box).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var n = 0; entries.forEach(function (li) { var c = $(".chip", li).textContent, show = cur === "all" || c === cur; li.hidden = !show; if (show) n++; });
      $("#mlive").textContent = "Showing " + n + " piece" + (n === 1 ? "" : "s") + ".";
    });
    $("#surprise").addEventListener("click", function () {
      var vis = entries.filter(function (li) { return !li.hidden; }); if (!vis.length) return;
      var li = vis[Math.floor(Math.random() * vis.length)];
      li.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      entries.forEach(function (x) { x.classList.remove("picked"); }); void li.offsetWidth; li.classList.add("picked");
      var h = $("h3", li), a = $("a", h) || h; if (a === h) h.tabIndex = -1; a.focus({ preventScroll: true });
      $("#mlive").textContent = "Picked: " + h.textContent + ".";
    });
  }

  /* ---------- Get involved: find your way in ---------- */
  if (page === "get-involved") {
    var head = $(".page-head");
    if (head) {
      var q = document.createElement("section"); q.className = "section"; q.id = "quiz"; q.setAttribute("aria-labelledby", "qh");
      q.innerHTML = '<div class="wrap"><h2 id="qh">Not sure where you fit? Two questions.</h2><form id="qf"><fieldset><legend>What sounds most like you?</legend>' +
        [["see", "I want to see what AI is actually about."], ["build", "I like making things."], ["write", "I like writing, asking questions or interviewing."], ["doubt", "I am skeptical and want to be heard."]].map(function (o) { return '<label class="chk"><input type="radio" name="who" value="' + o[0] + '"> ' + o[1] + "</label>"; }).join("") +
        '</fieldset><fieldset><legend>How much time can you give?</legend>' +
        [["eve", "One evening to start."], ["few", "A few hours a week."], ["dep", "It depends. I want to start small."]].map(function (o) { return '<label class="chk"><input type="radio" name="time" value="' + o[0] + '"> ' + o[1] + "</label>"; }).join("") +
        '</fieldset><p><button class="btn primary" type="submit">Show me where to start</button></p><p class="error" id="qe" hidden></p></form><div id="qr" class="qresult" tabindex="-1" role="status" hidden></div></div>';
      head.insertAdjacentElement("afterend", q);
      var R = {
        see: ["Come as a member", "Come to a hack night or a discussion. There is no application.", [["events.html", "See events"], ["board.html", "Play the board"]]],
        build: ["Contribute to a project", "Pick a project idea or propose your own, and plan it with the brief activity on the board.", [["projects.html", "See projects"], ["board.html?sq=22", "Plan a project"]]],
        write: ["Write or speak", "Pitch an essay, tutorial or conversation, including one that disagrees with us.", [["media.html", "Read the publication"], ["#propose", "Proposal details"]]],
        doubt: ["Tell us what concerns you", "Your concerns are what our campaign is for. Pin a note and we will investigate.", [["wall.html#add", "Pin a note"], ["wall.html", "See the concern wall"]]]
      }, T = { eve: "Start with one event, or one square on the board (about 30 minutes).", few: "Join a project or pitch an essay and give it a few hours a week.", dep: "Start small: one board square this week, then see how it feels." };
      $("#qf").addEventListener("submit", function (e) {
        e.preventDefault();
        var w = $('input[name="who"]:checked', q), t = $('input[name="time"]:checked', q), err = $("#qe");
        if (!w || !t) { err.textContent = "Answer both questions first."; err.hidden = false; return; }
        err.hidden = true; var r = R[w.value], out = $("#qr");
        out.innerHTML = "<h3>" + r[0] + "</h3><p>" + r[1] + " " + T[t.value] + '</p><p class="linkrow">' + r[2].map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join("") + "</p>";
        out.hidden = false; out.focus();
      });
    }
  }
})();
(window.CCOk = window.CCOk || {})["alive.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
