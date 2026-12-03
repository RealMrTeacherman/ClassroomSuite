/* gradebook/gb-look.js — v159: a calmer Enter marks, the Class grid tab, and
   "Find a student" from anywhere. Loaded by index.html after gb-assign.js,
   into the gradebook's one shared global scope; see HANDOFF "The gradebook's
   files".

   Four things, all added on top of what the other files draw:

   1. Enter marks roster: a colored initials circle per child (the color of
      today's mark), the last four marks as dots, a "12 of 20 marked" bar, a
      search box that also matches Also-called names, and Show chips
      (Not marked yet / Last mark 1–2 / ELD). With one child left in the
      search, pressing 1–4 marks them and clears the box for the next name.
      Notes fold behind a pencil until they have text. On a wide screen the
      roster runs in two columns.
   2. "One at a time": the same roster as one big card per child, for a
      phone in the hand. Marking moves on to the next child without a mark;
      swipe or the arrows step through. The choice is kept per device.
   3. Class grid tab: every child against the recent assignments, a trend,
      a ready-made group from any column, and a child's own summary.
   4. Find a student: "/" (or Ctrl/⌘ K, or the header button) on any tab
      opens a search. Enter opens the child's page; 1–4 marks them on the
      assignment open in Enter marks.

   Nothing here writes marks itself: marking goes through setScore and
   toggleMissingHere, notes the way gb-enter.js saves them. The only things
   stored are two per-device view choices in localStorage (never synced). */

const LOOK_ONE_KEY = "gb_look_one";
const LOOK_GRID_N_KEY = "gb_look_grid_n";

function lookGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lookSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

UI.look = { q: "", filter: "all", one: lookGet(LOOK_ONE_KEY) === "1", oneSid: "", refocus: false,
  gridQ: "", gridCol: "", gridSid: "", gridN: Number(lookGet(LOOK_GRID_N_KEY)) || 10 };

/* ---------- shared helpers ---------- */
function lookNorm(s) { return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim(); }
function lookInitials(st) {
  const a = String(st.first || "").trim(), b = String(st.last || "").trim();
  return ((a[0] || "") + (b[0] || "")).toUpperCase() || "?";
}
/* how well a child matches what was typed: 0 is no match. First names
   beat last names beat Also-called names beat a match inside a word. */
function lookScore(st, q) {
  const toks = lookNorm(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return 1;
  const first = lookNorm(st.first), last = lookNorm(st.last), aka = akaOf(st).map(lookNorm);
  const words = [first, last].concat(aka).join(" ").split(/[\s'’-]+/).filter(Boolean);
  let score = 0;
  for (const t of toks) {
    if (first.indexOf(t) === 0) score += 4;
    else if (last.indexOf(t) === 0) score += 3;
    else if (aka.some(a => a.indexOf(t) === 0)) score += 3;
    else if (words.some(w => w.indexOf(t) === 0)) score += 2;
    else if ((first + " " + last + " " + aka.join(" ")).indexOf(t) >= 0) score += 1;
    else return 0;
  }
  return score;
}
/* the Also-called name that matched, to show why a child is listed */
function lookAkaHit(st, q) {
  const n = lookNorm(q);
  if (!n || lookNorm(st.first).indexOf(n) === 0 || lookNorm(st.last).indexOf(n) === 0) return "";
  return akaOf(st).find(a => lookNorm(a).indexOf(n) === 0) || "";
}
function lookDotsHTML(vals) {
  return '<span class="lk-dots" aria-hidden="true">' + vals.map(v => '<i class="v' + v + '"></i>').join("") + "</span>";
}
/* a child's own marks on this standard before the assignment on screen, oldest first */
function lookPrior(sid, code, date, ctx) {
  return scoresFor(sid, code).filter(x => !(x.date === date && !x.source && (x.ctx || "") === (ctx || ""))).map(x => x.v);
}
function lookTodayMark(sid) {
  const ctx = UI.enterCtx || "";
  const r = S.scores.find(x => x.sid === sid && x.std === UI.enterStd && x.date === UI.enterDate && !x.source && sameCtx(x, ctx));
  return r ? r.v : 0;
}
function lookTyping() {
  const a = document.activeElement;
  return !!(a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)));
}
function lookShortDate(iso) { const p = String(iso || "").split("-"); return p.length === 3 ? Number(p[1]) + "/" + Number(p[2]) : iso; }

/* ============================================================
   1–2. ENTER MARKS
   ============================================================ */
function lookEnhanceEnter() {
  const el = document.getElementById("panel-enter");
  const list = el && el.querySelector("#rosterlist");
  if (!list || list.classList.contains("mg") || !UI.enterStd) return;   /* grading several standards together keeps its own layout */
  const rows = Array.from(list.querySelectorAll(".entryrow"));
  if (!rows.length) return;
  const card = list.parentElement;
  const ctx = UI.enterCtx || "";

  rows.forEach(row => {
    const b = row.querySelector(".scale button[data-sid]");
    if (!b) return;
    const sid = b.dataset.sid;
    const st = S.students.find(s => s.id === sid);
    if (!st) return;
    row.dataset.sid = sid;
    const v = lookTodayMark(sid);
    const miss = !!missingFor(sid, UI.enterStd, UI.enterDate, ctx);
    row.dataset.state = v ? "marked" : miss ? "missing" : "open";
    const nm = row.querySelector(".nm");
    if (nm && !row.querySelector(".lk-av")) {
      nm.insertAdjacentHTML("beforebegin", '<span class="lk-av' + (v ? " v" + v : miss ? " miss" : "") + '" aria-hidden="true">' + esc(lookInitials(st)) + "</span>");
      nm.insertAdjacentHTML("beforeend", '<span class="lk-aka" hidden></span>');
    }
    const prior = lookPrior(sid, UI.enterStd, UI.enterDate, ctx);
    row.dataset.last = prior.length ? prior[prior.length - 1] : "";
    const prev = row.querySelector(".prev");
    if (prev && prior.length) prev.insertAdjacentHTML("afterbegin", lookDotsHTML(prior.slice(-4)));
    const missBtn = row.querySelector("button[data-miss]");
    if (missBtn) missBtn.classList.add("lk-missbtn");
    /* the note folds behind a pencil until it has words in it */
    const note = row.querySelector("input.note");
    if (note && !row.querySelector(".lk-pen")) {
      note.setAttribute("aria-label", "Note for " + fullName(st));
      note.insertAdjacentHTML("beforebegin", '<button type="button" class="lk-pen" aria-label="Add a note for ' + esc(fullName(st)) + '" title="Note">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"></path></svg></button>');
      if (note.value) row.classList.add("lk-hasnote");
      row.querySelector(".lk-pen").onclick = () => { row.classList.add("lk-noteopen"); note.focus(); };
      note.addEventListener("blur", () => { if (!note.value) row.classList.remove("lk-noteopen"); });
    }
  });

  /* "12 of 20 marked" in the roster's heading */
  const marked = rows.filter(r => r.dataset.state === "marked").length;
  const missing = rows.filter(r => r.dataset.state === "missing").length;
  const left = rows.length - marked - missing;
  const head = card.querySelector(".sectionhead");
  const h2 = head && head.querySelector("h2");
  if (h2 && !card.querySelector(".lk-prog")) {
    h2.insertAdjacentHTML("afterend", '<div class="lk-prog" role="status"><span><b>' + marked + "</b> of " + rows.length + " marked" +
      (missing ? " · " + missing + " no work" : "") + (left ? " · " + left + " to go" : " · all done") + "</span>" +
      '<span class="lk-bar" aria-hidden="true"><i style="width:' + Math.round(marked / rows.length * 100) + '%"></i>' +
      (missing ? '<i class="m" style="width:' + Math.round(missing / rows.length * 100) + '%"></i>' : "") + "</span></div>");
  }

  /* search, Show chips, and List / One at a time */
  const anyEld = rows.some(r => { const s = S.students.find(x => x.id === r.dataset.sid); return s && s.eld; });
  if (!anyEld && UI.look.filter === "eld") UI.look.filter = "all";
  const chips = [["all", "Everyone"], ["open", "Not marked yet"], ["low", "Last mark 1–2"]].concat(anyEld ? [["eld", "ELD"]] : []);
  list.insertAdjacentHTML("beforebegin",
    '<div class="lk-tools">' +
      '<label class="lk-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
        '<span class="sr">Find a child in this list</span>' +
        '<input type="search" id="lk-q" autocomplete="off" spellcheck="false" placeholder="Find a name or nickname" value="' + esc(UI.look.q) + '"></label>' +
      '<div class="lk-chips" role="group" aria-label="Show">' + chips.map(c =>
        '<button type="button" data-lkf="' + c[0] + '" aria-pressed="' + (UI.look.filter === c[0]) + '">' + esc(c[1]) + ' <span class="n"></span></button>').join("") + "</div>" +
      '<span class="lk-hint" aria-live="polite"></span>' +
      '<div class="segmented lk-view" role="group" aria-label="Layout">' +
        '<button type="button" data-lkv="list" aria-pressed="' + !UI.look.one + '">List</button>' +
        '<button type="button" data-lkv="one" aria-pressed="' + UI.look.one + '">One at a time</button></div>' +
    "</div>");
  list.insertAdjacentHTML("afterend", '<div class="lk-none" hidden></div><div class="lk-one" hidden></div>');

  const q = card.querySelector("#lk-q");
  q.oninput = () => { UI.look.q = q.value; lookApplyFilter(); };
  q.onkeydown = e => {
    if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      const shown = lookShownRows();
      if (shown.length === 1) {
        UI.look.q = ""; UI.look.refocus = true;
        setScore(shown[0].dataset.sid, UI.enterStd, Number(e.key));
      } else toast(shown.length ? "Type a little more — " + shown.length + " children match" : "No one matches that");
    } else if (e.key === "Escape" && q.value) {
      e.preventDefault(); q.value = ""; UI.look.q = ""; lookApplyFilter();
    }
  };
  card.querySelectorAll("[data-lkf]").forEach(b => b.onclick = () => { UI.look.filter = b.dataset.lkf; lookApplyFilter(); });
  card.querySelectorAll("[data-lkv]").forEach(b => b.onclick = () => {
    UI.look.one = b.dataset.lkv === "one";
    lookSet(LOOK_ONE_KEY, UI.look.one ? "1" : null);
    renderEnter();
  });
  lookApplyFilter();
  if (UI.look.refocus) { UI.look.refocus = false; q.focus(); }
}

function lookShownRows() {
  const list = document.getElementById("rosterlist");
  return list ? Array.from(list.querySelectorAll(".entryrow[data-sid]")).filter(r => !r.hidden) : [];
}
function lookRowPasses(row, f) {
  const st = S.students.find(s => s.id === row.dataset.sid);
  if (!st) return false;
  if (f === "open") return row.dataset.state === "open";
  if (f === "low") return row.dataset.last !== "" && Number(row.dataset.last) <= 2;
  if (f === "eld") return !!st.eld;
  return true;
}
function lookApplyFilter() {
  const list = document.getElementById("rosterlist");
  if (!list) return;
  const card = list.parentElement;
  const rows = Array.from(list.querySelectorAll(".entryrow[data-sid]"));
  const q = UI.look.q.trim();
  let shown = 0;
  rows.forEach(r => {
    const st = S.students.find(s => s.id === r.dataset.sid);
    const ok = lookRowPasses(r, UI.look.filter) && (!q || lookScore(st, q) > 0);
    r.hidden = !ok;
    if (ok) shown++;
    const aka = r.querySelector(".lk-aka");
    const hit = q && ok ? lookAkaHit(st, q) : "";
    if (aka) { aka.hidden = !hit; aka.textContent = hit ? "“" + hit + "”" : ""; }
  });
  card.querySelectorAll("[data-lkf]").forEach(b => {
    b.setAttribute("aria-pressed", b.dataset.lkf === UI.look.filter ? "true" : "false");
    b.querySelector(".n").textContent = rows.filter(r => lookRowPasses(r, b.dataset.lkf)).length;
  });
  const vis = rows.filter(r => !r.hidden);
  rows.forEach(r => r.classList.toggle("lk-only", vis.length === 1 && !!q));
  list.style.setProperty("--lk-rows", Math.max(1, Math.ceil(vis.length / 2)));
  const hint = card.querySelector(".lk-hint");
  if (hint) {
    const one = vis.length === 1 && q ? S.students.find(s => s.id === vis[0].dataset.sid) : null;
    hint.textContent = one ? "Press 1–4 to mark " + (one.first || fullName(one)) : "";
  }
  const none = card.querySelector(".lk-none");
  if (none) {
    none.hidden = !!shown;
    none.textContent = q ? "No one matches “" + q + "”" + (UI.look.filter !== "all" ? " in this view. Try Everyone." : ". Try a first name, last name or nickname.")
      : UI.look.filter === "open" ? "Everyone has a mark or is logged as no work." : "No one in this view.";
  }
  if (UI.look.one) lookRenderOne(vis.map(r => r.dataset.sid));
  list.hidden = !!UI.look.one;
}

/* ---------- One at a time ---------- */
function lookRenderOne(seq) {
  const box = document.querySelector("#panel-enter .lk-one");
  if (!box) return;
  if (!seq.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  const ctx = UI.enterCtx || "";
  let i = seq.indexOf(UI.look.oneSid);
  if (i < 0) { i = seq.findIndex(sid => !lookTodayMark(sid) && !missingFor(sid, UI.enterStd, UI.enterDate, ctx)); if (i < 0) i = 0; }
  const sid = seq[i]; UI.look.oneSid = sid;
  const st = S.students.find(s => s.id === sid);
  const v = lookTodayMark(sid);
  const miss = !!missingFor(sid, UI.enterStd, UI.enterDate, ctx);
  const prior = lookPrior(sid, UI.enterStd, UI.enterDate, ctx).slice(-4);
  const p = S.students.find(s => s.id === seq[i - 1]), n = S.students.find(s => s.id === seq[i + 1]);
  const todo = seq.filter(x => !lookTodayMark(x) && !missingFor(x, UI.enterStd, UI.enterDate, ctx)).length;
  const rec = S.scores.find(x => x.sid === sid && x.std === UI.enterStd && x.date === UI.enterDate && !x.source && sameCtx(x, ctx));
  const aka = akaOf(st);
  box.innerHTML =
    '<div class="lk-one-count">' + (i + 1) + " of " + seq.length + " · " + (todo ? todo + " still to mark" : "everyone here is done") + "</div>" +
    '<div class="lk-one-card">' +
      '<span class="lk-av big' + (v ? " v" + v : miss ? " miss" : "") + '" aria-hidden="true">' + esc(lookInitials(st)) + "</span>" +
      '<h3 class="lk-one-name">' + nameLink(st, fullName(st)) + (st.eld ? ' <span class="chip eld">ELD</span>' : "") + "</h3>" +
      (aka.length ? '<div class="lk-one-aka">Also called ' + esc(aka.join(", ")) + "</div>" : "") +
      '<div class="lk-one-before">' + (prior.length ? "Before: " + prior.map(x => markHTML(x)).join(" ") : '<span class="muted">No marks on this standard yet</span>') + "</div>" +
      '<div class="lk-one-scale" role="group" aria-label="Mark for ' + esc(fullName(st)) + '">' + [1, 2, 3, 4].map(x =>
        '<button type="button" class="v' + x + '" data-lkm="' + x + '" aria-pressed="' + (v === x) + '">' + x + "</button>").join("") + "</div>" +
      '<div class="lk-one-more">' +
        '<button type="button" class="btn' + (miss ? " lk-on" : "") + '" data-lkmiss aria-pressed="' + miss + '">' + (miss ? "No work ✓" : "No work turned in") + "</button>" +
        '<label class="lk-one-note"><span class="sr">Note</span><input type="text" data-lknote placeholder="' + (v ? "Note (optional)" : "Mark first, then add a note") + '" value="' + esc(rec && rec.note || "") + '"' + (v ? "" : " disabled") + "></label>" +
      "</div>" +
    "</div>" +
    '<div class="lk-one-nav">' +
      '<button type="button" class="btn" data-lkgo="' + (p ? esc(p.id) : "") + '"' + (p ? "" : " disabled") + '>← ' + (p ? esc(p.first) : "Back") + "</button>" +
      '<button type="button" class="btn" data-lkgo="' + (n ? esc(n.id) : "") + '"' + (n ? "" : " disabled") + ">" + (n ? esc(n.first) : "Next") + " →</button>" +
    "</div>";
  box.querySelectorAll("[data-lkm]").forEach(b => b.onclick = () => lookOneMark(seq, Number(b.dataset.lkm)));
  box.querySelector("[data-lkmiss]").onclick = () => {
    const wasMiss = !!missingFor(sid, UI.enterStd, UI.enterDate, ctx);
    if (!wasMiss && !lookTodayMark(sid)) UI.look.oneSid = lookNextOpen(seq, sid) || sid;
    toggleMissingHere(sid);
  };
  const note = box.querySelector("[data-lknote]");
  note.onchange = () => {
    const r = S.scores.find(x => x.sid === sid && x.std === UI.enterStd && x.date === UI.enterDate && !x.source && sameCtx(x, ctx));
    if (r) { r.note = note.value; save(); }
  };
  box.querySelectorAll("[data-lkgo]").forEach(b => b.onclick = () => { if (b.dataset.lkgo) { UI.look.oneSid = b.dataset.lkgo; lookApplyFilter(); } });
  /* swipe sideways to step */
  const card = box.querySelector(".lk-one-card");
  let x0 = null, y0 = null;
  card.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  card.addEventListener("touchend", e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    const to = dx < 0 ? n : p;
    if (to) { UI.look.oneSid = to.id; lookApplyFilter(); }
  });
}
/* the next child after this one, in order, who has neither a mark nor "no work" */
function lookNextOpen(seq, sid) {
  const ctx = UI.enterCtx || "";
  const i = seq.indexOf(sid);
  for (let k = 1; k < seq.length; k++) {
    const x = seq[(i + k) % seq.length];
    if (!lookTodayMark(x) && !missingFor(x, UI.enterStd, UI.enterDate, ctx)) return x;
  }
  return "";
}
function lookOneMark(seq, v) {
  const sid = UI.look.oneSid;
  const clearing = lookTodayMark(sid) === v;
  /* a new mark moves on; tapping the same number again clears it and stays */
  if (!clearing) {
    const next = lookNextOpen(seq, sid);
    UI.look.oneSid = next || sid;
    if (!next) setTimeout(() => toast("That’s everyone in this view"), 50);
  }
  setScore(sid, UI.enterStd, v);
}
document.addEventListener("keydown", e => {
  if (UI.tab !== "enter" || !UI.look.one || lookTyping() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.getElementById("lk-find") && document.getElementById("lk-find").open) return;
  const box = document.querySelector("#panel-enter .lk-one");
  if (!box || box.hidden) return;
  if (/^[1-4]$/.test(e.key)) { const b = box.querySelector('[data-lkm="' + e.key + '"]'); if (b) { e.preventDefault(); b.click(); } }
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const b = box.querySelectorAll("[data-lkgo]")[e.key === "ArrowRight" ? 1 : 0];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  }
});

/* ============================================================
   3. CLASS GRID TAB
   ============================================================ */
function lookAssignments() {
  const codes = activeCodes(UI.subject);
  const m = {};
  S.scores.forEach(x => {
    if (x.source || codes.indexOf(x.std) < 0) return;
    const k = x.std + "|" + x.date + "|" + (x.ctx || "");
    if (!m[k]) m[k] = { key: k, std: x.std, date: x.date, ctx: x.ctx || "", marks: {} };
    m[k].marks[x.sid] = x.v;
  });
  return Object.values(m).sort((a, b) => a.date.localeCompare(b.date) || a.std.localeCompare(b.std) || a.ctx.localeCompare(b.ctx));
}
function lookTrend(vals) {
  if (vals.length < 4) return 0;
  const h = Math.floor(vals.length / 2);
  const d = avg(vals.slice(-h)) - avg(vals.slice(0, h));
  return d >= 0.75 ? 1 : d <= -0.75 ? -1 : 0;
}
function lookOpenAssignment(a, who) {
  UI.enterStd = a.std; UI.enterDate = a.date; UI.enterCtx = a.ctx;
  UI.enterLesson = typeof lessonFromCtx === "function" ? lessonFromCtx(a.ctx) : null;
  UI.enterFollow = false; UI.enterMulti = null; UI.enterUnit = null;
  UI.look.q = who || ""; UI.look.filter = "all";
  if (UI.subject !== "All" && byCode[a.std] && byCode[a.std].s !== UI.subject) { UI.subject = byCode[a.std].s; paintSubjSwitch(); }
  gotoTab("enter");
}

function renderGrid() {
  const el = document.getElementById("panel-grid");
  if (!S.students.length) return noStudents(el);
  const all = lookAssignments();
  const N = UI.look.gridN;
  const cols = N > 0 ? all.slice(-N) : all;
  const roster = sortedStudents();
  if (!cols.length) {
    el.innerHTML = '<div class="card empty"><strong>No ' + esc(subjLabel()) + ' marks yet</strong>Once you mark an assignment in Enter marks, it shows here with everyone side by side.</div>';
    return;
  }
  const col = cols.find(c => c.key === UI.look.gridCol) || cols[cols.length - 1];
  UI.look.gridCol = col.key;
  const q = UI.look.gridQ.trim();
  const matches = q ? roster.filter(s => lookScore(s, q) > 0) : roster;
  if (q && matches.length === 1) UI.look.gridSid = matches[0].id;
  const sel = S.students.find(s => s.id === UI.look.gridSid) || null;
  const missKey = {};
  S.missing.forEach(m => { if (!m.received && !m.excused) missKey[m.sid + "|" + m.std + "|" + m.date + "|" + (m.ctx || "")] = 1; });

  let h = '<div class="lk-grid-top">' +
    '<div><h2 class="lk-grid-title">Class grid</h2><p class="hint" style="margin:2px 0 0">' + esc(subjLabel()) + ' · every child, the ' + (N > 0 ? "last " + cols.length : cols.length) + ' assignments. Tap a column for its group, a name for that child, a mark to open it in Enter marks.</p></div>' +
    '<span class="spacer"></span>' +
    '<label class="lk-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
      '<span class="sr">Find a child</span><input type="search" id="lk-gq" autocomplete="off" spellcheck="false" placeholder="Find a name or nickname" value="' + esc(UI.look.gridQ) + '"></label>' +
    '<div class="segmented" role="group" aria-label="How many assignments">' + [[10, "Last 10"], [20, "Last 20"], [0, "All year"]].map(o =>
      '<button type="button" data-lkn="' + o[0] + '" aria-pressed="' + (N === o[0]) + '">' + o[1] + "</button>").join("") + "</div>" +
    "</div>";

  h += '<div class="lk-grid-lay"><div class="card lk-grid-box"><div class="lk-grid-scroll"><table class="lk-grid">' +
    '<caption class="sr">Marks by child and assignment</caption><thead><tr><th scope="col" class="lk-gname">Child</th>' +
    cols.map(c => '<th scope="col" class="' + (c.key === col.key ? "on" : "") + '"><button type="button" data-lkcol="' + esc(c.key) + '" title="' + esc(assignmentLabel(c.std, c.date, c.ctx)) + '">' +
      '<b>' + esc(dispCode(c.std)) + "</b><span>" + esc(lookShortDate(c.date)) + "</span>" + (c.ctx ? '<span class="ctx">' + esc(c.ctx) + "</span>" : "") + "</button></th>").join("") +
    '<th scope="col" class="lk-gtrend">Trend</th></tr></thead><tbody>';
  matches.forEach(st => {
    const vals = cols.map(c => c.marks[st.id]).filter(v => v != null);
    const t = lookTrend(vals);
    h += '<tr class="' + (sel && sel.id === st.id ? "on" : "") + '"><th scope="row" class="lk-gname"><button type="button" data-lksid="' + esc(st.id) + '">' + esc(st.last ? st.last + ", " + st.first : st.first) +
      (lookAkaHit(st, q) ? ' <span class="lk-aka">“' + esc(lookAkaHit(st, q)) + "”</span>" : "") + "</button></th>" +
      cols.map(c => {
        const v = c.marks[st.id];
        const miss = !v && missKey[st.id + "|" + c.std + "|" + c.date + "|" + c.ctx];
        const label = fullName(st) + ", " + assignmentLabel(c.std, c.date, c.ctx) + ": " + (v ? v : miss ? "no work" : "no mark");
        return '<td class="' + (c.key === col.key ? "on" : "") + '"><button type="button" data-lkcell="' + esc(c.key) + '" data-who="' + esc(fullName(st)) + '" aria-label="' + esc(label) + '">' +
          (v ? markHTML(v) : miss ? '<span class="lk-nw">NW</span>' : '<span class="lk-blank">·</span>') + "</button></td>";
      }).join("") +
      '<td class="lk-gtrend ' + (t > 0 ? "up" : t < 0 ? "down" : "") + '">' + (t > 0 ? "▲ up" : t < 0 ? "▼ down" : '<span class="muted">—</span>') + "</td></tr>";
  });
  if (!matches.length) h += '<tr><td colspan="' + (cols.length + 2) + '" class="lk-gempty">No one matches “' + esc(q) + '”.</td></tr>';
  h += "</tbody></table></div></div>";

  /* the side: the chosen child, then the chosen column's group */
  h += '<aside class="lk-grid-side">';
  if (sel) {
    const mine = cols.filter(c => c.marks[sel.id] != null);
    const byStd = {};
    S.scores.filter(x => x.sid === sel.id && activeCodes(UI.subject).indexOf(x.std) >= 0).sort((a, b) => a.date.localeCompare(b.date)).forEach(x => { byStd[x.std] = x.v; });
    const low = Object.keys(byStd).filter(c => byStd[c] <= 2);
    const ms = missingSummary(sel.id);
    h += '<div class="card pad lk-who"><div class="lk-who-head"><span class="lk-av big" aria-hidden="true">' + esc(lookInitials(sel)) + "</span><div>" +
      '<h3 style="margin:0">' + esc(fullName(sel)) + (sel.eld ? ' <span class="chip eld">ELD</span>' : "") + "</h3>" +
      (akaOf(sel).length ? '<div class="tiny muted">Also called ' + esc(akaOf(sel).join(", ")) + "</div>" : "") + "</div></div>" +
      (mine.length ? '<div class="lk-bars" role="img" aria-label="' + esc("Marks across these assignments: " + mine.map(c => c.marks[sel.id]).join(", ")) + '">' +
        mine.map(c => '<i class="v' + c.marks[sel.id] + '" style="height:' + (c.marks[sel.id] * 25) + '%" title="' + esc(dispCode(c.std) + " " + lookShortDate(c.date) + ": " + c.marks[sel.id]) + '"></i>').join("") + "</div>"
        : '<p class="small muted">No marks in these columns.</p>') +
      (low.length ? '<p class="small" style="margin:8px 0 0">Latest is a 1 or 2 on ' + low.map(c => '<b title="' + esc(byCode[c] ? byCode[c].lbl : c) + '">' + esc(dispCode(c)) + "</b>").join(", ") + ".</p>"
        : Object.keys(byStd).length ? '<p class="small" style="margin:8px 0 0">Latest marks are all 3s and 4s.</p>' : "") +
      (ms.open ? '<p class="small" style="margin:6px 0 0;color:var(--s1)">' + ms.open + " piece" + (ms.open === 1 ? "" : "s") + " of work not turned in.</p>" : "") +
      '<div class="row" style="gap:8px;margin-top:12px"><button type="button" class="btn primary" data-lkopen="' + esc(sel.id) + '">Open their page</button>' +
      '<button type="button" class="btn" data-lkclear>Close</button></div></div>';
  }
  const kids = roster.map(st => ({ st: st, v: col.marks[st.id] }));
  const low = kids.filter(k => k.v && k.v <= 2).sort((a, b) => a.v - b.v);
  const none = kids.filter(k => !k.v);
  h += '<div class="card pad lk-colcard"><div class="tiny muted">' + esc(dispCode(col.std) + " · " + lookShortDate(col.date) + (col.ctx ? " · " + col.ctx : "")) + "</div>" +
    '<h3 style="margin:2px 0 10px">' + esc(byCode[col.std] ? byCode[col.std].lbl : col.std) + "</h3>" +
    '<div class="lk-dist">' + [1, 2, 3, 4].map(v => { const c = kids.filter(k => k.v === v).length; return '<span class="mark v' + v + '">' + v + "</span><b>" + c + "</b>"; }).join("") + "</div>" +
    '<div class="small" style="font-weight:600;margin-top:12px">Ready-made small group</div>' +
    (low.length ? '<p class="tiny muted" style="margin:2px 0 8px">Marked 1 or 2 on this one</p><div class="lk-kids">' +
      low.map(k => '<button type="button" class="lk-kid v' + k.v + '" data-lksid="' + esc(k.st.id) + '">' + esc(k.st.first + (k.st.last ? " " + k.st.last[0] + "." : "")) + "</button>").join("") + "</div>"
      : '<p class="small muted" style="margin:2px 0 0">No one marked 1 or 2 on this one.</p>') +
    (none.length ? '<p class="tiny muted" style="margin:10px 0 0">No mark yet: ' + esc(none.map(k => k.st.first).join(", ")) + "</p>" : "") +
    '<button type="button" class="btn" style="margin-top:12px" data-lkgoenter>Open in Enter marks</button></div>';
  h += "</aside></div>";
  el.innerHTML = h;

  const gq = el.querySelector("#lk-gq");
  gq.oninput = () => {
    const pos = gq.selectionStart;
    UI.look.gridQ = gq.value; if (!gq.value) UI.look.gridSid = "";
    renderGrid();
    const n = document.getElementById("lk-gq"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {}
  };
  el.querySelectorAll("[data-lkn]").forEach(b => b.onclick = () => { UI.look.gridN = Number(b.dataset.lkn); lookSet(LOOK_GRID_N_KEY, String(UI.look.gridN)); renderGrid(); });
  el.querySelectorAll("[data-lkcol]").forEach(b => b.onclick = () => { UI.look.gridCol = b.dataset.lkcol; renderGrid(); });
  el.querySelectorAll("[data-lksid]").forEach(b => b.onclick = () => { UI.look.gridSid = UI.look.gridSid === b.dataset.lksid ? "" : b.dataset.lksid; renderGrid(); });
  el.querySelectorAll("[data-lkcell]").forEach(b => b.onclick = () => { const a = all.find(c => c.key === b.dataset.lkcell); if (a) lookOpenAssignment(a, b.dataset.who); });
  const op = el.querySelector("[data-lkopen]"); if (op) op.onclick = () => openStudent(op.dataset.lkopen);
  const cl = el.querySelector("[data-lkclear]"); if (cl) cl.onclick = () => { UI.look.gridSid = ""; UI.look.gridQ = ""; renderGrid(); };
  el.querySelector("[data-lkgoenter]").onclick = () => lookOpenAssignment(col, "");
  /* start scrolled to the newest columns */
  const sc = el.querySelector(".lk-grid-scroll"); if (sc) sc.scrollLeft = sc.scrollWidth;
}

/* ============================================================
   4. FIND A STUDENT
   ============================================================ */
function lookFindOpen() {
  const d = document.getElementById("lk-find");
  if (!d) return;
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute("open", ""); } }
  const q = d.querySelector("#lk-fq");
  q.value = ""; UI.look.findI = 0;
  lookFindPaint();
  q.focus();
}
function lookFindClose() { const d = document.getElementById("lk-find"); if (d && d.open) d.close(); }
function lookFindResults() {
  const q = document.getElementById("lk-fq").value;
  if (!q.trim()) return [];
  return S.students.map(st => ({ st: st, s: lookScore(st, q) })).filter(r => r.s > 0)
    .sort((a, b) => b.s - a.s || fullName(a.st).localeCompare(fullName(b.st))).slice(0, 6).map(r => r.st);
}
function lookFindPaint() {
  const d = document.getElementById("lk-find");
  const q = d.querySelector("#lk-fq").value;
  const res = lookFindResults();
  UI.look.findRes = res;
  if (UI.look.findI >= res.length) UI.look.findI = 0;
  const box = d.querySelector(".lk-f-res");
  const can = !!UI.enterStd && !!byCode[UI.enterStd];
  if (!q.trim()) { box.innerHTML = '<p class="lk-f-empty">Type a first name, last name or nickname.</p>'; return; }
  if (!res.length) { box.innerHTML = '<p class="lk-f-empty">No one matches “' + esc(q) + '”.</p>'; return; }
  box.innerHTML = res.map((st, i) => {
    const on = i === UI.look.findI;
    const recent = S.scores.filter(x => x.sid === st.id && activeCodes(UI.subject).indexOf(x.std) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(-6).map(x => x.v);
    const ms = missingSummary(st.id);
    const orf = S.orf.filter(r => r.sid === st.id && !r.gone && r.wcpm != null).sort((a, b) => String(a.date).localeCompare(String(b.date))).pop();
    const hit = lookAkaHit(st, q);
    const bits = [];
    if (hit) bits.push("goes by “" + esc(hit) + "”");
    if (orf) bits.push("ORF " + esc(orf.wcpm) + " wcpm");
    if (ms.open) bits.push('<span style="color:var(--s1)">' + ms.open + " not turned in</span>");
    const v = can ? lookTodayMark(st.id) : 0;
    return '<div class="lk-f-item' + (on ? " on" : "") + '" id="lk-fi-' + i + '" role="option" aria-selected="' + on + '">' +
      '<button type="button" class="lk-f-main" data-lkfi="' + i + '">' +
        '<span class="lk-av" aria-hidden="true">' + esc(lookInitials(st)) + "</span>" +
        '<span class="lk-f-txt"><span class="lk-f-name">' + esc(fullName(st)) + (st.eld ? ' <span class="chip eld">ELD</span>' : "") + "</span>" +
        '<span class="lk-f-sub">' + (recent.length ? lookDotsHTML(recent) + " " : "") + bits.join(" · ") + "</span></span>" +
        (on ? '<span class="lk-f-key">↵ open</span>' : "") + "</button>" +
      (on ? '<div class="lk-f-acts">' +
        (can ? '<span class="lk-f-lbl">Mark ' + esc(dispCode(UI.enterStd)) + (UI.enterCtx ? " · " + esc(UI.enterCtx) : "") + " · " + esc(lookShortDate(UI.enterDate)) + ":</span>" +
          [1, 2, 3, 4].map(x => '<button type="button" class="lk-f-m v' + x + '" data-lkfm="' + x + '" aria-pressed="' + (v === x) + '" aria-label="Mark ' + esc(st.first) + " " + x + '">' + x + "</button>").join("") +
          "" : "") +
        '<button type="button" class="btn sm" data-lkfgo="enter">Find in Enter marks</button>' +
        '<button type="button" class="btn sm" data-lkfgo="grid">Class grid</button></div>' : "") +
      "</div>";
  }).join("");
  box.querySelectorAll("[data-lkfi]").forEach(b => b.onclick = () => {
    const i = Number(b.dataset.lkfi);
    if (i === UI.look.findI) lookFindAct("open"); else { UI.look.findI = i; lookFindPaint(); d.querySelector("#lk-fq").focus(); }
  });
  box.querySelectorAll("[data-lkfm]").forEach(b => b.onclick = () => lookFindAct("mark", Number(b.dataset.lkfm)));
  box.querySelectorAll("[data-lkfgo]").forEach(b => b.onclick = () => lookFindAct(b.dataset.lkfgo));
  const on = box.querySelector(".lk-f-item.on"); if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
}
function lookFindAct(what, v) {
  const st = (UI.look.findRes || [])[UI.look.findI];
  if (!st) return;
  lookFindClose();
  if (what === "open") openStudent(st.id);
  else if (what === "mark") {
    if (!UI.enterStd) return;
    const was = lookTodayMark(st.id);
    setScore(st.id, UI.enterStd, v);
    toast(was === v ? "Cleared " + st.first + "’s mark" : st.first + ": " + v + " on " + dispCode(UI.enterStd) + (UI.enterCtx ? " · " + UI.enterCtx : ""));
  } else if (what === "enter") { UI.look.q = fullName(st); UI.look.filter = "all"; gotoTab("enter"); }
  else if (what === "grid") { UI.look.gridSid = st.id; UI.look.gridQ = ""; gotoTab("grid"); }
}

/* ============================================================
   SETUP: styles, the tab, the header button, the dialog
   ============================================================ */
(function () {
  const css = document.createElement("style");
  css.id = "gb-look-css";
  css.textContent = [
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    /* roster rows */
    ".lk-av{flex:none;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:650;background:var(--paper);color:var(--ink-2);border:1px solid var(--line)}",
    ".lk-av.v1{background:var(--s1-bg);color:var(--s1);border-color:var(--s1-line)}.lk-av.v2{background:var(--s2-bg);color:var(--s2-ink,#7F5A14);border-color:var(--s2-line)}",
    ".lk-av.v3{background:var(--s3-bg);color:var(--s3);border-color:var(--s3-line)}.lk-av.v4{background:var(--s4-bg);color:var(--s4);border-color:var(--s4-line)}",
    ".lk-av.miss{border-style:dashed;border-color:var(--s1);color:var(--s1)}",
    ".lk-av.big{width:60px;height:60px;font-size:20px}",
    ".lk-dots{display:inline-flex;gap:3px;vertical-align:middle;margin-right:6px}.lk-dots i{width:9px;height:9px;border-radius:3px;background:var(--line-strong)}",
    ".lk-dots i.v1{background:var(--s1)}.lk-dots i.v2{background:var(--s2)}.lk-dots i.v3{background:var(--s3)}.lk-dots i.v4{background:var(--s4)}",
    ".lk-aka{font-weight:500;font-size:12.5px;color:var(--ink-2);margin-left:6px}",
    "#rosterlist .entryrow[data-sid]{gap:11px}",
    "#rosterlist .entryrow.lk-only{background:var(--s2-bg);box-shadow:inset 3px 0 0 var(--s2)}",
    ".entryrow .lk-pen{flex:none;width:40px;height:40px;border:0;border-radius:8px;background:transparent;color:var(--ink-3);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}",
    ".entryrow .lk-pen:hover{background:var(--paper);color:var(--ink)}",
    ".entryrow.lk-hasnote .lk-pen,.entryrow.lk-noteopen .lk-pen{display:none}",
    "#rosterlist .entryrow[data-sid]:not(.lk-hasnote):not(.lk-noteopen) input.note{display:none}",
    ".entryrow .lk-missbtn{white-space:nowrap}",
    /* progress */
    ".lk-prog{display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--ink-2);min-width:200px;margin-left:14px}",
    ".lk-prog b{font-size:17px;color:var(--ink)}",
    ".lk-bar{display:flex;height:7px;border-radius:9px;background:var(--line);overflow:hidden}.lk-bar i{background:var(--accent);height:100%}.lk-bar i.m{background:var(--s1);opacity:.55}",
    /* toolbar */
    ".lk-tools{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:4px 16px 12px}",
    ".lk-search{position:relative;display:flex;align-items:center;flex:0 1 300px;min-width:200px}",
    ".lk-search svg{position:absolute;left:11px;color:var(--ink-3);pointer-events:none}",
    ".lk-search input{width:100%;height:42px;box-sizing:border-box;padding:0 12px 0 38px;border:1px solid var(--line-strong);border-radius:10px;font:inherit;font-size:15px;background:var(--panel);color:var(--ink)}",
    ".lk-search input:focus{outline:2px solid var(--accent);outline-offset:0;border-color:transparent}",
    ".lk-chips{display:flex;flex-wrap:wrap;gap:6px}",
    ".lk-chips button{height:36px;padding:0 12px;border-radius:99px;border:1px solid var(--line-strong);background:var(--panel);color:var(--ink);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}",
    ".lk-chips button .n{font-weight:500;color:var(--ink-3);margin-left:2px}",
    ".lk-chips button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--panel)}.lk-chips button[aria-pressed=true] .n{color:inherit;opacity:.75}",
    ".lk-hint{font-size:13px;font-weight:600;color:var(--s2-ink,#7F5A14);flex:1 1 auto}",
    ".lk-view{margin-left:auto}",
    "#rosterlist[hidden],#rosterlist .entryrow[hidden],.lk-one[hidden]{display:none !important}",
    ".lk-none{padding:36px 16px;text-align:center;color:var(--ink-2);font-size:14.5px}",
    /* two columns where there is room */
    "#panel-enter .card:has(> #rosterlist){container-type:inline-size}",
    "@container (min-width:1060px){",
    "  #rosterlist:not(.mg){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(var(--lk-rows,10),auto);column-gap:0}",
    "  #rosterlist:not(.mg) .entryrow{border-bottom:1px solid var(--line-2) !important;padding:0 12px;min-height:54px}",
    "  #rosterlist:not(.mg) .entryrow:nth-child(n){border-right:1px solid var(--line-2)}",
    "  #rosterlist:not(.mg) .entryrow .nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "  #rosterlist:not(.mg) .entryrow .prev{min-width:0;font-size:0}",
    "  #rosterlist:not(.mg) .entryrow .prev > :not(.lk-dots){display:none}",
    "  #rosterlist:not(.mg) .entryrow .prev .lk-dots{margin:0}",
    "  #rosterlist:not(.mg) .entryrow input.note{width:100%;flex-basis:100%;margin:0 0 8px 45px}",
    "  #rosterlist:not(.mg) .entryrow.lk-hasnote,#rosterlist:not(.mg) .entryrow.lk-noteopen{flex-wrap:wrap;padding-top:6px}",
    "}",
    /* one at a time */
    ".lk-one{padding:4px 16px 18px;display:flex;flex-direction:column;gap:12px;max-width:520px;margin:0 auto}",
    ".lk-one-count{text-align:center;font-size:13px;color:var(--ink-2)}",
    ".lk-one-card{border:1px solid var(--line);border-radius:18px;padding:22px 18px;display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--panel);box-shadow:0 1px 2px rgba(16,24,32,.06),0 12px 28px rgba(16,24,32,.07);touch-action:pan-y}",
    ".lk-one-name{margin:6px 0 0;font-family:var(--serif);font-size:26px;font-weight:600;text-align:center}",
    ".lk-one-aka{font-size:13px;color:var(--ink-2)}",
    ".lk-one-before{font-size:13.5px;color:var(--ink-2);display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:center}",
    ".lk-one-scale{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:100%;margin-top:14px}",
    ".lk-one-scale button{height:78px;border-radius:16px;font:inherit;font-size:28px;font-weight:700;cursor:pointer;border:1px solid var(--line-strong);background:var(--panel);color:var(--ink-2)}",
    ".lk-one-scale button.v1{background:var(--s1-bg);color:var(--s1);border-color:var(--s1-line)}.lk-one-scale button.v2{background:var(--s2-bg);color:var(--s2-ink,#7F5A14);border-color:var(--s2-line)}",
    ".lk-one-scale button.v3{background:var(--s3-bg);color:var(--s3);border-color:var(--s3-line)}.lk-one-scale button.v4{background:var(--s4-bg);color:var(--s4);border-color:var(--s4-line)}",
    ".lk-one-scale button[aria-pressed=true].v1{background:var(--s1);color:#fff}.lk-one-scale button[aria-pressed=true].v2{background:var(--s2);color:#fff}",
    ".lk-one-scale button[aria-pressed=true].v3{background:var(--s3);color:#fff}.lk-one-scale button[aria-pressed=true].v4{background:var(--s4);color:#fff}",
    ".lk-one-scale button[aria-pressed=true]{box-shadow:0 0 0 3px var(--panel),0 0 0 5px currentColor}",
    ".lk-one-more{display:flex;gap:8px;width:100%;margin-top:6px;flex-wrap:wrap}",
    ".lk-one-more .btn{min-height:44px}.lk-one-more .btn.lk-on{border-color:var(--s1);color:var(--s1)}",
    ".lk-one-note{flex:1 1 160px;display:flex}.lk-one-note input{width:100%;min-height:44px;box-sizing:border-box;border:1px solid var(--line-strong);border-radius:var(--radius-sm,8px);padding:0 10px;font:inherit;font-size:16px;background:var(--panel);color:var(--ink)}",
    ".lk-one-nav{display:flex;gap:10px}.lk-one-nav .btn{flex:1;min-height:48px;font-size:15px}",
    /* class grid */
    ".lk-grid-top{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin-bottom:14px}",
    ".lk-grid-title{margin:0;font-family:var(--serif);font-size:24px;font-weight:600}",
    ".lk-grid-lay{display:flex;gap:16px;align-items:flex-start}",
    ".lk-grid-box{flex:1 1 auto;min-width:0;padding:0;overflow:hidden}",
    ".lk-grid-scroll{overflow:auto;max-height:calc(100vh - 220px)}",
    ".lk-grid{border-collapse:separate;border-spacing:0;font-size:13px;width:100%}",
    ".lk-grid th,.lk-grid td{padding:0;border-bottom:1px solid var(--line-2);text-align:center;background:var(--panel)}",
    ".lk-grid thead th{position:sticky;top:0;z-index:2;border-bottom:1px solid var(--line-strong);vertical-align:bottom}",
    ".lk-grid thead th button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 6px;min-width:58px;font-size:11.5px;color:var(--ink-2);border-radius:8px;box-sizing:border-box;width:100%}",
    ".lk-grid thead th button b{color:var(--ink);font-size:12px}",
    ".lk-grid thead th .ctx{max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink-3)}",
    ".lk-grid thead th button:focus-visible,.lk-grid td button:focus-visible,.lk-gname button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}",
    ".lk-grid th.on,.lk-grid td.on{background:var(--accent-soft,#E3F1EE)}",
    ".lk-grid .lk-gname{position:sticky;left:0;z-index:1;text-align:left;border-right:1px solid var(--line)}",
    ".lk-grid thead .lk-gname{z-index:3;padding:8px 12px;font-size:12px;font-weight:600;color:var(--ink-2)}",
    ".lk-grid tbody .lk-gname button{all:unset;cursor:pointer;display:block;padding:7px 12px;font-size:14px;font-weight:600;white-space:nowrap;min-width:150px;box-sizing:border-box}",
    ".lk-grid tbody .lk-gname button:hover{text-decoration:underline;text-underline-offset:3px}",
    ".lk-grid td button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;width:100%;min-height:36px}",
    ".lk-grid td button:hover .mark{transform:scale(1.12)}",
    ".lk-grid tr.on th,.lk-grid tr.on td{background:var(--s2-bg)}",
    ".lk-grid tr.on .lk-gname{box-shadow:inset 3px 0 0 var(--s2)}",
    ".lk-nw{font-size:10.5px;font-weight:700;color:var(--s1);border:1px dashed var(--s1);border-radius:5px;padding:2px 4px}",
    ".lk-blank{color:var(--ink-3)}",
    ".lk-gtrend{font-size:12px;font-weight:600;padding:0 10px !important;white-space:nowrap}.lk-gtrend.up{color:var(--s3)}.lk-gtrend.down{color:var(--s1)}",
    ".lk-gempty{padding:30px !important;color:var(--ink-2)}",
    ".lk-grid-side{flex:0 0 300px;display:flex;flex-direction:column;gap:14px}",
    ".lk-who-head{display:flex;align-items:center;gap:12px;margin-bottom:12px}",
    ".lk-bars{display:flex;align-items:flex-end;gap:5px;height:64px;padding-top:4px}.lk-bars i{flex:1;max-width:22px;border-radius:4px 4px 2px 2px;min-height:6px}",
    ".lk-bars i.v1{background:var(--s1)}.lk-bars i.v2{background:var(--s2)}.lk-bars i.v3{background:var(--s3)}.lk-bars i.v4{background:var(--s4)}",
    ".lk-dist{display:flex;align-items:center;gap:6px}.lk-dist b{margin-right:10px;font-size:15px}",
    ".lk-kids{display:flex;flex-wrap:wrap;gap:6px}",
    ".lk-kid{font:inherit;font-size:13px;font-weight:600;border-radius:99px;padding:5px 11px;cursor:pointer;border:1px solid}",
    ".lk-kid.v1{background:var(--s1-bg);color:var(--s1);border-color:var(--s1-line)}.lk-kid.v2{background:var(--s2-bg);color:var(--s2-ink,#7F5A14);border-color:var(--s2-line)}",
    /* find a student */
    ".lk-findbtn{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 8px 0 11px;border:1px solid var(--line-strong);border-radius:9px;background:var(--panel);color:var(--ink-2);font:inherit;font-size:13.5px;cursor:pointer;margin-right:10px}",
    ".lk-findbtn kbd{font:inherit;font-size:11.5px;border:1px solid var(--line-strong);border-radius:5px;padding:0 6px;color:var(--ink-2)}",
    "#lk-find{border:0;padding:0;border-radius:16px;width:min(620px,calc(100vw - 24px));max-height:calc(100vh - 80px);margin:72px auto auto;box-shadow:0 24px 60px rgba(10,20,30,.3);background:var(--panel);color:var(--ink);overflow:hidden}",
    "#lk-find::backdrop{background:rgba(20,32,42,.42)}",
    ".lk-f-in{display:flex;align-items:center;gap:12px;padding:0 18px;height:62px;border-bottom:1px solid var(--line)}",
    ".lk-f-in svg{color:var(--accent);flex:none}",
    ".lk-f-in input{flex:1;border:0;outline:0;font:inherit;font-size:19px;background:transparent;color:var(--ink);min-width:0}",
    ".lk-f-in kbd,.lk-f-foot kbd{font:inherit;font-size:11.5px;border:1px solid var(--line-strong);border-radius:5px;padding:1px 6px;color:var(--ink-2)}",
    ".lk-f-res{padding:6px;overflow:auto;max-height:calc(100vh - 220px)}",
    ".lk-f-empty{padding:18px 14px;margin:0;color:var(--ink-2);font-size:14.5px}",
    ".lk-f-item{border-radius:12px}.lk-f-item.on{background:var(--accent-soft,#E3F1EE)}",
    ".lk-f-main{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;padding:10px 12px;width:100%;box-sizing:border-box}",
    ".lk-f-main:focus-visible{outline:2px solid var(--accent);border-radius:12px}",
    ".lk-f-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
    ".lk-f-name{font-size:15.5px;font-weight:600}.lk-f-sub{font-size:12.5px;color:var(--ink-2)}",
    ".lk-f-key{font-size:12px;font-weight:600;color:var(--accent)}",
    ".lk-f-acts{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 12px 12px 58px}",
    ".lk-f-lbl{font-size:12.5px;font-weight:600;color:var(--ink-2);margin-right:2px}",
    ".lk-f-m{width:40px;height:40px;border-radius:9px;border:1px solid var(--line-strong);background:var(--panel);font:inherit;font-weight:700;font-size:15px;color:var(--ink-2);cursor:pointer}",
    ".lk-f-m.v1[aria-pressed=true]{background:var(--s1);border-color:var(--s1);color:#fff}.lk-f-m.v2[aria-pressed=true]{background:var(--s2);border-color:var(--s2);color:#fff}",
    ".lk-f-m.v3[aria-pressed=true]{background:var(--s3);border-color:var(--s3);color:#fff}.lk-f-m.v4[aria-pressed=true]{background:var(--s4);border-color:var(--s4);color:#fff}",
    ".lk-f-sep{width:1px;height:22px;background:var(--line-strong);margin:0 4px}",
    ".lk-f-foot{display:flex;flex-wrap:wrap;gap:6px 16px;padding:9px 18px;border-top:1px solid var(--line);font-size:12px;color:var(--ink-2);background:var(--paper)}",
    "@media (max-width:760px){",
    "  .lk-prog{margin-left:0;flex-basis:100%;order:5}",
    "  .lk-tools{padding:4px 12px 10px}.lk-search{flex:1 1 100%}.lk-view{margin-left:0}",
    "  .lk-chips{flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -12px;padding:0 12px}.lk-chips button{flex:none}",
    "  .lk-hint{flex-basis:100%}",
    "  .entryrow .lk-av{order:0}",
    "  .lk-grid-lay{flex-direction:column}.lk-grid-side{flex:none;width:100%}",
    "  .lk-grid-scroll{max-height:none}",
    "  .lk-findbtn .lk-findtxt,.lk-findbtn kbd{display:none}",
    "  #lk-find{margin-top:12px}",
    "  .lk-f-acts{padding-left:12px}",
    "}",
    "@media print{.lk-tools,.lk-findbtn,.lk-pen,.lk-one{display:none !important}#rosterlist{display:block !important}}"
  ].join(" ");
  document.head.appendChild(css);

  /* the Class grid tab, after Students */
  const tabs = document.querySelector("nav.tabs");
  const after = tabs && tabs.querySelector('button[data-tab="students"]');
  if (tabs && !tabs.querySelector('button[data-tab="grid"]')) {
    const b = document.createElement("button");
    b.setAttribute("role", "tab"); b.dataset.tab = "grid"; b.setAttribute("aria-selected", "false"); b.textContent = "Class grid";
    if (after) after.after(b); else tabs.appendChild(b);
    /* the same as the shell's own tab handler (gb-core.js), which bound only the buttons it found */
    b.addEventListener("click", () => {
      UI.tab = "grid";
      document.querySelectorAll("nav.tabs button").forEach(x => x.setAttribute("aria-selected", x === b ? "true" : "false"));
      document.querySelectorAll("section.panel").forEach(p => p.hidden = p.id !== "panel-grid");
      render();
    });
    const sec = document.createElement("section");
    sec.className = "panel"; sec.id = "panel-grid"; sec.hidden = true;
    const ref = document.getElementById("panel-students");
    if (ref) ref.after(sec); else document.querySelector("main").appendChild(sec);
  }

  /* Find a student: a button in the header and the dialog */
  const flag = document.getElementById("subjswitch");
  if (flag && !document.querySelector(".lk-findbtn")) {
    flag.insertAdjacentHTML("beforebegin", '<button type="button" class="lk-findbtn" aria-label="Find a student" title="Find a student ( / )">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
      '<span class="lk-findtxt">Find a student</span><kbd>/</kbd></button>');
    document.querySelector(".lk-findbtn").onclick = lookFindOpen;
  }
  document.body.insertAdjacentHTML("beforeend",
    '<dialog id="lk-find" aria-label="Find a student">' +
      '<label class="lk-f-in"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
        '<span class="sr">Student name</span><input type="search" id="lk-fq" autocomplete="off" spellcheck="false" placeholder="Find a student" role="combobox" aria-expanded="true" aria-controls="lk-f-list"><kbd>Esc</kbd></label>' +
      '<div class="lk-f-res" id="lk-f-list" role="listbox" aria-label="Matches"></div>' +
      '<div class="lk-f-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open their page</span><span><kbd>1</kbd>–<kbd>4</kbd> mark them on the assignment open in Enter marks</span></div>' +
    "</dialog>");
  const d = document.getElementById("lk-find");
  const fq = document.getElementById("lk-fq");
  fq.addEventListener("input", () => { UI.look.findI = 0; lookFindPaint(); });
  fq.addEventListener("keydown", e => {
    const n = (UI.look.findRes || []).length;
    if (e.key === "ArrowDown" && n) { e.preventDefault(); UI.look.findI = (UI.look.findI + 1) % n; lookFindPaint(); }
    else if (e.key === "ArrowUp" && n) { e.preventDefault(); UI.look.findI = (UI.look.findI - 1 + n) % n; lookFindPaint(); }
    else if (e.key === "Enter" && n) { e.preventDefault(); lookFindAct("open"); }
    else if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      if (!n) return;
      if (!UI.enterStd) { toast("Open an assignment in Enter marks first"); return; }
      lookFindAct("mark", Number(e.key));
    }
  });
  d.addEventListener("click", e => { if (e.target === d) lookFindClose(); });   /* a tap on the backdrop */
  document.addEventListener("keydown", e => {
    if (d.open) return;
    if ((e.key === "/" && !lookTyping() && !e.metaKey && !e.ctrlKey && !e.altKey) ||
        (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey)) {
      e.preventDefault(); lookFindOpen();
    }
  });

  /* hook into the shell: Enter marks gets its extras after each render, and
     render() knows the new tab */
  const innerEnter = renderEnter;
  renderEnter = function () {
    innerEnter.apply(this, arguments);
    try { lookEnhanceEnter(); } catch (e) { console.warn("gb-look", e); }
  };
  const innerRender = render;
  render = function () {
    innerRender.apply(this, arguments);
    if (UI.tab === "grid") { try { renderGrid(); } catch (e) { console.warn("gb-look grid", e); } }
  };
})();
