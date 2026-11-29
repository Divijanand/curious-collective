/* Scrapbook cutouts for the road: San Francisco places, street signs, tech bits and fan keepsakes.
   All drawn here as flat vector shapes. No team, company or product logos.
   Each item: name, w, h (its box), svg (drawn from 0,0). */
window.ROAD_ART = (function () {
  "use strict";
  var F = "#183B30", I = "#F7F4EC", C = "#BA7D51", L = "#D9A57B", S = "#A9C4AE", B = "#A9BCC9",
      RED = "#B23A2E", MAROON = "#8E2F2A", GOLD = "#D9B166", INK = "#26241F", SKY = "#CFE0EA";
  var HAND = "font-family:Caveat,'Segoe Print','Comic Sans MS',cursive;font-weight:700";
  var SANS = "font-family:'Hanken Grotesk',Arial,sans-serif;font-weight:700";

  function r(x, y, w, h, f, rx, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '" ' + (extra || "") + "/>"; }
  function c(x, y, rad, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + f + '" ' + (extra || "") + "/>"; }
  function p(d, f, extra) { return '<path d="' + d + '" fill="' + f + '" ' + (extra || "") + "/>"; }
  function line(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function text(x, y, s, size, col, style, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + col + '" font-size="' + size + '" style="' + (style || HAND) + '" ' + (extra || "") + ">" + s + "</text>"; }
  var WHITE = 'stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';   // die-cut sticker edge
  function tape(x, y, rot) { return '<rect x="' + x + '" y="' + y + '" width="34" height="11" fill="#E8D9A8" opacity=".85" transform="rotate(' + rot + " " + (x + 17) + " " + (y + 5) + ')"/>'; }

  /* a photo-book print: white frame, picture, handwritten caption, a strip of tape */
  function polaroid(caption, scene) {
    return r(0, 6, 108, 118, "#fff", 3, 'stroke="#D9D4C6" stroke-width="1"') + r(7, 13, 94, 78, SKY, 1) +
      '<svg x="7" y="13" width="94" height="78" viewBox="0 0 94 78" overflow="hidden">' + scene + "</svg>" +
      text(54, 113, caption, 17, INK) + tape(37, 0, -5);
  }
  var water = r(0, 58, 94, 20, B);

  /* The little cable car that drives the road (drawn facing right, centred on 0,0) */
  var CAR =
    '<rect x="-21" y="-17" width="42" height="6" rx="3" fill="' + GOLD + '" stroke="#fff" stroke-width="1.2"/>' +
    '<rect x="-13" y="-21" width="26" height="5" rx="2" fill="' + MAROON + '"/>' +
    '<rect x="-19" y="-12" width="38" height="21" rx="2" fill="' + MAROON + '" stroke="#fff" stroke-width="1.2"/>' +
    '<rect x="-16" y="-10" width="7" height="9" fill="' + I + '"/><rect x="-7" y="-10" width="7" height="9" fill="' + I + '"/><rect x="2" y="-10" width="7" height="9" fill="' + I + '"/>' +
    '<path d="M11 -11 V6 M18 -11 V6" stroke="' + GOLD + '" stroke-width="1.6" fill="none"/>' +
    '<rect x="-21" y="3" width="42" height="4" rx="1" fill="' + GOLD + '"/>' +
    '<rect x="-17" y="9" width="34" height="3" fill="' + INK + '"/>' +
    '<circle cx="-11" cy="13" r="4" fill="' + INK + '"/><circle cx="11" cy="13" r="4" fill="' + INK + '"/><circle cx="-11" cy="13" r="1.4" fill="#C9CFC9"/><circle cx="11" cy="13" r="1.4" fill="#C9CFC9"/>';

  var list = [
    { name: "bridge", w: 108, h: 126, svg: polaroid("the bridge", water + r(22, 14, 7, 52, C) + r(64, 14, 7, 52, C) + r(20, 24, 11, 4, C) + r(62, 24, 11, 4, C) + line("M-4 48 Q14 20 25 16 Q47 56 68 16 Q80 22 98 48", F, 1.6) + r(0, 50, 94, 4, C) + r(8, 8, 26, 6, "#fff", 3)) },
    { name: "stop", w: 46, h: 70, stop: true, svg: r(21, 38, 4, 30, "#6B6F6A", 2) + p("M14 2 H32 L44 14 V32 L32 44 H14 L2 32 V14Z", RED, WHITE) + text(23, 28, "STOP", 12, "#fff", SANS) },
    { name: "pennant", w: 112, h: 56, svg: line("M7 4 V52", "#7A5A32", 4) + p("M9 8 L108 24 L9 42Z", RED, WHITE) + r(9, 8, 7, 34, GOLD) + text(47, 30, "go niners!", 16, GOLD) },
    { name: "ladies", w: 108, h: 126, svg: polaroid("painted ladies", r(0, 62, 94, 16, S) + [0, 1, 2, 3].map(function (i) { var x = 5 + i * 22, col = [L, S, B, "#E8C7C0"][i]; return r(x, 34, 19, 30, col) + p("M" + (x - 2) + " 34 L" + (x + 9.5) + " 20 L" + (x + 21) + " 34Z", F) + r(x + 6, 40, 7, 8, I) + r(x + 6, 53, 7, 11, MAROON); }).join("")) },
    { name: "sutro", w: 50, h: 94, svg: line("M10 90 L19 8 M40 90 L31 8 M25 90 V2", "#C4533F", 4) + line("M13 62 H37 M15 40 H35 M17 20 H33", "#fff", 3) + r(2, 66, 46, 9, "#DDE6EA", 4, 'opacity=".92"') },
    { name: "coffee", w: 50, h: 62, svg: p("M8 20 H38 L34 56 H12Z", I, WHITE) + r(7, 14, 32, 8, F, 2) + r(11, 32, 24, 13, C, 2) + line("M38 28 q10 2 6 12 q-2 5 -9 4", F, 3) + line("M18 9 q-5 -4 0 -8 M28 9 q-5 -4 0 -8", "#9AA59F", 2) },
    { name: "laptop", w: 96, h: 66, svg: r(14, 4, 68, 46, F, 4, WHITE) + r(19, 9, 58, 36, "#102A22", 2) + text(48, 31, "hello, world", 13, "#A9E0B4", "font-family:ui-monospace,Consolas,monospace") + p("M4 52 H92 L86 61 H10Z", "#B9C2BD", WHITE) },
    { name: "crossing", w: 52, h: 72, svg: r(24, 40, 4, 30, "#6B6F6A", 2) + p("M26 1 L50 25 L26 49 L2 25Z", "#F2C14E", WHITE) + c(28, 14, 3.5, INK) + line("M27 20 L23 30 L16 38 M23 30 L31 38 M26 22 L35 27 M26 22 L19 26", INK, 3) },
    { name: "rock", w: 108, h: 126, svg: polaroid("the rock", water + p("M8 60 Q30 30 50 36 Q74 28 88 60Z", F) + r(30, 28, 30, 14, I) + r(66, 16, 6, 26, I) + r(64, 12, 10, 6, C) + [34, 42, 50].map(function (x) { return r(x, 32, 4, 6, F); }).join("")) },
    { name: "pyramid", w: 50, h: 96, svg: p("M25 2 L42 92 H8Z", I, WHITE) + p("M25 2 L42 92 H25Z", "#D8DEDA") + line("M18 40 H32 M16 52 H34 M14 64 H36 M12 76 H38", B, 2) + r(5, 90, 40, 5, F, 2) },
    { name: "ticket", w: 104, h: 50, svg: p("M3 4 H101 V19 a6 6 0 0 0 0 12 V46 H3 V31 a6 6 0 0 0 0 -12Z", "#F3E3B5", WHITE) + line("M76 8 V42", "#B79B5B", 1.5) + text(40, 23, "MUNI TRANSFER", 10.5, MAROON, SANS) + text(40, 39, "one ride, any line", 14, INK) + text(88, 31, "22", 17, MAROON, SANS) },
    { name: "football", w: 74, h: 52, svg: p("M4 26 Q20 2 37 2 Q54 2 70 26 Q54 50 37 50 Q20 50 4 26Z", "#8A4B2A", WHITE) + line("M16 26 H58 M28 21 V31 M37 21 V31 M46 21 V31", "#fff", 2.4) + line("M14 15 Q24 26 14 37 M60 15 Q50 26 60 37", GOLD, 3) },
    { name: "coit", w: 44, h: 90, svg: p("M4 88 Q22 66 40 88Z", S) + p("M15 20 H29 L31 76 H13Z", I, WHITE) + r(13, 10, 18, 12, I, 3, WHITE) + [17, 22, 27].map(function (x) { return r(x - 1.5, 12, 3, 8, F, 1.5); }).join("") + line("M19 28 V72 M25 28 V72", "#C9CFC9", 2) },
    { name: "ferry", w: 108, h: 126, svg: polaroid("ferry building", water + r(8, 42, 78, 20, "#D8CDB4") + r(38, 10, 18, 34, "#E6DCC6") + p("M36 10 L47 0 L58 10Z", F) + c(47, 22, 6, I, 'stroke="' + F + '" stroke-width="1.5"') + line("M47 22 V18 M47 22 L50 24", F, 1.4) + [14, 24, 62, 72].map(function (x) { return r(x, 48, 6, 14, F, 3); }).join("")) },
    { name: "robotaxi", w: 88, h: 56, svg: p("M6 40 Q8 24 24 22 L34 12 H58 L72 24 Q84 26 84 40Z", "#F4F6F5", WHITE) + r(36, 16, 20, 9, "#9FC3D6", 3) + r(40, 3, 12, 9, F, 4) + c(46, 3, 3, "#6FD0E0") + c(24, 42, 8, INK) + c(66, 42, 8, INK) + c(24, 42, 3, "#C9CFC9") + c(66, 42, 3, "#C9CFC9") },
    { name: "sticky", w: 80, h: 76, svg: r(4, 8, 72, 66, "#FBE98C", 2) + tape(23, 2, 4) + text(40, 34, "ship it?", 19, INK) + text(40, 55, "ask first.", 19, MAROON) },
    { name: "chip", w: 58, h: 58, svg: [16, 26, 36].map(function (v) { return r(v, 2, 5, 54, "#8C938F", 1) + r(2, v, 54, 5, "#8C938F", 1); }).join("") + r(10, 10, 38, 38, F, 5, WHITE) + r(19, 19, 20, 20, C, 3) + text(29, 33, "AI", 11, "#fff", SANS) },
    { name: "stamp", w: 74, h: 88, svg: r(3, 3, 68, 82, "#fff", 0, 'stroke="#C9C3B2" stroke-width="3" stroke-dasharray="2 4"') + r(10, 10, 54, 54, SKY) + p("M10 64 Q26 34 40 52 Q52 36 64 64Z", S) + c(50, 24, 7, C) + text(37, 77, "SF 94132", 10, F, SANS) },
    { name: "sealion", w: 76, h: 52, svg: r(4, 38, 68, 10, "#9A7B52", 3) + p("M14 40 Q10 22 28 20 Q40 18 46 10 Q54 2 60 10 Q62 16 56 18 Q54 34 66 40Z", "#6E5B4B", WHITE) + c(54, 10, 1.6, "#fff") + text(24, 14, "arf!", 15, INK) },
    { name: "fog", w: 96, h: 52, svg: p("M18 38 Q4 38 6 27 Q9 18 21 20 Q24 6 42 8 Q56 9 59 19 Q72 12 80 24 Q94 24 90 35 Q86 40 76 38Z", "#E6EDF0", WHITE) + text(48, 50, "hi, i'm karl", 15, F, HAND, WHITE) }
  ];


  /* ---------- the travel collection: postcards, posters, stamps, ink marks and keepsakes ---------- */
  /* a postage stamp: toothed white paper, a picture, a place name */
  function stamp(label, value, scene) {
    var teeth = "";
    for (var x = 6; x <= 68; x += 10.3) teeth += c(x, 2, 3, "#fff") + c(x, 92, 3, "#fff");
    for (var y = 9; y <= 86; y += 11) teeth += c(2, y, 3, "#fff") + c(72, y, 3, "#fff");
    return teeth + r(2, 2, 70, 90, "#fff") + r(8, 8, 58, 64, SKY) + '<svg x="8" y="8" width="58" height="64" viewBox="0 0 58 64" overflow="hidden">' + scene + "</svg>" +
      text(37, 85, label, label.length > 8 ? 8 : 9.5, F, SANS) + text(56, 19, value, 9, "#fff", SANS, "stroke=\"" + MAROON + "\" stroke-width=\"3\" paint-order=\"stroke\"");
  }
  /* a travel poster: bold field, picture, two lines of lettering */
  function poster(bg, scene, top, bottom, ink) {
    return r(0, 0, 90, 126, "#fff", 2, 'stroke="#D9D4C6"') + r(5, 5, 80, 116, bg) + '<svg x="5" y="22" width="80" height="72" viewBox="0 0 80 72" overflow="hidden">' + scene + "</svg>" +
      text(45, 19, top, 11, ink, SANS, 'letter-spacing="1"') + text(45, 111, bottom, Math.min(18, Math.floor(172 / bottom.length)), ink) + tape(-8, 2, -38) + tape(64, 2, 38);
  }
  function ink(col, body) { return '<g opacity=".9" fill="none" stroke="' + col + '">' + body + "</g>"; }
  function inkText(x, y, t, size, col, extra) { return text(x, y, t, size, col, SANS, 'stroke="none" ' + (extra || "")); }

  var travel = [
    { name: "postcard", w: 136, h: 90, svg: r(0, 0, 136, 90, "#fff", 3, 'stroke="#D9D4C6"') + r(6, 6, 124, 78, "#F2C98A") + c(96, 38, 18, "#E58E5A") + p("M6 62 Q40 40 70 58 T130 52 V84 H6Z", MAROON) + p("M6 72 Q50 60 90 72 T130 68 V84 H6Z", F) + text(48, 25, "greetings from", 15, F) + text(48, 52, "SF", 30, "#fff", SANS, 'stroke="' + F + '" stroke-width="3" paint-order="stroke"') + tape(51, -5, 3) },
    { name: "poster-visit", w: 90, h: 126, svg: poster(F, c(58, 18, 12, L) + r(18, 18, 6, 46, C) + r(54, 18, 6, 46, C) + r(16, 28, 10, 3, C) + r(52, 28, 10, 3, C) + line("M-4 50 Q10 22 21 20 Q39 62 57 20 Q70 24 86 50", L, 1.6) + r(0, 52, 80, 4, C) + r(0, 60, 80, 12, B), "VISIT", "San Francisco", I) },
    { name: "poster-fog", w: 90, h: 126, svg: poster(B, line("M30 70 L37 4 M50 70 L43 4 M40 70 V0", F, 3) + line("M33 42 H47 M35 22 H45", F, 2) + r(-6, 30, 58, 9, "#fff", 4, 'opacity=".9"') + r(26, 48, 62, 10, "#fff", 5, 'opacity=".95"') + r(-4, 62, 70, 12, "#fff", 6), "FOG CITY", "layers, always", F) },
    { name: "poster-cable", w: 90, h: 126, svg: poster(L, p("M-4 66 L84 30 V80 H-4Z", F) + '<g transform="translate(40 36) rotate(-22) scale(1.25)">' + CAR + "</g>", "HOP ON", "ride the hills", F) },
    { name: "lombard", w: 74, h: 94, svg: stamp("LOMBARD ST", "8x", r(0, 0, 58, 64, S) + line("M29 -4 L12 8 L46 20 L12 32 L46 44 L12 56 L29 68", "#B0563F", 7) + [[44, 6], [8, 20], [50, 32], [6, 46], [50, 58]].map(function (q) { return c(q[0], q[1], 4, "#E8728A"); }).join("")) },
    { name: "chinatown", w: 74, h: 94, svg: stamp("CHINATOWN", "SF", r(0, 56, 58, 8, "#C9C3B2") + r(10, 24, 7, 34, I) + r(41, 24, 7, 34, I) + p("M2 24 Q29 12 56 24 L52 30 H6Z", "#2F6B52") + p("M12 14 Q29 4 46 14 L43 19 H15Z", "#2F6B52") + r(20, 29, 18, 9, RED, 1) + c(13, 40, 3.5, RED) + c(45, 40, 3.5, RED)) },
    { name: "castro", w: 74, h: 94, svg: stamp("CASTRO", "62", r(0, 0, 58, 64, "#31476B") + r(6, 36, 46, 28, "#E6DCC6") + r(21, 2, 16, 44, RED, 3) + "CASTRO".split("").map(function (ch, i) { return text(29, 10 + i * 6.8, ch, 7.5, "#FFE9A8", SANS); }).join("") + r(10, 44, 38, 6, GOLD) + r(24, 52, 10, 12, F)) },
    { name: "palace", w: 108, h: 126, svg: polaroid("palace of fine arts", water + p("M31 24 A16 16 0 0 1 63 24Z", L) + r(27, 24, 40, 6, "#D8B894") + [29, 38, 52, 61].map(function (x) { return r(x, 30, 5, 28, "#E6CDB0"); }).join("") + [6, 14, 76, 84].map(function (x) { return r(x, 36, 4, 22, "#D8B894"); }).join("") + r(4, 33, 18, 4, "#D8B894") + r(72, 33, 18, 4, "#D8B894") + c(10, 58, 7, S) + c(84, 58, 7, S)).replace('font-size="17"', 'font-size="13"') },
    { name: "pagoda", w: 108, h: 126, svg: polaroid("japantown", r(0, 62, 94, 16, "#C9C3B2") + [0, 1, 2, 3, 4].map(function (i) { var w = 22 + i * 8, y = 14 + i * 10; return p("M" + (47 - w / 2) + " " + (y + 5) + " Q47 " + (y - 2) + " " + (47 + w / 2) + " " + (y + 5) + "Z", F) + r(47 - w / 4, y + 5, w / 2, 5, I); }).join("") + r(45.5, 2, 3, 12, C) + c(14, 56, 9, "#E8A5B5") + c(80, 56, 9, "#E8A5B5")) },
    { name: "peaks-night", w: 108, h: 126, svg: polaroid("twin peaks, 8pm", r(0, 0, 94, 78, "#23314F") + [[10, 10], [28, 18], [70, 8], [84, 24], [52, 12]].map(function (q) { return c(q[0], q[1], 1.2, "#fff"); }).join("") + c(76, 18, 7, "#F4E7B8") + p("M-2 66 Q24 20 50 66Z", F) + p("M36 66 Q66 22 98 66Z", "#2E4A3F") + r(0, 62, 94, 16, "#18202F") + [6, 15, 24, 37, 48, 56, 67, 78, 86].map(function (x, i) { return r(x, 66 + (i % 3) * 3, 3, 3, GOLD); }).join("")) },
    { name: "ink-arrived", w: 84, h: 84, svg: ink("#8E3B52", '<circle cx="42" cy="42" r="39" stroke-width="3"/><circle cx="42" cy="42" r="31" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M14 33 H70 M14 53 H70" stroke-width="1.5"/>' + inkText(42, 26, "SAN FRANCISCO", 6.2, "#8E3B52") + inkText(42, 48, "ARRIVED", 14, "#8E3B52") + inkText(42, 67, "NOV 2026", 8, "#8E3B52")) },
    { name: "ink-coords", w: 104, h: 56, svg: ink("#2F5F86", '<ellipse cx="52" cy="28" rx="49" ry="25" stroke-width="2.6"/><ellipse cx="52" cy="28" rx="42" ry="19" stroke-width="1"/>' + inkText(52, 25, "37.77 N", 11.5, "#2F5F86") + inkText(52, 39, "122.42 W", 11.5, "#2F5F86")) },
    { name: "boarding", w: 138, h: 60, svg: r(0, 0, 138, 60, "#fff", 6, 'stroke="#D9D4C6"') + p("M0 6 a6 6 0 0 1 6 -6 H132 a6 6 0 0 1 6 6 V15 H0Z", F) + text(48, 11, "BOARDING PASS", 8, I, SANS) + text(26, 38, "YOU", 17, F, SANS) + line("M48 32 H62 M58 28 L63 32 L58 36", C, 2.2) + text(84, 38, "SFO", 17, F, SANS) + text(55, 52, "seat: any major", 13, INK) + line("M104 18 V57", "#C9C3B2", 1) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return r(110 + i * 2.7, 24, i % 3 === 0 ? 2 : 1, 28, INK); }).join("") },
    { name: "luggage", w: 62, h: 100, svg: line("M31 2 Q12 10 30 24", "#7A5A32", 2) + p("M14 28 L31 18 L48 28 V94 Q48 98 44 98 H18 Q14 98 14 94Z", "#E7C98F", WHITE) + c(31, 28, 4, "#fff", 'stroke="#7A5A32" stroke-width="2"') + text(31, 55, "SFO", 16, F, SANS) + line("M20 63 H42", "#7A5A32", 1) + text(31, 77, "carry on,", 12, INK) + text(31, 89, "curious", 12, INK) },
    { name: "fortune", w: 84, h: 56, svg: p("M10 40 Q4 14 30 10 Q36 28 42 30 Q48 28 54 10 Q80 14 74 40 Q58 54 42 40 Q26 54 10 40Z", "#D99B4E", WHITE) + r(14, 40, 56, 14, "#fff", 1, 'transform="rotate(-6 42 47)"') + text(42, 51, "stay curious", 12, MAROON, HAND, 'transform="rotate(-6 42 47)"') },
    { name: "burrito", w: 84, h: 52, svg: '<g transform="rotate(-14 42 26)">' + r(8, 12, 68, 26, "#E9CF9C", 13, WHITE) + r(8, 12, 38, 26, "#C9CFC9", 13) + line("M18 14 L26 36 M30 13 L36 37", "#fff", 1.4) + c(66, 22, 3, "#6E8B3D") + c(58, 30, 3, RED) + "</g>" + text(46, 50, "mission style", 12, INK, HAND, WHITE) },
    { name: "chowder", w: 74, h: 60, svg: p("M6 28 H68 Q66 54 37 56 Q8 54 6 28Z", "#B9803F", WHITE) + '<ellipse cx="37" cy="28" rx="31" ry="9" fill="#F3E8C8" stroke="#9A6830" stroke-width="3"/>' + c(30, 27, 2.5, "#C99A5B") + c(45, 29, 2, "#6E8B3D") + line("M26 15 q-5 -5 0 -10 M40 15 q-5 -5 0 -10", "#9AA59F", 2) },
    { name: "suitcase", w: 80, h: 70, svg: line("M30 16 V8 H50 V16", F, 4) + r(6, 16, 68, 50, MAROON, 8, WHITE) + r(18, 16, 5, 50, GOLD) + r(57, 16, 5, 50, GOLD) + c(36, 34, 9, I) + text(36, 37.5, "SF", 9, F, SANS) + r(32, 46, 22, 13, "#9FC3D6", 2, 'transform="rotate(-9 43 52)"') + text(43, 56, "fog!", 10, F, HAND, 'transform="rotate(-9 43 52)"') },
    { name: "pin", w: 92, h: 66, svg: p("M46 44 Q30 24 30 17 a16 16 0 0 1 32 0 Q62 24 46 44Z", RED, WHITE) + c(46, 17, 6, "#fff") + r(8, 47, 76, 17, "#fff", 8, 'stroke="#D9D4C6"') + text(46, 60, "you are here", 14, INK) },
    { name: "compass", w: 60, h: 60, svg: c(30, 30, 27, I, 'stroke="' + F + '" stroke-width="3"') + p("M30 8 L36 30 H24Z", RED) + p("M30 52 L24 30 H36Z", F) + c(30, 30, 3, GOLD) + text(30, 17, "N", 8, "#fff", SANS) + text(11, 33, "W", 8, F, SANS) + text(49, 33, "E", 8, F, SANS) }
  ];

  /* alternate the two sets so neighbours are always a different kind of thing */
  var mixed = [], longest = Math.max(list.length, travel.length);
  for (var m = 0; m < longest; m++) { if (travel[m]) mixed.push(travel[m]); if (list[m]) mixed.push(list[m]); }

  return { items: mixed, car: CAR };
})();
