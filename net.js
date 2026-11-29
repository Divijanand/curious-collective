/* Bad-connection safety net. Loads first, in the head, and needs nothing else.
   - A file that fails, stalls, arrives cut off or arrives as a sign-in page gets a message and a Try again button.
   - Pictures that fail get a placeholder, one automatic retry, then a button.
   - While you are offline, links to other pages keep you here instead of showing the browser's error page.
   - What you type in the longer boxes is kept on this device until it is saved.
   Each file the page cannot do without ends by marking itself in CCOk (scripts) or setting --ok-name (styles),
   so a missing mark means it did not arrive whole, whatever the server claimed. */
(function () {
  "use strict";
  var REQUIRED = ["loader.js", "team-data.js", "alive.js", "board-data.js", "board-activities.js", "board-activities2.js", "board-fog.js", "board.js", "preview.js", "wall.js"];
  var SLOW_AFTER = 12000, PROBE_LIMIT = 10000, IMAGE_RETRY_AFTER = 3000;
  window.CCOk = window.CCOk || {};

  var MSG = {
    broken: "Part of this page didn’t load.",
    slow: "This is taking longer than usual. Your connection may be slow.",
    images: "Some pictures didn’t load.",
    offline: "You’re offline. This page stays open, but other pages won’t load until you reconnect.",
    stay: "You’re still offline, so we kept you on this page.",
    noNet: "Still no connection. Check your Wi-Fi or mobile data, then try again.",
    server: "The server is having trouble. Wait a minute, then try again.",
    portal: "This network may want you to sign in first. Open its sign-in page, then try again."
  };

  var failed = [], brokenImages = [], loaded = false, bar, barText, barButton, barKind = "", retrying = false;

  /* ---------- the message bar (styled here, because the style sheets may be what failed) ---------- */
  function show(kind, text, button) {
    if (!document.body) { setTimeout(function () { show(kind, text, button); }, 500); return; }
    if (!bar) {
      bar = document.createElement("div"); bar.className = "netbar";
      bar.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:1000;max-width:640px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 16px;background:#183B30;color:#F1EEE5;border:2px solid #D9A57B;border-radius:12px;font:500 1rem/1.5 'Hanken Grotesk',Arial,sans-serif";
      barText = document.createElement("p"); barText.style.cssText = "margin:0;flex:1 1 220px"; barText.setAttribute("role", "status");
      barButton = document.createElement("button"); barButton.type = "button";
      barButton.style.cssText = "min-height:44px;padding:8px 20px;border:0;border-radius:999px;background:#F1EEE5;color:#183B30;font:600 1rem/1.2 'Hanken Grotesk',Arial,sans-serif;cursor:pointer";
      barButton.addEventListener("click", function () { if (barKind === "images") retryImages(); else retry(); });
      bar.appendChild(barText); bar.appendChild(barButton); document.body.appendChild(bar);
    }
    /* an open card sits above the whole page, so the message has to live inside it to be seen and pressed */
    var host = document.querySelector("dialog[open]") || document.body;
    if (bar.parentNode !== host) host.appendChild(bar);
    barKind = kind; bar.hidden = false; barText.textContent = text;
    barButton.hidden = button === false; barButton.textContent = "Try again"; barButton.removeAttribute("aria-disabled");
  }
  function hide() { if (bar) { bar.hidden = true; barKind = ""; } }

  /* ---------- which files did not arrive ---------- */
  function fileName(url) { return url.split("?")[0].split("/").pop(); }
  function missing() {
    var out = [];
    [].forEach.call(document.scripts, function (s) {
      var n = s.src && fileName(s.src);
      if (n && REQUIRED.indexOf(n) > -1 && !window.CCOk[n]) out.push({ url: s.src, type: "javascript" });
    });
    var css = getComputedStyle(document.documentElement);
    [].forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (l) {
      if (l.href.indexOf(location.origin + "/") !== 0) return;
      if (!css.getPropertyValue("--ok-" + fileName(l.href).replace(/\.css$/, "")).trim()) out.push({ url: l.href, type: "css" });
    });
    return out;
  }

  /* Loading placeholders would shimmer for ever, so swap them for a sentence. */
  function settle() {
    [].forEach.call(document.querySelectorAll(".skel, .sk-card"), function (el) { el.style.display = "none"; });
    [[".team", "team-data.js alive.js", "The team cards didn’t load."],
     ["#wall", "wall.js", "The notes didn’t load."],
     ["#boardView", "board-data.js board.js board-activities.js board-activities2.js board-fog.js", "The board didn’t load."],
     ["#pv", "board-data.js preview.js", "The board preview didn’t load."]].forEach(function (row) {
      var el = document.querySelector(row[0]);
      var hit = el && failed.some(function (f) { return row[1].split(" ").indexOf(fileName(f.url)) > -1; });
      if (!hit || document.querySelector('[data-loadfail="' + row[0] + '"]')) return;
      el.removeAttribute("aria-busy");
      var p = document.createElement("p"); p.setAttribute("data-loadfail", row[0]); p.textContent = row[2] + " Use Try again below.";
      p.style.cssText = "max-width:1100px;margin:24px auto;padding:0 16px;font-weight:600";
      el.parentNode.insertBefore(p, el);
    });
  }

  function check() {
    loaded = true; failed = missing();
    if (failed.length) { settle(); show("broken", MSG.broken); autoRetry(); }
    else if (barKind === "slow") hide();
  }

  /* ---------- retry: reload only once the files really can be fetched, so a retry never loses the page ---------- */
  function probe(item) {
    var stop = window.AbortController ? new AbortController() : null, timer = stop && setTimeout(function () { stop.abort(); }, PROBE_LIMIT);
    return fetch(item.url, { cache: "reload", signal: stop ? stop.signal : undefined }).then(function (r) {
      var type = r.headers.get("content-type") || "";
      return r.text().then(function (body) {
        clearTimeout(timer);
        if (!r.ok) throw "server";
        if (item.type === "page" ? body.indexOf('id="main"') < 0 : type.indexOf(item.type) < 0) throw "portal";
      });
    }).catch(function (e) { clearTimeout(timer); throw e === "server" || e === "portal" ? e : "noNet"; });
  }
  function retry() {
    if (retrying) return;                                        // a second tap does nothing
    retrying = true;
    if (barButton) { barButton.textContent = "Trying…"; barButton.setAttribute("aria-disabled", "true"); }
    var list = failed.length ? failed : [{ url: location.href.split("#")[0], type: "page" }];
    Promise.all(list.map(probe)).then(function () { location.reload(); }, function (why) { retrying = false; show(barKind || "broken", MSG[why]); });
  }
  /* One quiet retry on its own, at most once a minute, covers a dropped or switched connection. */
  function autoRetry() {
    try {
      var key = "ccRetried:" + location.pathname;
      if (Date.now() - (+sessionStorage.getItem(key) || 0) < 60000) return;
      sessionStorage.setItem(key, Date.now());
    } catch (e) { return; }
    setTimeout(function () { if (navigator.onLine !== false) retry(); }, 2000);
  }

  var slowTimer = setTimeout(function () { if (!loaded) show("slow", MSG.slow); }, SLOW_AFTER);
  window.addEventListener("load", function () { clearTimeout(slowTimer); check(); });

  /* ---------- pictures ---------- */
  var PLACEHOLDER = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#D7D7C8"/><text x="150" y="205" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#183B30">Picture didn’t load</text></svg>');
  function restore(img) { var src = img.getAttribute("data-failed-src"); if (src) { img.removeAttribute("data-failed-src"); img.src = src; } }
  function retryImages() { var list = brokenImages; brokenImages = []; hide(); list.forEach(restore); }
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || img.classList.contains("ti") || img.classList.contains("cardart")) return;   // board art has a text fallback of its own
    var src = img.getAttribute("src"); if (!src || src.indexOf("data:") === 0) return;
    img.setAttribute("data-failed-src", src); img.src = PLACEHOLDER;
    if (!img.hasAttribute("data-retried")) { img.setAttribute("data-retried", "1"); setTimeout(function () { restore(img); }, IMAGE_RETRY_AFTER); return; }
    brokenImages.push(img);
    if (!barKind || barKind === "images") show("images", MSG.images);
  }, true);

  /* ---------- going offline and coming back ---------- */
  window.addEventListener("offline", function () { show("offline", MSG.offline, false); });
  window.addEventListener("online", function () {
    if (barKind === "offline") hide();
    if (loaded) failed = missing();
    if (failed.length) { show("broken", MSG.broken); retry(); }
    else if (brokenImages.length) retryImages();
  });
  document.addEventListener("click", function (e) {
    if (navigator.onLine !== false || !e.target.closest) return;
    var a = e.target.closest("a[href]");
    if (!a || a.origin !== location.origin || (a.pathname === location.pathname && a.hash)) return;
    e.preventDefault(); show("offline", MSG.stay, false);
  });

  /* ---------- keep what was typed ---------- */
  var FIELDS = "#ta, #text, #name, #showName, input[name='kind']", KEEP_FOR = 7 * 864e5;
  function draftKey(el) {
    var title = el.id === "ta" && document.getElementById("cardTitle");
    return "ccDraft:" + fileName(location.pathname) + ":" + (el.name === "kind" ? "kind" : el.id) + (title ? ":" + title.textContent : "");
  }
  function keep(e) {
    var el = e.target; if (!el.matches || !el.matches(FIELDS)) return;
    var value = el.type === "checkbox" ? el.checked : el.value;
    try { if (value === "" || value === false) localStorage.removeItem(draftKey(el)); else localStorage.setItem(draftKey(el), JSON.stringify({ v: value, at: Date.now() })); } catch (err) {}
  }
  document.addEventListener("input", keep); document.addEventListener("change", keep);
  function bringBack(el) {
    if (el.ccRestored) return; el.ccRestored = true;
    var d; try { d = JSON.parse(localStorage.getItem(draftKey(el))); } catch (err) {}
    if (!d || Date.now() - d.at > KEEP_FOR) return;
    if (el.type === "radio") { if (el.value !== d.v) return; el.checked = true; }
    else if (el.type === "checkbox") el.checked = !!d.v;
    else el.value = d.v;
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  window.CCDraft = {
    clear: function (els) { [].forEach.call(els, function (el) { if (el) try { localStorage.removeItem(draftKey(el)); } catch (err) {} }); }
  };
  function restoreAll() { [].forEach.call(document.querySelectorAll(FIELDS), bringBack); }
  window.addEventListener("DOMContentLoaded", function () {
    restoreAll();                                                 // the page's own scripts have run by now
    new MutationObserver(restoreAll).observe(document.body, { childList: true, subtree: true });
  });
})();
