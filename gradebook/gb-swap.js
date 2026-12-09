/* gradebook/gb-swap.js — v166: a child leaves the class and another joins in their place.
   One of the gradebook's scripts, loaded in order by index.html as classic
   scripts sharing one global scope; see HANDOFF "The gradebook's files".

   Setup → Roster → Swap on a child's row. The child who left is taken off
   the roster but not erased: they and everything recorded for them (marks,
   iReady, readings, work not turned in, marks set by hand) move to
   S.departed, listed on Setup under "Left the class", where they can be
   brought back or deleted for good. The new child goes on the roster, and,
   unless the box is unticked, takes the old one's spot on the math board
   and in every unit's reading groups (the boards keep children by gradebook
   id, so the spot is handed from one id to the other).

   Leaving the name boxes empty moves the child to "Left the class" with no
   one new in their place.

   On the ORF tool's roster a child who left is kept, with their checks, and
   flagged `left`, so the Assess picker and "who still needs to read" pass
   them by (pushRosterToOrf in gb-fluency.js). Bringing them back clears it.

   Each S.departed record: { id, first, last, sid, eld, aka, left (date),
   replacedBy (id or null), kept: { scores, iready, orf, missing, overrides } }.
   ============================================================ */
const SWAP_MATH_KEY = "suite:groups:v1";
const SWAP_READ_KEY = "suite:readgroups:v1";

function departedList() { return Array.isArray(S.departed) ? S.departed : (S.departed = []); }

/* take a child off the roster, keeping them and their records */
function archiveStudent(id, replacedBy) {
  const st = S.students.find(s => s.id === id);
  if (!st) return null;
  const kept = {
    scores: S.scores.filter(x => x.sid === id),
    iready: S.iready.filter(x => x.sid === id),
    orf: S.orf.filter(x => x.sid === id),
    missing: S.missing.filter(x => x.sid === id),
    overrides: {}
  };
  S.scores = S.scores.filter(x => x.sid !== id);
  S.iready = S.iready.filter(x => x.sid !== id);
  S.orf = S.orf.filter(x => x.sid !== id);
  S.missing = S.missing.filter(x => x.sid !== id);
  Object.keys(S.overrides).forEach(k => {
    if (k.split("|")[1] !== id) return;
    kept.overrides[k] = S.overrides[k]; delete S.overrides[k];
  });
  /* skill-group pins and group-goal places follow the child's own marks */
  Object.keys(S.groupPins).forEach(k => { delete S.groupPins[k][id]; });
  if (S.ggPlace) delete S.ggPlace[id];
  S.students = S.students.filter(s => s.id !== id);
  const rec = Object.assign({}, st, { left: todayISO(), replacedBy: replacedBy || null, kept: kept });
  departedList().push(rec);
  return rec;
}

/* hand a child's spots on the math board and the reading groups to another */
function swapBoardSpots(fromId, toId) {
  let n = 0;
  const edit = (key, fn) => {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return; }
    if (!o || typeof o !== "object") return;
    if (fn(o)) { try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) { } }
  };
  const move = place => {
    if (!place || typeof place !== "object" || place[fromId] == null) return false;
    place[toId] = place[fromId]; delete place[fromId]; n++;
    return true;
  };
  edit(SWAP_MATH_KEY, o => !!(o.math && move(o.math.place)));
  edit(SWAP_READ_KEY, o => {
    let any = false;
    Object.keys(o.units || {}).forEach(k => { if (o.units[k] && move(o.units[k].place)) any = true; });
    return any;
  });
  return n;
}

function openSwap(id) {
  const st = S.students.find(s => s.id === id);
  if (!st) return;
  closeSwap();
  const d = document.createElement("dialog");
  d.id = "swap-dlg";
  d.style.cssText = "max-width:440px;width:calc(100% - 32px);border:1px solid var(--rule);border-radius:10px;padding:18px 20px";
  d.innerHTML =
    '<form method="dialog" id="swap-form">' +
    '<h2 style="margin:0 0 4px">' + esc(fullName(st)) + " left the class</h2>" +
    '<p class="hint" style="margin:0 0 12px">' + esc(st.first || fullName(st)) + " and everything recorded for them move to " +
    "<b>Left the class</b> on this page, where they can be brought back.</p>" +
    '<div class="small" style="font-weight:640;margin-bottom:6px">Who is joining in their place?</div>' +
    '<div class="row" style="gap:8px;flex-wrap:wrap">' +
    '<input type="text" id="swap-first" placeholder="First name" aria-label="New student first name" style="flex:1;min-width:120px">' +
    '<input type="text" id="swap-last" placeholder="Last name" aria-label="New student last name" style="flex:1;min-width:120px"></div>' +
    '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">' +
    '<input type="text" id="swap-sid" placeholder="Student ID (optional)" aria-label="New student ID" style="flex:1;min-width:120px">' +
    '<label class="row small" style="gap:6px"><input type="checkbox" id="swap-eld"> ELD</label></div>' +
    '<label class="small" style="display:flex;gap:8px;margin-top:12px;align-items:flex-start"><input type="checkbox" id="swap-spots" checked style="margin-top:2px;width:auto;flex:none">' +
    "<span style=\"flex:1\">Put the new student in " + esc(st.first || fullName(st)) + "’s spot on the math board and in the reading groups</span></label>" +
    '<p class="hint" id="swap-none" style="margin:10px 0 0">Leave the names empty if no one is joining.</p>' +
    '<div class="row" style="gap:8px;margin-top:16px;justify-content:flex-end">' +
    '<button type="button" class="btn" id="swap-cancel">Cancel</button>' +
    '<button type="submit" class="btn primary" id="swap-go">Move to Left the class</button></div></form>';
  document.body.appendChild(d);
  const f = d.querySelector("#swap-first"), l = d.querySelector("#swap-last"), go = d.querySelector("#swap-go");
  const spots = d.querySelector("#swap-spots");
  const sync = () => {
    const named = !!(f.value.trim() || l.value.trim());
    go.textContent = named ? "Swap" : "Move to Left the class";
    spots.disabled = !named;
  };
  f.oninput = l.oninput = sync; sync();
  d.querySelector("#swap-cancel").onclick = closeSwap;
  d.querySelector("#swap-form").onsubmit = e => {
    e.preventDefault();
    doSwap(id, {
      first: f.value.trim(), last: l.value.trim(),
      sid: d.querySelector("#swap-sid").value.trim(),
      eld: d.querySelector("#swap-eld").checked,
      spots: spots.checked
    });
  };
  d.addEventListener("close", () => d.remove());
  if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  f.focus();
}
function closeSwap() { const d = document.getElementById("swap-dlg"); if (d) { if (d.close) d.close(); d.remove(); } }

function doSwap(oldId, n) {
  const old = S.students.find(s => s.id === oldId);
  if (!old) { closeSwap(); return; }
  const oldName = fullName(old);
  let nw = null;
  if (n.first || n.last) {
    nw = { id: uid(), first: n.first, last: n.last, sid: n.sid || "", eld: !!n.eld };
    S.students.push(nw);
  }
  archiveStudent(oldId, nw ? nw.id : null);
  const moved = nw && n.spots ? swapBoardSpots(oldId, nw.id) : 0;
  save(); closeSwap(); render();
  toast(nw
    ? fullName(nw) + " joined in place of " + oldName + (moved ? " · took their " + moved + " group spot" + (moved === 1 ? "" : "s") : "")
    : oldName + " moved to Left the class");
}

/* put a child who left back on the roster, records and all */
function restoreDeparted(id) {
  const d = departedList().find(x => x.id === id);
  if (!d) return;
  if (S.students.some(s => s.id === id)) { S.departed = departedList().filter(x => x.id !== id); save(); render(); return; }
  const k = d.kept || {};
  const back = (list, recs) => {
    const have = new Set(list.map(x => x.id));
    (recs || []).forEach(r => { if (!have.has(r.id)) list.push(r); });
  };
  back(S.scores, k.scores); back(S.iready, k.iready); back(S.orf, k.orf); back(S.missing, k.missing);
  Object.keys(k.overrides || {}).forEach(key => { if (S.overrides[key] === undefined) S.overrides[key] = k.overrides[key]; });
  const st = Object.assign({}, d);
  delete st.left; delete st.replacedBy; delete st.kept;
  S.students.push(st);
  S.departed = departedList().filter(x => x.id !== id);
  save(); render();
  toast(fullName(st) + " is back on the roster");
}
function forgetDeparted(id) {
  const d = departedList().find(x => x.id === id);
  if (!d) return;
  if (!confirm("Delete " + fullName(d) + " and all of their marks for good?\n\nThis cannot be undone. Save a backup first if you might need them.")) return;
  S.departed = departedList().filter(x => x.id !== id);
  save(); render();
  toast("Deleted");
}

function departedCardHTML() {
  const list = departedList();
  if (!list.length) return "";
  const nameOf = id => { const s = S.students.find(x => x.id === id); return s ? fullName(s) : ""; };
  const count = d => { const k = d.kept || {}; return (k.scores || []).length + (k.orf || []).length + (k.iready || []).length; };
  return '<div class="card pad"><div class="sectionhead"><h2>Left the class</h2><span class="spacer"></span><span class="hint">' +
    list.length + " student" + (list.length === 1 ? "" : "s") + "</span></div>" +
    '<p class="hint" style="margin-top:2px">Off the roster, every list and the boards, with their records kept. Bring a student back and everything returns with them.</p>' +
    '<table style="margin-top:10px"><thead><tr><th>Student</th><th>Left</th><th>Replaced by</th><th class="c">Records</th><th></th></tr></thead><tbody>' +
    list.slice().sort((a, b) => String(b.left || "").localeCompare(String(a.left || ""))).map(d =>
      "<tr><td>" + esc(fullName(d)) + "</td><td>" + esc(d.left || "") + "</td><td>" + esc(nameOf(d.replacedBy) || "—") + "</td>" +
      '<td class="c">' + count(d) + "</td>" +
      '<td class="c" style="white-space:nowrap"><button class="btn sm" onclick="restoreDeparted(\'' + d.id + '\')">Bring back</button> ' +
      '<button class="btn sm ghost danger" onclick="forgetDeparted(\'' + d.id + '\')">Delete for good</button></td></tr>').join("") +
    "</tbody></table></div>";
}
