/* planner/day-view.js: the Today view laid out as the day, part of the planner.
   Moved unchanged from suite-boot.js, where it was built while
   the planner was thought protected. Loaded after curriculum.js and
   suite-boot.js, as it ran before, so a card's additions land in the same
   order. */
/* ---- the day, in one place ----
   The Today view had the subject cards ("Where we are") and, under them, a
   read-only timeline of the day's schedule ("The day, block by block") that
   repeated them. He planned on the cards and never used the timeline. Now
   the cards ARE the day: the rail is laid out in the order of that
   weekday's schedule, and every block without a lesson (arrival, recess,
   lunch, specials, dismissal) is a slim row in its place, with any standing
   note from Settings and a note of its own for that day. The timeline panel
   is taken away. (v112: built in suite-boot.js while the planner was thought
   protected; moved here unchanged. The planner calls cardBlocks from
   cardHTML, afterToday from renderToday, withDayNotes from copySubPlan.
   the planner draws for the first time only after this file has run,
   so the day is never drawn without it, and the planner no longer builds
   the timeline at all.)

   - renderToday: after the planner draws, the rail is rebuilt in schedule
     order. The card nodes are moved, not redrawn, so every control keeps
     the handler wireToday gave it. A subject's card sits at its first block;
     its later blocks in the same run are listed inside the card; a block for
     it that comes back after something else is a slim "continued" row. A
     subject that is on but has no block that day keeps its place at the end.
     A day with no schedule is left as the planner draws it, empty-state
     panel and "Copy Monday's schedule here" included.
   - cardHTML: the card lists its blocks (time, name, standing note) when
     there is more than one, or one with its own name or a standing note.
     Done in the card's HTML so a card redrawn on its own keeps it.
   - copySubPlan: the copied plan carries each block's note for the day.

   A block's note for the day is draft.blockNotes["8:00|Recess"] (start time
   and name, as Settings has them). The planner saves the whole draft, so it
   is saved, stashed and synced with the day and nothing else; a day built
   fresh has none, so notes never carry forward. Sub plans print them under
   "Just for this day". */
(function () {

  function e$(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bkey(b) { return String(b.t || "") + "|" + String(b.l || ""); }
  function onIds() {
    var o = {};
    S.subjects.forEach(function (s) { if (s && s.on) o[s.id] = s; });
    return o;
  }
  /* the day, in order: cards, rows, and "continued" rows */
  function dayPlan(blocks) {
    var on = onIds(), seen = {}, prev = null, out = [];
    blocks.forEach(function (b, i) {
      var s = b && b.s && on[b.s] ? b.s : null;
      if (s) {
        if (!seen[s]) { seen[s] = true; out.push({ kind: "card", id: s }); }
        else if (prev !== s) out.push({ kind: "cont", id: s, b: b, i: i });
      } else out.push({ kind: "row", b: b, i: i });
      prev = s;
    });
    S.subjects.forEach(function (s) { if (s && s.on && !seen[s.id]) out.push({ kind: "card", id: s.id }); });
    return out;
  }
  /* spanOf and markNow are the planner's own now; named here as before for tests */
  window.PlannerDay = { dayPlan: dayPlan, key: bkey,
    spanOf: function (t) { return window.spanOf(t); }, markNow: function () { return window.markNow(); } };

  var CMID_MAX = 220;   /* how much of a card's middle shows before Show more */
  var STYLE = [
    ".rail.byday .dayrow{grid-column:1/-1;display:flex;gap:12px;align-items:flex-start;padding:7px 4px 7px 2px;border-top:1.5px solid var(--line)}",
    ".rail.byday .dayrow time{font-family:var(--mono);font-size:11px;color:var(--ink-2);flex:0 0 82px;padding-top:3px}",
    ".rail.byday .drbody{flex:1;min-width:0}",
    ".rail.byday .drlabel{font-size:14px;color:var(--ink);display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".rail.byday .drlabel .drsub{font-size:12.5px;color:var(--ink-3)}",
    ".rail.byday .drnote{font-size:13px;color:var(--ink-2);margin-top:2px;line-height:1.5;white-space:pre-line}",
    ".rail.byday .dradd{flex:none;align-self:center;width:28px;height:28px;border-radius:8px;border:1px solid var(--line-2);background:var(--card,#fff);color:var(--ink-2);font:600 17px/1 var(--body);cursor:pointer;opacity:0;transition:opacity .12s}",
    ".rail.byday .dayrow:hover .dradd,.rail.byday .dradd:focus-visible{opacity:1}",
    ".rail.byday .dradd:hover{color:var(--ink);border-color:var(--ink-3)}",
    "@media (hover:none){.rail.byday .dradd{opacity:.75;width:36px;height:36px}}",
    ".rail.byday .drday{display:block;width:100%;box-sizing:border-box;margin-top:5px;resize:none;overflow:hidden;min-height:34px;font:inherit;font-size:13.5px;line-height:1.45;color:var(--ink);background:var(--card, #fff);border:1.5px solid var(--line);border-radius:8px;padding:6px 9px}",
    ".rail.byday .drday:focus{outline:none;border-color:var(--ink-2)}",
    ".sub .cblocks{list-style:none;margin:8px 0 0;padding:0;font-size:12.5px;color:var(--ink-2);line-height:1.45}",
    ".sub .cblocks li{display:flex;gap:8px;padding:1px 0}",
    ".sub .cblocks time{font-family:var(--mono);font-size:11px;flex:0 0 76px;padding-top:1px;color:var(--ink-3)}",
    ".sub .cblocks .cbn{display:block;color:var(--ink-3)}",
    "@media (max-width:760px){.rail.byday .dayrow time{flex-basis:70px}.rail.byday .drday{font-size:16px}}",
    "@media print{.rail.byday .dradd{display:none}}",
    /* v114 (F), the day in three sections, Morning, Midday and
       Afternoon, broken after morning recess and after lunch, one under the
       other in a single column (v114 had them side by side). Lesson cards
       keep everything; a long one shows CMID_MAX of its middle, then Show
       more opens it in place, in its column. Plain blocks are slim dashed
       rows. The column with the lesson on now says so. On a phone and in
       print the columns are stacked sections. (v98's even grid, with its
       fixed 380px cells and over-the-cells opening, is CHANGELOG v98.) */
    ".rail.byday{display:block}" +
    ".rail.byday .fcol{min-width:0}" +
    ".rail.byday .fcolhead{display:flex;align-items:baseline;gap:6px;margin:4px 2px 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3)}" +
    ".rail.byday .fcolhead.now{color:var(--suite-accent,#10655C)}" +
    ".rail.byday .fcolempty{font-size:13px;color:var(--ink-3);padding:4px 2px}" +
    ".rail.byday .fcol>.sub,.rail.byday .fcol>.blockcell{margin:0 0 10px}" +
    "@media screen and (min-width:761px){" +
      /* one long column (three side by side read as confusing); the
         sections stay as headings down it */
      ".rail.byday{display:block}" +
      ".rail.byday .fcol+.fcol{margin-top:14px}" +
      ".rail.byday .fcol>.blockcell{background:rgba(255,255,255,.55);border:1.5px dashed var(--line);border-radius:12px;padding:4px 10px}" +
      ".rail.byday .fcol>.blockcell .dayrow{border-top:0;padding:5px 0}" +
      ".rail.byday .fcol>.blockcell .dayrow+.dayrow{border-top:1px solid var(--line)}" +
      ".rail.byday .fcol>.blockcell .dayrow time{flex-basis:66px}" +
      ".rail.byday .fcol>.sub .cmid{max-height:" + CMID_MAX + "px;overflow:hidden;position:relative}" +
      ".rail.byday .fcol>.blockcell>.cmid{max-height:none}" +
      ".rail.byday .over:not(.open)>.cmid::after{content:'';position:absolute;left:0;right:0;bottom:0;height:36px;pointer-events:none;background:linear-gradient(rgba(255,255,255,0),var(--card,#fff))}" +
      ".rail.byday .fcol>.open>.cmid{max-height:none;overflow:visible}" +
      ".rail.byday .more{flex:none;align-self:flex-start;margin:6px 0 4px;background:none;border:0;padding:2px 0;font:inherit;font-size:12.5px;font-weight:600;color:var(--ink-2);cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}" +
      ".rail.byday .more:hover{color:var(--ink)}" +
    "}",
    /* Today is one reading column, the date, day notes and lessons all
       the same width (v98 widened the page for its grid) */
    "@media screen and (min-width:761px){html:not([data-suite-theme]):has(.rail.byday){--x-w:960px}}" +
    /* with the day sidebar beside it, the page is the column plus the sidebar */
    "@media screen and (min-width:1100px){html:not([data-suite-theme]):has(.todaygrid .rail.byday){--x-w:max(1340px, min(1880px, calc(100vw - 96px)))}}",   /* grows with a wide screen, to 1880px */
    "@media not screen,(max-width:760px){.rail.byday>.blockcell,.rail.byday .cmid{display:contents}.rail.byday .more{display:none}}"
  ].join("\n");
  function style() {
    if (document.getElementById("pl-day-style")) return;
    var st = document.createElement("style");
    st.id = "pl-day-style";
    st.textContent = STYLE;
    document.head.appendChild(st);
  }

  /* ---------- the card lists its blocks ---------- */
  function cardBlocks(sb, html) {
    try {
      var blocks = blocksFor(cursor), mine = [];
      blocks.forEach(function (b, i) { if (b && sb && b.s === sb.id) mine.push({ b: b, i: i }); });
      var show = mine.length > 1 || mine.some(function (x) { return x.b.n || String(x.b.l || "") !== sb.name; });
      /* v169: beside the day's sidebar the blocks are listed there already */
      if (!show || (typeof window.sideWide === "function" && window.sideWide())) return html;
      var list = '<ul class="cblocks" aria-label="' + e$(sb.name) + ' blocks today">' + mine.map(function (x) {
        return "<li><time>" + e$(span(x.b.t, blockEnd(blocks, x.i))) + "</time><span>" + e$(x.b.l) +
          (x.b.n ? '<span class="cbn">' + e$(x.b.n) + "</span>" : "") + "</span></li>";
      }).join("") + "</ul>";
      /* v169: under the notes, which now sit right under the position */
      var at = html.indexOf('<div class="mats"');
      if (at >= 0) html = html.slice(0, at) + list + html.slice(at);
    } catch (x) { }
    return html;
  }

  /* ---------- the day laid out ---------- */
  function rowHTML(item, blocks) {
    var b = item.b, t = span(b.t, blockEnd(blocks, item.i));
    if (item.kind === "cont") {
      var sb = sub(item.id);
      return '<div class="dayrow cont" style="--c:' + e$(sb.color) + '"><time>' + e$(t) + '</time><div class="drbody">' +
        '<div class="drlabel"><span class="dot"></span>' + e$(b.l) + '<span class="drsub">' + e$(sb.name) + ", continued from its card</span></div>" +
        (b.n ? '<div class="drnote">' + e$(b.n) + "</div>" : "") + "</div></div>";
    }
    var k = bkey(b), note = (draft && draft.blockNotes && draft.blockNotes[k]) || "";
    /* v169: an empty row has a small + at its end (on hover, or always on
       touch) instead of "Add a note for today" under every block */
    return '<div class="dayrow" data-bk="' + e$(k) + '"><time>' + e$(t) + '</time><div class="drbody">' +
      '<div class="drlabel">' + e$(b.l) + "</div>" +
      (b.n ? '<div class="drnote">' + e$(b.n) + "</div>" : "") +
      (note
        ? '<textarea class="drday" rows="1" data-bk="' + e$(k) + '" aria-label="Today\u2019s note for ' + e$(b.l) + '">' + e$(note) + "</textarea>"
        : "") +
      "</div>" +
      (note ? "" : '<button type="button" class="dradd" data-bk="' + e$(k) + '" title="Add a note for today" aria-label="Add a note for today to ' + e$(b.l) + '">+</button>') +
      "</div>";
  }
  function fit(ta) { try { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + 2 + "px"; } catch (x) { } }
  function wireRow(row) {
    var k = row.getAttribute("data-bk");
    if (!k) return;
    function bindTa(ta) {
      fit(ta);
      ta.addEventListener("input", function () {
        if (!draft) return;
        var v = ta.value;
        if (!draft.blockNotes || typeof draft.blockNotes !== "object") draft.blockNotes = {};
        if (v.trim()) draft.blockNotes[k] = v; else delete draft.blockNotes[k];
        if (!Object.keys(draft.blockNotes).length) delete draft.blockNotes;
        fit(ta);
        touch();
      });
    }
    var ta = row.querySelector("textarea.drday");
    if (ta) bindTa(ta);
    var add = row.querySelector(".dradd");
    if (add) add.addEventListener("click", function () {
      var t = document.createElement("textarea");
      t.className = "drday"; t.rows = 1; t.setAttribute("data-bk", k);
      t.setAttribute("aria-label", "Today\u2019s note for " + (row.querySelector(".drlabel").textContent || ""));
      t.placeholder = "Just for today";
      row.querySelector(".drbody").appendChild(t);
      add.parentNode.removeChild(add);
      bindTa(t);
      t.focus();
    });
  }
  /* ---------- the day as a regular grid ----------
     Cards stay direct children of the rail (other code finds them there).
     A run of plain block rows goes into one .blockcell; each card's middle
     (curriculum detail, starting point, its blocks) into a .cmid, so the
     title, the stepper and the notes box stay in view when it is clipped.
     Which cells are open is remembered across re-renders (a nudge, a Skip,
     another day) until closed or the page is reloaded. */
  var openCells = {};
  function cellKey(c) {
    if (c.classList.contains("sub")) { var b = c.querySelector("[data-skip]"); return b ? "s:" + b.getAttribute("data-skip") : ""; }
    var r = c.querySelector(".dayrow");
    return r ? "b:" + (r.getAttribute("data-bk") || r.textContent.slice(0, 40)) : "";
  }
  function gridOn() {
    try { return window.matchMedia("screen and (min-width:761px)").matches; } catch (x) { return false; }
  }
  function gridCells(rail) {
    var run = null;
    [].slice.call(rail.children).forEach(function (n) {
      if (n.classList && n.classList.contains("dayrow")) {
        if (!run) {
          run = document.createElement("div"); run.className = "blockcell";
          var m = document.createElement("div"); m.className = "cmid"; run.appendChild(m);
          rail.insertBefore(run, n);
        }
        run.firstChild.appendChild(n);
      } else run = null;
    });
    [].forEach.call(rail.querySelectorAll(":scope > .sub:not(.skip)"), function (card) {
      var parts = [].filter.call(card.children, function (x) { return x.matches && x.matches(".rv,.prov,.cblocks"); });
      if (!parts.length) return;
      var mid = document.createElement("div"); mid.className = "cmid";
      card.insertBefore(mid, parts[0]);
      parts.forEach(function (x) { mid.appendChild(x); });
    });
    [].forEach.call(rail.querySelectorAll(":scope > .sub:not(.skip), :scope > .blockcell"), function (c) {
      if (openCells[cellKey(c)]) c.classList.add("open");
    });
    dayColumns(rail);                                      /* v114 */
    measure(rail);
    setTimeout(function () { measure(rail); }, 300);      /* after fonts settle */
  }
  /* v114 (F): the day in three columns. Where they break comes from the day's
     own schedule: after the first recess before noon, and after lunch (10:00
     and 12:30 if it has neither). A card or block goes by when it starts; a
     subject on but not scheduled today goes last. */
  function minutesOf(t) {
    var m = /(\d{1,2}):(\d{2})/.exec(String(t || ""));
    if (!m) return null;
    var h = +m[1]; if (h < 7) h += 12;   /* a school day: 1:00 is after lunch */
    return h * 60 + (+m[2]);
  }
  function breaksOf(blocks) {
    var rec = null, lun = null;
    blocks.forEach(function (b, i) {
      var st = minutesOf(b.t), en = minutesOf(blockEnd(blocks, i));
      if (rec === null && /recess/i.test(b.l || "") && !/lunch/i.test(b.l || "") && st !== null && st < 720) rec = en;
      if (lun === null && /lunch/i.test(b.l || "") && st !== null) lun = en;
    });
    return [rec || 600, lun || 750];
  }
  var COLS = ["Morning", "Midday", "Afternoon"];
  function dayColumns(rail) {
    var cut = breaksOf(blocksFor(cursor));
    var cols = COLS.map(function (name, i) {
      var c = document.createElement("div"); c.className = "fcol"; c.setAttribute("data-col", String(i));
      var h = document.createElement("div"); h.className = "fcolhead"; h.textContent = name; c.appendChild(h);
      return c;
    });
    var startOf = function (n) {
      if (n.classList.contains("sub")) return minutesOf((n.querySelector(".subtime") || {}).textContent);
      var r = n.querySelector(".dayrow");
      return r ? minutesOf(r.getAttribute("data-bk") || (r.querySelector("time") || {}).textContent) : null;
    };
    var colOf = function (m) { return m === null ? 2 : m < cut[0] ? 0 : m < cut[1] ? 1 : 2; };
    [].slice.call(rail.children).forEach(function (n) {
      if (!n.classList || !(n.classList.contains("sub") || n.classList.contains("blockcell") || n.classList.contains("dayrow"))) return;
      /* a run of plain blocks that crosses a break (recess, then read-aloud
         after it) is split, each part going to its own column */
      if (n.classList.contains("blockcell")) {
        var parts = {};
        [].slice.call(n.querySelectorAll(".dayrow")).forEach(function (r) {
          var i = colOf(minutesOf(r.getAttribute("data-bk") || (r.querySelector("time") || {}).textContent));
          (parts[i] = parts[i] || []).push(r);
        });
        var keys = Object.keys(parts);
        if (keys.length > 1) {
          keys.forEach(function (i, k) {
            var cell = k === 0 ? n : (function () {
              var c = document.createElement("div"); c.className = "blockcell";
              var m = document.createElement("div"); m.className = "cmid"; c.appendChild(m); return c;
            })();
            parts[i].forEach(function (r) { cell.querySelector(".cmid").appendChild(r); });
            cols[+i].appendChild(cell);
          });
          return;
        }
      }
      cols[colOf(startOf(n))].appendChild(n);
    });
    cols.forEach(function (c) {
      if (c.children.length === 1) { var e = document.createElement("div"); e.className = "fcolempty"; e.textContent = "Nothing scheduled"; c.appendChild(e); }
      rail.appendChild(c);
    });
    markNowColumn(rail, cut);
  }
  /* the column with the lesson on now, on the day that is today */
  function markNowColumn(rail, cut) {
    var now = window.PlannerDay && window.PlannerDay.__now ? window.PlannerDay.__now() : new Date();
    [].forEach.call(rail.querySelectorAll(".fcolhead"), function (h, i) {
      var on = typeof key === "function" && key(cursor) === key(now) && (function () {
        var m = now.getHours() * 60 + now.getMinutes();
        return (m < cut[0] ? 0 : m < cut[1] ? 1 : 2) === i;
      })();
      h.classList.toggle("now", !!on);
      h.textContent = COLS[i] + (on ? " \u00b7 now" : "");
    });
  }

  setInterval(function () {
    var r = document.querySelector(".rail.byday");
    if (r && r.querySelector(".fcolhead")) markNowColumn(r, breaksOf(blocksFor(cursor)));
  }, 60000);

  /* which cells need Show more */
  function measure(rail) {
    if (!rail || !rail.isConnected) return;
    var on = gridOn();
    [].forEach.call(rail.querySelectorAll(".fcol > .sub:not(.skip), .fcol > .blockcell"), function (c) {
      var mid = c.querySelector(":scope > .cmid"), btn = c.querySelector(":scope > .more");
      var open = c.classList.contains("open");
      var over = false;
      if (on && mid) {
        if (open) over = true;
        else over = mid.scrollHeight > mid.clientHeight + 4;
      }
      c.classList.toggle("over", over);
      if (over && !btn) {
        btn = document.createElement("button");
        btn.type = "button"; btn.className = "more";
        btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(c, !c.classList.contains("open")); });
        if (mid.nextSibling) c.insertBefore(btn, mid.nextSibling); else c.appendChild(btn);
      }
      if (!over && btn) btn.parentNode.removeChild(btn);
      if (btn && over) {
        btn.textContent = open ? "Show less" : "Show more";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      }
      /* opened in place, in its column; nothing to hand back */
    });
  }
  function setOpen(c, open) {
    var rail = c.closest(".rail");
    [].forEach.call(rail.querySelectorAll(".fcol > .open"), function (o) {
      if (o !== c) { o.classList.remove("open"); delete openCells[cellKey(o)]; }
    });
    c.classList.toggle("open", open);
    if (open) openCells[cellKey(c)] = true; else delete openCells[cellKey(c)];
    measure(rail);
  }
  function closeAll() {
    var rail = document.querySelector(".rail.byday");
    if (!rail) return;
    var o = rail.querySelector(".fcol > .open");
    if (o) setOpen(o, false);
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  document.addEventListener("click", function (e) {
    var rail = document.querySelector(".rail.byday");
    var o = rail && rail.querySelector(".fcol > .open");
    if (o && !o.contains(e.target) && document.contains(e.target)) setOpen(o, false);
  });
  /* typing a note can make a cell outgrow itself; a resize changes columns */
  var measureT = null;
  function remeasure() { clearTimeout(measureT); measureT = setTimeout(function () { measure(document.querySelector(".rail.byday")); }, 120); }
  window.addEventListener("resize", remeasure);
  document.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest(".rail.byday")) remeasure(); });
  document.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest(".rail.byday .dradd")) remeasure(); }, true);

  /* v108's dayNotesBar() and markNow() moved into the planner in it draws
     the notes bar in place and marks the lesson on now itself. */
  function layout() {
    var rail = document.querySelector(".rail");
    if (!rail || typeof cursor === "undefined") return;
    var blocks = blocksFor(cursor) || [];
    if (!blocks.length) return;               /* no schedule: the planner's own empty state stays */
    style();
    var cards = {};
    [].forEach.call(rail.querySelectorAll(":scope > .sub"), function (c) {
      var b = c.querySelector("[data-skip]");
      if (b) cards[b.getAttribute("data-skip")] = c;
    });
    var frag = document.createDocumentFragment(), holder = document.createElement("div");
    dayPlan(blocks).forEach(function (item) {
      if (item.kind === "card") { if (cards[item.id]) { frag.appendChild(cards[item.id]); delete cards[item.id]; } return; }
      holder.innerHTML = rowHTML(item, blocks);
      var row = holder.firstChild;
      wireRow(row);
      frag.appendChild(row);
    });
    Object.keys(cards).forEach(function (id) { frag.appendChild(cards[id]); });   /* anything unexpected keeps a place */
    [].slice.call(rail.childNodes).forEach(function (n) { if (!(n.classList && n.classList.contains("sub"))) rail.removeChild(n); });
    rail.appendChild(frag);
    rail.classList.add("byday");
    var off = offDay(rail, blocks);                        /* v169 */
    foldGuides(rail);                                      /* v169 */
    gridCells(rail);                                       /* v98 */
    if (off) rail.appendChild(off);
    if (typeof window.markNow === "function") window.markNow();   /* the planner's own; the grid rebuilt cells */
  }
  /* v169: a subject with no block today and not taught is not a card at the
     end of the day but a name in one line: "Not on today's schedule:
     Health/SEL, Enrichment". Pressing a name teaches it today, and its
     card comes back. */
  function offDay(rail, blocks) {
    var sched = {};
    blocks.forEach(function (b) { if (b && b.s) sched[b.s] = true; });
    var gone = [];
    [].slice.call(rail.querySelectorAll(":scope > .sub.skip")).forEach(function (c) {
      var b = c.querySelector("[data-skip]"), id = b && b.getAttribute("data-skip");
      if (!id || sched[id]) return;
      var e = draft && draft.entries && draft.entries[id];
      if (e && String(e.note || "").trim()) return;          /* he wrote on it: keep the card */
      gone.push(id);
      c.parentNode.removeChild(c);
    });
    if (!gone.length) return null;
    var line = document.createElement("div");
    line.className = "offday";
    line.innerHTML = "<span>Not on today\u2019s schedule:</span>" + gone.map(function (id, i) {
      var sb = sub(id);
      return '<button type="button" data-offday="' + e$(id) + '" title="Teach ' + e$(sb ? sb.name : id) + ' today">' + e$(sb ? sb.name : id) + "</button>" + (i < gone.length - 1 ? "<span>\u00b7</span>" : "");
    }).join("");
    [].forEach.call(line.querySelectorAll("[data-offday]"), function (b) {
      b.addEventListener("click", function () {
        var e = draft && draft.entries && draft.entries[b.getAttribute("data-offday")];
        if (!e) return;
        e.taught = true; touch(); renderToday();
      });
    });
    return line;
  }
  /* v169: a lesson's guide detail (targets, standards, materials) is shown
     in full the first day it is looked at, and folded to its title on any
     later day, with a button to open it. Which ones have been seen is kept
     on this device only. */
  var SEEN_KEY = "lp:seenGuide:v1", openGuides = {};
  function seenMap() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {}; } catch (x) { return {}; } }
  function foldGuides(rail) {
    var seen = seenMap(), today = key(new Date()), changed = false;
    [].forEach.call(rail.querySelectorAll(".sub .rv"), function (rv) {
      var card = rv.closest(".sub"), b = card && card.querySelector("[data-skip]");
      var t = rv.querySelector(".rv-t");
      if (!b || !t || rv.classList.contains("rv-offl")) return;
      if (rv.children.length < 3) return;                   /* nothing much to fold */
      var k = b.getAttribute("data-skip") + "|" + t.textContent.trim();
      if (!seen[k]) { seen[k] = today; changed = true; }
      var fold = seen[k] < today && !openGuides[k];
      rv.classList.toggle("rv-fold", fold);
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "rvtoggle";
      var paint = function () {
        var f = rv.classList.contains("rv-fold");
        btn.textContent = f ? "Show targets, standards and materials" : "Fold";
        btn.setAttribute("aria-expanded", f ? "false" : "true");
      };
      paint();
      btn.addEventListener("click", function () {
        var f = !rv.classList.contains("rv-fold");
        rv.classList.toggle("rv-fold", f);
        if (f) delete openGuides[k]; else openGuides[k] = true;
        paint(); remeasure();
      });
      rv.appendChild(btn);
    });
    if (changed) {
      var keys = Object.keys(seen);
      if (keys.length > 600) keys.sort(function (a, b) { return seen[a] < seen[b] ? -1 : 1; }).slice(0, keys.length - 600).forEach(function (k) { delete seen[k]; });
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (x) { }
    }
  }
  function afterToday() {
    try { layout(); } catch (x) { if (window.console) console.error("planner day layout:", x); }
  }

  /* ---------- the copied plan carries the day's block notes ---------- */
  function withDayNotes(blocks) {
    var notes = draft && draft.blockNotes;
    if (!notes || !Object.keys(notes).length) return blocks;
    return blocks.map(function (b) {
      var n = notes[bkey(b)];
      if (!n) return b;
      var c = Object.assign({}, b);
      c.n = (b.n ? b.n + " \u00b7 " : "") + "Today: " + String(n).replace(/\s*\n\s*/g, " / ");
      return c;
    });
  }

  window.DayView = { cardBlocks: cardBlocks, afterToday: afterToday, withDayNotes: withDayNotes };   /* the planner calls these */
})();
