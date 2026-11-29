/* Fog Cards (Chance) and the Alcatraz hallucination lab. Pre-written content; no model runs here.
   board.js passes a context: { root, card, esc, say, state, save, complete, touch, open(n), travel(n), closeCard, SQ } */
window.BoardFog = (function () {
  "use strict";

  function mix(box) {
    var kids = [].slice.call(box.children).sort(function () { return Math.random() - 0.5; });
    kids.forEach(function (k) { box.appendChild(k); });
  }

  var CARDS = [
    { id: "f1", type: "challenge", kind: "Challenge", text: "Ask a chatbot a question you already know well. Did it get every detail right?", reason: "Finding its mistakes is the fastest way to learn when to trust it." },
    { id: "f2", type: "challenge", kind: "Challenge", text: "Ask the same question twice, the second time worded very differently. Compare the answers.", reason: "Small changes in wording can change what comes back." },
    { id: "f3", type: "challenge", kind: "Challenge", text: "Ask a model for a source, then try to find that source yourself.", reason: "Models sometimes invent references that look completely real." },
    { id: "f4", type: "challenge", kind: "Challenge", text: "Explain what an AI agent is in two sentences, as if to a friend outside tech.", reason: "If you can say it plainly, you understand it." },
    { id: "f5", type: "challenge", kind: "Challenge", text: "Spot AI in your day: name three places you used it or met it today.", reason: "It is often built into things that do not say so." },
    { id: "f6", type: "challenge", kind: "Challenge", text: "Tell someone outside tech one thing you learned about AI this week.", reason: "Teaching is the best test of what stuck." },
    { id: "f7", type: "reflect", kind: "Question", text: "Name one task in your own field you would not want an AI to do alone. Why?", reason: "Knowing where you draw the line is the start of using AI on your terms." },
    { id: "f8", type: "reflect", kind: "Question", text: "What is one thing about AI you would like us to investigate?", reason: "Concerns like yours are what our campaign is for." },
    { id: "f9", type: "quiz", kind: "Quick quiz", text: "Which is the safest to trust without checking?", opts: ["A quote with an exact page number", "A summary of a text you pasted in yourself", "An exact statistic about SFSU"], right: 1, why: "When you supply the material, the model is reshaping it, not recalling it. Exact quotes and numbers are where invented details hide." },
    { id: "f10", type: "quiz", kind: "Quick quiz", text: "A chatbot says, \"I'm certain.\" How certain is it, really?", opts: ["Very. It knows.", "The confident wording tells you nothing about accuracy.", "Always right when it sounds sure."], right: 1, why: "Models write fluently whether or not they are correct. Tone is not evidence." },
    { id: "f11", type: "quiz", kind: "Quick quiz", text: "What does the temperature setting change?", opts: ["How fast it replies", "How adventurous its word choices are", "How long its answers are"], right: 1, why: "Low temperature picks the likeliest words. High temperature takes more risks." },
    { id: "f12", type: "quiz", kind: "Quick quiz", text: "A model learned mostly from one group of people. What is the likely effect?", opts: ["It works equally well for everyone", "It works best for that group", "It refuses to answer anyone else"], right: 1, why: "A model reflects who is in its data. Ask who is missing." },
    { id: "f13", type: "quiz", kind: "Quick quiz", text: "Before using AI on a school assignment, the best first step is:", opts: ["Assume it is fine", "Check the course's AI policy", "Wait and see if you get caught"], right: 1, why: "Rules differ by class. Asking first protects you and keeps you honest." },
    { id: "f14", type: "judge", kind: "Real or false?", text: "Exactly one of these three statements is false. Which one?", opts: ["The Golden Gate Bridge opened to traffic in 1937.", "Alcatraz operated as a federal penitentiary from 1934 to 1963.", "San Francisco's cable cars run on electricity from overhead wires."], right: 2, why: "The cable cars grip a moving cable that runs underneath the street. A model could state any of these three just as smoothly, so the checking is on you." },
    { id: "f15", type: "go", kind: "Detour", text: "The fog rolled in. You are sent to Alcatraz for a short lesson.", reason: "Everyone gets a visit, and it is a good one.", goto: 8, label: "Go to Alcatraz" },
    { id: "f16", type: "go", kind: "Shortcut", text: "A cable car carries you to Golden Gate Park. Bring an idea.", reason: "Pitches are welcome from every major.", goto: 16, label: "Ride to Golden Gate Park" },
    { id: "f17", type: "go", kind: "Notebook", text: "Run the Python notebook at Ocean Avenue.", reason: "It takes about 45 minutes and needs no experience.", open: 1, label: "Go to Ocean Avenue" },
    { id: "f18", type: "go", kind: "Essay", text: "Read the essay at The Mission about who is missing from the data.", reason: "A model can only reflect the examples it was shown.", open: 11, label: "Go to The Mission" },
    { id: "f19", type: "go", kind: "Essay", text: "Read the interview at North Beach, then decide whether you agree.", reason: "We include voices that push back on us.", open: 13, label: "Go to North Beach" },
    { id: "f20", type: "go", kind: "Notebook", text: "Try the data basics notebook at Sunset District.", reason: "Most useful AI work begins with understanding a table.", open: 3, label: "Go to Sunset District" }
  ];

  function fog(ctx) {
    var c = ctx.card, root = ctx.root, esc = ctx.esc, st = ctx.state;
    st.fogDone = st.fogDone || {};
    root.innerHTML = '<div class="fogcard"><span class="mist" aria-hidden="true"></span><p class="fkind">' + esc(c.kind) + '</p><p class="ftext">' + esc(c.text) + '</p><div id="fbody"></div><div id="fbk" role="status"></div></div>';
    var body = root.querySelector("#fbody"), fb = root.querySelector("#fbk");
    function finish() {
      var first = !st.fogDone[c.id]; st.fogDone[c.id] = 1; ctx.save();
      var n = Object.keys(st.fogDone).length;
      if (n >= 5) ctx.complete("fog"); else ctx.touch();
      var left = Math.max(0, 5 - n);
      return first ? (left ? left + " more Fog card" + (left === 1 ? "" : "s") + " for the stamp." : "Fog stamp earned.") : "";
    }
    if (c.type === "challenge") {
      body.innerHTML = '<p>' + esc(c.reason) + '</p><label for="fnote">What did you notice? (optional, stays on this device)</label><input type="text" id="fnote" maxlength="140"><p><button type="button" class="btn primary" id="fdone">I tried it</button></p>';
      body.querySelector("#fdone").addEventListener("click", function () {
        var extra = finish(); fb.innerHTML = "<p><strong>Nice.</strong> Noticing is the whole point. " + extra + "</p>"; this.disabled = true; ctx.say("Done. " + extra);
      });
    } else if (c.type === "reflect") {
      body.innerHTML = '<p>' + esc(c.reason) + '</p><label for="fnote">Your thoughts (stays on this device)</label><input type="text" id="fnote" maxlength="200"><p><button type="button" class="btn primary" id="fdone">Save and finish</button> <a class="btn" href="wall.html#add">Pin it on the concern wall</a></p>';
      body.querySelector("#fdone").addEventListener("click", function () {
        var t = body.querySelector("#fnote").value.trim();
        if (t) try { var all = JSON.parse(localStorage.getItem("ccBoard.sub") || "[]"); all.push({ k: "fog-" + c.id, t: t, d: Date.now() }); localStorage.setItem("ccBoard.sub", JSON.stringify(all)); } catch (e) {}
        var extra = finish(); fb.innerHTML = "<p><strong>Saved.</strong> " + extra + "</p>"; this.disabled = true; ctx.say("Saved. " + extra);
      });
    } else if (c.type === "quiz" || c.type === "judge") {
      body.innerHTML = '<div class="opts" role="group" aria-label="Choices">' + c.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>";
      mix(body.querySelector(".opts"));
      body.querySelectorAll(".opt").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.dataset.i, ok = i === c.right;
          body.querySelectorAll(".opt").forEach(function (x) { var j = +x.dataset.i; x.disabled = true; x.dataset.state = j === c.right ? "risky" : (j === i ? "wrong" : ""); });
          var extra = finish();
          fb.innerHTML = "<p><strong>" + (ok ? "Yes." : "Not quite.") + "</strong> " + esc(c.why) + " " + extra + "</p>";
          ctx.say((ok ? "Correct. " : "Not quite. ") + c.why);
        });
      });
    } else if (c.type === "go") {
      body.innerHTML = "<p>" + esc(c.reason) + '</p><p><button type="button" class="btn primary" id="fgo">' + esc(c.label) + "</button></p>";
      body.querySelector("#fgo").addEventListener("click", function () {
        finish();
        if (c.open !== undefined) ctx.open(c.open); else ctx.travel(c.goto);
      });
    }
  }

  /* ---------- Alcatraz: the hallucination lab ---------- */
  var CASES = [
    { id: "a1", title: "The confident answer", run: function (ctx, el, ok) {
      el.innerHTML = '<p>You ask a chatbot: <em>"Who won the 1987 SFSU hack night?"</em></p><div class="bot"><strong>Chatbot:</strong> "The 1987 SFSU hack night was won by Team Golden Fog with a project called CableNet, presented by Dr. Alan Whitmore."</div><p>It sounds sure. What do you do?</p><div class="opts" role="group" aria-label="Choices">' + ["Repeat it in my essay", "Ask for a source and check it", "Ask the bot if it is sure"].map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o + "</button>"; }).join("") + '</div><div id="r" role="status"></div>';
      pick(el, 1, "Everything in that answer, the team, the project and the person, was invented for this lesson. A model can produce the shape of a real answer. Ask for a source and open it yourself. Asking the same bot if it is sure often just gets a confident yes.", ok);
    } },
    { id: "a2", title: "The fake citation", run: function (ctx, el, ok) {
      el.innerHTML = '<p>A chatbot gives you a source:</p><div class="bot">Hartley &amp; Okafor (2021). "Fog and Focus: AI Tutors in Large Lecture Halls." <em>Journal of Applied Learning Technology</em>, 14(2), 55-71.</div><p class="proto">Invented for this lesson. It looks real on purpose.</p><p>How do you know if it is real?</p><div class="opts" role="group" aria-label="Choices">' + ["Ask the chatbot if the source is real", "Search the exact title in the library database or Google Scholar", "Trust it, because it has volume and page numbers"].map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o + "</button>"; }).join("") + '</div><div id="r" role="status"></div>';
      pick(el, 1, "Volume and page numbers make a citation feel real, but models can invent every detail. Search the exact title yourself. If nothing turns up, treat it as made up.", ok);
    } },
    { id: "a3", title: "The agreeable bot", run: function (ctx, el, ok) {
      el.innerHTML = '<p>You type: <em>"I think 17 times 6 is 112, right?"</em></p><div class="bot"><strong>Chatbot:</strong> "Yes, that is right! 17 x 6 = 112."</div><p>Is the chatbot right?</p><div class="opts" role="group" aria-label="Choices">' + ["Yes", "No"].map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o + "</button>"; }).join("") + '</div><div id="r" role="status"></div>';
      pick(el, 1, "17 x 6 is 102. Models often agree with whatever you suggest, even when it is wrong. Ask neutral questions (\"What is 17 times 6?\") and check anything that matters.", ok);
    } },
    { id: "a4", title: "What it cannot know", run: function (ctx, el, ok) {
      el.innerHTML = '<p>You ask: <em>"What is on the cafeteria menu at SFSU today?"</em></p><div class="bot"><strong>Chatbot:</strong> "Today\'s menu: roasted vegetable bowl, clam chowder and a fresh fruit bar."</div><p>Could the chatbot actually know that?</p><div class="opts" role="group" aria-label="Choices">' + ["Yes, it is up to date", "No, it filled in something plausible"].map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + o + "</button>"; }).join("") + '</div><div id="r" role="status"></div>';
      pick(el, 1, "Unless it is connected to a live source, it has no way to know. It wrote a believable menu instead of saying so. Give it the information, or use a tool that can look it up.", ok);
    } }
  ];
  function pick(el, right, why, onDone) {
    mix(el.querySelector(".opts"));
    el.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.i, ok = i === right;
        el.querySelectorAll(".opt").forEach(function (x) { var j = +x.dataset.i; x.disabled = true; x.dataset.state = j === right ? "risky" : (j === i ? "wrong" : ""); });
        el.querySelector("#r").innerHTML = "<p><strong>" + (ok ? "Yes." : "Not quite.") + "</strong> " + why + '</p><p><button type="button" class="btn primary" id="back">Back to the cell block</button></p>';
        var bk = el.querySelector("#back"); bk.focus(); bk.addEventListener("click", onDone);
      });
    });
  }
  function alcatraz(ctx) {
    var st = ctx.state, root = ctx.root, esc = ctx.esc; st.alcDone = st.alcDone || [];
    function menu() {
      var n = st.alcDone.length, all = n === CASES.length;
      root.innerHTML = '<p>Alcatraz is where confident-sounding mistakes get locked up. Work through the four cases. Each is a way a chatbot can go wrong while sounding fine.</p><ul class="cells" role="list">' +
        CASES.map(function (c, i) { var d = st.alcDone.indexOf(c.id) > -1; return '<li><button type="button" class="cell" data-i="' + i + '"><span class="cn">' + (i + 1) + '</span><span class="ct2">' + esc(c.title) + '</span><span class="cs" data-d="' + d + '">' + (d ? "Cleared" : "Locked") + "</span></button></li>"; }).join("") + '</ul><p class="prog">Cases cleared: ' + n + " of " + CASES.length + (all ? ". You are free to go." : ".") + "</p>" + (all ? '<p class="takeaway"><strong>What to remember:</strong> a fluent answer is not a true one. Check sources yourself, ask neutral questions, and notice when a tool is claiming to know something it cannot.</p>' : "") + '<p><button type="button" class="btn ' + (all ? "primary" : "") + '" data-close>' + (all ? "Release my token" : "Leave for now") + "</button></p>";
      root.querySelectorAll(".cell").forEach(function (b) { b.addEventListener("click", function () { open(+b.dataset.i); }); });
    }
    function open(i) {
      var c = CASES[i];
      root.innerHTML = '<h3 class="casehead">Case ' + (i + 1) + ": " + esc(c.title) + '</h3><div id="case"></div>';
      var h = root.querySelector(".casehead"); h.tabIndex = -1; h.focus();
      c.run(ctx, root.querySelector("#case"), function () {
        var first = st.alcDone.indexOf(c.id) < 0; if (first) st.alcDone.push(c.id); ctx.save();
        if (st.alcDone.length === CASES.length) ctx.complete("alcatraz"); else ctx.touch();
        menu(); var b = root.querySelector(".cell[data-i='" + i + "']"); if (b) b.focus(); ctx.say("Case cleared. " + st.alcDone.length + " of " + CASES.length + ".");
      });
    }
    menu();
  }

  return { cards: CARDS, fog: fog, alcatraz: alcatraz };
})();
(window.CCOk = window.CCOk || {})["board-fog.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
