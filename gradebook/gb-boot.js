/* gradebook/gb-boot.js — Boot: the last file, run once every other gradebook file has loaded.
   One of the gradebook's scripts, loaded in order by index.html as classic
   scripts sharing one global scope; see HANDOFF "The gradebook's files". */
/* ============================================================
   BOOT
   ============================================================ */
load();
if (S.settings.subject) UI.subject = S.settings.subject;
paintSubjSwitch();
adoptCalendar();                                            /* v88 */
setTimeout(() => { try { publishSuggestions(); } catch (e) { } }, 0);   /* v89 */
const mergeRes = autoMergeDuplicates(true);
foldIreadyRows();                                           /* v83 */
const foldedOrf = foldOrfCopies();
syncIreadyScores();
if (foldedOrf) syncOrfScores();
/* ORF marks made under the other basis (every build before v59 graded each
   check against its own season) are rebuilt once. Converges: hand-entered
   marks are never touched, and a matching basis does nothing. */
if (S.settings.orfMarksBasis !== orfMarksKey() && S.orf.length) syncOrfScores();
pushRosterToOrf(true);                                      /* v87 */
if (S.settings.orfAutoLink) {
  const pulled = syncFromOrf(true);
  if (pulled) setTimeout(() => toast("Brought in " + pulled + " new reading" + (pulled === 1 ? "" : "s") + " from your ORF tool"), 600);
}
render();
openTabFromHash();
if (mergeRes) setTimeout(() => toast((mergeRes.count
  ? "Merged " + mergeRes.count + " duplicate student" + (mergeRes.count === 1 ? "" : "s")
  : "Took the ELD tag off " + mergeRes.renamed + " name" + (mergeRes.renamed === 1 ? "" : "s")) + " — see Setup"), 300);
initAssignmentKeys();
initSync();
/* groups the board sent while the gradebook was closed; and, while it
   is open, ones sent from another tab or arriving by sync */
setTimeout(boardGroupsArrived, 400);
window.addEventListener("storage", e => {
  if (e.key === BOARD_KEY && e.storageArea === window.localStorage) boardGroupsArrived();
});
/* a reading saved or corrected in the ORF tool in another tab reaches
   the marks now rather than the next time the gradebook is opened (one
   arriving from the other computer comes through initSync's onChanged) */
window.addEventListener("storage", e => {
  if (e.key !== ORF_KEY || e.storageArea !== window.localStorage) return;
  const a = document.activeElement;
  if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
  pushRosterToOrf(true);                                    /* a restore there cannot bring an old roster back */
  if (S.settings.orfAutoLink) syncFromOrf(true);
  render();
});
initPWA();
window.addEventListener("beforeunload", save);
/* v158: speaking marks on Enter marks; loaded last, adds itself to the page */
(function () { const s = document.createElement("script"); s.src = "gb-voice.js"; document.body.appendChild(s); })();
/* v159: the calmer Enter marks, the Class grid tab and Find a student (gb-look.js).
   It arrives after the first render, so it draws the open tab again, and
   opens #grid if that is where the link pointed. */
(function () {
  const s = document.createElement("script"); s.src = "gb-look.js";
  s.onload = () => { render(); if (location.hash.split("?")[0] === "#grid") openTabFromHash(); };
  document.body.appendChild(s);
})();
/* v167: the ORF tool's student list follows the class list (gb-orfsync.js):
   a child removed comes off it, two entries for one child are folded. It
   arrives after the first render, so the roster is pushed again and the
   open tab drawn again. */
(function () {
  const s = document.createElement("script"); s.src = "gb-orfsync.js";
  s.onload = () => { if (pushRosterToOrf(true) && S.settings.orfAutoLink) syncFromOrf(true); render(); };
  document.body.appendChild(s);
})();
