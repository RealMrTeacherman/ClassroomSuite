/* The rest of the suite, on the Today page (v169).
   - Small groups: on a day whose schedule has a Math or Reading small-group
     block, that subject's card gets a folded "Today's groups" list from the
     Small Groups board: the math rotation groups (suite:groups:v1) and the
     reading groups for the Benchmark unit being taught (suite:readgroups:v1,
     falling back to the board's current unit). The boards keep gradebook
     ids, never names; names are looked up from the gradebook roster here,
     only to be shown, and nothing is written anywhere.
   - Standards: a Math or Reading lesson that teaches a standard no child
     has a mark for yet says so: "2.NBT.B.5: not yet assessed in the
     gradebook". Codes come from the guides (RevealPacing.oregon,
     BenchmarkScope.codes), which give the gradebook's own codes. Shown only
     once the gradebook has some marks, so a planner used without the
     gradebook is not told every standard is unassessed.
   Redrawn after the planner draws the day, and after + or − moves a lesson
   (which changes the card in place). */
(function () {
  'use strict';
  const RG = { orange: 'Orange', green: 'Green', yellow: 'Yellow', pink: 'Pink' };
  const DOWID = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function roster() {
    const st = read('gb2_standards_v1');
    const list = (st && Array.isArray(st.students) ? st.students : []).filter(s => s && s.id)
      .map(s => ({ id: String(s.id), first: String(s.first || '').trim(), last: String(s.last || '').trim() }));
    const n = {};
    list.forEach(s => { const k = s.first.toLowerCase(); n[k] = (n[k] || 0) + 1; });
    list.forEach(s => { s.label = s.first || s.last || '(no name)'; if (s.first && n[s.first.toLowerCase()] > 1 && s.last) s.label = `${s.first} ${s.last.charAt(0)}.`; });
    return list;
  }
  const hasGroupBlock = (sid, blocks) => blocks.some(b => b && b.s === sid && /group/i.test(b.l || ''));

  function mathGroups(people) {
    const g = read('suite:groups:v1'), m = g && g.math;
    if (!m || !Array.isArray(m.groups)) return null;
    const place = m.place || {}, guests = m.guests || {};
    const out = m.groups.map((gr, i) => {
      const names = people.filter(s => place[s.id] === i).map(s => s.label);
      Object.keys(guests).forEach(k => { if (guests[k] && guests[k].group === i) names.push(guests[k].name); });
      return { name: gr.name || `Group ${i + 1}`, where: (m.stations || [])[gr.station] || '', names: names.sort() };
    });
    return out.some(x => x.names.length) ? out : null;
  }
  function readingGroups(people, unit, d) {
    const r = read('suite:readgroups:v1');
    if (!r || !r.units) return null;
    if (r.days && r.days[DOWID[d.getDay()]] === false) return null;
    const filled = u => u && u.place && Object.keys(u.place).length;
    const u = filled(r.units['u' + unit]) ? r.units['u' + unit] : r.units[r.current];
    if (!filled(u)) return null;
    const guests = u.guests || {};
    const out = Object.keys(RG).map(c => {
      const names = people.filter(s => u.place[s.id] === c).map(s => s.label);
      Object.keys(guests).forEach(k => { if (guests[k] && guests[k].group === c) names.push(guests[k].name); });
      return { name: `${RG[c]} group`, where: (u.subs && u.subs[c]) || '', names: names.sort() };
    }).filter(x => x.names.length);
    return out.length ? out : null;
  }
  function groupsHTML(gs) {
    return `<details class="grp"><summary>Today's groups <span class="grpn">${gs.length} groups · from Small groups</span></summary>` +
      `<ul>${gs.map(g => `<li><b>${esc(g.name)}</b>${g.where ? ` <span class="grpw">${esc(g.where)}</span>` : ''}<span class="grpk">${esc(g.names.join(', '))}</span></li>`).join('')}</ul></details>`;
  }

  /* the gradebook codes a lesson teaches, and which have no mark yet */
  function codesFor(sid, pos) {
    try {
      if (sid === 'math' && window.RevealPacing && RevealPacing.on(sub('math'))) return RevealPacing.oregon(RevealPacing.find(pos)) || [];
      if (sid === 'reading' && window.BenchmarkScope && BenchmarkScope.on(sub('reading'))) return BenchmarkScope.codes(pos, 'reading') || [];
    } catch (e) { }
    return [];
  }
  function unassessed(codes) {
    const gb = read('gb2_standards_v1');
    const scores = gb && Array.isArray(gb.scores) ? gb.scores : [];
    if (!scores.length || !codes.length) return [];
    const seen = new Set(scores.filter(x => x && x.std && x.v != null && x.v !== '').map(x => x.std));
    return codes.filter(c => !seen.has(c));
  }
  function gbHTML(list) {
    return `<div class="gbn" title="No child has a mark for ${list.length === 1 ? 'this standard' : 'these standards'} in the gradebook yet">` +
      (list.length === 1 ? `<code>${esc(list[0])}</code>: not yet assessed in the gradebook`
        : `Not yet assessed in the gradebook: ${list.map(c => `<code>${esc(c)}</code>`).join(', ')}`) + '</div>';
  }

  function paint(card, sid, people, blocks, d) {
    const e = draft && draft.entries && draft.entries[sid];
    card.querySelectorAll(':scope > .grp, :scope > .gbn').forEach(x => x.remove());
    if (!e || !e.taught) return;
    const before = card.querySelector(':scope > .prov') || card.querySelector(':scope > .mats');
    const add = html => { const w = document.createElement('div'); w.innerHTML = html; card.insertBefore(w.firstChild, before); };
    const miss = unassessed(codesFor(sid, e.pos));
    if (miss.length) add(gbHTML(miss));
    if (people.length && hasGroupBlock(sid, blocks)) {
      const gs = sid === 'math' ? mathGroups(people) : readingGroups(people, Number(e.pos && e.pos.unit) || 1, d);
      if (gs) add(groupsHTML(gs));
    }
  }
  function afterToday() {
    if (view !== 'today' || !draft) return;
    const people = roster(), blocks = blocksFor(cursor);
    ['math', 'reading'].forEach(sid => {
      const ta = document.querySelector(`.sub textarea[data-note="${sid}"]`);
      const card = ta && ta.closest('.sub');
      if (card) paint(card, sid, people, blocks, cursor);
    });
  }
  window.PlannerLinks = { afterToday };
  /* + and − change the card in place */
  document.addEventListener('click', ev => {
    if (ev.target && ev.target.closest && ev.target.closest('.sub [data-step]')) setTimeout(afterToday, 0);
  });
  if (window.SuiteSync && SuiteSync.onChanged) SuiteSync.onChanged(ch => {
    if (ch.some(k => /^(gb2_standards_v1|suite:groups:v1|suite:readgroups:v1)$/.test(k))) afterToday();
  });
  afterToday();
})();
