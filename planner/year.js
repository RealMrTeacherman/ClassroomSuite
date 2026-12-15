/* The Year tab (v169).
   Every subject with units (Reveal Math, Benchmark Reading, or any subject
   stepped by units) laid against this year's calendar:
   - a strip of the school weeks, one row per subject, showing which unit
     was taught each week and, from today on, where the current pace puts
     each unit;
   - for Reveal and Benchmark, a slim row under it with where the guide
     itself would be on this calendar, so ahead and behind show at a glance;
   - a few plain sentences per subject ("At this pace Unit 5 ends after
     Winter Break, on Thu 1/7"), and a table of every unit;
   - the closures and assessment windows still ahead.
   The pace is the guide's own day budget for each unit (Reveal's "Time for
   Unit", flex days included; Benchmark's three weeks), counted forward from
   the next lesson over the school days that have the subject's block.
   Nothing here is stored: it is all worked out from the days and the
   calendar each time the tab is drawn.
   This is a classic script that runs after the planner's own: it uses the
   planner's globals (S, DAYS, YEAR, key, parseKey, dayStatus, suggest...)
   and replaces its placeholder renderYear. */
(function () {
  'use strict';
  const RP = () => window.RevealPacing, BS = () => window.BenchmarkScope;
  const DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nice = k => { const d = parseKey(k); return `${DOW3[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  function scheduled(sb, d) {
    const t = S.templates[d.getDay()] || [];
    return !t.length || t.some(b => b && b.s === sb.id);
  }
  /* the school days this year that have the subject's block */
  function subjDays(sb) {
    const out = [];
    let d = parseKey(YEAR.first);
    for (let i = 0; i < 420 && key(d) <= YEAR.last; i++) {
      if (dayStatus(d).school && scheduled(sb, d)) out.push(key(d));
      d = addDays(d, 1);
    }
    return out;
  }

  /* What the subject's units look like: their day budgets, and how many
     days of the current unit are left from a position. */
  function guideFor(sb) {
    const unitOf = p => Number(p && p.unit) || null;
    if (RP() && RP().on(sb)) {
      const R = RP();
      return {
        name: 'Reveal Math pacing guide', guided: true,
        units: R.UNITS.map(u => ({ u: u.u, title: u.title, days: Math.round(u.total) })),
        unitOf: p => { const s = R.find(p); return s ? s.u : unitOf(p); },
        isStart: p => { const s = R.find(p); return !!s && s.inUnit === 0; },
        idx: p => { const s = R.find(p); return s ? s.i : -1; },
        left: p => { const s = R.find(p), U = s && R.unit(s.u); return U ? Math.max(1, Math.round(U.total - s.inUnit)) : 1; }
      };
    }
    const dpw = sb.daysPerWeek || 5, wpu = sb.weeksPerUnit || 3;
    if (sb.schema === 'uwd') {
      const bm = !!(BS() && BS().on(sb));
      return {
        name: bm ? 'Benchmark Advance scope and sequence' : '', guided: bm,
        units: bm ? BS().UNITS.map(u => ({ u: u.u, title: u.title, days: (u.weeks ? u.weeks.length : wpu) * dpw })) : null,
        per: wpu * dpw, unitOf, isStart: p => (p.week || 1) === 1 && (p.day || 1) === 1,
        idx: p => (((p.unit || 1) - 1) * wpu + ((p.week || 1) - 1)) * dpw + ((p.day || 1) - 1),
        left: p => Math.max(1, (wpu - (p.week || 1)) * dpw + (dpw - (p.day || 1) + 1))
      };
    }
    if (sb.schema === 'ul') {
      const n = sb.lessonsPerUnit || 10;
      return { name: '', guided: false, units: null, per: n, unitOf, isStart: p => (p.lesson || 1) <= 1, idx: p => ((p.unit || 1) - 1) * n + (p.lesson || 1), left: p => Math.max(1, n - (p.lesson || 1) + 1) };
    }
    return null;
  }
  const unitAt = (g, u) => g.units ? (g.units.find(x => x.u === u) || null) : (u >= 1 ? { u, title: '', days: g.per } : null);

  /* Everything the tab shows for one subject. */
  function study(sb) {
    const g = guideFor(sb);
    if (!g) return null;
    const days = subjDays(sb);
    const today = key(new Date());
    /* from where: today, or the next day if today is saved */
    let start = today < YEAR.first ? YEAR.first : today;
    if (DAYS[start] && DAYS[start].saved) start = key(addDays(parseKey(start), 1));
    /* what was taught: per unit, and per day. Only days before that: a
       saved day still ahead is a plan, not a lesson taught. */
    const act = {}, taughtOn = {};
    Object.keys(DAYS).sort().forEach(k => {
      if (!inYear(k) || k >= start) return;
      const r = DAYS[k];
      if (!r || !r.saved || r.noSchool || !r.entries) return;
      const e = r.entries[sb.id];
      if (!e || !e.taught || !e.pos) return;
      const u = g.unitOf(e.pos);
      if (!u) return;
      taughtOn[k] = u;
      const o = act[u] = act[u] || { from: k, to: k, n: 0 };
      o.to = k; o.n++;
    });
    const pos = suggest(sb, start);
    const cu = g.unitOf(pos) || 1;
    /* Your start points: a day still ahead, saved or a draft, that you set
       to the first day of a later unit ("Unit 6 starts 2/1"). The pace
       follows them: a unit that runs out before the next start point
       leaves spare days; one that has not finished by then is cut short. */
    /* A day already planned ahead (saved, or a draft) counts as planned:
       the subject skipped there is a day without it. One left at a lesson
       earlier than the next one up ("backs") is listed, since the planner
       will put the subject back there on that day. */
    const anchors = {}, skipOn = {}, backs = [];
    const here = g.idx(pos);
    let lastU = cu;
    days.filter(k => k >= start).forEach(k => {
      const r = (DAYS[k] && DAYS[k].saved) ? DAYS[k] : PENDING[k];
      const e = r && !r.noSchool && r.entries && r.entries[sb.id];
      if (!e) return;
      if (!e.taught) { skipOn[k] = 1; return; }
      if (!e.pos || autoAhead(e, k)) return;   /* the planner's fill-in, not a plan */
      if (g.idx(e.pos) >= 0 && g.idx(e.pos) < here) { backs.push({ k, pos: e.pos, saved: !!(DAYS[k] && DAYS[k].saved) }); return; }
      if (!g.isStart(e.pos)) return;
      const u = g.unitOf(e.pos);
      if (!u || u <= lastU || !unitAt(g, u)) return;
      anchors[k] = { u, pos: e.pos, saved: !!(DAYS[k] && DAYS[k].saved) };
      lastU = u;
    });
    const fut = days.filter(k => k >= start && !skipOn[k]);
    const planOn = {}, gaps = [];
    let u = cu, rem = g.left(pos), spare = 0, ended = null;
    const nextAnchorU = i => { for (let j = i; j < fut.length; j++) if (anchors[fut[j]]) return anchors[fut[j]].u; return null; };
    for (let i = 0; i < fut.length; i++) {
      const k = fut[i], A = anchors[k];
      if (A) {
        if (spare) gaps.push({ k, u: A.u, kind: 'spare', n: spare, of: ended });
        else if (u < A.u && rem > 0) gaps.push({ k, u: A.u, kind: 'cut', n: rem, of: u, skipped: A.u - u - 1 });
        u = A.u; rem = g.left(A.pos); spare = 0;
      }
      if (u === 'spare' || (rem <= 0 && nextAnchorU(i) === u + 1)) { if (u !== 'spare') { ended = u; u = 'spare'; } planOn[k] = 'spare'; spare++; continue; }
      if (rem <= 0) { u = u + 1; const ud = unitAt(g, u); if (!ud) { planOn[k] = 'done'; continue; } rem = ud.days; }
      planOn[k] = u; rem--;
    }
    /* each unit's projected days; units the year cannot fit, and how short */
    const proj = {};
    fut.forEach(k => { const x = planOn[k]; if (typeof x !== 'number') return; const o = proj[x] = proj[x] || { from: k, to: k, short: false, need: 0 }; o.to = k; });
    if (typeof u === 'number') {
      let need = Math.max(0, rem);
      if (proj[u] && rem > 0) proj[u].short = true;
      for (let v = u + 1; g.units && unitAt(g, v); v++) { need += unitAt(g, v).days; proj[v] = { from: null, to: null, short: true, need: 0 }; }
      if (g.units) { const lastV = g.units[g.units.length - 1].u; if (proj[lastV]) proj[lastV].need = need; }
    }
    Object.keys(anchors).forEach(k => { const a = anchors[k]; if (proj[a.u]) proj[a.u].anchor = k; });
    /* where the guide itself puts each unit on this calendar */
    let expect = null, expectOn = {};
    if (g.guided) {
      expect = {};
      let c = 0;
      g.units.forEach(ud => {
        expect[ud.u] = { from: days[c] || null, to: days[Math.min(c + ud.days, days.length) - 1] || null, short: c + ud.days > days.length };
        for (let j = c; j < Math.min(c + ud.days, days.length); j++) expectOn[days[j]] = ud.u;
        c += ud.days;
      });
    }
    /* ahead or behind: guide days covered so far, against days gone by */
    let delta = null;
    if (g.guided) {
      const gone = days.filter(k => k < start).length;
      let at = 0;
      g.units.forEach(ud => { if (ud.u < cu) at += ud.days; });
      const cur = unitAt(g, cu);
      if (cur) at += Math.max(0, cur.days - g.left(pos));
      delta = at - gone;
    }
    return { sb, g, days, act, taughtOn, proj, planOn, expect, expectOn, cu, pos, start, delta, today, anchors, gaps, backs };
  }

  /* the breaks worth naming: runs of three or more closed weekdays */
  function breaks() {
    return closureGroups().filter(c => c.kind === 'closed' && (c.keys.length >= 3 || /break/i.test(c.label)));
  }

  function sentences(st) {
    const { sb, g, proj, cu, act } = st;
    const out = [];
    const cur = unitAt(g, cu), p = proj[cu];
    const title = cur && cur.title ? ` (${cur.title})` : '';
    const used = act[cu] ? act[cu].n : 0;
    if (p && p.to) {
      const over = used - (cur ? cur.days : 0);
      out.push(`Now in Unit ${cu}${title}: ${plural(used, 'day')} taught of the ${cur ? cur.days : '?'} the ${g.guided ? 'guide gives it' : 'unit has'}` +
        (over > 0 ? `, ${over} over` : '') + `. At this pace it ends ${nice(p.to)}.`);
    } else if (Object.keys(st.anchors || {}).length) {
      out.push(`Now in Unit ${cu}${title}: ${plural(used, 'day')} taught of the ${cur ? cur.days : '?'} the ${g.guided ? 'guide gives it' : 'unit has'}.`);
    } else {
      out.push(`Now in Unit ${cu}${title}. There are no ${sb.name} days left on this year's calendar.`);
    }
    /* your start points, and what they do to the units before them */
    const ak = Object.keys(st.anchors || {}).sort();
    if (ak.length) out.push(`Your start points: ${ak.map(k => `Unit ${st.anchors[k].u} on ${nice(k)}`).join(', ')}.`);
    (st.gaps || []).forEach(x => {
      if (x.kind === 'spare') out.push(`Unit ${x.of} finishes at the guide's pace with ${plural(x.n, 'spare day')} before Unit ${x.u} starts ${nice(x.k)}.`);
      else out.push(`Unit ${x.of} is cut short: ${x.n} of its ${x.n === 1 ? 'days is' : 'days are'} still left when Unit ${x.u} starts ${nice(x.k)}` +
        (x.skipped ? `, and ${x.skipped === 1 ? `Unit ${x.of + 1} is` : `Units ${x.of + 1}–${x.u - 1} are`} skipped.` : '.'));
    });
    if ((st.backs || []).length) out.push(`Planned ahead at an earlier lesson: ${st.backs.map(b => `${nice(b.k)} (${fmt(sb, b.pos)}${b.saved ? '' : ', a draft'})`).join(', ')}. ` +
      `On ${st.backs.length === 1 ? 'that day' : 'those days'} the planner will put ${sb.name} back there; change ${st.backs.length === 1 ? 'it' : 'them'} on the Week tab or on the day.`);
    /* the next break */
    const brk = breaks().find(b => b.start >= st.start);
    if (brk) {
      const spans = Object.keys(proj).map(Number).find(u => proj[u].from && proj[u].to && proj[u].from < brk.start && proj[u].to > brk.end);
      if (spans) out.push(`At this pace Unit ${spans} ends after ${brk.label}, on ${nice(proj[spans].to)}.`);
      else {
        const before = Object.keys(proj).map(Number).filter(u => proj[u].to && proj[u].to < brk.start).pop();
        if (before) out.push(`Unit ${before} wraps up ${nice(proj[before].to)}, before ${brk.label}.`);
      }
    }
    /* the end of the year */
    if (g.units) {
      const last = g.units[g.units.length - 1].u;
      const firstShort = Object.keys(proj).map(Number).find(u => proj[u].short);
      if (firstShort) {
        const need = proj[last] ? proj[last].need : 0;
        out.push(firstShort === last
          ? `At this pace Unit ${last} runs past the last day of school, ${plural(need, `${sb.name} day`)} short.`
          : `At this pace Units ${firstShort}–${last} don't fit before the last day: ${plural(need, `${sb.name} day`)} short.`);
      } else if (proj[last] && proj[last].to) {
        const spare = st.days.filter(k => k > proj[last].to).length;
        out.push(`Unit ${last}, the last, finishes ${nice(proj[last].to)}` + (spare ? `, with ${plural(spare, `${sb.name} day`)} to spare.` : ', on the last day.'));
      }
    } else {
      const lastU = Object.keys(proj).map(Number).pop();
      if (lastU) out.push(`By the last day of school, at one ${sb.schema === 'uwd' ? 'day' : 'lesson'} a day, you reach Unit ${lastU}.`);
    }
    if (st.delta != null) {
      const d = st.delta;
      out.push(d === 0 ? 'You are right where the guide would be on this calendar.'
        : d > 0 ? `You are ${plural(d, 'day')} ahead of the guide on this calendar.`
        : `You are ${plural(-d, 'day')} behind the guide on this calendar.`);
    }
    return out;
  }

  /* ---------- the strip ---------- */
  function weeks() {
    const out = [];
    let m = parseKey(YEAR.first);
    m = addDays(m, -((m.getDay() + 6) % 7));
    for (let i = 0; i < 60 && key(m) <= YEAR.last; i++) {
      const ks = [0, 1, 2, 3, 4].map(n => key(addDays(m, n)));
      out.push({ mon: m, ks });
      m = addDays(m, 7);
    }
    return out;
  }
  function stripHTML(list) {
    const W = weeks(), today = key(new Date());
    const now = W.findIndex(w => w.ks[0] <= today && today <= key(addDays(w.mon, 6)));
    const col = i => i + 2;
    let h = '', row = 1;
    /* months */
    let lastM = -1;
    W.forEach((w, i) => {
      const d = w.ks.map(parseKey).find(x => key(x) >= YEAR.first) || w.mon;
      if (d.getMonth() !== lastM) { lastM = d.getMonth(); h += `<div class="ymon" style="grid-row:${row};grid-column:${col(i)}">${MON3[lastM]}</div>`; }
    });
    row++;
    /* closures and events */
    h += `<div class="ylab ysmall" style="grid-row:${row}">Calendar</div>`;
    W.forEach((w, i) => {
      const inside = w.ks.filter(k => k >= YEAR.first && k <= YEAR.last);
      const closed = inside.filter(k => YEAR.closed[k]);
      const ev = [];
      (YEAR.events || []).forEach(e => { if (w.ks.some(k => e.from <= k && (e.to || e.from) >= k)) ev.push(e.label); });
      const names = [...new Set(closed.map(k => YEAR.closed[k]))];
      const all = inside.length && closed.length === inside.length;
      const tip = [names.length ? `${names.join(', ')}${all ? '' : ` (${plural(closed.length, 'day')})`}` : '', ev.join(', ')].filter(Boolean).join(' · ');
      const cls = all ? 'yoff' : closed.length ? 'ypart' : '';
      h += `<div class="ycal ${cls}${i === now ? ' ynow' : ''}" style="grid-row:${row};grid-column:${col(i)}"${tip ? ` title="Week of ${shortDate(w.ks[0])}: ${esc(tip)}"` : ''}>${ev.length ? '<i class="yev" aria-hidden="true"></i>' : ''}</div>`;
    });
    row++;
    list.forEach(st => {
      const { sb } = st;
      h += `<div class="ylab" style="grid-row:${row};--c:${esc(sb.color)}"><span class="dot"></span><a href="#yr-${esc(sb.id)}">${esc(sb.name)}</a></div>`;
      let prev = null;
      W.forEach((w, i) => {
        const done = w.ks.map(k => st.taughtOn[k]).filter(Boolean);
        const plan = w.ks.map(k => st.planOn[k]).filter(x => typeof x === 'number');
        const spareN = w.ks.filter(k => st.planOn[k] === 'spare').length;
        const anc = w.ks.find(k => st.anchors && st.anchors[k]);
        const u = done.length ? done[done.length - 1] : plan.length ? plan[0] : null;
        const off = w.ks.every(k => k < YEAR.first || k > YEAR.last || YEAR.closed[k]);
        const kind = done.length ? 'ydone' : plan.length ? 'yplan' : spareN ? 'yspare' : off ? 'yoff' : 'yempty';
        const lab = u && u !== prev ? u : '';
        if (u) prev = u;
        let tip = u ? `Week of ${shortDate(w.ks[0])}: Unit ${u}${done.length ? ' (taught)' : ' (at this pace)'}` : spareN ? `Week of ${shortDate(w.ks[0])}: ${plural(spareN, 'spare day')} before your next start point` : '';
        if (anc) tip += ` · your start point: Unit ${st.anchors[anc].u} on ${nice(anc)}`;
        h += `<div class="ycell ${kind}${u ? (u % 2 ? ' yodd' : ' yeven') : ''}${anc ? ' yanchor' : ''}${i === now ? ' ynow' : ''}" style="grid-row:${row};grid-column:${col(i)};--c:${esc(sb.color)}"${tip ? ` title="${esc(tip)}"` : ''}>${lab}</div>`;
      });
      row++;
      if (st.expect) {
        h += `<div class="ylab ysmall" style="grid-row:${row}">The guide</div>`;
        let pv = null;
        W.forEach((w, i) => {
          const us = w.ks.map(k => st.expectOn[k]).filter(Boolean);
          const u = us.length ? us[0] : null;
          const lab = u && u !== pv ? u : '';
          if (u) pv = u;
          h += `<div class="yguide${u ? (u % 2 ? ' yodd' : ' yeven') : ''}${i === now ? ' ynow' : ''}" style="grid-row:${row};grid-column:${col(i)}"${u ? ` title="Week of ${shortDate(w.ks[0])}: the guide has Unit ${u}"` : ''}>${lab}</div>`;
        });
        row++;
      }
    });
    return `<div class="ystripwrap"><div class="ystrip" style="grid-template-columns:118px repeat(${W.length},minmax(17px,1fr));min-width:${118 + W.length * 19}px">${h}</div></div>` +
      `<div class="ykey"><span><i class="k ycell ydone yodd"></i>Taught</span><span><i class="k ycell yplan yodd"></i>At this pace</span>` +
      `<span><i class="k yguide yodd"></i>Where the guide would be</span><span><i class="k ycell yplan yodd yanchor"></i>Your start point</span><span><i class="k ycell yspare"></i>Spare days</span><span><i class="k yoff"></i>Closed</span><span><i class="k yev2"></i>Assessment or event</span></div>`;
  }

  function range(r) {
    if (!r || !r.from) return '<span class="ymuted">not this year</span>';
    return `${shortDate(r.from)}–${shortDate(r.to)}${r.short ? ' <span class="ywarn">runs out</span>' : ''}`;
  }
  function tableHTML(st) {
    const { g, act, proj, expect, cu } = st;
    const us = g.units ? g.units.map(x => x.u) : [...new Set(Object.keys(act).map(Number).concat(Object.keys(proj).map(Number)))].sort((a, b) => a - b);
    const brks = breaks();
    const rows = us.map(u => {
      const ud = unitAt(g, u), p = proj[u], a = act[u];
      const sp = p && p.from && p.to ? brks.filter(b => b.start > p.from && b.end < p.to).map(b => b.label) : [];
      return `<tr${u === cu ? ' class="yhere"' : ''}><td><b>${u}</b>${ud && ud.title ? ` ${esc(ud.title)}` : ''}</td>` +
        `<td class="rv-num">${ud ? ud.days : ''}</td>` +
        (expect ? `<td>${range(expect[u])}</td>` : '') +
        `<td>${a ? `${shortDate(a.from)}–${shortDate(a.to)} · ${plural(a.n, 'day')}` : '—'}</td>` +
        `<td>${u < cu ? '—' : range(p)}${p && p.anchor ? `<div class="ymuted">your start point, ${esc(nice(p.anchor))}</div>` : ''}${sp.length ? `<div class="ymuted">spans ${esc([...new Set(sp)].join(', '))}</div>` : ''}</td></tr>`;
    }).join('');
    return `<div class="rv-tablewrap"><table class="rv-table ytable"><thead><tr><th>Unit</th><th class="rv-num">Days</th>` +
      (expect ? '<th>The guide, on this calendar</th>' : '') + `<th>Taught</th><th>At this pace</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function aheadHTML() {
    const today = key(new Date());
    const items = [];
    closureGroups().filter(c => c.end >= today).forEach(c => items.push({ from: c.start, to: c.end, label: c.label, kind: c.kind === 'early' ? 'Early release' : 'No school' }));
    (YEAR.events || []).filter(e => (e.to || e.from) >= today).forEach(e => items.push({ from: e.from, to: e.to || e.from, label: e.label, kind: 'Assessment / event' }));
    items.sort((a, b) => a.from.localeCompare(b.from));
    if (!items.length) return '';
    return `<section class="panel yahead"><h2>Dates to plan around</h2><ul>` +
      items.slice(0, 24).map(x => `<li><span class="ydate">${esc(rangeLabel(x.from, x.to))}</span> ${esc(x.label)} <span class="ymuted">${esc(x.kind)}</span></li>`).join('') +
      `</ul>${(YEAR.events || []).length ? '' : '<p class="hint">Add assessment windows (iReady, ORF checks) in Settings → School year to see them here and on the days they fall on.</p>'}</section>`;
  }

  function renderYear() {
    const list = S.subjects.filter(sb => sb.on && (sb.schema === 'ul' || sb.schema === 'uwd')).map(study).filter(Boolean);
    const left = (() => { let n = 0, d = new Date(); const t = key(d) < YEAR.first ? parseKey(YEAR.first) : d;
      for (let x = new Date(t), i = 0; i < 400 && key(x) <= YEAR.last; i++, x = addDays(x, 1)) if (dayStatus(x).school) n++; return n; })();
    let h = `<section class="panel yhead"><h2>The year${YEAR.label ? ` · ${esc(YEAR.label)}` : ''}</h2>` +
      `<p class="hint">${shortDate(YEAR.first)} to ${shortDate(YEAR.last)} · ${plural(left, 'school day')} left. ` +
      `Each unit gets the days its guide gives it, counted forward from your next lesson on the days that have its block.</p>`;
    h += list.length ? stripHTML(list) : '<p class="hint">No subject is stepped by units, so there is nothing to pace. Subjects are in Settings.</p>';
    h += '</section>';
    list.forEach(st => {
      const s = sentences(st);
      h += `<section class="panel ysub" id="yr-${esc(st.sb.id)}" style="--c:${esc(st.sb.color)}">` +
        `<h2><span class="dot"></span>${esc(st.sb.name)}${st.g.name ? ` <span class="ymuted">· ${esc(st.g.name)}</span>` : ''}</h2>` +
        `<ul class="ysay">${s.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
        `<details class="ydet"><summary>Every unit</summary>${tableHTML(st)}</details></section>`;
    });
    h += aheadHTML();
    main.innerHTML = h;
    /* on a narrow screen the strip scrolls: start it at this week */
    const wrap = main.querySelector('.ystripwrap'), now = wrap && wrap.querySelector('.ycell.ynow');
    if (wrap && now && wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = Math.max(0, now.offsetLeft - 118 - wrap.clientWidth / 3);
  }
  window.renderYear = renderYear;
  /* "The year" on a lesson card goes to this subject's part of the tab */
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-goyear]');
    if (!b) return;
    stashDraft(); view = 'year'; render();
    const el = document.getElementById('yr-' + b.dataset.goyear);
    if (el) el.scrollIntoView({ block: 'start' });
  });
  if (typeof view !== 'undefined' && view === 'year') render();
})();
