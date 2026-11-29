/* Mini-activities that run inside a square's card. Each takes a context from board.js:
   { root, esc, say, state, save, complete(key), BOARD }
   and fills ctx.root. Everything is pre-written: no model runs here. */
window.BoardActivities = (function () {
  "use strict";

  /* ---------- Ocean Avenue: turn the dial ---------- */
  var LEVELS = ["Very focused", "Focused", "Balanced", "Creative", "Wild"];
  var SAMPLES = [
    ["that it keeps the city cool.", "that it keeps the city cool."],
    ["that it keeps the city cool.", "that it makes the city feel quiet."],
    ["that it turns the bridge into a mystery.", "that it softens the whole skyline."],
    ["that it hums like a slow neighbor who never knocks.", "that it folds streets into paper."],
    ["that the Tuesday moon taxes our umbrellas in silent blue.", "that fog tastes like cable-car banjos."]
  ];
  function temp(ctx) {
    var tried = {}, flip = 0;
    ctx.root.innerHTML =
      '<p>A language model picks its next word from a list of likely options. The <strong>temperature</strong> setting changes how adventurous that pick is. Slide it and watch one sentence change.</p>' +
      '<p class="prompt-line"><em>Prompt: "The best thing about San Francisco fog is…"</em></p>' +
      '<label for="dial">Temperature: <strong id="dialName">Balanced</strong></label>' +
      '<input type="range" id="dial" min="0" max="4" step="1" value="2" aria-valuetext="Balanced">' +
      '<div class="scale" aria-hidden="true"><span>Predictable</span><span>Surprising</span></div>' +
      '<div class="out" id="dialOut" role="status"></div>' +
      '<p><button type="button" class="btn" id="again">Try again at this setting</button> <span id="dialProg" class="prog"></span></p>' +
      '<p class="proto">These samples are pre-written to show the idea. No model is running.</p>';
    var dial = ctx.root.querySelector("#dial"), out = ctx.root.querySelector("#dialOut");
    function update(announce) {
      var v = +dial.value; tried[v] = 1;
      dial.setAttribute("aria-valuetext", LEVELS[v]); ctx.root.querySelector("#dialName").textContent = LEVELS[v];
      out.innerHTML = '<span class="typed">…' + ctx.esc(SAMPLES[v][flip % 2]) + "</span>";
      var n = Object.keys(tried).length;
      ctx.root.querySelector("#dialProg").textContent = n >= 4 ? "Stamp earned." : "Settings tried: " + n + " of 4 needed.";
      if (n >= 4) finish();
    }
    var done = false;
    function finish() {
      if (done) return; done = true;
      ctx.complete("temp");
      ctx.root.insertAdjacentHTML("beforeend", '<p class="takeaway"><strong>What to remember:</strong> low settings repeat the safest word, so answers look alike. High settings take more risks, so answers vary and sometimes stop making sense. Neither is "correct". It depends on the job.</p>');
    }
    dial.addEventListener("input", function () { flip = 0; update(); });
    ctx.root.querySelector("#again").addEventListener("click", function () { flip++; update(); });
    update();
  }

  /* ---------- Haight Street: which prompt goes wrong? ---------- */
  var ROUNDS = [
    { goal: "You need sources for an essay.", opts: [
      { t: "Give me three peer-reviewed sources on AI in education, with exact page numbers.", risky: true, why: "It asks for exact, checkable details with no material to work from. Models often invent convincing citations." },
      { t: "Explain in plain words what \"peer review\" means.", why: "A general explanation. Easy to double-check and unlikely to need an exact fact." },
      { t: "Make this paragraph I pasted shorter.", why: "You supplied the material, so the model reshapes it instead of recalling facts." }] },
    { goal: "You want a number.", opts: [
      { t: "Here is our attendance table. Which month was highest?", why: "The data is in front of it, and you can check the answer against the table." },
      { t: "What was the exact attendance at every SFSU club meeting last year?", risky: true, why: "No model can know this. It may produce confident numbers anyway." },
      { t: "Suggest ways to chart this table.", why: "A design question about material you gave it." }] },
    { goal: "You want to know a rule.", opts: [
      { t: "Help me write an email asking my professor about their AI policy.", why: "It helps you ask the person who actually knows." },
      { t: "Quote my professor's exact current AI policy.", risky: true, why: "It has no access to your class. A quote would be made up." },
      { t: "List questions I should ask about an AI policy.", why: "Brainstorming. Nothing here needs to be exactly right." }] }
  ];
  function prompt(ctx) {
    var r = 0, score = 0;
    function render() {
      var R = ROUNDS[r];
      ctx.root.innerHTML = '<p>Models are good at some requests and unreliable at others. Round <strong>' + (r + 1) + " of " + ROUNDS.length + "</strong>.</p><p><strong>" + ctx.esc(R.goal) + '</strong> Which prompt is <em>most likely</em> to get a made-up answer?</p><div class="opts" role="group" aria-label="Prompts">' +
        R.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '">' + ctx.esc(o.t) + "</button>"; }).join("") + '</div><div id="fb" role="status"></div>';
      ctx.root.querySelectorAll(".opt").forEach(function (b) { b.addEventListener("click", function () { pick(+b.dataset.i); }); });
    }
    function pick(i) {
      var R = ROUNDS[r], ok = !!R.opts[i].risky; if (ok) score++;
      ctx.root.querySelectorAll(".opt").forEach(function (b, j) {
        b.disabled = true; b.dataset.state = R.opts[j].risky ? "risky" : (j === i ? "wrong" : "");
        b.insertAdjacentHTML("beforeend", '<span class="why">' + (R.opts[j].risky ? "Most likely to go wrong. " : "") + ctx.esc(R.opts[j].why) + "</span>");
      });
      var last = r === ROUNDS.length - 1;
      ctx.root.querySelector("#fb").innerHTML = "<p><strong>" + (ok ? "Yes." : "Not quite.") + '</strong></p><button type="button" class="btn primary" id="nx">' + (last ? "See my result" : "Next round") + "</button>";
      ctx.say(ok ? "Correct." : "Not quite. The risky prompt is marked.");
      var nx = ctx.root.querySelector("#nx"); nx.focus();
      nx.addEventListener("click", function () { if (last) end(); else { r++; render(); ctx.root.querySelector(".opt").focus(); } });
    }
    function end() {
      ctx.complete("prompt");
      ctx.root.innerHTML = '<p><strong>You spotted ' + score + " of " + ROUNDS.length + ' risky prompts.</strong></p><p class="takeaway"><strong>Rule of thumb:</strong> models are safest when you give them the material and ask them to work with it. Be careful when you ask for exact facts, numbers or quotes they cannot have. Always check anything exact.</p><p><button type="button" class="btn" id="redo">Play again</button></p>';
      ctx.root.querySelector("#redo").addEventListener("click", function () { r = 0; score = 0; render(); });
    }
    render();
  }

  /* ---------- The Mission: who is missing? ---------- */
  var GROUPS = [
    { id: "res", name: "Live on campus", data: 45, campus: 15 },
    { id: "com", name: "Commute, full time", data: 30, campus: 35 },
    { id: "tra", name: "Transfer students", data: 12, campus: 20 },
    { id: "eve", name: "Evening or part-time", data: 8, campus: 18 },
    { id: "par", name: "Working parents", data: 5, campus: 12 }
  ];
  function missing(ctx) {
    ctx.root.innerHTML = '<p>A team trains an AI on a survey to predict which campus services students need. Here is who answered the survey.</p>' +
      '<p class="proto">Made-up numbers, for this exercise only.</p>' +
      '<div class="bars" id="bars">' + GROUPS.map(function (g) { return '<div class="barrow"><span class="bl">' + g.name + '</span><span class="bar"><i style="width:' + g.data + '%"></i></span><span class="bn">' + g.data + "%</span></div>"; }).join("") + "</div>" +
      '<fieldset id="guess"><legend>Which groups do you think are underrepresented? Pick any, then compare.</legend>' +
      GROUPS.map(function (g) { return '<label class="chk"><input type="checkbox" value="' + g.id + '"> ' + g.name + "</label>"; }).join("") + '</fieldset>' +
      '<p><button type="button" class="btn primary" id="cmp">Compare with the whole campus</button></p><div id="step2"></div>';
    ctx.root.querySelector("#cmp").addEventListener("click", compare);
    function compare() {
      var guess = [].map.call(ctx.root.querySelectorAll("#guess input:checked"), function (i) { return i.value; });
      var gaps = GROUPS.filter(function (g) { return g.campus - g.data >= 5; }), gapIds = gaps.map(function (g) { return g.id; });
      var caught = guess.filter(function (g) { return gapIds.indexOf(g) > -1; }).length;
      ctx.root.querySelector("#bars").innerHTML = '<p class="legend"><span class="k s"></span> In the survey <span class="k c"></span> On campus</p>' + GROUPS.map(function (g) {
        var gap = gapIds.indexOf(g.id) > -1;
        return '<div class="barrow' + (gap ? " gap" : "") + '"><span class="bl">' + g.name + '</span><span class="bar two"><i class="s" style="width:' + g.data + '%"></i><i class="c" style="width:' + g.campus + '%"></i></span><span class="bn">' + g.data + "% vs " + g.campus + "%" + (gap ? ", missing" : "") + "</span></div>";
      }).join("");
      ctx.root.querySelector("#guess").hidden = true; ctx.root.querySelector("#cmp").parentNode.hidden = true;
      ctx.root.querySelector("#step2").innerHTML = '<p><strong>You caught ' + caught + " of " + gaps.length + " underrepresented groups.</strong> " + (caught < gaps.length ? "Marked rows show the ones to look at again." : "Nothing missed.") + '</p><fieldset><legend>What would you do next?</legend>' +
        [["ask", "Ask the missing groups directly."], ["weight", "Give their answers more weight."], ["use", "Use the survey as is. The model will figure it out."], ["drop", "Throw the survey away."]].map(function (o) { return '<label class="chk"><input type="radio" name="act" value="' + o[0] + '"> ' + o[1] + "</label>"; }).join("") + '</fieldset><p><button type="button" class="btn primary" id="doAct">See what that means</button></p><div id="fb2" role="status"></div>';
      ctx.say("Comparison shown. You caught " + caught + " of " + gaps.length + ".");
      ctx.root.querySelector("#doAct").addEventListener("click", function () {
        var v = ctx.root.querySelector('input[name="act"]:checked'); if (!v) { ctx.root.querySelector("#fb2").innerHTML = '<p class="error">Pick one to continue.</p>'; return; }
        var msg = { ask: "Best first step. Missing groups often need to be asked, not guessed at, and you learn what the survey got wrong.", weight: "Reasonable, but risky with very few answers: a handful of people end up speaking for a whole group. Use it with care, alongside asking.", use: "This is how bias gets built in. The model learns mostly from the people who answered, and then serves them best.", drop: "Too far. The survey still has value. The fix is to fill the gaps, not to discard what you have." }[v.value];
        ctx.root.querySelector("#fb2").innerHTML = '<p>' + msg + '</p><p class="takeaway"><strong>What to remember:</strong> a model reflects who is in the data. Before trusting it, ask who is missing.</p>';
        ctx.complete("missing");
      });
    }
  }

  /* ---------- Town Hall: the community deck ---------- */
  var CH = { ok: "Okay", no: "Not okay", dep: "It depends" };
  function deck(ctx) {
    var S = ctx.BOARD.scenarios, st = ctx.state;
    st.cvotes = st.cvotes || {};
    if (!st.cdeck || st.cdeck.length !== S.length) { st.cdeck = S.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; }); st.cidx = 0; }
    var unanswered = st.cdeck.filter(function (i) { return !st.cvotes[S[i].id]; });
    var idx = unanswered.length ? unanswered[(st.cidx || 0) % unanswered.length] : st.cdeck[(st.cidx || 0) % st.cdeck.length];
    var sc = S[idx], mine = st.cvotes[sc.id];
    var answered = Object.keys(st.cvotes).length;
    ctx.root.innerHTML = '<p class="deckmeta">Card ' + (answered + (mine ? 0 : 1)) + " of " + S.length + (unanswered.length === 0 ? " (you have answered them all)" : "") + '</p><blockquote class="quote">' + ctx.esc(sc.text) + '</blockquote>' +
      (mine ? "" : '<fieldset><legend>What do you think?</legend><div class="votes">' + Object.keys(CH).map(function (k) { return '<span><input type="radio" name="v" id="v-' + k + '" value="' + k + '"><label for="v-' + k + '">' + CH[k] + "</label></span>"; }).join("") + '</div></fieldset><label for="why">One line on why (optional)</label><input type="text" id="why" maxlength="120"><p class="proto">Stays on this device. Please do not include names.</p><p><button type="button" class="btn primary" id="cast">Cast my answer</button></p>') +
      '<div id="tally" role="status"></div><p><button type="button" class="btn" id="nextCard">Draw another card</button> <a class="btn" href="wall.html">See the concern wall</a></p>';
    function tally(choice) {
      var b = sc.base, t = { ok: b.ok + (choice === "ok" ? 1 : 0), no: b.no + (choice === "no" ? 1 : 0), dep: b.dep + (choice === "dep" ? 1 : 0) }, total = t.ok + t.no + t.dep;
      ctx.root.querySelector("#tally").innerHTML = '<p><strong>How people answered so far</strong> <span class="proto">(sample responses, placeholder)</span></p><div class="bars">' + Object.keys(CH).map(function (k) {
        var pct = Math.round(100 * t[k] / total);
        return '<div class="barrow' + (k === choice ? " me" : "") + '"><span class="bl">' + CH[k] + (k === choice ? " (you)" : "") + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><span class="bn">' + pct + "%</span></div>";
      }).join("") + "</div>" + (st.cvotes[sc.id] && st.cvotes[sc.id].r ? '<p class="proto">Your reason: ' + ctx.esc(st.cvotes[sc.id].r) + "</p>" : "");
    }
    if (mine) tally(mine.c);
    var cast = ctx.root.querySelector("#cast");
    if (cast) cast.addEventListener("click", function () {
      var v = ctx.root.querySelector('input[name="v"]:checked');
      if (!v) { ctx.root.querySelector("#tally").innerHTML = '<p class="error">Pick an answer first.</p>'; return; }
      st.cvotes[sc.id] = { c: v.value, r: ctx.root.querySelector("#why").value.trim() }; ctx.save();
      ctx.root.querySelector("fieldset").hidden = true; ctx.root.querySelector('label[for="why"]').hidden = true; ctx.root.querySelector("#why").hidden = true; cast.parentNode.hidden = true;
      tally(v.value); ctx.say("Answer recorded. Results shown."); ctx.complete("deck");
    });
    ctx.root.querySelector("#nextCard").addEventListener("click", function () { st.cidx = (st.cidx || 0) + 1; ctx.save(); ctx.again(); });
  }

  return { temp: temp, prompt: prompt, missing: missing, deck: deck };
})();
(window.CCOk = window.CCOk || {})["board-activities.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
