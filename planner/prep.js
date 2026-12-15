/* planner/prep.js: "Prep for tomorrow", part of the planner (v169).

   One checklist for the next school day after the day on Today: what the
   Reveal guide says to gather for the Math lesson (its materials and
   teaching resources), the Benchmark week's texts and decodables, every
   file and link attached to the day's lessons, and anything typed in
   here ("copies of the spelling list"). Under them, the day's reminders:
   its notes, recurring notes, block notes, flags and assessment windows.

   What is ticked is kept on that day's record (prep: {done, extra}), so
   it syncs with the day and is there on the other computer. Ticking on a
   day that is not planned yet keeps it as a draft with the lessons the
   list was made from, the same as a change on the Week grid.

   Nothing here leaves the planner's own data: the list is built from the
   curriculum files and the day; files open through planner/materials.js. */
(function () {
  "use strict";
  if (window.PlannerPrep) return;

  function e$(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* the day as planned, or as it would be suggested: the week grid's walk */
  function plannedFor(dk) {
    var rec = DAYS[dk] || PENDING[dk];
    if (rec) {
      /* a lesson the planner filled in on a day ahead follows the walk (v169) */
      var ents = rec.entries || {}, auto = Object.keys(ents).filter(function (id) { return autoAhead(ents[id], dk); });
      if (!auto.length) return { rec: rec, entries: ents };
      var dd = [], x = parseKey(key(cursor));
      for (var j = 0; j < 400 && key(x) <= dk; j++) { dd.push(x); x = addDays(x, 1); }
      var wp = weekProjection(dd.length ? dd : [parseKey(dk)])[dk] || [], copy = JSON.parse(JSON.stringify(ents));
      wp.forEach(function (p) { if (auto.indexOf(p.sb.id) >= 0 && copy[p.sb.id]) copy[p.sb.id].pos = p.pos; });
      return { rec: rec, entries: copy };
    }
    var days = [], d = parseKey(key(cursor));
    for (var i = 0; i < 40 && key(d) <= dk; i++) { days.push(d); d = addDays(d, 1); }
    var pr = weekProjection(days.length ? days : [parseKey(dk)])[dk] || [];
    var b = buildDraft(dk);
    pr.forEach(function (p) { if (b.entries[p.sb.id]) b.entries[p.sb.id].pos = p.pos; });
    return { rec: null, entries: b.entries, proj: pr };
  }
  function guideItems(sb, pos) {
    var out = [];
    try {
      if (sb.id === "math" && window.RevealPacing && window.RevealPacing.on(sb)) {
        var st = window.RevealPacing.find(pos);
        if (st) {
          (st.m || []).forEach(function (m) { out.push({ k: "m:" + m, t: m }); });
          (st.tr || []).forEach(function (t) { out.push({ k: "tr:" + t, t: "Teaching Resource: " + t }); });
          if (st.k !== "L" && st.note) out.push({ k: "note:" + st.t, t: st.t + ": " + st.note, info: true });
        }
      }
      if (sb.id === "reading" && window.BenchmarkScope && window.BenchmarkScope.on(sb)) {
        var w = window.BenchmarkScope.week(pos);
        if (w) {
          (w.anchor || []).forEach(function (a) { out.push({ k: "a:" + a.t, t: a.kind + ": “" + a.t + "”" }); });
          (w.practice || []).forEach(function (t) { out.push({ k: "p:" + t, t: "Vocabulary practice: “" + t + "”" }); });
          var r = w.reads || {};
          [["Interactive read", r.interactive], ["Accountable read", r.accountable], ["Decodable (word study)", r.wordStudy]].forEach(function (x) {
            if (x[1]) out.push({ k: "r:" + x[1], t: x[0] + ": “" + x[1] + "”" });
          });
          if (w.hfw && w.hfw.length) out.push({ k: "hfw:" + pos.unit + "." + pos.week, t: "High-frequency word cards: " + w.hfw.join(", ") });
        }
      }
    } catch (x) { }
    return out;
  }
  function filesFor(sb, pos, dk) {
    try { return window.PlannerMaterials && window.PlannerMaterials.forLesson ? window.PlannerMaterials.forLesson(sb, pos, dk) : []; } catch (x) { return []; }
  }

  var target = null;
  function build(dk) {
    var P = plannedFor(dk), d = parseKey(dk), blocks = blocksFor(d);
    var subs = inDayOrder(d, S.subjects.filter(function (s) { return s.on; }));
    var sections = [];
    subs.forEach(function (sb) {
      var e = P.entries[sb.id];
      if (!e || !e.taught) return;
      var items = guideItems(sb, e.pos);
      filesFor(sb, e.pos, dk).forEach(function (m) {
        items.push({ k: "f:" + m.id, t: (window.PlannerMaterials.label(m) || "File"), file: m.id, tag: window.PlannerMaterials.tag(m) });
      });
      var notes = [];
      if (String(e.note || "").trim()) notes.push(String(e.note).trim());
      recurFor(dk, sb.id).forEach(function (r) { notes.push("↻ " + r.text); });
      if (!items.length && !notes.length) return;
      var code = fmt(sb, e.pos);
      sections.push({ sb: sb, head: sb.name + (code && code !== "—" ? " · " + code : ""), items: items, notes: notes });
    });
    var rec = P.rec || {};
    var reminders = [];
    (rec.flags || []).forEach(function (f) { reminders.push(f); });
    recurFor(dk, "").forEach(function (r) { reminders.push("↻ " + r.text); });
    eventsOn(dk).forEach(function (ev) { reminders.push(ev.label); });
    if (String(rec.notes || "").trim()) reminders.push(String(rec.notes).trim());
    Object.keys(rec.blockNotes || {}).forEach(function (k) { reminders.push(k.split("|")[1] + ": " + rec.blockNotes[k]); });
    var prep = rec.prep || {};
    return { dk: dk, sections: sections, reminders: reminders, extra: Array.isArray(prep.extra) ? prep.extra : [], done: prep.done || {}, planned: !!P.rec, proj: P.proj };
  }
  function itemHTML(it, done) {
    if (it.info) return '<li class="pp-info">' + e$(it.t) + "</li>";
    return '<li><label><input type="checkbox" data-pp="' + e$(it.k) + '"' + (done[it.k] ? " checked" : "") + "> <span>" +
      (it.tag ? '<span class="mattag">' + e$(it.tag) + "</span> " : "") + e$(it.t) + "</span></label>" +
      (it.file ? ' <button type="button" class="linkbtn" data-ppopen="' + e$(it.file) + '">Open</button>' : "") + "</li>";
  }
  function html(L) {
    var d = parseKey(L.dk);
    var total = 0, ticked = 0;
    L.sections.forEach(function (s) { s.items.forEach(function (it) { if (!it.info) { total++; if (L.done[it.k]) ticked++; } }); });
    L.extra.forEach(function (x) { total++; if (L.done["x:" + x.id]) ticked++; });
    return "<h2>Prep for " + e$(DOW[d.getDay()]) + ", " + e$(longDate(d)) + "</h2>" +
      '<p class="hint">' + (L.planned ? "" : "That day isn’t planned yet, so this is what it would get. Ticking something keeps it as a draft. ") +
      (total ? ticked + " of " + total + " ready." : "Nothing to gather from the guides or your files for that day.") + "</p>" +
      '<div class="pp">' +
      L.sections.map(function (s) {
        return '<section style="--c:' + e$(s.sb.color) + '"><h3><span class="dot"></span>' + e$(s.head) + "</h3>" +
          (s.items.length ? '<ul class="pp-list">' + s.items.map(function (it) { return itemHTML(it, L.done); }).join("") + "</ul>" : "") +
          (s.notes.length ? '<div class="pp-notes">' + s.notes.map(e$).join("<br>") + "</div>" : "") + "</section>";
      }).join("") +
      '<section><h3>Your own</h3><ul class="pp-list">' +
      L.extra.map(function (x) {
        return '<li><label><input type="checkbox" data-pp="x:' + e$(x.id) + '"' + (L.done["x:" + x.id] ? " checked" : "") + "> <span>" + e$(x.t) + "</span></label>" +
          ' <button type="button" class="del" data-ppdel="' + e$(x.id) + '" aria-label="Remove ' + e$(x.t) + '">×</button></li>';
      }).join("") + "</ul>" +
      '<div class="pp-add"><input type="text" id="pp-new" maxlength="120" placeholder="Copies of the spelling list" aria-label="Add something to prep"><button type="button" class="ghost" id="pp-addbtn">Add</button></div></section>' +
      (L.reminders.length ? '<section><h3>Reminders for the day</h3><ul class="pp-rem">' + L.reminders.map(function (r) { return "<li>" + e$(r) + "</li>"; }).join("") + "</ul></section>" : "") +
      "</div>" +
      '<div class="sheetbar"><button class="primary" data-sheet-cancel>Done</button><button class="ghost" id="pp-copy">Copy as a list</button></div>';
  }
  function asText(L) {
    var d = parseKey(L.dk), out = "Prep for " + DOW[d.getDay()] + ", " + longDate(d) + "\n";
    L.sections.forEach(function (s) {
      out += "\n" + s.head + "\n";
      s.items.forEach(function (it) { out += (it.info ? "  " : (L.done[it.k] ? "  [x] " : "  [ ] ")) + it.t + "\n"; });
      s.notes.forEach(function (n) { out += "  " + n.replace(/\n/g, "\n  ") + "\n"; });
    });
    if (L.extra.length) { out += "\nYour own\n"; L.extra.forEach(function (x) { out += (L.done["x:" + x.id] ? "  [x] " : "  [ ] ") + x.t + "\n"; }); }
    if (L.reminders.length) { out += "\nReminders\n"; L.reminders.forEach(function (r) { out += "  " + r.replace(/\n/g, "\n  ") + "\n"; }); }
    return out;
  }
  /* the record to write ticks to; an unplanned day becomes a draft */
  function recFor(L) {
    var r = ensureDayRec(L.dk, L.proj);
    if (!r.rec.prep || typeof r.rec.prep !== "object") r.rec.prep = {};
    if (!r.rec.prep.done || typeof r.rec.prep.done !== "object") r.rec.prep.done = {};
    if (!Array.isArray(r.rec.prep.extra)) r.rec.prep.extra = [];
    return r;
  }
  function draw(el) {
    var L = build(target);
    el.querySelector(".sheetcard").innerHTML = html(L);
    wire(el, L);
  }
  function wire(el, L) {
    var cancel = el.querySelector("[data-sheet-cancel]");
    if (cancel) cancel.onclick = closeSheet;
    [].forEach.call(el.querySelectorAll("[data-pp]"), function (c) {
      c.onchange = function () {
        var r = recFor(L);
        if (c.checked) r.rec.prep.done[c.dataset.pp] = true; else delete r.rec.prep.done[c.dataset.pp];
        r.save();
        var hint = el.querySelector(".hint");
        L = build(target);
        if (hint) { var tmp = document.createElement("div"); tmp.innerHTML = html(L); hint.innerHTML = tmp.querySelector(".hint").innerHTML; }
      };
    });
    [].forEach.call(el.querySelectorAll("[data-ppopen]"), function (b) {
      b.onclick = function () { if (window.PlannerMaterials) window.PlannerMaterials.open(b.dataset.ppopen); };
    });
    [].forEach.call(el.querySelectorAll("[data-ppdel]"), function (b) {
      b.onclick = function () {
        var r = recFor(L);
        r.rec.prep.extra = r.rec.prep.extra.filter(function (x) { return x.id !== b.dataset.ppdel; });
        delete r.rec.prep.done["x:" + b.dataset.ppdel];
        r.save(); draw(el);
      };
    });
    var inp = el.querySelector("#pp-new"), add = function () {
      var t = inp.value.trim();
      if (!t) return;
      var r = recFor(L);
      r.rec.prep.extra.push({ id: newId(), t: t });
      r.save(); draw(el);
      var n = el.querySelector("#pp-new"); if (n) n.focus();
    };
    el.querySelector("#pp-addbtn").onclick = add;
    inp.onkeydown = function (ev) { if (ev.key === "Enter") { ev.preventDefault(); add(); } };
    el.querySelector("#pp-copy").onclick = function () {
      var text = asText(L);
      var fallback = function () { inp.value = ""; toast("This device blocked the copy"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast("Copied the prep list"); }, fallback);
      else fallback();
    };
  }
  function open(fromKey) {
    target = key(nextSchoolDay(parseKey(fromKey || key(cursor)), 1));
    /* the open draft for Today must be in PENDING/DAYS before the list reads it */
    if (typeof stashDraft === "function") stashDraft();
    openSheet("", function (el) { el.classList.add("prepsheet"); draw(el); });
  }
  function label(fromKey) {
    var d = nextSchoolDay(parseKey(fromKey || key(cursor)), 1);
    var today = key(new Date()), from = fromKey || key(cursor);
    return from === today ? "Prep for tomorrow" : "Prep for " + DOW[d.getDay()].slice(0, 3) + " " + (d.getMonth() + 1) + "/" + d.getDate();
  }

  var css = document.createElement("style");
  css.id = "pp-style";
  css.textContent =
    "dialog.sheet.prepsheet .sheetcard{width:min(94vw,620px);max-height:88vh;overflow:auto}" +
    ".pp section{margin:0 0 14px}" +
    ".pp h3{display:flex;gap:8px;align-items:center;font-size:14.5px;font-weight:600;margin:0 0 6px;color:var(--ink)}" +
    ".pp h3 .dot{margin:0}" +
    ".pp-list{list-style:none;margin:0;padding:0}" +
    ".pp-list li{display:flex;align-items:baseline;gap:6px;padding:4px 0;border-top:1px solid var(--line);font-size:14px}" +
    ".pp-list li:first-child{border-top:0}" +
    ".pp-list label{display:flex;gap:9px;align-items:baseline;flex:1;min-width:0;cursor:pointer;line-height:1.4}" +
    ".pp-list input{flex:none;margin:0;width:17px;height:17px;transform:translateY(3px)}" +
    ".pp-list input:checked + span{color:var(--ink-3);text-decoration:line-through}" +
    ".pp-list .del{margin-left:auto}" +
    ".pp-info{color:var(--ink-2);font-size:13px}" +
    ".pp-notes{font-size:13px;color:var(--ink-2);margin-top:6px;line-height:1.5;white-space:pre-line;border-left:3px solid var(--c,var(--line-2));padding-left:9px}" +
    ".pp-rem{margin:0;padding-left:18px;font-size:13.5px;line-height:1.5;color:var(--ink-2);white-space:pre-line}" +
    ".pp-add{display:flex;gap:8px;margin-top:6px}" +
    ".pp-add input{flex:1;min-width:0;border:1px solid var(--line-2);border-radius:8px;padding:7px 9px;font-size:14px;background:var(--card)}";
  document.head.appendChild(css);

  window.PlannerPrep = { open: open, label: label, build: build, asText: asText };
})();
