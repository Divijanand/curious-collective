/* The AI news sidebar: a button in the header opens a panel from the right. Items come from news-data.js (written by hand)
   and news-auto.js (written daily by tools/update_news.py).
   A native dialog keeps focus inside, closes on Esc and returns focus to the button. */
(function () {
  "use strict";
  var data = window.NEWS || { checked: "", items: [] }, auto = window.NEWS_AUTO || { checked: "", items: [] };
  var items = data.items.concat(auto.items.map(function (n) { return { date: n.date, title: n.title, sources: n.sources, auto: true }; }))
    .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }).slice(0, 12);
  var head = document.querySelector(".site-head .wrap");
  if (!items.length || !head || !window.HTMLDialogElement) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function day(iso) { return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "newsbtn"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-controls", "newsPanel");
  btn.textContent = "AI news";
  head.appendChild(btn);

  var dlg = document.createElement("dialog");
  dlg.id = "newsPanel"; dlg.className = "newspanel"; dlg.setAttribute("aria-labelledby", "newsTitle");
  dlg.innerHTML = '<div class="newsin"><div class="newshead"><h2 id="newsTitle">AI news</h2><button type="button" class="newsclose">Close</button></div>' +
    '<p class="newsnote">' + (auto.checked
      ? 'Checked daily, last on <time datetime="' + esc(auto.checked) + '">' + day(auto.checked) + "</time>." + (Date.now() - new Date(auto.checked + "T12:00:00") > 3 * 864e5 ? " The daily check seems to have stopped, so newer stories may be missing." : "") + " Stories marked automatic were covered by at least two outlets. The headline is the first outlet\u2019s own, and nobody at the club has checked it."
      : 'Picked by hand. Sources checked <time datetime="' + esc(data.checked) + '">' + day(data.checked) + "</time>.") + "</p><ol>" +
    items.map(function (n) {
      return '<li><time datetime="' + esc(n.date) + '">' + day(n.date) + "</time>" + (n.auto ? ' <span class="newstag">Automatic</span>' : "") + "<h3>" + esc(n.title) + "</h3>" + (n.text ? "<p>" + esc(n.text) + "</p>" : "") + '<p class="newssrc">' + (n.sources.length > 1 ? "Sources: " : "Source: ") +
        n.sources.filter(function (s) { return /^https:\/\//.test(s.url); }).map(function (s) {
          return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + '<span class="sr"> (opens in a new tab)</span></a>';
        }).join(", ") + "</p></li>";
    }).join("") + "</ol></div>";
  document.body.appendChild(dlg);

  btn.addEventListener("click", function () { dlg.showModal(); document.documentElement.classList.add("news-open"); });
  dlg.querySelector(".newsclose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });      // a click on the dimmed page
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("news-open"); });
})();
