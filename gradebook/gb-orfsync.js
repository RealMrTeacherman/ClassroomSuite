/* gradebook/gb-orfsync.js — v167: the ORF tool's student list follows the class list.
   One of the gradebook's scripts. Loaded by gb-boot.js after the first
   render (as gb-voice.js and gb-look.js are), so the functions below take
   the place of gb-fluency.js's, gb-setup.js's and gb-roster.js's copies of
   the same name from then on; gb-boot.js pushes the roster once more when it
   arrives.

   Until v166 the roster went one way, gradebook to ORF tool, and nothing
   ever came off: a child removed on Setup stayed in the ORF tool's picker,
   and a child whose name changed (two gradebook records merged into one)
   kept two ORF entries, old name and new, each with its own checks.

   Now, every time the roster is pushed:
   1. Two ORF entries for one child are folded into one. Their checks,
      goals and "done" marks move onto the kept entry, which takes the
      roster name. Kept: the oldest entry typed in the ORF tool if there is
      one, else the "gb:" one the gradebook made; the same on every computer,
      so two computers fold the same way and the sync merge agrees.
      Each moved check remembers where it came from (fromSid, foldedTo), so
      undoing the gradebook merge (Setup → Undo merge) moves them back.
   2. A child removed from the roster (Setup → Remove) comes off the ORF
      list. An entry with no checks is deleted; one with checks is kept,
      flagged `left` like a child who left the class (v166), so the picker,
      "who still needs to read", the Reading progress scorecard and the
      suggested groups pass them by, and their checks stay saved.
   3. An ORF name the gradebook cannot place on anyone (typed by hand before
      the roster existed, or a name that changed with nothing to tie the
      two together) is never guessed at. Setup → Roster lists it on the
      "ORF tool's student list" card: "Same child as" moves its checks onto
      a roster child (and saves the old name under Also called), "Not in my
      class" takes it off the list.

   Removals and merges are recorded in S.rosterGone { id: { on, to } }
   (to: the child kept in a merge, null for removed), which syncs with the
   gradebook, so another computer reads a "gb:" entry the same way.
   ============================================================ */
const ORFS_GOALS = "suite:orfgoals:v1", ORFS_DONE = "suite:orfdone:v1";
const ORFS_NL = String.fromCharCode(10);

function rosterGoneMap() {
  return S.rosterGone && typeof S.rosterGone === "object" && !Array.isArray(S.rosterGone) ? S.rosterGone : {};
}
function markRosterGone(id, to) {
  if (!S.rosterGone || typeof S.rosterGone !== "object" || Array.isArray(S.rosterGone)) S.rosterGone = {};
  S.rosterGone[id] = { on: todayISO(), to: to || null };
}
function onRoster(id) { return S.students.find(s => s.id === id) || null; }
function departedHas(id) { return (S.departed || []).some(d => d && d.id === id); }
/* the child a gradebook id now belongs to, following merges */
function rosterHeir(id) {
  const seen = {};
  let cur = id;
  while (cur && !seen[cur]) {
    seen[cur] = 1;
    const st = onRoster(cur);
    if (st) return st;
    const g = rosterGoneMap()[cur];
    cur = g && g.to;
  }
  return null;
}
function rosterRemoved(id) { const g = rosterGoneMap()[id]; return !!(g && !g.to && !onRoster(id)); }

/* which gradebook child an ORF entry is, or null. A "gb:" entry is its
   child; one merged away is the child it was merged into; one removed or
   who left the class is no one, and is never matched to another child by
   name. Otherwise the saved link, then the name (and Also called). */
function orfStudentToLocal(orfSid, db) {
  const sid = String(orfSid);
  if (/^gb:/.test(sid)) {
    const gid = sid.slice(3);
    const heir = rosterHeir(gid);
    if (heir) { S.orfLink[sid] = heir.id; return heir; }
    if (rosterGoneMap()[gid] || departedHas(gid)) return null;
  }
  const linked = S.orfLink[sid];
  if (linked) {
    const heir = rosterHeir(linked);
    if (heir) { if (heir.id !== linked) S.orfLink[sid] = heir.id; return heir; }
    if (rosterGoneMap()[linked] || departedHas(linked)) return null;
  }
  const os = ((db && db.students) || []).find(x => x && x.id === orfSid);
  if (!os) return null;
  const p = splitOrfName(os.name);
  const m = matchStudent(p.first, p.last, "");
  if (m) { S.orfLink[sid] = m.id; if (p.eld) m.eld = true; }
  return m;
}
/* why an ORF entry is off the list: "left" (left the class), "removed"
   (Remove on Setup), or null */
function orfGoneKind(o) {
  const ids = [];
  if (/^gb:/.test(String(o.id))) ids.push(String(o.id).slice(3));
  if (S.orfLink[o.id]) ids.push(S.orfLink[o.id]);
  if (ids.some(id => onRoster(id))) return null;
  if (ids.some(departedHas)) return "left";
  if (ids.some(rosterRemoved)) return "removed";
  return null;
}

/* removals and merges count too, so either is pushed at once */
function rosterSig() {
  return JSON.stringify([S.students.map(x => [x.id, x.first, x.last, !!x.eld]), (S.departed || []).map(x => x.id),
    Object.keys(rosterGoneMap()).sort()]);
}

function orfById(a, b) { return String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0; }
/* the entry kept when one child has two: the oldest typed in the ORF tool,
   else the gradebook's own. v166 and earlier dropped an empty "gb:" entry
   beside a typed one, so a computer not yet updated keeps the same one. */
function orfKeeper(st, mine) {
  const typed = mine.filter(o => !/^gb:/.test(String(o.id))).sort(orfById);
  if (typed.length) return typed[0];
  return mine.find(o => o.id === "gb:" + st.id) || mine.slice().sort(orfById)[0];
}

/* the whole tidy, on a parsed copy of the ORF tool's data. Returns how
   many things changed and the ids whose goals and done marks move
   ([from, to], to null when the entry was deleted). */
function tidyOrfRoster(db) {
  let changed = 0;
  const moved = [];
  const byChild = {};
  db.students.forEach(o => {
    if (!o || !o.id || o.demo) return;
    const st = orfStudentToLocal(o.id, db);
    if (st) (byChild[st.id] = byChild[st.id] || []).push(o);
  });
  const home = {};
  S.students.forEach(st => {
    let mine = byChild[st.id] || [];
    const want = orfRosterName(st);
    if (!mine.length) {
      const o = { id: "gb:" + st.id, name: want };
      db.students.push(o);
      S.orfLink[o.id] = st.id;
      home[st.id] = o;
      changed++;
      return;
    }
    if (mine.length > 1) {
      const keep = orfKeeper(st, mine);
      mine.forEach(o => {
        if (o === keep) return;
        db.records.forEach(r => {
          if (!r || r.studentId !== o.id) return;
          if (!r.fromSid) r.fromSid = o.id;
          r.studentId = keep.id;
          r.foldedTo = keep.id;
        });
        moved.push([o.id, keep.id]);
        S.orfLink[o.id] = st.id;
      });
      db.students = db.students.filter(o => mine.indexOf(o) < 0 || o === keep);
      mine = [keep];
      changed++;
    }
    const o = mine[0];
    home[st.id] = o;
    if (o.left) { delete o.left; changed++; }
    if (o.name !== want) {
      /* a tag typed there becomes the roster's flag before it is dropped */
      if (!st.eld && window.SuiteOrf && window.SuiteOrf.stripEld(o.name).eld) st.eld = true;
      o.name = orfRosterName(st);
      changed++;
    }
  });
  /* a gradebook merge undone: checks that came from a child who is back on
     the roster go back to them, unless moved by hand since */
  db.records.forEach(r => {
    if (!r || !r.fromSid || !/^gb:/.test(String(r.fromSid))) return;
    if (r.foldedTo && r.studentId !== r.foldedTo) { delete r.fromSid; delete r.foldedTo; changed++; return; }
    const back = onRoster(String(r.fromSid).slice(3));
    if (!back || !home[back.id] || home[back.id].id === r.studentId) return;
    r.studentId = home[back.id].id;
    delete r.fromSid; delete r.foldedTo;
    changed++;
  });
  /* off the roster: off the list, checks kept */
  db.students = db.students.filter(o => {
    if (!o || !o.id || o.demo) return true;
    const kind = orfGoneKind(o);
    if (!kind) return true;
    const has = db.records.some(r => r && r.studentId === o.id);
    if (kind === "removed" && !has) { moved.push([o.id, null]); changed++; return false; }
    if (!o.left) { o.left = true; changed++; }
    return true;
  });
  return { changed: changed, moved: moved };
}

/* goals (synced) and "done" marks (this device) are kept by ORF entry id */
function moveOrfKeyed(pairs) {
  if (!pairs.length) return;
  const edit = (key, fn) => {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return; }
    if (!o || typeof o !== "object") return;
    if (fn(o)) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) { } }
  };
  const move = map => {
    if (!map || typeof map !== "object") return false;
    let any = false;
    pairs.forEach(p => {
      if (map[p[0]] === undefined) return;
      if (p[1] && map[p[1]] === undefined) map[p[1]] = map[p[0]];
      delete map[p[0]];
      any = true;
    });
    return any;
  };
  edit(ORFS_GOALS, g => move(g.goals));
  edit(ORFS_DONE, d => {
    let any = false;
    Object.keys(d.passages || {}).forEach(k => { const e = d.passages[k]; if (e && move(e.marked)) any = true; });
    return any;
  });
}

function readOrfRaw() {
  let raw = null;
  try { raw = localStorage.getItem(ORF_KEY); } catch (e) { return { bad: true }; }
  let db = null;
  try { db = raw ? JSON.parse(raw) : null; } catch (e) { return { bad: true }; }   /* unreadable: never overwrite it */
  if (raw && !(db && Array.isArray(db.students))) return { bad: true };
  if (!db) db = { students: [], records: [], passages: [], settings: {} };
  if (!Array.isArray(db.records)) db.records = [];
  return { db: db };
}
function writeOrfDB(db, moved) {
  try { localStorage.setItem(ORF_KEY, JSON.stringify(db)); }
  catch (e) { return false; }
  moveOrfKeyed(moved || []);
  /* the links and any ELD flag found are the gradebook's: kept without
     going back through save(), which called this */
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  return true;
}

function pushRosterToOrf(force) {
  if (!S.students.length) return 0;
  const sig = rosterSig();
  if (!force && sig === rosterPushedSig) return 0;
  const got = readOrfRaw();
  if (got.bad) return 0;
  const res = tidyOrfRoster(got.db);
  rosterPushedSig = rosterSig();
  if (res.changed && !writeOrfDB(got.db, res.moved)) return 0;
  return res.changed;
}

/* the Reading progress scorecard and its sheet: off the list is off these */
function orfPeople(db) {
  return (db.students || []).filter(o => o && o.id && !o.demo && !o.left).map(o => {
    const st = orfStudentToLocal(o.id, db);
    const nm = st ? fullName(st) : (window.SuiteOrf ? window.SuiteOrf.stripEld(o.name).name : String(o.name || ""));
    return { o: o, st: st, name: nm, eld: st ? !!st.eld : (window.SuiteOrf ? window.SuiteOrf.stripEld(o.name).eld : false) };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

/* ---------- Remove and merge on Setup record what they did ---------- */
function orfChecksFor(id) {
  const got = readOrfRaw();
  if (got.bad) return 0;
  const ids = new Set(got.db.students.filter(o => o && (o.id === "gb:" + id || S.orfLink[o.id] === id)).map(o => o.id));
  return got.db.records.filter(r => r && ids.has(r.studentId)).length;
}
function removeStudent(id) {
  const st = onRoster(id);
  if (!st) return;
  const n = orfChecksFor(id);
  const msg = "Remove " + (fullName(st) || "this student") + " and all of their marks?" + ORFS_NL + ORFS_NL +
    "They also come off the ORF tool's student list." +
    (n ? " Their " + n + " reading check" + (n === 1 ? " stays" : "s stay") + " saved there." : "") + ORFS_NL + ORFS_NL +
    "If they moved to another class, Swap keeps everything and can be undone.";
  if (!confirm(msg)) return;
  S.students = S.students.filter(s => s.id !== id);
  S.scores = S.scores.filter(x => x.sid !== id);
  S.iready = S.iready.filter(x => x.sid !== id);
  Object.keys(S.groupPins).forEach(k => { delete S.groupPins[k][id]; });
  markRosterGone(id, null);
  save(); renderSetup();
  toast("Removed " + (fullName(st) || "the student") + ", here and on the ORF tool's list");
}
const gbMergeStudentsV166 = mergeStudents;
mergeStudents = function (fromId, toId) {
  const both = fromId !== toId && !!onRoster(fromId) && !!onRoster(toId);
  const res = gbMergeStudentsV166(fromId, toId);
  if (both && !onRoster(fromId)) markRosterGone(fromId, toId);
  return res;
};

/* ---------- Setup → Roster: ORF names the roster has no one for ---------- */
function orfListState() {
  const got = readOrfRaw();
  if (got.bad) return null;
  const db = got.db;
  const count = {}, last = {};
  db.records.forEach(r => {
    if (!r || !r.studentId) return;
    count[r.studentId] = (count[r.studentId] || 0) + 1;
    if (!last[r.studentId] || String(r.date) > String(last[r.studentId])) last[r.studentId] = r.date;
  });
  const real = db.students.filter(o => o && o.id && !o.demo);
  const loose = real.filter(o => !o.left && !orfStudentToLocal(o.id, db) && !orfGoneKind(o));
  /* hidden by "Not in my class" or Remove; a child who left the class is on
     the "Left the class" card instead */
  const hidden = real.filter(o => o.left && orfGoneKind(o) !== "left" && !orfStudentToLocal(o.id, db));
  return { db: db, loose: loose, hidden: hidden, count: count, last: last };
}
/* the one roster child an ORF name most likely is, or null */
function orfSuggest(o) {
  const p = splitOrfName(o.name);
  const me = { first: p.first, last: p.last, aka: [] };
  const N = window.SuiteNames;
  if (N && N.nicknamePair) {
    const hits = S.students.filter(st => N.nicknamePair(me, st));
    if (hits.length === 1) return hits[0];
  }
  const nl = normName(p.last), nf = normName(p.first);
  if (!nl) return null;
  const same = S.students.filter(st => normName(st.last) === nl);
  if (same.length === 1) return same[0];
  const init = same.filter(st => nf && normName(st.first).charAt(0) === nf.charAt(0));
  return init.length === 1 ? init[0] : null;
}
function orfDayShort(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
let orfListShowHidden = false;
function orfListCardHTML() {
  const s = orfListState();
  if (!s || (!s.loose.length && !s.hidden.length)) return "";
  const kids = sortedStudents();
  const checks = o => { const n = s.count[o.id] || 0; return n ? n + " check" + (n === 1 ? "" : "s") + (s.last[o.id] ? ", last " + esc(orfDayShort(s.last[o.id])) : "") : "No checks"; };
  let h = '<div class="card pad" id="orf-list-card"><div class="sectionhead"><h2>ORF tool’s student list</h2><span class="spacer"></span>';
  if (s.loose.length > 1) h += '<button class="btn sm ghost" onclick="orfListHideAll()">Take all ' + s.loose.length + " off</button>";
  h += "</div>";
  if (s.loose.length) {
    h += '<p class="hint" style="margin-top:2px">' + (s.loose.length === 1 ? "This name is" : "These names are") +
      " on the ORF tool’s list but not on your roster. If one is a child whose name changed, pick who they are now: their checks move onto that child. Otherwise take it off the list; any checks stay saved.</p>" +
      '<table style="margin-top:10px"><thead><tr><th>On the ORF list</th><th>Checks</th><th>Same child as</th><th></th></tr></thead><tbody>' +
      s.loose.map(o => {
        const sug = orfSuggest(o);
        const opts = '<option value="">Pick a student…</option>' + kids.map(st =>
          '<option value="' + st.id + '"' + (sug && sug.id === st.id ? " selected" : "") + ">" + esc(fullName(st)) + "</option>").join("");
        return '<tr data-orfid="' + esc(o.id) + '"><td>' + esc(String(o.name || "")) + "</td><td>" + checks(o) + "</td>" +
          '<td><select class="orf-list-pick" aria-label="Same child as" style="max-width:190px">' + opts + "</select></td>" +
          '<td class="c" style="white-space:nowrap"><button class="btn sm orf-list-merge"' + (sug ? "" : " disabled") + ">Merge</button> " +
          '<button class="btn sm ghost orf-list-hide">Not in my class</button></td></tr>';
      }).join("") + "</tbody></table>";
  } else {
    h += '<p class="hint" style="margin-top:2px">Every child on your roster is on the ORF tool’s list, and no one else.</p>';
  }
  if (s.hidden.length) {
    h += '<p class="hint" style="margin-top:10px">' + s.hidden.length + " name" + (s.hidden.length === 1 ? "" : "s") +
      " taken off the ORF list, checks kept. " +
      '<button class="btn sm ghost" onclick="orfListToggleHidden()">' + (orfListShowHidden ? "Hide" : "Show") + "</button></p>";
    if (orfListShowHidden) h += '<table style="margin-top:6px"><tbody>' + s.hidden.map(o =>
      '<tr data-orfid="' + esc(o.id) + '"><td>' + esc(String(o.name || "")) + "</td><td>" + checks(o) + "</td>" +
      '<td class="c"><button class="btn sm orf-list-unhide">Put back</button></td></tr>').join("") + "</tbody></table>";
  }
  return h + "</div>";
}
function orfListToggleHidden() { orfListShowHidden = !orfListShowHidden; renderSetup(); }
function orfListAfter() {
  if (S.settings.orfAutoLink) syncFromOrf(true);
  render();
}
function orfListMerge(orfId, stId) {
  const st = onRoster(stId);
  const s = orfListState();
  const o = s && s.db.students.find(x => x.id === orfId);
  if (!st || !o) return;
  const n = s.count[orfId] || 0;
  const p = splitOrfName(o.name);
  const nick = p.first && normName(p.first) !== normName(st.first) &&
    akaOf(st).map(normName).indexOf(normName(p.first)) < 0 ? p.first : "";
  if (!confirm((n ? n + " reading check" + (n === 1 ? "" : "s") + " for " : "") + String(o.name || "") + " go" + (n === 1 ? "es" : "") +
    " onto " + fullName(st) + ", and the ORF list keeps one entry, named " + fullName(st) + "." +
    (nick ? ORFS_NL + ORFS_NL + "“" + nick + "” is saved under Also called, so it is understood as " + st.first + " from now on." : ""))) return;
  S.orfLink[orfId] = st.id;
  if (nick) st.aka = akaOf({ aka: akaOf(st).concat([nick]) });
  save();
  pushRosterToOrf(true);
  orfListAfter();
  toast("Merged into " + fullName(st));
}
function orfListHide(ids) {
  const got = readOrfRaw();
  if (got.bad) return 0;
  const db = got.db, moved = [];
  let n = 0;
  db.students = db.students.filter(o => {
    if (!o || ids.indexOf(o.id) < 0) return true;
    n++;
    if (db.records.some(r => r && r.studentId === o.id)) { o.left = true; return true; }
    moved.push([o.id, null]);
    return false;
  });
  if (n) writeOrfDB(db, moved);
  return n;
}
function orfListHideOne(orfId) {
  if (orfListHide([orfId])) { orfListAfter(); toast("Taken off the ORF tool’s list"); }
}
function orfListHideAll() {
  const s = orfListState();
  if (!s || !s.loose.length) return;
  if (!confirm("Take " + s.loose.length + " names off the ORF tool’s list?" + ORFS_NL + ORFS_NL +
    "Any reading checks stay saved, and each can be put back from this card.")) return;
  const n = orfListHide(s.loose.map(o => o.id));
  orfListAfter();
  toast("Took " + n + " name" + (n === 1 ? "" : "s") + " off the ORF tool’s list");
}
function orfListUnhide(orfId) {
  const got = readOrfRaw();
  if (got.bad) return;
  const o = got.db.students.find(x => x && x.id === orfId);
  if (!o) return;
  delete o.left;
  /* a child removed on Setup: forget the removal, or the next push hides
     them again; they are then listed above, to merge or leave */
  const ids = [];
  if (/^gb:/.test(String(o.id))) ids.push(String(o.id).slice(3));
  if (S.orfLink[o.id]) ids.push(S.orfLink[o.id]);
  let gone = false;
  ids.forEach(id => { if (rosterRemoved(id)) { delete S.rosterGone[id]; gone = true; } });
  writeOrfDB(got.db, []);
  if (gone) save();
  orfListAfter();
  toast("Back on the ORF tool’s list");
}

/* the card goes under "Left the class", or under the roster */
const gbRenderSetupV166 = renderSetup;
renderSetup = function () {
  gbRenderSetupV166.apply(this, arguments);
  const stack = document.querySelector("#panel-setup .stack");
  if (!stack) return;
  const html = orfListCardHTML();
  if (!html) return;
  const cards = Array.prototype.slice.call(stack.children);
  const h2 = c => { const t = c.querySelector("h2"); return t ? t.textContent.trim() : ""; };
  const after = cards.find(c => h2(c) === "Left the class") || cards.find(c => h2(c) === "Roster");
  const box = document.createElement("div");
  box.innerHTML = html;
  const card = box.firstElementChild;
  if (after) after.insertAdjacentElement("afterend", card); else stack.appendChild(card);
  card.querySelectorAll("tr[data-orfid]").forEach(tr => {
    const id = tr.getAttribute("data-orfid");
    const pick = tr.querySelector(".orf-list-pick"), go = tr.querySelector(".orf-list-merge");
    if (pick && go) {
      pick.onchange = () => { go.disabled = !pick.value; };
      go.onclick = () => { if (pick.value) orfListMerge(id, pick.value); };
    }
    const hide = tr.querySelector(".orf-list-hide");
    if (hide) hide.onclick = () => orfListHideOne(id);
    const un = tr.querySelector(".orf-list-unhide");
    if (un) un.onclick = () => orfListUnhide(id);
  });
};
