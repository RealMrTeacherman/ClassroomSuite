/* ==========================================================================
   sub-plans.js — sub plans, generated from the day you are looking at.

   Injected into the planner rather than built into it: nothing here touches
   the planner's own code, so removing the one <script> tag leaves it exactly
   as it was. The standing notes live under their own storage key, which
   suite-sync carries between machines like everything else.

   NOTHING PERSONAL IS IN THIS FILE. The suite is served from a public
   repository, so names, behaviour notes and phone numbers are loaded from a
   private JSON file and kept in this browser.
   ========================================================================== */
(function () {
  if (window.__subPlans) return;
  window.__subPlans = true;

  var KEY = "suite:subplan:v1";
  var LP_SETTINGS = "lp:settings:v2";
  var LP_DAYS = "lp:days:v2";
  var LP_PENDING = "lp:pending:v1";
  var GB_KEY = "gb2_standards_v1";
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var DAYKEY = ["U", "M", "T", "W", "R", "F", "S"];
  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  /* ---------- storage ---------- */
  function blank() {
    /* Walk to WIN starts Monday 28 September 2026 (same date as suite-migrate.js) */
    var now = new Date();
    var walk = (now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0")) >= "2026-09-28";
    return {
      intro: "", contact: "", signal: "", trusted: "",
      incentives: "", consequences: "", arrival: "", closing: "", help: "",
      watch: [], specials: {}, lessons: {},
      /* v168: what a sub needs, kept on the curriculum rather than the
         date: { "math|u5.l9": { how, backup }, "math|u5": { backup },
         "win|d:2026-12-14": { how } }. And saved lessons (a Wayfinder
         script, a directed drawing) to drop onto any day. */
      forSub: {}, library: [],
      blocks: [
        { start: "8:00", end: "8:15", title: "Arrival & Morning Meeting", days: "MTRF", subject: "", detail: "", emergency: "" },
        /* Reading in four parts again (v120 had merged the first two) */
        { start: "8:15", end: "8:30", title: "Phonics", days: "MTRF", subject: "reading", detail: "", emergency: "" },
        { start: "8:30", end: "8:50", title: "Reading small groups", days: "MTRF", subject: "reading", detail: "", emergency: "" },
        { start: "8:50", end: "9:10", title: "Whole-group comprehension", days: "MTRF", subject: "reading", detail: "", emergency: "" },
        { start: "9:10", end: "9:30", title: "Reading small groups (rotate)", days: "MTRF", subject: "reading", detail: "", emergency: "" },
        { start: "9:30", end: "9:45", title: "Recess", days: "MTRF", subject: "", detail: "", emergency: "" },
        { start: "9:45", end: "10:00", title: "Read aloud & snack", days: "MTRF", subject: "", detail: "", emergency: "" },
        { start: "10:00", end: "10:15", title: "Math warm-up", days: "MTRF", subject: "math", detail: "", emergency: "" },
        { start: "10:15", end: "10:40", title: "Math core lesson", days: "MTRF", subject: "math", detail: "", emergency: "" },
        { start: "10:40", end: "11:00", title: "Math small groups", days: "MTRF", subject: "math", detail: "", emergency: "" },
        { start: "11:00", end: "11:40", title: "Lunch & recess", days: "MTRF", subject: "", detail: "", emergency: "" },
        { start: "11:40", end: "12:05", title: "Writing", days: "MTRF", subject: "writing", detail: "", emergency: "" },
        /* Walk to WIN from 28 September 2026: Read on M/Th, Math on T/F.
           Before then, the one WIN row (suite-migrate.js converts a stored one). */
      ].concat(walk ? [
        { start: "12:05", end: "1:00", title: "WIN \u2014 Walk to Read", days: "MR", subject: "win", detail: "", emergency: "" },
        { start: "12:05", end: "1:00", title: "WIN \u2014 Walk to Math", days: "TF", subject: "win", detail: "", emergency: "" }
      ] : [
        { start: "12:05", end: "1:00", title: "WIN time", days: "MTRF", subject: "win", detail: "", emergency: "" }
      ], [
        { start: "1:00", end: "1:30", title: "Science / Social Studies", days: "MTRF", subject: "science", detail: "", emergency: "" },
        /* Closing clean-up is the last ten minutes of the last period in the
           room: 2:15 on Tue, Thu and Fri; before PE on Monday (then shoutouts
           and dismissal) and Wednesday. Health/SEL is Mon 1:30, Thu, Fri 1:55. */
        { start: "1:30", end: "1:45", title: "Specials 1", days: "M", subject: "health", detail: "", emergency: "" },
        { start: "1:30", end: "1:55", title: "Specials 1", days: "TRF", subject: "", detail: "", emergency: "" },
        { start: "1:45", end: "1:55", title: "Closing clean-up", days: "M", subject: "", detail: "", emergency: "" },
        { start: "1:55", end: "2:20", title: "Specials 2", days: "M", subject: "", detail: "", emergency: "" },
        { start: "1:55", end: "2:15", title: "Specials 2", days: "T", subject: "", detail: "", emergency: "" },
        { start: "1:55", end: "2:15", title: "Specials 2", days: "RF", subject: "health", detail: "", emergency: "" },
        { start: "2:15", end: "2:30", title: "Clean-up, shoutouts, dismissal", days: "TRF", subject: "", detail: "", emergency: "" },
        { start: "2:20", end: "2:30", title: "Shoutouts, dismissal", days: "M", subject: "", detail: "", emergency: "" },
        /* Wednesday is an early-release day with its own shape. It used to
           have no blocks at all, so a Wednesday sub plan printed an empty
           schedule. */
        { start: "8:00", end: "8:15", title: "Arrival & Morning Meeting", days: "W", subject: "", detail: "", emergency: "" },
        { start: "8:15", end: "9:00", title: "Reading", days: "W", subject: "reading", detail: "", emergency: "" },   /* ECRI starts it */
        { start: "9:00", end: "9:15", title: "Structured break", days: "W", subject: "", detail: "", emergency: "" },
        { start: "9:15", end: "9:45", title: "Math", days: "W", subject: "math", detail: "", emergency: "" },
        { start: "9:45", end: "10:30", title: "Assembly / Enrichment / World Wednesday", days: "W", subject: "enrich", detail: "", emergency: "" },
        { start: "10:30", end: "11:00", title: "WIN time", days: "W", subject: "win", detail: "", emergency: "" },
        { start: "11:00", end: "11:40", title: "Recess & lunch", days: "W", subject: "", detail: "", emergency: "" },
        { start: "11:40", end: "12:10", title: "GID and Class Store", days: "W", subject: "", detail: "", emergency: "" },
        { start: "12:10", end: "12:20", title: "Closing clean-up", days: "W", subject: "", detail: "", emergency: "" },
        { start: "12:20", end: "12:55", title: "PE", days: "W", subject: "", detail: "", emergency: "" },
        { start: "12:55", end: "", title: "Dismissal", days: "W", subject: "", detail: "", emergency: "" }
      ])
    };
  }
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      /* memory matches storage from here; writes merge after this */
      if (window.SuiteSync && window.SuiteSync.adopted) window.SuiteSync.adopted(KEY);
      if (raw) return normalise(JSON.parse(raw));
    } catch (e) { }
    /* first run: take the notes over from where they used to live */
    try {
      var gb = JSON.parse(localStorage.getItem(GB_KEY) || "{}");
      if (gb && gb.sub && typeof gb.sub === "object") {
        var moved = normalise(gb.sub);
        write(moved);
        return moved;
      }
    } catch (e) { }
    return blank();
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); }
    catch (e) {
      /* this failed in silence; say so, as every other tool does */
      if (typeof window.toast === "function") window.toast("Couldn\u2019t save the sub plan notes \u2014 browser storage may be full");
    }
  }
  function normalise(src) {
    var b = blank();
    ["intro", "contact", "signal", "trusted", "incentives", "consequences", "arrival", "closing", "help"]
      .forEach(function (k) { if (typeof src[k] === "string") b[k] = src[k]; });
    /* note is "what to know"; helps (v168) is "what works" */
    if (Array.isArray(src.watch)) b.watch = src.watch.filter(function (w) { return w && (w.name || w.note || w.helps); })
      .map(function (w) { return { name: String(w.name || ""), note: String(w.note || ""), helps: String(w.helps || "") }; });
    if (src.forSub && typeof src.forSub === "object") {
      Object.keys(src.forSub).forEach(function (k) {
        var x = src.forSub[k] || {}, o = {};
        if (String(x.how || "").trim()) o.how = String(x.how);
        if (String(x.backup || "").trim()) o.backup = String(x.backup);
        if (o.how || o.backup) b.forSub[k] = o;
      });
    }
    if (Array.isArray(src.library)) b.library = src.library.filter(function (x) { return x && (x.title || x.text); })
      .map(function (x, i) { return { id: String(x.id || ("lib" + i + Date.now().toString(36))), title: String(x.title || "Untitled"), text: String(x.text || "") }; });
    if (src.specials && typeof src.specials === "object") b.specials = src.specials;
    /* what the sub needs on each of the planner's blocks, by the
       planner block's start and name; and old block text not yet placed */
    if (src.details && typeof src.details === "object") {
      b.details = {};
      Object.keys(src.details).forEach(function (k) {
        var x = src.details[k] || {};
        var d = { detail: String(x.detail || ""), emergency: String(x.emergency || "") };
        if (d.detail || d.emergency) b.details[k] = d;
      });
    }
    if (Array.isArray(src.unplaced)) b.unplaced = src.unplaced.filter(function (x) { return x && (x.detail || x.emergency); })
      .map(function (x) {
        return { title: String(x.title || ""), start: String(x.start || ""), end: String(x.end || ""), days: String(x.days || ""),
          subject: String(x.subject || ""), detail: String(x.detail || ""), emergency: String(x.emergency || ""), partly: !!x.partly };
      });
    /* a day's learning targets and materials as he edited them */
    if (src.lessons && typeof src.lessons === "object") {
      Object.keys(src.lessons).forEach(function (k) {
        var x = src.lessons[k];
        if (!x || typeof x !== "object") return;
        var list = function (a) { return Array.isArray(a) ? a.map(function (v) { return String(v == null ? "" : v).trim(); }).filter(Boolean) : []; };
        b.lessons[k] = { where: String(x.where || ""), targets: list(x.targets), materials: list(x.materials) };
      });
    }
    if (Array.isArray(src.blocks) && src.blocks.length) {
      b.blocks = src.blocks.map(function (x) {
        return {
          start: String(x.start || ""), end: String(x.end || ""), title: String(x.title || ""),
          days: String(x.days || "MTRF"), subject: String(x.subject || ""),
          detail: String(x.detail || ""), emergency: String(x.emergency || "")
        };
      });
    }
    return b;
  }
  var S = read();
  function persist() { write(S); }

  /* ---------- planner data ----------
     Three places a day can live, and this used to read only the last one.

     The planner keeps the day you are looking at in a `draft` object. That
     draft reaches `lp:days:v2` only when `commitDay()` runs, which needs the
     explicit Save; until then an edit goes to `lp:pending:v1` instead. So
     typing tomorrow's plan and pressing Sub plan without saving first
     produced a sub plan built from the schedule template alone — no lesson
     positions, no day note, no subject notes — and printed it without
     complaint. That is the one moment this feature exists for.

     The planner's main script is a plain top-level <script>, not a module or
     an IIFE, and this file is a classic script too, so the two share the
     global scope: `draft`, `cursor`, `DAYS` and `PENDING` are reachable by
     name and `flushSave` is on window. Nothing has to be added to the
     planner for this. Everything below is guarded, because this same file
     also loads on the gradebook, where none of it exists.

     Precedence is the planner's own, not a new one. Its boot does
     `if(DAYS[k]) delete PENDING[k]` — a draft never shadows a saved record —
     and that matters here because `lp:pending:v1` is synced, so a stale
     draft can arrive from another device. Live draft first (it is what is on
     screen), then the saved record, then a pending draft. */
  /* A bare reference to something the planner never declared throws
     ReferenceError, which is the guard. No eval: the scope chain from inside
     this function already reaches the planner's top-level `let` and `const`
     bindings, because both files are classic scripts sharing one global
     lexical scope, and a page with a strict script-src would block eval
     anyway. */
  function lpDraft() { try { return draft; } catch (e) { return undefined; } }
  function lpCursor() { try { return cursor; } catch (e) { return undefined; } }
  function lpKeyFn() { try { return key; } catch (e) { return undefined; } }
  /* Ask the planner to write everything through before we read storage.
     flushSave() stashes the working draft, forces the debounced day write,
     and flushes the pending write. Without this, a day edited and saved less
     than 450ms ago is still only in memory. */
  function flushPlanner() {
    try { if (typeof window.flushSave === "function") window.flushSave(); } catch (e) { }
  }
  /* which day the planner is actually showing, so the panel does not silently
     open on today while you are looking at Thursday */
  function plannerDay() {
    try {
      var cur = lpCursor(), k = lpKeyFn();
      if (cur && typeof k === "function") return k(cur);
    } catch (e) { }
    return null;
  }
  var draftDays = {};        /* dates whose record is an uncommitted draft */
  function planner() {
    try {
      var s = localStorage.getItem(LP_SETTINGS);
      if (!s) return null;
      var saved = JSON.parse(localStorage.getItem(LP_DAYS) || "{}") || {};
      var pend = JSON.parse(localStorage.getItem(LP_PENDING) || "{}") || {};
      var days = {};
      draftDays = {};

      Object.keys(saved).forEach(function (k) { days[k] = saved[k]; });
      /* a pending draft only fills a day that has no saved record */
      Object.keys(pend).forEach(function (k) {
        if (days[k]) return;
        days[k] = pend[k];
        draftDays[k] = true;
      });
      /* and the live draft, which is fresher than anything on disk */
      var live = lpDraft();
      if (live && live.__key) {
        var copy = JSON.parse(JSON.stringify(live));
        delete copy.__key;
        days[live.__key] = copy;
        if (!live.saved) draftDays[live.__key] = true;
        else delete draftDays[live.__key];
      }
      var set = JSON.parse(s) || {};
      return {
        subjects: set.subjects || [],
        templates: set.templates && typeof set.templates === "object" ? set.templates : null,
        days: days
      };
    } catch (e) { return null; }
  }
  function isDraftDay(iso) { return !!draftDays[iso]; }
  /* commitDay() saves whatever day the planner's cursor is on, not whatever
     day this panel is showing, and the two can differ the moment the date
     field here is changed. Offering the button then would save the wrong
     day. So it appears only when the panel and the planner agree and there
     is a live unsaved draft to save. */
  function canSaveHere() {
    if (typeof window.commitDay !== "function") return false;
    var live = lpDraft();
    if (!live || live.saved || !live.__key) return false;
    return live.__key === curDate && plannerDay() === curDate;
  }
  function esc(x) {
    return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nl(x) { return esc(x).replace(/\n/g, "<br>"); }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dayKeyOf(iso) { var d = new Date(iso + "T12:00:00"); return isNaN(d) ? "M" : DAYKEY[d.getDay()]; }
  function pretty(iso) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()] +
      ", " + d.getDate() + " " + MONTHS[d.getMonth()];
  }
  /* The planner's own clock rule: 12-hour with no am/pm, and a school day
     never starts before 7, so anything under 7 is the afternoon. */
  function clock(t) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(t || "").trim());
    if (!m) return 1e9;
    var h = +m[1]; if (h < 7) h += 12;
    return h * 60 + (+m[2]);
  }
  /* In clock order. A block added in the editor lands at the bottom of the
     list, which printed it after dismissal. Array sort is stable, so blocks
     that share a start time keep the order they were written in. */
  function legacyBlocksFor(iso) {
    var k = dayKeyOf(iso);
    return S.blocks.filter(function (b) { return !b.days || b.days.indexOf(k) >= 0; })
      .slice().sort(function (a, b) { return clock(a.start) - clock(b.start); });
  }

  /* ---------- the day's blocks are the planner's ----------
     The sub plan kept its own list of blocks (times, names, days, subject),
     typed separately from the planner's schedule, and the two drifted. Now
     the planner's schedule (Settings) is the one list: times, names, days,
     subject and the standing note come from it. What only a sub needs, "What
     to do" and "If you cannot find it", is kept here in S.details, on the
     planner block by its start and name ("10:15|Math core lesson"), the same
     key as the planner's notes for one day. Written once, it shows on
     every day that block runs. The old list stays in S.blocks: it is what a
     device with no planner schedule still prints. */
  function bkey(t, l) { return String(t || "") + "|" + String(l || ""); }
  function schedule() {
    var lp = planner();
    if (!lp || !lp.templates) return null;
    var any = Object.keys(lp.templates).some(function (d) { return Array.isArray(lp.templates[d]) && lp.templates[d].length; });
    return any ? lp.templates : null;
  }
  function tplFor(T, dow) {
    return (Array.isArray(T[dow]) ? T[dow] : []).filter(function (b) { return b && (b.t || b.l); })
      .slice().sort(function (a, b) { return clock(a.t) - clock(b.t); });
  }
  /* v168: the day's own schedule, when it has one (planner rec.blocks) */
  function dayBlocks(iso) {
    var lp = planner(), rec = lp && lp.days[iso];
    return rec && Array.isArray(rec.blocks) && rec.blocks.length ? rec.blocks : null;
  }
  function blocksFor(iso) {
    var T = schedule(), own = dayBlocks(iso);
    if (!T && !own) return legacyBlocksFor(iso);
    if (T) placeOld(T);
    var tpl = own ? tplFor({ x: own }, "x") : tplFor(T, new Date(iso + "T12:00:00").getDay()), D = S.details || {};
    return tpl.map(function (b, i) {
      var k = bkey(b.t, b.l), x = D[k] || {};
      return { start: String(b.t || ""), end: tpl[i + 1] ? String(tpl[i + 1].t || "") : "", title: String(b.l || ""),
        subject: String(b.s || ""), standing: String(b.n || ""), detail: x.detail || "", emergency: x.emergency || "", key: k };
    });
  }
  /* The old list's text moves onto the planner's blocks once, and again
     whenever it comes back without S.details (an older standing-notes file
     loaded, say). A block is matched on each of its days only on strong
     evidence, strongest first: the same start and name; the same subject and
     start; the only block with that name; the only block of that subject
     overlapping its time. Text matched on no day, or missing a day, goes to
     S.unplaced for him to put where it belongs; nothing is dropped. */
  var DOW = { M: 1, T: 2, W: 3, R: 4, F: 5 };
  function norm(t) { return String(t || "").toLowerCase().replace(/[\u2014\u2013-]/g, " ").replace(/&/g, "and").replace(/\s+/g, " ").trim(); }
  function matchOn(tpl, o) {
    var ends = function (i) { return tpl[i + 1] ? clock(tpl[i + 1].t) : 1e9; };
    var tries = [
      function (b) { return clock(b.t) === clock(o.start) && norm(b.l) === norm(o.title); },
      function (b) { return o.subject && b.s === o.subject && clock(b.t) === clock(o.start); },
      function (b) { return norm(b.l) === norm(o.title); },
      function (b, i) { return o.subject && b.s === o.subject && clock(b.t) < (o.end ? clock(o.end) : clock(o.start) + 1) && ends(i) > clock(o.start); }
    ];
    for (var t = 0; t < tries.length; t++) {
      var hit = tpl.filter(tries[t]);
      if (hit.length === 1) return hit[0];
      if (hit.length > 1) return null;          /* more than one fits: not confident */
    }
    return null;
  }
  function addText(to, x) {
    ["detail", "emergency"].forEach(function (f) {
      var v = String(x[f] || "").trim();
      if (!v) return;
      if (!to[f]) to[f] = v;
      else if (to[f].indexOf(v) < 0) to[f] = to[f] + "\n\n" + v;
    });
  }
  function placeOld(T) {
    if (S.details) return;
    var details = {}, unplaced = [];
    S.blocks.forEach(function (o) {
      if (!String(o.detail || "").trim() && !String(o.emergency || "").trim()) return;
      var missed = [], got = 0;
      String(o.days || "MTRF").split("").forEach(function (L) {
        if (!DOW[L]) return;
        var b = matchOn(tplFor(T, DOW[L]), o);
        if (!b) { missed.push(L); return; }
        var k = bkey(b.t, b.l);
        details[k] = details[k] || { detail: "", emergency: "" };
        addText(details[k], o);
        got++;
      });
      if (missed.length) unplaced.push({ title: o.title, start: o.start, end: o.end, subject: o.subject || "",
        days: missed.join(""), detail: o.detail || "", emergency: o.emergency || "", partly: got > 0 });
    });
    S.details = details;
    S.unplaced = (S.unplaced || []).concat(unplaced);
    persist();
  }
  function when(b) { return b.end ? esc(b.start) + " – " + esc(b.end) : esc(b.start); }
  function lessonFor(iso, subjectId) {
    var lp = planner();
    if (!lp || !subjectId) return null;
    var rec = lp.days[iso];
    if (!rec || !rec.entries) return null;
    var e = rec.entries[subjectId];
    if (!e) return null;
    var sb = lp.subjects.find(function (x) { return x.id === subjectId; });
    var p = e.pos || {}, where = "", targets = [], materials = [];
    /* Math following the Reveal pacing guide (curriculum.js) prints the
       lesson by name, with its "I can" targets and materials, which is
       what a sub needs; "Unit 2 · Lesson 3" alone is not. */
    /* A day stored as a probe or a test (it has a `k`) is named from the
       guide even with the guide switched off since. */
    var RP = window.RevealPacing, step = RP && (RP.on(sb) || (sb && sb.id === "math" && p.k)) ? RP.find(p) : null;
    var BS = window.BenchmarkScope, bw = BS && BS.on(sb) ? BS.week(p) : null;
    if (step) {
      where = RP.name(step);
      targets = (step.tg || []).slice();
      materials = (step.m || []).concat(step.tr || []);
    } else if (bw) {
      /* Benchmark Reading: the week's focus and texts are what a sub needs */
      where = "Unit " + p.unit + " · Week " + p.week + " · Day " + p.day;
      targets = (bw.comp || []).slice(0, 2);
      materials = (bw.anchor || []).map(function (a) { return a.kind + ": \u201c" + a.t + "\u201d"; });
    }
    else if (p.unit && p.week && p.day) where = "Unit " + p.unit + " · Week " + p.week + " · Day " + p.day;
    else if (p.unit && p.lesson) where = "Unit " + p.unit + " · Lesson " + p.lesson;
    else if (p.lesson) where = "Lesson " + p.lesson;
    else if (p.text) where = String(p.text);
    var free = !!(sb && sb.schema === "free");
    return {
      name: sb ? sb.name : subjectId,
      /* A free-text subject's "curriculum" is a description of the block
         (WIN's reads "Reading M/Th · Math T/F"), which is wrong on a
         Wednesday. Its name is the honest label. */
      label: free ? (sb ? sb.name : subjectId) : (sb && sb.curriculum ? sb.curriculum : (sb ? sb.name : subjectId)),
      where: where, note: e.note || "", targets: targets, materials: materials,
      /* Skip in the planner means the lesson is not happening. The sub plan
         used to print its position anyway. */
      taught: e.taught !== false,
      free: free
    };
  }
  /* the learning targets and materials are the curriculum's, and he
     can change them for one day in the panel ("This day's lessons"). The
     edit is kept by day and subject, with the lesson it was made for: if
     the day's lesson changes in the planner, the edit no longer applies and
     the curriculum's print again (the panel says so). */
  function lkey(iso, subjectId) { return iso + "|" + subjectId; }
  function editOf(iso, subjectId, l) {
    var o = (S.lessons || {})[lkey(iso, subjectId)];
    return o && l && o.where === l.where ? o : null;
  }
  function lessonOut(iso, subjectId) {
    var l = lessonFor(iso, subjectId);
    if (!l) return l;
    var o = editOf(iso, subjectId, l);
    if (o) { l.baked = { targets: l.targets, materials: l.materials }; l.targets = o.targets.slice(); l.materials = o.materials.slice(); l.edited = true; }
    return l;
  }
  /* ---------- v168: notes for a sub, kept on the curriculum ----------
     The same keys planner/materials.js keeps lesson files under, so a note
     written on Reveal U5 L9 prints whatever day that lesson lands on, and
     next year too. Narrowest first: this lesson, its week (Benchmark), its
     unit. An open-text subject (WIN, Science, Health) has no position, so
     its note belongs to the day. */
  function scopesOf(sb, pos, iso) {
    if (window.PlannerMaterials && typeof window.PlannerMaterials.scopesFor === "function") {
      try { return window.PlannerMaterials.scopesFor(sb, pos || {}, iso); } catch (e) { }
    }
    var p = pos || {}, id = sb.id, out = [];
    if (sb.schema === "ul" && p.unit) {
      out.push({ scope: "lesson", key: id + "|u" + p.unit + ".l" + (p.lesson || 0) + (p.k ? "." + p.k : "") });
      out.push({ scope: "unit", key: id + "|u" + p.unit });
    } else if (sb.schema === "uwd" && p.unit) {
      out.push({ scope: "lesson", key: id + "|u" + p.unit + ".w" + (p.week || 1) + ".d" + (p.day || 1) });
      out.push({ scope: "week", key: id + "|u" + p.unit + ".w" + (p.week || 1) });
      out.push({ scope: "unit", key: id + "|u" + p.unit });
    } else if (sb.schema === "l" && p.lesson) {
      out.push({ scope: "lesson", key: id + "|l" + p.lesson });
    } else out.push({ scope: "day", key: id + "|d:" + iso });
    return out;
  }
  function scopesFor(iso, subjectId) {
    var lp = planner();
    if (!lp || !subjectId) return [];
    var rec = lp.days[iso], e = rec && rec.entries && rec.entries[subjectId];
    var sb = lp.subjects.find(function (x) { return x.id === subjectId; });
    if (!sb) return [];
    return scopesOf(sb, e ? e.pos : null, iso);
  }
  function unitWord(scopes) {
    var u = scopes.filter(function (s) { return s.scope === "unit"; })[0];
    var m = u && /\|u(\d+)$/.exec(u.key);
    return m ? "Unit " + m[1] : "";
  }
  /* the note for a sub: this lesson's (or this day's, for open subjects) */
  function howFor(iso, subjectId) {
    var sc = scopesFor(iso, subjectId)[0];
    var x = sc && (S.forSub || {})[sc.key];
    return x && x.how ? x.how : "";
  }
  /* the backup for a block, by the block's name within the unit
     ("math|u5#Math warm-up"): a math warm-up backup changes with the unit,
     phonics' rarely does. Narrowest written one wins, then the block's own
     "If you cannot find it". */
  function backupKey(scopeKey, b) { return scopeKey + "#" + norm(b.title); }
  function unitScope(iso, subjectId) {
    var sc = scopesFor(iso, subjectId);
    return sc.filter(function (s) { return s.scope === "unit"; })[0] || null;
  }
  function backupFor(iso, b) {
    var sc = b.subject ? scopesFor(iso, b.subject) : [], F = S.forSub || {};
    for (var i = 0; i < sc.length; i++) {
      var x = F[backupKey(sc[i].key, b)];
      if (x && x.backup) return x.backup;
    }
    return b.emergency || "";
  }
  function setForSub(k, field, value) {
    if (!S.forSub) S.forSub = {};
    var x = S.forSub[k] || {};
    if (String(value || "").trim()) x[field] = String(value); else delete x[field];
    if (x.how || x.backup) S.forSub[k] = x; else delete S.forSub[k];
    persist();
  }

  /* a subject with several blocks (Reading: Phonics, small groups,
     whole-group comprehension, small groups) has one where its lesson is
     taught. The lesson, its targets and its materials print there, not on
     whichever block comes first: the comprehension lesson printed at 8:15,
     under phonics. The block whose name says it is the lesson
     ("comprehension", "whole group", "core", "lesson"); else the first. */
  var LESSON_BLOCK = /comprehension|whole[\s-]*group|\bcore\b|\blesson\b/i;
  function lessonBlocks(blocks) {
    var first = {}, named = {};
    blocks.forEach(function (b, i) {
      if (!b.subject) return;
      if (!(b.subject in first)) first[b.subject] = i;
      if (!(b.subject in named) && LESSON_BLOCK.test(b.title)) named[b.subject] = i;
    });
    var out = {};
    Object.keys(first).forEach(function (sid) { out[sid] = sid in named ? named[sid] : first[sid]; });
    return out;
  }
  function targetsHTML(list) {
    if (list.length === 1) return "<p><b>Learning targets:</b> " + esc(list[0]) + "</p>";
    return "<p><b>Learning targets:</b></p><ul>" + list.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function dayNote(iso) {
    var lp = planner();
    if (!lp) return "";
    var rec = lp.days[iso];
    return rec && rec.notes ? String(rec.notes) : "";
  }
  function dayFlags(iso) {
    var lp = planner();
    if (!lp) return [];
    var rec = lp.days[iso];
    return rec && Array.isArray(rec.flags) ? rec.flags.filter(function (f) { return f && f !== "Sub"; }) : [];
  }
  /* a note on one block for this day only, written on its row in the
     planner's Today view: { "9:30|Recess": "Indoor recess, games in the bin" }.
     The key is the planner's block (start time and name), which need not
     match a block here, so they print together, in time order, by name. */
  function dayBlockNotes(iso) {
    var lp = planner();
    if (!lp) return [];
    var rec = lp.days[iso], o = rec && rec.blockNotes;
    if (!o || typeof o !== "object") return [];
    return Object.keys(o).filter(function (k) { return String(o[k] || "").trim(); }).map(function (k) {
      var cut = k.indexOf("|");
      return { t: cut < 0 ? "" : k.slice(0, cut), l: cut < 0 ? k : k.slice(cut + 1), note: String(o[k]) };
    }).sort(function (a, b) { return clock(a.t) - clock(b.t); });
  }
  function blockNoteFor(iso, b) {
    var lp = planner(), rec = lp && lp.days[iso], o = rec && rec.blockNotes;
    return o && b && b.key && o[b.key] ? String(o[b.key]).trim() : "";
  }
  function justToday(iso) {
    var onDay = {};
    blocksFor(iso).forEach(function (b) { if (b.key) onDay[b.key] = true; });
    var note = dayNote(iso), flags = dayFlags(iso), h = "";
    
    var blk = dayBlockNotes(iso).filter(function (x) { return !onDay[bkey(x.t, x.l)]; });
    if (!note && !flags.length && !blk.length) return "";
    if (flags.length) h += "<p><b>Heads up today:</b> " + esc(flags.join(" · ")) + "</p>";
    if (note) h += nl(note);
    blk.forEach(function (x) { h += "<p><b>" + esc(x.l) + (x.t ? " (" + esc(x.t) + ")" : "") + ":</b> " + nl(x.note) + "</p>"; });
    return '<div class="box">' + h + "</div>";
  }
  /* A free-text subject on a day that has not been saved is suggested from
     the last day it was taught — the planner carries the text forward. For
     WIN or the Wednesday block that is last week's plan, printed as today's.
     Uses the planner's own sub() and lastTaught(), reached by name the same
     way as draft above; on the gradebook they do not exist and this is null. */
  function carriedOver(iso, subjectId) {
    try {
      if (!isDraftDay(iso)) return null;
      var sb = sub(subjectId);
      if (!sb || sb.schema !== "free") return null;
      var l = lessonFor(iso, subjectId);
      if (!l || !l.where || !l.taught) return null;
      var prev = lastTaught(sb, iso);
      if (prev && prev.pos && String(prev.pos.text || "") === l.where) return { name: sb.name, from: prev.from };
    } catch (e) { }
    return null;
  }
  function noSchool(iso) {
    var lp = planner();
    if (!lp) return false;
    var rec = lp.days[iso];
    return !!(rec && rec.noSchool);
  }
  function specialFor(iso, title) {
    var pair = S.specials[dayKeyOf(iso)];
    if (!pair) return "";
    /* "Specials 2 \u2014 PE", from the planner, already says what it is */
    if (/\u2014|\s-\s/.test(String(title || ""))) return "";
    if (/specials\s*1/i.test(title)) return pair[0] || "";
    if (/specials\s*2/i.test(title)) return pair[1] || "";
    return "";
  }
  function firstSentence(t) {
    var s = String(t || "").replace(/\s+/g, " ").trim();
    var m = s.match(/^(.{0,150}?[.!?])\s/);
    return m ? m[1] : (s.length > 150 ? s.slice(0, 147) + "…" : s);
  }
  function hasContent() {
    return !!(S.intro || S.signal || S.contact || S.trusted || S.watch.length ||
      S.blocks.some(function (b) { return b.detail || b.emergency; }) ||
      Object.keys(S.details || {}).length > 0 || Object.keys(S.forSub || {}).length > 0);
  }

  /* ---------- the printed documents ---------- */
  var DOC_CSS =
    "@page{margin:14mm}" +
    "#subprint{font-family:'IBM Plex Sans','Segoe UI',system-ui,sans-serif;color:#14202A;font-size:11.5pt;line-height:1.45}" +
    "#subprint h1{font-family:'IBM Plex Serif',Georgia,serif;font-size:19pt;margin:0 0 2pt}" +
    "#subprint h2{font-size:11pt;letter-spacing:.09em;text-transform:uppercase;color:#55636E;margin:16pt 0 6pt;border-bottom:1px solid #C9D1D8;padding-bottom:3pt}" +
    "#subprint .lede{color:#55636E;margin:0 0 12pt;font-size:11pt}" +
    "#subprint .blk{page-break-inside:avoid;margin:0 0 11pt;padding-left:10pt;border-left:2.5pt solid #C9D1D8}" +
    "#subprint .blk .t{font-size:10.5pt;color:#55636E;font-weight:600}" +
    "#subprint .blk .h{font-size:13pt;font-weight:600;margin:1pt 0 3pt}" +
    "#subprint .blk .w{display:inline-block;padding:1.5pt 6pt;border:1px solid #C9D1D8;border-radius:4pt;font-size:10pt;margin-bottom:4pt}" +
    "#subprint .blk p{margin:3pt 0}" +
    "#subprint .blk ul{margin:2pt 0 4pt;padding-left:16pt}#subprint .blk li{margin:1pt 0}" +
    "#subprint .em{background:#FAF2E2;border:1px solid #E7D7B4;border-radius:4pt;padding:5pt 8pt;font-size:10.5pt;margin-top:5pt}" +
    "#subprint .em b{color:#8A5E14}" +
    "#subprint .box{border:1px solid #C9D1D8;border-radius:5pt;padding:8pt 10pt;margin:0 0 9pt}" +
    "#subprint .two{display:flex;gap:12pt}#subprint .two>*{flex:1}" +
    "#subprint table{width:100%;border-collapse:collapse;font-size:10.5pt}" +
    "#subprint th,#subprint td{border:1px solid #C9D1D8;padding:4pt 6pt;text-align:left;vertical-align:top}" +
    "#subprint th{background:#EDF0F2;font-size:9.5pt;letter-spacing:.06em;text-transform:uppercase}" +
    "#subprint .sig{font-size:12.5pt;font-weight:600}" +
    "#subprint .notes{border:1px solid #C9D1D8;border-radius:5pt;height:150pt;margin-top:6pt}" +
    "#subprint h3{font-size:11.5pt;margin:10pt 0 4pt}" +
    "#subprint .qr{margin:6pt 0 4pt}#subprint .qr th{width:24%;background:#F4F6F7;text-transform:none;letter-spacing:0;font-size:10.5pt}" +
    "#subprint .how{margin:4pt 0}" +
    "#subprint .muted{color:#55636E}";

  /* ---------- groups and Walk to WIN, from Small Groups ----------
     A sub plan says which math group each child is in and which station
     each group starts at (the Small Groups board, suite:groups:v1), and on
     a Walk to WIN day where each of our children goes and who comes to our
     room (the grade's lists, suite:win:v1, matched the way the WIN slide
     matches them). Nothing is typed twice: the standing notes no longer
     need to carry either. Small Groups' own code does the matching, loaded
     here once (with suite-names.js, which it matches nicknames with). */
  function loadScript(src) {
    return new Promise(function (res) {
      var t = document.createElement("script"); t.src = src; t.onload = res; t.onerror = res; document.head.appendChild(t);
    });
  }
  var winReady = null;
  function ensureWin() {
    if (window.SuiteWin) return Promise.resolve();
    if (!winReady) winReady = (window.SuiteNames ? Promise.resolve() : loadScript("../suite-names.js")).then(function () { return loadScript("../groups/win.js"); });
    return winReady;
  }
  /* runs fn now if Small Groups' code is here (so a print stays in the
     click that asked for it), else when it arrives, and never later than
     a second and a half: a plan without the groups beats no plan */
  function withWin(fn) {
    if (window.SuiteWin) { fn(); return; }
    var done = false, go = function () { if (!done) { done = true; fn(); } };
    ensureWin().then(go);
    setTimeout(go, 1500);
  }
  /* ready before the first print or preview */
  setTimeout(function () { ensureWin(); }, 0);
  function mathBoard() {
    var g = null;
    try { g = JSON.parse(localStorage.getItem("suite:groups:v1") || "null"); } catch (e) { }
    if (!g || !g.math || !Array.isArray(g.math.groups) || !window.SuiteWin) return null;
    var roster = window.SuiteWin.readRoster(), m = g.math, place = m.place || {}, guests = m.guests || {};
    var out = m.groups.map(function (gr, i) {
      var names = roster.filter(function (s) { return place[s.id] === i; }).map(function (s) { return s.label; });
      Object.keys(guests).forEach(function (k) { if (guests[k] && guests[k].group === i) names.push(guests[k].name); });
      return { name: gr.name, station: (m.stations || [])[gr.station] || "", names: names.sort() };
    });
    return out.some(function (x) { return x.names.length; }) ? { title: m.title || "Math Groups", groups: out } : null;
  }
  /* Walk to WIN, grouped by where each child goes (v168): "Ms. Jenna:
     Edith, Hadley, Imogen" reads in a glance; a 25-row table did not. */
  function winGroups(w) {
    var by = {}, order = [];
    w.ours.forEach(function (x) {
      var g = String(x.goes || "");
      if (!by[g]) { by[g] = []; order.push(g); }
      by[g].push(x.name);
    });
    /* our room first, then the other rooms, then anyone not going */
    var rank = function (g) { return /our room/i.test(g) ? 0 : /not going/i.test(g) ? 2 : 1; };
    order.sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); });
    return order.map(function (g) { return { goes: g, names: by[g].sort() }; });
  }
  function winSummary(w) {
    var away = 0, rooms = {};
    w.ours.forEach(function (x) { if (!/our room|not going/i.test(x.goes || "")) { away++; rooms[x.goes] = 1; } });
    var coming = w.coming.filter(function (r) { return !r.ours; }).length;
    return away + " of ours go to " + Object.keys(rooms).length + " other room" + (Object.keys(rooms).length === 1 ? "" : "s") +
      (coming ? "; " + coming + " come to ours" : "") + ". Lists below.";
  }
  function groupsHTML(iso, brief) {
    var h = "", mb = mathBoard(), w = window.SuiteWin ? window.SuiteWin.forDay(iso) : null;
    if (mb) {
      h += "<h2>" + esc(mb.title) + "</h2>" + (brief ? "" : "<p>Each group starts at the station shown and rotates on the signal.</p>") +
        '<table><thead><tr><th style="width:22%">Group</th><th style="width:22%">Starts at</th><th>Students</th></tr></thead><tbody>' +
        mb.groups.map(function (g) { return "<tr><td><b>" + esc(g.name) + "</b></td><td>" + esc(g.station) + "</td><td>" + esc(g.names.join(", ") || "—") + "</td></tr>"; }).join("") +
        "</tbody></table>";
    }
    if (w) {
      h += "<h2>" + esc(w.subject) + "</h2>";
      h += "<p>For Walk to WIN, each of our students goes to their " + esc(w.word.toLowerCase()) + " group." +
        (w.me ? " " + esc(w.me) + "’s group meets in our room." : "") + "</p>";
      h += '<table><thead><tr><th style="width:26%">Goes to</th><th>Students</th></tr></thead><tbody>' +
        winGroups(w).map(function (g) { return "<tr><td><b>" + esc(g.goes) + "</b> <span class=\"muted\">(" + g.names.length + ")</span></td><td>" + esc(g.names.join(", ")) + "</td></tr>"; }).join("") +
        "</tbody></table>";
      var coming = w.coming.filter(function (r) { return !r.ours; });
      if (coming.length && !brief) {
        h += "<p><b>Coming to our room (" + coming.length + "):</b> " + coming.map(function (r) { return esc(r.name) + (r.note ? " (" + esc(r.note) + ")" : ""); }).join(", ") + "</p>";
      } else if (coming.length) h += "<p><b>Coming to our room:</b> " + coming.length + " students — the list is in the full plan.</p>";
    }
    return h;
  }

  /* ---------- one pass over the day, shared by both printouts (v168) ---------- */
  var ARRIVE = /arriv|morning meeting/i, CLOSE = /clean[\s-]*up|dismissal/i, LUNCH = /lunch/i;
  function dayPlan(iso) {
    var blocks = blocksFor(iso), home = lessonBlocks(blocks), noted = {};
    var arriveAt = -1, closeAt = -1;
    var cleanAt = -1;
    blocks.forEach(function (b, i) {
      if (arriveAt < 0 && ARRIVE.test(b.title)) arriveAt = i;
      if (cleanAt < 0 && /clean[\s-]*up/i.test(b.title)) cleanAt = i;
      if (CLOSE.test(b.title)) closeAt = i;
    });
    /* the end-of-day routine is mostly clean-up, so it goes there first */
    if (cleanAt >= 0) closeAt = cleanAt;
    return blocks.map(function (b, i) {
      var l = lessonOut(iso, b.subject), isHome = home[b.subject] === i;
      var r = {
        b: b, i: i, l: l, isHome: isHome, sp: specialFor(iso, b.title),
        off: !!(l && !l.taught), tnote: blockNoteFor(iso, b),
        how: l && isHome ? howFor(iso, b.subject) : "",
        backup: backupFor(iso, b),
        /* the standing arrival and end-of-day routines go on their block
           instead of a section of their own that said the same thing */
        routine: i === arriveAt ? S.arrival : i === closeAt ? S.closing : "",
        note: ""
      };
      if (l && l.note && !noted[b.subject]) { noted[b.subject] = true; r.note = l.note; }
      /* the standing note and the "What to do" often say the same thing */
      r.standing = b.standing && norm(b.standing) !== norm(b.detail) && norm(b.standing) !== norm(r.routine) ? b.standing : "";
      r.detail = b.detail && norm(b.detail) !== norm(r.routine) ? b.detail : "";
      r.empty = !r.off && !r.tnote && !r.how && !r.note && !r.standing && !r.detail && !r.routine &&
        !(l && isHome && (l.where || (l.targets || []).length));
      /* the line for "Today's plan" */
      r.plan = r.off ? "Not happening today"
        : r.tnote ? firstSentence(r.tnote)
        : l && isHome && l.where ? (l.free ? l.where : l.label + " · " + l.where)
        : r.how ? firstSentence(r.how)
        : r.standing ? firstSentence(r.standing)
        : r.routine ? firstSentence(r.routine) : "";
      r.lunch = LUNCH.test(b.title);
      return r;
    });
  }
  function quickRef(iso) {
    var rows = [], flags = dayFlags(iso), w = window.SuiteWin ? window.SuiteWin.forDay(iso) : null;
    if (S.contact) rows.push(["Reach me", esc(S.contact)]);
    if (S.signal) rows.push(["Attention signal", nl(S.signal)]);
    if (S.trusted) rows.push(["Trusted helpers", esc(S.trusted)]);
    if (S.help) rows.push(["Help next door", nl(S.help)]);
    if (flags.length) rows.push(["Heads up today", esc(flags.join(" · "))]);
    if (w) rows.push([esc(w.subject), esc(winSummary(w))]);
    if (!rows.length) return "";
    return '<table class="qr"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("") + "</tbody></table>";
  }
  function glanceTable(plan, brief) {
    return '<table><thead><tr><th style="width:15%">Time</th><th style="width:30%">Block</th><th>Today’s plan</th></tr></thead><tbody>' +
      plan.map(function (r) {
        var b = r.b;
        return "<tr><td>" + (b.end ? esc(b.start) + "–" + esc(b.end) : esc(b.start)) + "</td><td><b>" + esc(b.title) + (r.sp ? ": " + esc(r.sp) : "") + "</b></td><td>" +
          (r.off ? '<span class="muted">Not happening today</span>' : esc(r.plan)) +
          (brief && r.backup && !r.off ? '<br><span class="muted">Stuck? ' + esc(firstSentence(r.backup)) + "</span>" : "") + "</td></tr>";
      }).join("") + "</tbody></table>";
  }
  function behaviourHTML() {
    if (!S.incentives && !S.consequences && !S.watch.length) return "";
    var h = "";
    if (S.incentives || S.consequences) {
      h += "<h2>Behaviour</h2>";
      if (S.incentives) h += "<h3>Rewards</h3><p>" + nl(S.incentives) + "</p>";
      if (S.consequences) h += "<h3>Consequences</h3><p>" + nl(S.consequences) + "</p>";
    }
    var watch = S.watch.filter(function (w) { return w.name; });
    if (watch.length) {
      var two = watch.some(function (w) { return w.helps; });
      h += "<h2>Students to know</h2><table><thead><tr><th style=\"width:16%\">Student</th>" +
        (two ? "<th>What to know</th><th>What works</th>" : "<th>What helps</th>") + "</tr></thead><tbody>" +
        watch.map(function (w) {
          return "<tr><td><b>" + esc(w.name) + "</b></td><td>" + nl(w.note) + "</td>" + (two ? "<td>" + nl(w.helps) + "</td>" : "") + "</tr>";
        }).join("") + "</tbody></table>";
    }
    return h;
  }
  function backupsHTML(plan) {
    var seen = {}, rows = [];
    plan.forEach(function (r) {
      if (r.off || !r.backup) return;
      var k = norm(r.b.title) + "|" + norm(r.backup);
      if (seen[k]) return;
      seen[k] = true;
      rows.push("<tr><td><b>" + esc(r.b.title) + "</b></td><td>" + nl(r.backup) + "</td></tr>");
    });
    if (!rows.length) return "";
    return "<h2>Backup plans</h2><p>If materials can’t be found or a plan falls through, use these.</p>" +
      '<table><thead><tr><th style="width:28%">Block</th><th>Backup</th></tr></thead><tbody>' + rows.join("") + "</tbody></table>";
  }
  function blockHTML(iso, r, today) {
    var b = r.b, l = r.l, h = '<div class="blk"><div class="t">' + when(b) + "</div>";
    h += '<div class="h">' + esc(b.title) + (r.sp ? ": " + esc(r.sp) : "") + "</div>";
    if (r.off) {
      return h + '<p class="muted"><b>Not happening today.</b> ' + esc(l.name) + " is skipped in my plan for this day" +
        (today ? " &mdash; see Just for this day." : ".") + "</p></div>";
    }
    if (l && l.where && r.isHome) h += '<span class="w"><b>' + esc(l.label) + "</b> &middot; " + esc(l.where) + "</span>";
    if (r.tnote) h += '<p class="today"><b>Today:</b> ' + nl(r.tnote) + "</p>";
    if (r.routine) h += "<p>" + nl(r.routine) + "</p>";
    if (r.standing) h += "<p>" + nl(r.standing) + "</p>";
    if (r.how) h += '<div class="how">' + nl(r.how) + "</div>";
    if (l && r.isHome) {
      if (l.targets && l.targets.length) h += targetsHTML(l.targets);
      if (l.materials && l.materials.length) h += "<p><b>Materials:</b> " + esc(l.materials.join(", ")) + "</p>";
    }
    if (r.note) h += "<p><b>My note:</b> " + nl(r.note) + "</p>";
    if (r.detail) h += "<p>" + nl(r.detail) + "</p>";
    /* said only when it is true, and pointing at what to do instead */
    if (r.empty && b.subject && r.isHome) h += '<p class="muted">Nothing is planned for this block today' + (r.backup ? "; use the backup plan for it at the end." : ".") + "</p>";
    return h + "</div>";
  }
  function buildFull(iso, who) {
    var d = new Date(iso + "T12:00:00");
    var h = "<h1>Sub plans &mdash; " + esc(pretty(iso)) + "</h1>";
    h += '<p class="lede">' + esc(who || "Grade 2") + "</p>";
    if (S.intro) h += "<h2>Welcome</h2><p>" + nl(S.intro) + "</p>";
    h += quickRef(iso);
    var today = justToday(iso);
    if (today) h += "<h2>Just for this day</h2>" + today;

    var plan = dayPlan(iso);
    h += "<h2>" + esc(DAYS_LONG[d.getDay()]) + " at a glance</h2>";
    if (!plan.length) h += "<p>No blocks are set for a " + esc(DAYS_LONG[d.getDay()]) + ".</p>";
    else h += glanceTable(plan, false);

    var placedArrival = plan.some(function (r) { return r.routine && r.routine === S.arrival; });
    var placedClosing = plan.some(function (r) { return r.routine && r.routine === S.closing; });
    if (S.arrival && !placedArrival) h += "<h2>Arrival</h2><p>" + nl(S.arrival) + "</p>";
    var afterLunch = plan.some(function (r) { return r.lunch; }), part = "";
    plan.forEach(function (r) {
      var want = !afterLunch ? "The day, block by block" : (part === "Afternoon" || (part === "Morning" && plan[r.i - 1] && plan[r.i - 1].lunch)) ? "Afternoon" : "Morning";
      if (want !== part) { part = want; h += "<h2>" + part + "</h2>"; }
      h += blockHTML(iso, r, today);
    });
    if (S.closing && !placedClosing) h += "<h2>End of day</h2><p>" + nl(S.closing) + "</p>";

    h += groupsHTML(iso, false);
    h += behaviourHTML();
    h += backupsHTML(plan);
    h += '<h2>How did it go?</h2><div class="notes"></div>';
    return h;
  }
  function buildGlance(iso, who) {
    var h = "<h1>At a glance &middot; " + esc(pretty(iso)) + "</h1>";
    h += '<p class="lede">' + esc(who || "Grade 2") + (S.contact ? " &middot; " + esc(S.contact) : "") + " &middot; the full plan has the detail</p>";
    if (S.signal) h += '<div class="box"><b>To get their attention:</b> <span class="sig">' + esc(S.signal).replace(/\n/g, " ") + "</span></div>";
    h += "<h2>The day</h2>" + glanceTable(dayPlan(iso), true);
    var today = justToday(iso);
    if (today) h += "<h2>Today only</h2>" + today;
    h += groupsHTML(iso, true);
    h += '<div class="two" style="margin-top:14pt">';
    var watch = S.watch.filter(function (w) { return w.name; });
    if (watch.length) {
      h += '<div><h2 style="margin-top:0">Keep an eye on</h2>' +
        watch.map(function (w) { return "<p><b>" + esc(w.name) + "</b> " + esc(firstSentence(w.helps || w.note)) + "</p>"; }).join("") + "</div>";
    }
    if (S.consequences || S.incentives) {
      h += '<div><h2 style="margin-top:0">Behaviour, briefly</h2>' +
        (S.consequences ? "<p>" + esc(firstSentence(S.consequences)) + "</p>" : "") +
        (S.incentives ? '<p class="muted">' + esc(firstSentence(S.incentives)) + "</p>" : "") + "</div>";
    }
    h += "</div>";
    if (S.trusted) h += "<p><b>Ask these students if unsure:</b> " + esc(S.trusted) + "</p>";
    return h;
  }
  function teacherName() {
    try {
      var gb = JSON.parse(localStorage.getItem(GB_KEY) || "{}");
      return (gb.settings && gb.settings.teacher) || "";
    } catch (e) { return ""; }
  }
  /* Printing a sub plan marks that day with the planner's own "Sub" flag. The planner's open-text subjects then skip it when they carry
     text forward, so instructions written for the sub never become the next
     day's "What we did" or its "after …" line. The flag shows on the day's
     Notes & schedule changes chips and can be tapped off there (an
     emergency plan printed ahead of time, say).

     The day can live in three places: the planner's working draft, a saved
     record in DAYS, or an unsaved draft in PENDING. This file has its own
     DAYS and persist(), so the planner's are reached through the global
     scope rather than by name. */
  function plannerGlobal(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function markSub(iso) {
    try {
      var W = window, days = plannerGlobal("DAYS"), pend = plannerGlobal("PENDING"), live = lpDraft();
      if (!days || typeof days !== "object" || Array.isArray(days)) return;
      var add = function (rec) {
        if (!rec || typeof rec !== "object") return false;
        if (!Array.isArray(rec.flags)) rec.flags = [];
        if (rec.flags.indexOf("Sub") >= 0) return false;
        rec.flags.push("Sub"); return true;
      };
      var here = !!(live && live.__key === iso), changed = false;
      if (here && add(live)) changed = true;
      if (days[iso]) {
        if (add(days[iso])) changed = true;
        if (changed) { if (typeof W.invalidateDayCache === "function") W.invalidateDayCache(); if (typeof W.persist === "function") W.persist(); }
      } else if (here) {
        if (changed && typeof W.stashDraft === "function") W.stashDraft();
      } else if (pend && typeof pend === "object" && typeof W.buildDraft === "function") {
        var rec = pend[iso] || W.buildDraft(iso);
        if (add(rec)) { delete rec.__key; pend[iso] = rec; changed = true; if (typeof W.queuePending === "function") W.queuePending(); }
      }
      if (changed && here && typeof W.render === "function") W.render();
    } catch (e) { }
  }

  function doPrint(kind, iso) {
    if (!hasContent()) { alert("Add your standing notes first — the editor is on this panel."); return; }
    var box = document.getElementById("subprint");
    /* Small Groups' code is loaded when the planner opens; on the rare
       print before it has arrived, wait for it rather than print without it */
    withWin(function () {
      box.innerHTML = (kind === "glance" ? buildGlance(iso, teacherName()) : buildFull(iso, teacherName()));
      markSub(iso);
      document.body.setAttribute("data-subprint", "1");
      window.print();
      setTimeout(function () { document.body.removeAttribute("data-subprint"); }, 500);
    });
  }

  /* ---------- the panel ---------- */
  var open = false, curDate = todayISO();

  function css() {
    var s = document.createElement("style");
    s.textContent =
      DOC_CSS +
      "#subprint{display:none}" +
      "@media print{body[data-subprint] > *{display:none !important}" +
      "body[data-subprint] > #subprint{display:block !important}}" +
      "#subbtn{position:fixed;right:20px;bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:2147482999;display:flex;align-items:center;gap:6px;" +
      "padding:9px 16px;border-radius:999px;border:1px solid rgba(16,24,32,.1);background:rgba(255,255,255,.92);" +
      "box-shadow:0 2px 10px rgba(16,24,32,.12);cursor:pointer;color:#14202A;" +
      "font:600 13px 'IBM Plex Sans','Segoe UI',system-ui,sans-serif;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}" +
      "#subbtn:hover{border-color:#10655C;color:#10655C}" +
      /* on a phone it sat above the switcher, a second floating layer
         over the cards' right edge (+ and Skip). It docks in the switcher's
         band now, as a round icon in the free bottom-left corner. */
      "@media (max-width:520px){#subbtn{right:auto;left:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:46px;height:46px;padding:0;justify-content:center;font-size:17px}" +
      "#subbtn .sb-lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}" +
      "#subwrap{position:fixed;inset:0;z-index:2147483100;background:rgba(16,24,32,.36);display:flex;align-items:center;justify-content:center;padding:22px}" +
      "#subpanel{width:min(960px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:14px;" +
      "box-shadow:0 20px 60px rgba(16,24,32,.3);font:15px/1.5 'IBM Plex Sans','Segoe UI',system-ui,sans-serif;color:#14202A}" +
      "#subpanel .hd{position:sticky;top:0;background:rgba(255,255,255,.95);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);" +
      "border-bottom:1px solid rgba(16,24,32,.09);padding:14px 18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
      "#subpanel h2{margin:0;font-family:'IBM Plex Serif',Georgia,serif;font-size:17px;font-weight:600}" +
      "#subpanel h3{margin:18px 0 8px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#626D78}" +
      "#subpanel .bd{padding:16px 18px 22px}" +
      "#subpanel label.f{display:flex;flex-direction:column;gap:4px;font:600 11px 'IBM Plex Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#626D78}" +
      "#subpanel input,#subpanel textarea,#subpanel select{font:14px 'IBM Plex Sans',sans-serif;color:#14202A;border:1px solid rgba(16,24,32,.14);border-radius:8px;padding:7px 10px;background:#fff;width:100%}" +
      "#subpanel textarea{resize:vertical}" +
      "#subpanel .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}" +
      "#subpanel .b{border:1px solid rgba(16,24,32,.14);border-radius:8px;padding:8px 14px;background:#fff;font:600 13.5px 'IBM Plex Sans',sans-serif;cursor:pointer;color:#14202A;box-shadow:0 1px 2px rgba(16,24,32,.07);width:auto}" +
      "#subpanel .b:hover{background:#F7F9FA}" +
      "#subpanel .b.p{background:#10655C;border-color:#10655C;color:#fff;box-shadow:none}" +
      "#subpanel .b.d{color:#B4472F;border-color:#B4472F}" +
      "#subpanel .row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}" +
      "#subpanel .blkrow{border:1px solid rgba(16,24,32,.09);border-radius:10px;padding:10px 12px;margin-top:9px}" +
      "#subpanel .warn{background:#FAF2E2;border:1px solid #E7D7B4;border-radius:10px;padding:11px 13px;font-size:13.5px;margin-top:12px}" +
      "#subpanel .hint{font-size:12.5px;color:#626D78}" +
      "#subpanel .tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#E3F1EF;color:#0C5850;font-size:12px;font-weight:600}" +
      "#subpanel table{width:100%;border-collapse:collapse;font-size:13.5px}" +
      "#subpanel th,#subpanel td{border-bottom:1px solid rgba(16,24,32,.09);padding:5px 6px;text-align:left}" +
      "@media print{#subbtn,#subwrap{display:none !important}}";
    document.head.appendChild(s);
  }

  /* the Blocks editor when the planner has a schedule. Times, names and
     standing notes are the planner's and are shown, not edited; the two sub
     fields are edited here, once per block. */
  var editDay = null;
  var WD = ["", "Mon", "Tue", "Wed", "Thu", "Fri"];
  function placeChoices(T) {
    var by = {}, order = [];
    for (var d = 1; d <= 5; d++) tplFor(T, d).forEach(function (b) {
      var k = bkey(b.t, b.l);
      if (!by[k]) { by[k] = { t: b.t, l: b.l, days: [] }; order.push(k); }
      by[k].days.push(WD[d]);
    });
    order.sort(function (a, b) { return clock(by[a].t) - clock(by[b].t) || by[a].l.localeCompare(by[b].l); });
    return order.map(function (k) { return { key: k, label: by[k].t + " " + by[k].l + " (" + by[k].days.join(", ") + ")" }; });
  }
  function plannerBlocksHTML(T) {
    if (editDay == null) { var dw = new Date(curDate + "T12:00:00").getDay(); editDay = dw >= 1 && dw <= 5 ? dw : 1; }
    var lp = planner(), subs = {};
    (lp ? lp.subjects : []).forEach(function (x) { subs[x.id] = x.name; });
    var toSettings = !!document.querySelector('.tab[data-view="settings"]');
    var h = '<h3>Blocks</h3><p class="hint">Times, names and standing notes come from the planner\u2019s schedule. ' +
      "What you write under a block goes on it every day that block runs.</p>" +
      (toSettings ? '<div class="row" style="margin-top:6px"><button class="b" data-act="plsettings">Change times and names in the planner\u2019s Settings</button></div>' : "");
    if (S.unplaced && S.unplaced.length) {
      var opts = placeChoices(T).map(function (o) { return '<option value="' + esc(o.key) + '">' + esc(o.label) + "</option>"; }).join("");
      h += '<div class="warn"><b>Notes that need a block.</b> These were written on the sub plan\u2019s old list of blocks and don\u2019t match one in the planner\u2019s schedule' +
        ", or not on every day. Pick where each belongs.</div>";
      S.unplaced.forEach(function (u, i) {
        var dn = u.days.split("").map(function (L) { return WD[DOW[L]] || L; }).join(", ");
        h += '<div class="blkrow"><div><b>' + esc(u.title || "Untitled block") + "</b> " +
          '<span class="hint" style="display:inline">' + esc((u.start ? u.start + (u.end ? "\u2013" + u.end : "") + " \u00b7 " : "") + dn) +
          (u.partly ? " \u00b7 the other days found their block" : "") + "</span></div>" +
          (u.detail ? '<p style="margin:5px 0 0"><b>What to do:</b> ' + nl(u.detail) + "</p>" : "") +
          (u.emergency ? '<p style="margin:5px 0 0"><b>If you cannot find it:</b> ' + nl(u.emergency) + "</p>" : "") +
          '<div class="row" style="margin-top:7px"><select data-placeto="' + i + '" style="flex:1;min-width:220px" aria-label="Where it belongs">' +
          '<option value="">Put it on\u2026</option>' + opts + "</select>" +
          '<button class="b" data-place="' + i + '">Put it there</button>' +
          '<button class="b d" data-unrm="' + i + '">Remove</button></div></div>';
      });
    }
    h += '<div class="row" role="tablist" aria-label="Day" style="margin-top:10px">';
    for (var d = 1; d <= 5; d++) h += '<button class="b' + (d === editDay ? " p" : "") + '" role="tab" aria-selected="' + (d === editDay) + '" data-wd="' + d + '">' + WD[d] + "</button>";
    h += "</div>";
    var tpl = tplFor(T, editDay);
    if (!tpl.length) h += '<p class="hint">No blocks are set for a ' + DAYS[editDay] + " in the planner.</p>";
    tpl.forEach(function (b, i) {
      var k = bkey(b.t, b.l), x = (S.details || {})[k] || {};
      h += '<div class="blkrow" data-key="' + esc(k) + '"><div><b>' + esc(b.t + (tpl[i + 1] ? "\u2013" + tpl[i + 1].t : "")) + "</b> " + esc(b.l) +
        (b.s && subs[b.s] ? ' <span class="hint" style="display:inline">\u00b7 ' + esc(subs[b.s]) + "</span>" : "") + "</div>" +
        (b.n ? '<p class="hint" style="margin:3px 0 0">' + esc(b.n) + "</p>" : "") +
        '<textarea data-d="detail" data-k="' + esc(k) + '" rows="2" style="margin-top:7px" placeholder="What to do">' + esc(x.detail || "") + "</textarea>" +
        '<textarea data-d="emergency" data-k="' + esc(k) + '" rows="2" style="margin-top:6px" placeholder="If you cannot find it\u2026">' + esc(x.emergency || "") + "</textarea></div>";
    });
    return h;
  }
  /* this day's lessons, their targets and materials editable for the
     day. Filled with what will print (the curriculum's, or his edit).
     v168: and, on each, what a sub needs (kept on the lesson, so it comes
     back next year), the saved lessons, and the backup for each of its
     blocks (kept on the unit). */
  function libSelect(k) {
    var L = S.library || [];
    if (!L.length) return "";
    return '<select data-libto="' + esc(k) + '" style="width:auto;max-width:260px" aria-label="Use a saved lesson">' +
      '<option value="">Use a saved lesson…</option>' + L.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.title) + "</option>"; }).join("") + "</select>";
  }
  function lessonsHTML(blocks) {
    var seen = {}, rows = [];
    blocks.forEach(function (b) {
      if (!b.subject || seen[b.subject]) return;
      seen[b.subject] = true;
      var l = lessonOut(curDate, b.subject);
      if (l && l.taught) rows.push({ sid: b.subject, l: l, blocks: blocks.filter(function (x) { return x.subject === b.subject; }) });
    });
    if (!rows.length) return "";
    var h = '<h3 id="sublessons">This day’s lessons</h3><p class="hint">What you write for a sub is kept on the lesson itself, so it prints whenever that lesson is taught, next year too. ' +
      "Open subjects (WIN, Science, Health) have no lesson code, so theirs is for this day. Targets and materials change for this day only.</p>";
    rows.forEach(function (r) {
      var l = r.l, o = (S.lessons || {})[lkey(curDate, r.sid)];
      var stale = o && !l.edited, sc = scopesFor(curDate, r.sid), first = sc[0], unit = unitScope(curDate, r.sid);
      var how = first && (S.forSub || {})[first.key] ? S.forSub[first.key].how || "" : "";
      h += '<div class="blkrow" data-lesson="' + esc(r.sid) + '"><div class="row" style="justify-content:space-between">' +
        "<div><b>" + esc(l.name) + "</b>" + (l.where ? ' <span class="hint" style="display:inline">· ' + esc(l.free ? l.where : l.label + " · " + l.where) + "</span>" : "") +
        (l.edited ? ' <span class="tag">Edited for this day</span>' : "") + "</div>" +
        (l.edited || stale ? '<button class="b" data-lreset="' + esc(r.sid) + '">' + (stale ? "Clear the old edit" : "Use the curriculum’s") + "</button>" : "") + "</div>" +
        (stale ? '<p class="hint" style="margin:5px 0 0">Your edit was for ' + esc(o.where || "another lesson") + ". This day now has " + esc(l.where || "a different lesson") + ", so the curriculum’s print instead.</p>" : "");
      if (first) {
        h += '<label class="f" style="margin-top:8px">For the sub ' + (first.scope === "day" ? "(this day)" : "(kept on this lesson)") +
          '<textarea data-how="' + esc(first.key) + '" rows="' + Math.max(3, Math.min(10, how.split("\n").length + 1)) + '" placeholder="' +
          (first.scope === "day" ? "What to do in this block today, step by step" : "Goal, key idea, an example to model, what to watch for") + '">' + esc(how) + "</textarea></label>" +
          '<div class="row" style="margin-top:6px">' + libSelect(first.key) +
          '<button class="b" data-libsave="' + esc(first.key) + '">Save as a saved lesson</button></div>';
      }
      if (!l.free) {
        h += '<div class="g2" style="margin-top:9px">' +
          '<label class="f">Learning targets<textarea data-ls="' + esc(r.sid) + '" data-lf="targets" rows="' + rowsFor(l.targets) + '" placeholder="One per line">' + esc((l.targets || []).join("\n")) + "</textarea></label>" +
          '<label class="f">Materials<textarea data-ls="' + esc(r.sid) + '" data-lf="materials" rows="' + rowsFor(l.materials) + '" placeholder="One per line">' + esc((l.materials || []).join("\n")) + "</textarea></label>" +
          "</div>";
      }
      if (unit) {
        var uw = unitWord(sc);
        h += '<div class="g2" style="margin-top:9px">' + r.blocks.map(function (b) {
          var k = backupKey(unit.key, b), x = (S.forSub || {})[k] || {};
          return '<label class="f">Backup for ' + esc(b.title) + " (all of " + esc(uw || "this unit") + ")" +
            '<textarea data-subbk="' + esc(k) + '" rows="2" placeholder="' + esc(b.emergency ? "Otherwise: " + firstSentence(b.emergency) : "If the lesson falls through") + '">' + esc(x.backup || "") + "</textarea></label>";
        }).join("") + "</div>";
      }
      h += "</div>";
    });
    return h;
  }
  /* v168: the shape of this one day */
  function scheduleHTML() {
    if (typeof window.setDayBlocks !== "function") return "";
    var own = dayBlocks(curDate), dn = DAYS_LONG[new Date(curDate + "T12:00:00").getDay()];
    var h = '<h3 id="subsched">This day’s schedule</h3>';
    if (!own) {
      return h + '<p class="hint">This day follows the usual ' + esc(dn) + " schedule. Change it for this day only: longer rounds, a block dropped, an assembly added. The usual " + esc(dn) + " is not touched.</p>" +
        '<div class="row" style="margin-top:6px"><button class="b" data-act="schedown">Change it for this day</button></div>';
    }
    var lp = planner(), subs = lp ? lp.subjects.filter(function (s) { return s.on !== false; }) : [];
    h += '<p class="hint">Changed for this day only. Notes and backups follow a block by its time and name; a block you rename starts fresh.</p>';
    sortedOwn().forEach(function (b, i) {
      h += '<div class="row" style="margin-top:6px">' +
        '<input data-sb="t" data-i="' + i + '" value="' + esc(b.t || "") + '" style="width:74px" aria-label="Starts at">' +
        '<input data-sb="l" data-i="' + i + '" value="' + esc(b.l || "") + '" style="flex:1;min-width:170px" aria-label="Block name">' +
        '<select data-sb="s" data-i="' + i + '" style="width:auto" aria-label="Subject"><option value="">no lesson</option>' +
        subs.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === b.s ? " selected" : "") + ">" + esc(s.name) + "</option>"; }).join("") + "</select>" +
        '<button class="b d" data-sbrm="' + i + '">Remove</button></div>';
    });
    return h + '<div class="row" style="margin-top:8px"><button class="b" data-act="sbadd">Add a block</button>' +
      '<button class="b" data-act="sbreset">Back to the usual ' + esc(dn) + "</button></div>";
  }
  function sortedOwn() {
    var own = dayBlocks(curDate) || [];
    return JSON.parse(JSON.stringify(own)).sort(function (a, b) { return clock(a.t) - clock(b.t); });
  }
  /* v168: what is still missing, said before printing rather than found
     by the sub */
  function checklistHTML(blocks) {
    var blank = [], noHow = [], noBackup = [], seen = {};
    var home = lessonBlocks(blocks);
    blocks.forEach(function (b, i) {
      if (!b.subject) return;
      var l = lessonOut(curDate, b.subject);
      if (!l || !l.taught) return;
      if (home[b.subject] === i && !seen[b.subject]) {
        seen[b.subject] = true;
        var how = howFor(curDate, b.subject), tnote = blockNoteFor(curDate, b);
        if (l.free && !l.where && !l.note && !how && !tnote && !b.detail && !b.standing) blank.push(l.name);
        else if (!l.free && !how) noHow.push(l.name + (l.where ? " (" + l.where + ")" : ""));
      }
      if (!backupFor(curDate, b)) noBackup.push(b.title);
    });
    if (!blank.length && !noHow.length && !noBackup.length) return "";
    var h = '<div class="warn"><b>Before you print</b><ul style="margin:6px 0 0;padding-left:18px">';
    if (blank.length) h += "<li><b>Nothing written for today:</b> " + esc(blank.join(", ")) + ". The sub will see an empty block.</li>";
    if (noHow.length) h += "<li>No sub notes yet on " + esc(noHow.join("; ")) + ". Targets and materials will print; a few lines below make it teachable.</li>";
    if (noBackup.length) h += "<li>No backup for " + esc(noBackup.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(", ")) + ".</li>";
    return h + "</ul></div>";
  }
  function libraryHTML() {
    var L = S.library || [];
    var h = '<h3 id="sublib">Saved lessons</h3><p class="hint">Lessons you reuse on any day: a Wayfinder story, a directed drawing, a read-aloud routine. Pick one on a lesson above to put it in for that day.</p>';
    L.forEach(function (x, i) {
      h += '<div class="blkrow"><div class="row"><input data-lt="' + i + '" value="' + esc(x.title) + '" style="flex:1" aria-label="Title">' +
        '<button class="b d" data-lrm="' + i + '">Remove</button></div>' +
        '<textarea data-lx="' + i + '" rows="4" style="margin-top:6px">' + esc(x.text) + "</textarea></div>";
    });
    return h + '<button class="b" style="margin-top:8px" data-act="libadd">Add a saved lesson</button>';
  }
  /* as tall as what is in it, two lines when empty, never more than six */
  function rowsFor(list) { return Math.max(2, Math.min(6, (list || []).length + 1)); }
  function lines(v) { return String(v || "").split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function same(a, b) { return JSON.stringify(a || []) === JSON.stringify(b || []); }
  function saveLesson(sid, field, value) {
    var l = lessonFor(curDate, sid);
    if (!l) return;
    if (!S.lessons) S.lessons = {};
    var k = lkey(curDate, sid), o = editOf(curDate, sid, l);
    var next = { where: l.where, targets: o ? o.targets.slice() : l.targets.slice(), materials: o ? o.materials.slice() : l.materials.slice() };
    next[field] = lines(value);
    if (same(next.targets, l.targets) && same(next.materials, l.materials)) delete S.lessons[k];
    else S.lessons[k] = next;
    persist();
  }
  function panelHTML() {
    var blocks = blocksFor(curDate);
    var lp = planner();
    var filled = blocks.filter(function (b) { return lessonFor(curDate, b.subject); }).length;
    var subjOpts = function (cur) {
      var subs = lp ? lp.subjects : [];
      return '<option value="">no lesson</option>' + subs.map(function (s) {
        return '<option value="' + esc(s.id) + '"' + (s.id === cur ? " selected" : "") + ">" + esc(s.name) + "</option>";
      }).join("");
    };
    var f = function (k, label, rows) {
      return '<label class="f">' + esc(label) + (rows > 1
        ? '<textarea data-f="' + k + '" rows="' + rows + '">' + esc(S[k]) + "</textarea>"
        : '<input data-f="' + k + '" value="' + esc(S[k]) + '">') + "</label>";
    };

    var h = '<div class="hd"><h2>Sub plan</h2>' +
      '<input type="date" id="subdate" value="' + esc(curDate) + '" style="width:auto" aria-label="Day">' +
      '<button class="b p" data-act="full">Print full plan</button>' +
      '<button class="b" data-act="glance">Print the one-pager</button>' +
      '<button class="b" data-act="copydoc" title="Copies the full plan with its formatting, to paste into a Google Doc or Word">Copy as a doc</button>' +
      '<span style="flex:1"></span>' +
      '<button class="b" data-act="save">Save standing notes</button>' +
      '<label class="b" style="display:inline-flex">Load standing notes<input type="file" id="subseed" accept=".json" hidden></label>' +
      '<button class="b" data-act="close">Close</button></div><div class="bd">';

    h += '<p class="hint">' + (noSchool(curDate) ? '<span style="color:#B4472F">The planner has this day marked as no school. </span>' : "") +
      blocks.length + " block" + (blocks.length === 1 ? "" : "s") + " for a " + DAYS[new Date(curDate + "T12:00:00").getDay()] +
      ", " + filled + " filled in from the planner" + (dayNote(curDate) ? ", plus your note for the day" : "") + ".</p>";

    /* The draft is being used, so nothing is missing from the printout — but
       say so, because an unsaved day is also one the planner will not keep
       if the browser is cleared, and because "filled in from the planner" is
       otherwise describing something that is not in the planner yet. */
    if (isDraftDay(curDate)) {
      h += '<p class="hint" style="border-left:3px solid #C98A1B;padding-left:9px;margin-top:8px">' +
        "This day has not been saved in the planner yet. Everything you typed is included here, " +
        "but save it in the planner too so the day is not lost." +
        (canSaveHere()
          ? ' <button class="b" data-act="savefirst" style="margin-left:6px">Save the day now</button>'
          : "") +
        "</p>";
    }

    var carried = blocks.map(function (b) { return b.subject; })
      .filter(function (id, i, a) { return id && a.indexOf(id) === i; })
      .map(function (id) { return carriedOver(curDate, id); }).filter(Boolean);
    if (carried.length) {
      h += '<p class="hint" style="border-left:3px solid #C98A1B;padding-left:9px;margin-top:8px">' +
        carried.map(function (c) {
          return "<b>" + esc(c.name) + "</b> still shows what you wrote on " + esc(pretty(c.from));
        }).join("; ") + " &mdash; the planner carries open blocks forward. Change it in the planner if today is different.</p>";
    }

    h += checklistHTML(blocks);                                   /* v168 */
    h += scheduleHTML();                                          /* v168 */
    h += lessonsHTML(blocks);                                     /* v136, v168 */

    if (!hasContent()) {
      h += '<div class="warn"><b>Nothing standing yet.</b> The published files carry the time blocks and nothing else — no names, no notes, no phone number, because this site is served from a public repository. Load yours from a private file above, or type them in below.</div>';
    }

    h += "<h3>Standing notes</h3><div class=\"g2\">" +
      f("intro", "Opening note to the sub", 3) + f("signal", "Come-together signal", 3) +
      f("trusted", "Students who know the routines", 2) + f("contact", "How to reach you", 1) +
      f("help", "Help next door", 2) + f("arrival", "Arrival routine", 3) + f("closing", "End of day routine", 3) +
      f("incentives", "Incentives", 3) + f("consequences", "Consequences", 3) + "</div>";

    h += "<h3>Students to keep an eye on</h3>";
    S.watch.forEach(function (w, i) {
      h += '<div class="row" style="margin-top:7px;align-items:flex-start">' +
        '<input data-w="name" data-i="' + i + '" value="' + esc(w.name) + '" placeholder="Name" style="width:150px">' +
        '<textarea data-w="note" data-i="' + i + '" rows="2" style="flex:1;min-width:200px" placeholder="What to know">' + esc(w.note) + "</textarea>" +
        '<textarea data-w="helps" data-i="' + i + '" rows="2" style="flex:1;min-width:200px" placeholder="What works">' + esc(w.helps || "") + "</textarea>" +
        '<button class="b d" data-rmw="' + i + '">Remove</button></div>';
    });
    h += '<button class="b" style="margin-top:8px" data-act="addw">Add a student</button>';

    h += "<h3>Specials by day</h3><table><thead><tr><th>Day</th><th>First slot</th><th>Second slot</th></tr></thead><tbody>";
    ["M", "T", "W", "R", "F"].forEach(function (k, i) {
      var p = S.specials[k] || ["", ""];
      h += "<tr><td>" + ["Mon", "Tue", "Wed", "Thu", "Fri"][i] + "</td>" +
        '<td><input data-sp="' + k + '" data-slot="0" value="' + esc(p[0] || "") + '"></td>' +
        '<td><input data-sp="' + k + '" data-slot="1" value="' + esc(p[1] || "") + '"></td></tr>';
    });
    h += "</tbody></table>";

    h += libraryHTML();                                           /* v168 */

    var T = schedule();
    if (T) h += plannerBlocksHTML(T);
    else {
      h += '<h3>Blocks</h3><p class="hint">Days uses M T W R F. Subject links a block to the planner so the lesson fills itself in.</p>';
      S.blocks.forEach(function (b, i) {
        h += '<div class="blkrow"><div class="row">' +
          '<input data-b="start" data-i="' + i + '" value="' + esc(b.start) + '" style="width:74px" aria-label="Start">' +
          '<input data-b="end" data-i="' + i + '" value="' + esc(b.end) + '" style="width:74px" aria-label="End">' +
          '<input data-b="title" data-i="' + i + '" value="' + esc(b.title) + '" style="flex:1;min-width:170px" aria-label="Title">' +
          '<input data-b="days" data-i="' + i + '" value="' + esc(b.days) + '" style="width:78px" aria-label="Days">' +
          '<select data-b="subject" data-i="' + i + '" style="width:auto" aria-label="Planner subject">' + subjOpts(b.subject) + "</select>" +
          '<button class="b d" data-rmb="' + i + '">Remove</button></div>' +
          '<textarea data-b="detail" data-i="' + i + '" rows="2" style="margin-top:7px" placeholder="What to do">' + esc(b.detail) + "</textarea>" +
          '<textarea data-b="emergency" data-i="' + i + '" rows="2" style="margin-top:6px" placeholder="If you cannot find it…">' + esc(b.emergency) + "</textarea></div>";
      });
      h += '<button class="b" style="margin-top:9px" data-act="addb">Add a block</button>';
    }
    return h + "</div>";
  }

  function paint() {
    var panel = document.getElementById("subpanel");
    if (!panel) return;
    panel.innerHTML = panelHTML();
    panel.querySelectorAll("[data-f]").forEach(function (el) {
      el.onchange = function () { S[el.dataset.f] = el.value; persist(); };
    });
    panel.querySelectorAll("[data-w]").forEach(function (el) {
      el.onchange = function () { S.watch[+el.dataset.i][el.dataset.w] = el.value; persist(); };
    });
    panel.querySelectorAll("[data-sp]").forEach(function (el) {
      el.onchange = function () {
        var p = S.specials[el.dataset.sp] || ["", ""];
        p[+el.dataset.slot] = el.value; S.specials[el.dataset.sp] = p; persist();
      };
    });
    panel.querySelectorAll("[data-b]").forEach(function (el) {
      el.onchange = function () { S.blocks[+el.dataset.i][el.dataset.b] = el.value; persist(); };
    });
    /* v168: notes for a sub on the lesson, backups on the unit */
    panel.querySelectorAll("[data-how]").forEach(function (el) {
      el.onchange = function () { setForSub(el.dataset.how, "how", el.value); };
    });
    panel.querySelectorAll("[data-subbk]").forEach(function (el) {
      el.onchange = function () { setForSub(el.dataset.subbk, "backup", el.value); };
    });
    panel.querySelectorAll("[data-libto]").forEach(function (el) {
      el.onchange = function () {
        var x = (S.library || []).filter(function (y) { return y.id === el.value; })[0];
        if (!x) return;
        var k = el.dataset.libto, cur = ((S.forSub || {})[k] || {}).how || "";
        setForSub(k, "how", cur.trim() ? cur.replace(/\s+$/, "") + "\n\n" + x.text : x.text);
        paint();
      };
    });
    panel.querySelectorAll("[data-libsave]").forEach(function (el) {
      el.onclick = function () {
        var ta = panel.querySelector('[data-how="' + CSS.escape(el.dataset.libsave) + '"]');
        var text = ta ? ta.value : ((S.forSub || {})[el.dataset.libsave] || {}).how || "";
        if (!text.trim()) { alert("Write the lesson in the box first, then save it."); return; }
        setForSub(el.dataset.libsave, "how", text);
        var title = window.prompt("A name for this saved lesson", firstSentence(text).slice(0, 60));
        if (title == null) return;
        if (!S.library) S.library = [];
        S.library.push({ id: "lib" + Date.now().toString(36), title: title.trim() || "Untitled", text: text });
        persist(); paint();
      };
    });
    panel.querySelectorAll("[data-lt]").forEach(function (el) {
      el.onchange = function () { S.library[+el.dataset.lt].title = el.value; persist(); };
    });
    panel.querySelectorAll("[data-lx]").forEach(function (el) {
      el.onchange = function () { S.library[+el.dataset.lx].text = el.value; persist(); };
    });
    panel.querySelectorAll("[data-lrm]").forEach(function (el) {
      el.onclick = function () {
        if (typeof window.confirm === "function" && !window.confirm("Remove this saved lesson? Days already using it keep their copy.")) return;
        S.library.splice(+el.dataset.lrm, 1); persist(); paint();
      };
    });
    /* v168: this day's own schedule, written into the planner's day */
    panel.querySelectorAll("[data-sb]").forEach(function (el) {
      el.onchange = function () {
        var work = sortedOwn(), i = +el.dataset.i;
        if (!work[i]) return;
        work[i][el.dataset.sb] = el.value;
        window.setDayBlocks(curDate, work); paint();
      };
    });
    panel.querySelectorAll("[data-sbrm]").forEach(function (el) {
      el.onclick = function () {
        var work = sortedOwn();
        work.splice(+el.dataset.sbrm, 1);
        if (!work.length) work.push({ t: "8:00", l: "New block", s: "", n: "" });
        window.setDayBlocks(curDate, work); paint();
      };
    });
    panel.querySelectorAll("[data-rmw]").forEach(function (el) {
      el.onclick = function () { S.watch.splice(+el.dataset.rmw, 1); persist(); paint(); };
    });
    /* the planner-schedule editor */
    panel.querySelectorAll("[data-d]").forEach(function (el) {
      el.onchange = function () {
        var k = el.dataset.k, f = el.dataset.d;
        if (!S.details) S.details = {};
        var x = S.details[k] || { detail: "", emergency: "" };
        x[f] = el.value;
        if (String(x.detail || "").trim() || String(x.emergency || "").trim()) S.details[k] = x; else delete S.details[k];
        persist();
      };
    });
    /* v136 */
    panel.querySelectorAll("[data-ls]").forEach(function (el) {
      el.onchange = function () { saveLesson(el.dataset.ls, el.dataset.lf, el.value); paint(); };
    });
    panel.querySelectorAll("[data-lreset]").forEach(function (el) {
      el.onclick = function () { if (S.lessons) delete S.lessons[lkey(curDate, el.dataset.lreset)]; persist(); paint(); };
    });
    panel.querySelectorAll("[data-wd]").forEach(function (el) {
      el.onclick = function () { editDay = +el.dataset.wd; paint(); };
    });
    panel.querySelectorAll("[data-place]").forEach(function (el) {
      el.onclick = function () {
        var i = +el.dataset.place, sel = panel.querySelector('[data-placeto="' + i + '"]');
        if (!sel || !sel.value || !S.unplaced || !S.unplaced[i]) return;
        if (!S.details) S.details = {};
        S.details[sel.value] = S.details[sel.value] || { detail: "", emergency: "" };
        addText(S.details[sel.value], S.unplaced[i]);
        S.unplaced.splice(i, 1);
        persist(); paint();
      };
    });
    panel.querySelectorAll("[data-unrm]").forEach(function (el) {
      el.onclick = function () {
        var i = +el.dataset.unrm;
        if (!S.unplaced || !S.unplaced[i]) return;
        if (typeof window.confirm === "function" && !window.confirm("Remove this note for good?")) return;
        S.unplaced.splice(i, 1);
        persist(); paint();
      };
    });
    panel.querySelectorAll("[data-rmb]").forEach(function (el) {
      el.onclick = function () { S.blocks.splice(+el.dataset.rmb, 1); persist(); paint(); };
    });
    panel.querySelectorAll("[data-act]").forEach(function (el) {
      el.onclick = function () {
        var a = el.dataset.act;
        if (a === "close") close();
        else if (a === "plsettings") {
          var tab = document.querySelector('.tab[data-view="settings"]');
          close();
          if (tab) tab.click();
        }
        else if (a === "full" || a === "glance") { flushPlanner(); doPrint(a, curDate); }
        else if (a === "savefirst") {
          /* commitDay(true) is the planner's own explicit-save path: it marks
             the draft saved, moves it into DAYS, drops the pending copy and
             writes through immediately. */
          try {
            if (typeof window.commitDay === "function") window.commitDay(true);
            if (typeof window.render === "function") window.render();
          } catch (e) { }
          flushPlanner();
          paint();
        }
        else if (a === "copydoc") { flushPlanner(); copyDoc(curDate); }
        else if (a === "schedown") {
          var T = schedule(), tpl = T ? tplFor(T, new Date(curDate + "T12:00:00").getDay()) : [];
          if (!tpl.length) tpl = [{ t: "8:00", l: "New block", s: "", n: "" }];
          window.setDayBlocks(curDate, JSON.parse(JSON.stringify(tpl))); paint();
        }
        else if (a === "sbadd") {
          var w2 = sortedOwn(), last = w2[w2.length - 1];
          w2.push({ t: last ? last.t : "8:00", l: "New block", s: "", n: "" });
          window.setDayBlocks(curDate, w2); paint();
        }
        else if (a === "sbreset") {
          if (typeof window.confirm === "function" && !window.confirm("Go back to the usual schedule for this day?")) return;
          window.setDayBlocks(curDate, null); paint();
        }
        else if (a === "libadd") { if (!S.library) S.library = []; S.library.push({ id: "lib" + Date.now().toString(36), title: "New saved lesson", text: "" }); persist(); paint(); }
        else if (a === "addw") { S.watch.push({ name: "", note: "", helps: "" }); persist(); paint(); }
        else if (a === "addb") { S.blocks.push({ start: "", end: "", title: "", days: "MTRF", subject: "", detail: "", emergency: "" }); persist(); paint(); }
        else if (a === "save") {
          var blob = new Blob([JSON.stringify({ sub: S }, null, 1)], { type: "application/json" });
          var link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = "sub-plan-standing-notes.json";
          link.click();
          setTimeout(function () { URL.revokeObjectURL(link.href); }, 3000);
        }
      };
    });
    var dt = document.getElementById("subdate");
    if (dt) dt.onchange = function () { curDate = dt.value; flushPlanner(); paint(); };
    var seed = document.getElementById("subseed");
    if (seed) seed.onchange = function (e) {
      var file = e.target.files[0]; if (!file) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var obj = JSON.parse(rd.result);
          /* a standing-notes file says nothing about a day's lesson
             edits unless it carries some; keep this browser's */
          var keep = S.lessons, src = obj.sub || obj;
          S = normalise(src);
          if (!src.lessons) S.lessons = keep || {};
          persist(); paint();
        } catch (err) { alert("That file could not be read."); }
      };
      rd.readAsText(file);
    };
  }
  function openPanel(dateISO, focus) {
    if (open) { if (focus) scrollTo(focus); return; }
    open = true;
    /* Write the planner through before reading storage, and open on the day
       it is actually showing. The button used to pass nothing, so curDate
       stayed at today even when the planner was on Thursday — which, with a
       draft that had not been saved, produced a confident-looking plan for
       the wrong day. */
    flushPlanner();
    /* the standing notes were read once, when the planner opened, so
       notes changed on the other computer since then were shown stale and
       the next edit here wrote the stale copy back over them. Read them
       fresh each time the panel opens. */
    S = read();
    if (dateISO) curDate = dateISO;
    else {
      var d = plannerDay();
      if (d) curDate = d;
    }
    var wrap = document.createElement("div");
    wrap.id = "subwrap";
    wrap.innerHTML = '<div id="subpanel"></div>';
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    document.body.appendChild(wrap);
    paint();
    document.addEventListener("keydown", escClose);
    if (focus) scrollTo(focus);
  }
  function scrollTo(focus) {
    var id = { schedule: "subsched", lessons: "sublessons", library: "sublib" }[focus];
    var el = id && document.getElementById(id);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
  }
  /* v168: the full plan, with its formatting, onto the clipboard, for a
     last pass in a Google Doc or Word. Rich text where the browser allows
     it, and the text-only copy everywhere. */
  function copyDoc(iso) {
    withWin(function () {
      var html = buildFull(iso, teacherName());
      var doc = "<html><head><meta charset=\"utf-8\"><style>" + DOC_CSS.replace(/#subprint /g, "").replace(/#subprint\{/g, "body{") + "</style></head><body>" + html + "</body></html>";
      var box = document.createElement("div");
      box.innerHTML = html;
      /* innerText keeps line breaks only for an element on the page */
      box.style.cssText = "position:fixed;left:-9999px;top:0;width:700px;white-space:normal";
      document.body.appendChild(box);
      var text = box.innerText || box.textContent || "";
      box.remove();
      var ok = function () { if (typeof window.toast === "function") window.toast("Copied \u2014 paste it into a doc"); else alert("Copied. Paste it into a doc."); };
      var fallback = function () {
        document.body.appendChild(box);
        var r = document.createRange(); r.selectNodeContents(box);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        var done = false;
        try { done = document.execCommand("copy"); } catch (e) { }
        sel.removeAllRanges(); box.remove();
        if (done) ok(); else alert("This browser would not copy. Use Print full plan, then Save as PDF.");
      };
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          navigator.clipboard.write([new ClipboardItem({
            "text/html": new Blob([doc], { type: "text/html" }),
            "text/plain": new Blob([text], { type: "text/plain" })
          })]).then(ok, fallback);
          return;
        }
      } catch (e) { }
      fallback();
    });
  }
  function close() {
    open = false;
    var w = document.getElementById("subwrap");
    if (w) w.remove();
    document.removeEventListener("keydown", escClose);
  }
  function escClose(e) { if (e.key === "Escape") close(); }

  function build() {
    css();
    var print = document.createElement("div");
    print.id = "subprint";
    document.body.appendChild(print);

    var btn = document.createElement("button");
    btn.id = "subbtn";
    btn.type = "button";
    btn.innerHTML = '<span aria-hidden="true">\u2637</span><span class="sb-lbl"> Sub plan</span>';
    btn.title = "Turn a day into sub plans";
    btn.onclick = function () { openPanel(); };
    document.body.appendChild(btn);

    window.SubPlans = { open: openPanel, close: close,
      /* for tests: the plan's HTML, once Small Groups' code is here */
      html: function (kind, iso) { return ensureWin().then(function () { return kind === "glance" ? buildGlance(iso, teacherName()) : buildFull(iso, teacherName()); }); } };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
