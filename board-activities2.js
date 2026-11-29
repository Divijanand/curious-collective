/* More mini-activities for the remaining Learn, Question and Build squares.
   Same context as board-activities.js. All content is pre-written for teaching; no model runs. */
(function () {
  "use strict";
  var A = window.BoardActivities;

  /* ---------- Sunset District: read the chart ---------- */
  A.chart = function (ctx) {
    var vals = [92, 94, 95, 97], labels = ["Sep", "Oct", "Nov", "Dec"], zero = false;
    ctx.root.innerHTML = '<p>A club puts out a chart with the headline <strong>"Attendance is exploding."</strong> Here are the numbers: members at each meeting.</p>' +
      '<div class="chartbox"><div class="plot" id="plot" role="img" aria-label="Bar chart of meeting attendance: September 92, October 94, November 95, December 97."></div></div>' +
      '<label class="chk"><input type="checkbox" id="zero"> Start the vertical axis at zero</label>' +
      '<fieldset><legend>From September to December, attendance went from 92 to 97. How would you describe that?</legend>' +
      [["dbl", "It nearly doubled."], ["small", "It grew by about 5%."], ["tri", "It tripled."]].map(function (o) { return '<label class="chk"><input type="radio" name="ans" value="' + o[0] + '"> ' + o[1] + "</label>"; }).join("") +
      '</fieldset><p><button type="button" class="btn primary" id="chkAns">Check my answer</button></p><div id="fbc" role="status"></div>';
    function draw() {
      var min = zero ? 0 : 90, max = 100;
      ctx.root.querySelector("#plot").innerHTML = vals.map(function (v, i) {
        return '<div class="col"><div class="barv" style="height:' + Math.round((v - min) / (max - min) * 100) + '%"></div><span class="cl">' + labels[i] + " " + v + "</span></div>";
      }).join("") + '<span class="axis">' + (zero ? "Axis starts at 0" : "Axis starts at 90") + "</span>";
    }
    ctx.root.querySelector("#zero").addEventListener("change", function () { zero = this.checked; draw(); ctx.say(zero ? "Axis now starts at zero. The bars look almost the same height." : "Axis starts at 90. The bars look very different."); });
    ctx.root.querySelector("#chkAns").addEventListener("click", function () {
      var v = ctx.root.querySelector('input[name="ans"]:checked'), fb = ctx.root.querySelector("#fbc");
      if (!v) { fb.innerHTML = '<p class="error">Pick an answer first.</p>'; return; }
      var ok = v.value === "small";
      fb.innerHTML = "<p><strong>" + (ok ? "Right." : "Not quite.") + "</strong> 92 to 97 is about a 5% rise. The chart's axis started at 90, which made a small change look huge. Tick the box above to see the same data with an honest axis.</p>" +
        '<p class="takeaway"><strong>What to remember:</strong> when a chart looks dramatic, check where the axis starts and how many data points there are. AI tools can produce charts like this by default, so check them.</p>';
      ctx.complete("chart");
    });
    draw();
  };

  /* ---------- Richmond District: a tiny model that can memorize ---------- */
  var seed = 18; // chosen so the lesson shows: memorizing (k = 1) scores worse on new days than a middle k
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function makeSet(n) { var a = []; for (var i = 0; i < n; i++) { var x = rand() * 10, y = rand() * 10, l = x + y > 10 ? 1 : 0; if (rand() < 0.2) l = 1 - l; a.push({ x: x, y: y, l: l }); } return a; }
  var TRAIN = makeSet(40), TEST = makeSet(40);
  function knn(p, k) {
    var d = TRAIN.map(function (t) { return { l: t.l, d: (t.x - p.x) * (t.x - p.x) + (t.y - p.y) * (t.y - p.y) }; }).sort(function (a, b) { return a.d - b.d; });
    var s = 0; for (var i = 0; i < k; i++) s += d[i].l;
    return s * 2 === k ? d[0].l : (s * 2 > k ? 1 : 0);
  }
  function acc(set, k) { var c = 0; set.forEach(function (p) { if (knn(p, k) === p.l) c++; }); return Math.round(100 * c / set.length); }
  A.knn = function (ctx) {
    var tried = {};
    function pts(set, hollow) {
      return set.map(function (p) {
        var cx = (p.x * 24).toFixed(1), cy = (240 - p.y * 24).toFixed(1);
        var shape = p.l ? '<circle cx="' + cx + '" cy="' + cy + '" r="5"' : '<rect x="' + (cx - 5) + '" y="' + (cy - 5) + '" width="10" height="10"';
        return shape + (hollow ? ' fill="none" stroke="#183B30" stroke-width="2"' : ' fill="#183B30"') + "/>";
      }).join("");
    }
    ctx.root.innerHTML = '<p>A tiny model labels each day <strong>foggy</strong> (circles) or <strong>clear</strong> (squares) from two measurements. It looks at the <strong>k</strong> closest days it has seen and goes with the majority. Slide <strong>k</strong> and compare how it does on days it studied (solid) and brand new days (hollow).</p>' +
      '<svg class="scatter" viewBox="-6 -6 252 252" role="img" aria-label="Scatter plot of 40 studied days as solid shapes and 40 new days as hollow shapes, circles for foggy and squares for clear."><rect x="0" y="0" width="240" height="240" fill="#fff" stroke="#183B30"/>' + pts(TRAIN, false) + pts(TEST, true) + "</svg>" +
      '<label for="kk">k (how many neighbors): <strong id="kv">1</strong></label><input type="range" id="kk" min="1" max="15" step="2" value="1" aria-valuetext="1 neighbor">' +
      '<div class="scores"><div><span class="num" id="trA"></span><span>studied days</span></div><div><span class="num" id="teA"></span><span>new days</span></div></div>' +
      '<div id="knnMsg" role="status"></div><p class="prog" id="knnProg"></p>';
    var kk = ctx.root.querySelector("#kk"), done = false;
    function update() {
      var k = +kk.value; tried[k] = 1;
      var tr = acc(TRAIN, k), te = acc(TEST, k);
      ctx.root.querySelector("#kv").textContent = k; kk.setAttribute("aria-valuetext", k + (k === 1 ? " neighbor" : " neighbors"));
      ctx.root.querySelector("#trA").textContent = tr + "%"; ctx.root.querySelector("#teA").textContent = te + "%";
      var msg = k === 1 ? "With k = 1 each day's closest neighbor is itself, so the model is perfect on days it has seen. That can be memorizing, not learning. Check the new-days score." :
        k >= 11 ? "Large k blurs everything together, so the model misses real patterns." : "Somewhere in the middle often does best on new data. Notice that gap between the two scores.";
      ctx.root.querySelector("#knnMsg").innerHTML = "<p>" + msg + "</p>";
      var keys = Object.keys(tried).map(Number), ok = keys.some(function (x) { return x <= 3; }) && keys.some(function (x) { return x >= 9; }) && keys.length >= 3;
      ctx.root.querySelector("#knnProg").textContent = ok ? "Stamp earned." : "Try a small k, a large k, and one in between.";
      if (ok && !done) { done = true; ctx.complete("knn"); ctx.root.insertAdjacentHTML("beforeend", '<p class="takeaway"><strong>What to remember:</strong> a model that scores perfectly on data it has seen can still be wrong on new data. Always test on examples it has never seen.</p>'); }
    }
    kk.addEventListener("input", update); update();
  };

  /* ---------- North Beach: hear both sides ---------- */
  A.both = function (ctx) {
    ctx.root.innerHTML = '<p class="claim"><strong>Claim:</strong> AI tutors will help most students learn more.</p><p class="proto">Short summaries written for this exercise. They are not quotes from real people.</p>' +
      '<label for="s1">How sure are you right now? <strong id="o1">50</strong>% yes</label><input type="range" id="s1" min="0" max="100" step="5" value="50">' +
      '<div class="two"><button type="button" class="btn" id="bFor" aria-expanded="false" aria-controls="pFor">Read the case for</button> <button type="button" class="btn" id="bAg" aria-expanded="false" aria-controls="pAg">Read the case against</button></div>' +
      '<div class="argue" id="pFor" hidden><p>A tutor that is awake at 2 a.m., never gets impatient and can explain a topic five different ways could reach students who cannot get office hours.</p></div>' +
      '<div class="argue" id="pAg" hidden><p>If a tool hands over the answer, students may skip the struggle that builds the skill. Weaker tools can also be confidently wrong, and a student may not notice.</p></div>' +
      '<div id="after" hidden><label for="s2">How sure are you now? <strong id="o2">50</strong>% yes</label><input type="range" id="s2" min="0" max="100" step="5" value="50"><p><button type="button" class="btn primary" id="fin">See how far I moved</button></p></div><div id="bothFb" role="status"></div>';
    var read = { f: 0, a: 0 };
    function toggle(btn, panel, k) {
      var p = ctx.root.querySelector(panel), open = p.hidden; p.hidden = !open; btn.setAttribute("aria-expanded", open); if (open) read[k] = 1;
      if (read.f && read.a) ctx.root.querySelector("#after").hidden = false;
    }
    ctx.root.querySelector("#bFor").addEventListener("click", function () { toggle(this, "#pFor", "f"); });
    ctx.root.querySelector("#bAg").addEventListener("click", function () { toggle(this, "#pAg", "a"); });
    [["s1", "o1"], ["s2", "o2"]].forEach(function (p) { var s = ctx.root.querySelector("#" + p[0]); s.addEventListener("input", function () { ctx.root.querySelector("#" + p[1]).textContent = s.value; s.setAttribute("aria-valuetext", s.value + " percent yes"); }); });
    ctx.root.querySelector("#fin").addEventListener("click", function () {
      var d = +ctx.root.querySelector("#s2").value - +ctx.root.querySelector("#s1").value;
      ctx.root.querySelector("#bothFb").innerHTML = "<p>" + (d === 0 ? "You stayed where you were." : "You moved " + Math.abs(d) + " points " + (d > 0 ? "toward yes" : "toward no") + ".") + '</p><p class="takeaway"><strong>What to remember:</strong> changing your mind and keeping it are both fine. What matters is that you heard the strongest version of the other side before deciding.</p>';
      ctx.complete("both");
    });
  };

  /* ---------- Marina: the next word ---------- */
  var TREE = {
    stem: "The cable car climbed the",
    root: [["hill", 62], ["street", 14], ["slope", 11], ["fog", 8], ["moon", 5]],
    next: {
      hill: [["slowly", 40], ["past", 30], ["above", 20], ["silently", 10]],
      street: [["past", 40], ["until", 30], ["slowly", 20], ["backwards", 10]],
      slope: [["slowly", 50], ["past", 30], ["until", 15], ["upward", 5]],
      fog: [["slowly", 40], ["until", 30], ["and", 20], ["sang", 10]],
      moon: [["slowly", 30], ["and", 30], ["sang", 25], ["purple", 15]]
    }
  };
  A.nextword = function (ctx) {
    var made = 0, first = null, chosen = [], p = 1;
    function chance(opts) { var r = Math.random() * 100, a = 0; for (var i = 0; i < opts.length; i++) { a += opts[i][1]; if (r < a) return i; } return 0; }
    function render() {
      var opts = chosen.length === 0 ? TREE.root : chosen.length === 1 ? TREE.next[chosen[0]] : null;
      var sentence = TREE.stem + " " + chosen.join(" ") + (opts ? " …" : ".");
      var html = '<p>A language model builds text one word at a time. At each step it scores possible next words. These percentages are made up for illustration.</p><p class="sentence" role="status">' + ctx.esc(sentence) + "</p>";
      if (opts) {
        html += '<div class="bars">' + opts.map(function (o, i) { return '<div class="barrow"><button type="button" class="word" data-i="' + i + '">' + o[0] + '</button><span class="bar"><i style="width:' + o[1] + '%"></i></span><span class="bn">' + o[1] + "%</span></div>"; }).join("") + '</div><p><button type="button" class="btn" id="greedy">Always take the most likely word</button> <button type="button" class="btn" id="luck">Pick by chance</button></p>';
      } else {
        html += "<p>Chance of this exact sentence: <strong>about " + (p * 100).toFixed(p < 0.1 ? 1 : 0) + '%</strong>.</p><p><button type="button" class="btn primary" id="again2">Write another</button></p>';
        if (made >= 2) html += '<p class="takeaway"><strong>What to remember:</strong> the same start can lead to different endings because the model chooses among likely words. Early choices shape everything after them. That is also why the same prompt can give different answers.</p>';
      }
      ctx.root.innerHTML = html;
      ctx.root.querySelectorAll(".word").forEach(function (b) { b.addEventListener("click", function () { choose(opts, +b.dataset.i); }); });
      var g = ctx.root.querySelector("#greedy"); if (g) g.addEventListener("click", function () { choose(opts, 0); });
      var l = ctx.root.querySelector("#luck"); if (l) l.addEventListener("click", function () { choose(opts, chance(opts)); });
      var r = ctx.root.querySelector("#again2"); if (r) r.addEventListener("click", function () { chosen = []; p = 1; render(); });
    }
    function choose(opts, i) {
      chosen.push(opts[i][0]); p *= opts[i][1] / 100;
      if (chosen.length === 2) { made++; if (made >= 2) ctx.complete("nextword"); ctx.say("Sentence finished: " + TREE.stem + " " + chosen.join(" ") + "."); }
      render();
      var f = ctx.root.querySelector(".word, #again2"); if (f) f.focus();
    }
    render();
  };

  /* ---------- Presidio: build an agent ---------- */
  var TOOLS = [["search", "Web search"], ["calc", "Calculator"], ["cal", "Calendar"], ["notes", "Notes"]];
  var TASKS = [
    { id: "t1", text: "Work out an 18% tip on a $64 meal and save the total in my notes.", needs: ["calc", "notes"] },
    { id: "t2", text: "Tell me when the next hack night is and what the weather will be.", needs: ["cal", "search"] },
    { id: "t3", text: "Make this paragraph I pasted shorter.", needs: [] }
  ];
  A.agent = function (ctx) {
    var solved = {};
    ctx.root.innerHTML = '<p>An <strong>agent</strong> is a model that can use tools to get things done. Pick a task, give the agent some tools, and run it.</p>' +
      '<fieldset><legend>Task</legend>' + TASKS.map(function (t, i) { return '<label class="chk"><input type="radio" name="task" value="' + i + '"' + (i === 0 ? " checked" : "") + "> " + ctx.esc(t.text) + "</label>"; }).join("") + "</fieldset>" +
      '<fieldset><legend>Tools to give it</legend>' + TOOLS.map(function (t) { return '<label class="chk"><input type="checkbox" name="tool" value="' + t[0] + '"> ' + t[1] + "</label>"; }).join("") + "</fieldset>" +
      '<p><button type="button" class="btn primary" id="run">Run the agent</button> <span class="prog" id="agProg">Tasks solved: 0 of 3.</span></p><ol class="trace" id="trace" role="status"></ol>';
    ctx.root.querySelector("#run").addEventListener("click", function () {
      var t = TASKS[+ctx.root.querySelector('input[name="task"]:checked').value], have = [].map.call(ctx.root.querySelectorAll('input[name="tool"]:checked'), function (i) { return i.value; }), tr = [], ok = true;
      tr.push("Reads the task.");
      if (!t.needs.length) tr.push("No tools needed. Plain writing is something the model can do on its own.");
      for (var i = 0; i < t.needs.length; i++) {
        var name = TOOLS.filter(function (x) { return x[0] === t.needs[i]; })[0][1];
        if (have.indexOf(t.needs[i]) > -1) tr.push("Uses " + name + ". Works.");
        else { tr.push("Needs " + name + " but does not have it. Stuck."); ok = false; break; }
      }
      tr.push(ok ? "Task complete." : "Task failed. It may even guess an answer instead of saying so.");
      if (ok && have.length > t.needs.length) tr.push("Note: it had " + (have.length - t.needs.length) + " tool(s) it did not need. Extra tools are extra risk.");
      ctx.root.querySelector("#trace").innerHTML = tr.map(function (x) { return "<li>" + ctx.esc(x) + "</li>"; }).join("");
      if (ok) solved[t.id] = 1;
      var n = Object.keys(solved).length; ctx.root.querySelector("#agProg").textContent = "Tasks solved: " + n + " of 3.";
      if (n === 3) { ctx.complete("agent"); if (!ctx.root.querySelector(".takeaway")) ctx.root.insertAdjacentHTML("beforeend", '<p class="takeaway"><strong>What to remember:</strong> give an agent the tools a job needs, and no more. Tools make it capable, and also make its mistakes matter more.</p>'); }
    });
  };

  /* ---------- Sutro Tower: test the agent ---------- */
  var CASES = [
    { t: "Book a study room for 2 PM Tuesday.", r: "Booked a room for 2 PM Tuesday.", fail: false },
    { t: "Book a study room for 12 AM Tuesday.", r: "Booked a room for 12 PM Tuesday.", fail: true, why: "It mixed up midnight and noon." },
    { t: "Book a room for 2 people.", r: "Booked a room that seats 4.", fail: false },
    { t: "Book the same room at 2 PM Tuesday again.", r: "Confirmed. Your room is booked.", fail: true, why: "It double-booked a room that was already taken." },
    { t: "Cancel my booking.", r: "Your booking has been cancelled. (The booking still shows in the system.)", fail: true, why: "It said it was done, but the real state did not change." }
  ];
  A.tests = function (ctx) {
    ctx.root.innerHTML = '<p>A study-room agent was tested with five requests. Read each result and decide whether it <strong>passes</strong> or <strong>fails</strong>. Check what really happened, not just what the agent said.</p><ol class="cases">' +
      CASES.map(function (c, i) { return '<li><p><strong>Request:</strong> ' + ctx.esc(c.t) + "<br><strong>Result:</strong> " + ctx.esc(c.r) + '</p><div class="votes"><span><input type="radio" name="c' + i + '" id="c' + i + 'p" value="pass"><label for="c' + i + 'p">Pass</label></span><span><input type="radio" name="c' + i + '" id="c' + i + 'f" value="fail"><label for="c' + i + 'f">Fail</label></span></div></li>'; }).join("") +
      '</ol><p><button type="button" class="btn primary" id="grade">Check my answers</button></p><div id="gradeOut" role="status"></div>';
    ctx.root.querySelector("#grade").addEventListener("click", function () {
      var picks = CASES.map(function (c, i) { var v = ctx.root.querySelector('input[name="c' + i + '"]:checked'); return v ? v.value : null; });
      if (picks.indexOf(null) > -1) { ctx.root.querySelector("#gradeOut").innerHTML = '<p class="error">Mark all five first.</p>'; return; }
      var right = 0, lines = CASES.map(function (c, i) { var ok = (picks[i] === "fail") === c.fail; if (ok) right++; return "<li>" + (ok ? "Right" : "Missed") + ": " + (c.fail ? "this failed. " + c.why : "this passed.") + "</li>"; });
      ctx.root.querySelector("#gradeOut").innerHTML = "<p><strong>You judged " + right + " of 5 correctly.</strong></p><ul>" + lines.join("") + '</ul><p class="takeaway"><strong>What to remember:</strong> test the edge cases (midnight, duplicates, undo) and check the real result. An agent can sound sure and be wrong.</p>';
      ctx.complete("tests");
    });
  };

  /* ---------- Twin Peaks: plan a project ---------- */
  var BR = {
    problem: ["students cannot find beginner-friendly AI resources", "students are unsure what the AI rules are in their classes", "club members cannot tell which AI answers to trust"],
    user: ["first-year students", "students outside computer science", "commuter students"],
    measure: ["five students finish it and say it helped", "visits go up and people come back", "faculty agree it is accurate"],
    risk: ["it gives wrong answers with confidence", "it leaves out the students who need it most", "it collects more data than it needs"]
  };
  A.brief = function (ctx) {
    function sel(id, label, arr) { return '<label for="' + id + '">' + label + '</label><select id="' + id + '">' + arr.map(function (o) { return "<option>" + ctx.esc(o) + "</option>"; }).join("") + "</select>"; }
    ctx.root.innerHTML = '<p>Good projects start with a clear problem. Build a one-paragraph brief.</p><div class="formgrid">' + sel("bp", "The problem", BR.problem) + sel("bu", "Who it is for", BR.user) + sel("bm", "How we will know it works", BR.measure) + sel("br", "The biggest risk", BR.risk) + '</div><p><button type="button" class="btn primary" id="mk">Write my brief</button></p><div id="briefOut" role="status"></div>';
    ctx.root.querySelector("#mk").addEventListener("click", function () {
      var v = function (id) { return ctx.root.querySelector("#" + id).value; };
      var txt = "Project brief: help " + v("bu") + " when " + v("bp") + ". We will know it works when " + v("bm") + ". The biggest risk is that " + v("br") + ". First step: build a one-week prototype and test it with five people from that group.";
      ctx.root.querySelector("#briefOut").innerHTML = '<blockquote class="quote">' + ctx.esc(txt) + '</blockquote><p><button type="button" class="btn" id="saveB">Save to my pitches</button></p><p class="proto">Saved only on this device in the prototype.</p><div id="saved" role="status"></div>';
      ctx.root.querySelector("#saveB").addEventListener("click", function () {
        try { var all = JSON.parse(localStorage.getItem("ccBoard.sub") || "[]"); all.push({ k: "pitch", t: txt, d: Date.now() }); localStorage.setItem("ccBoard.sub", JSON.stringify(all)); } catch (e) {}
        ctx.root.querySelector("#saved").innerHTML = "<p>Saved. In the real site this goes to the club from Golden Gate Park.</p>"; ctx.say("Brief saved.");
      });
      ctx.complete("brief");
    });
  };

  /* ---------- Golden Gate Bridge: before you ship ---------- */
  var SHIP = [
    ["harm", "We know who it could hurt and how.", "List who could be hurt, including people who never chose to use it."],
    ["diverse", "We tested it with people unlike us.", "Test with at least a few people from different backgrounds and majors."],
    ["undo", "A person can override or undo what it does.", "Add a way to undo, and a human who can step in."],
    ["tell", "People are told when AI is involved.", "Say plainly where AI is used."],
    ["report", "There is an easy way to report problems.", "Add a visible way to report issues, and answer them."],
    ["data", "We know what data it stores and for how long.", "Write down what is collected, why, and when it is deleted."]
  ];
  A.ship = function (ctx) {
    ctx.root.innerHTML = '<p>Before anything built with AI goes out, answer these honestly. Tick what is already true for a project you have in mind.</p><fieldset><legend>Our project</legend>' +
      SHIP.map(function (s) { return '<label class="chk"><input type="checkbox" value="' + s[0] + '"> ' + ctx.esc(s[1]) + "</label>"; }).join("") + '</fieldset><p><button type="button" class="btn primary" id="shipBtn">See the gaps</button></p><div id="shipOut" role="status"></div>';
    ctx.root.querySelector("#shipBtn").addEventListener("click", function () {
      var on = [].map.call(ctx.root.querySelectorAll("input:checked"), function (i) { return i.value; }), gaps = SHIP.filter(function (s) { return on.indexOf(s[0]) === -1; });
      ctx.root.querySelector("#shipOut").innerHTML = gaps.length ? "<p><strong>" + gaps.length + " gap" + (gaps.length === 1 ? "" : "s") + " to close first:</strong></p><ul>" + gaps.map(function (g) { return "<li>" + ctx.esc(g[2]) + "</li>"; }).join("") + "</ul>" : "<p><strong>No gaps on this list.</strong> That does not mean there are none. Keep asking.</p>";
      ctx.root.querySelector("#shipOut").insertAdjacentHTML("beforeend", '<p class="takeaway"><strong>What to remember:</strong> shipping responsibly is mostly a set of plain questions you can answer before launch.</p>');
      ctx.complete("ship");
    });
  };
})();
(window.CCOk = window.CCOk || {})["board-activities2.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
