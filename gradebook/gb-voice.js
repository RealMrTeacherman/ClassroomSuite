/* gradebook/gb-voice.js — Speak marks on Enter scores: "Susan 3, Marcus 4".
   Loaded last, by gb-boot.js, into the gradebook's one shared global scope;
   see HANDOFF "The gradebook's files".

   The mic button sits beside the roster's heading. While it listens, a tray
   at the foot of the screen gathers what was heard as chips. Nothing is
   written until the teacher taps Save, because a classroom is noisy and a
   misheard "Sam four" is worse than no mark at all.

   Privacy: student names and marks are spoken aloud, so by default speech is
   recognised ON THIS DEVICE only (Chrome's processLocally, a one-time
   language download). Sending audio to the browser's online service is a
   separate choice the teacher makes on a device that can't do it locally,
   kept per device in localStorage and never synced.

   Comments: "Susan 3 comment showed her work" puts "Showed her work" in
   the mark's note. A comment runs on, across pauses, until a name and a
   mark are said ("Marcus 4"), a name alone after a pause, or "next".
   "Note" starts one too, and the usual mishearings of "comment" count.

   Names: speech engines spell names their own way ("Finley", "Finlay",
   "Finn Lee" for Finnley), so names are compared by how they sound as well
   as how they're spelt, and a name split into two words is joined back up.

   Self-contained: it adds its own styles, and its button to the Enter marks
   roster after each render. */

const VOICE_CLOUD_KEY = "gb_voice_cloud";
const VOICE_LANG = "en-US";

/* what a speech engine writes for the four marks, misheard ones included */
const VOICE_NUM = {
  "1": 1, one: 1, won: 1, wan: 1,
  "2": 2, two: 2, to: 2, too: 2, tu: 2,
  "3": 3, three: 3, tree: 3, free: 3, thee: 3,
  "4": 4, four: 4, for: 4, fore: 4, fo: 4
};
/* numbers that are heard clearly but aren't marks */
const VOICE_BAD = { "0": 0, zero: 0, "5": 5, five: 5, "6": 6, six: 6, "7": 7, seven: 7, "8": 8, eight: 8, "9": 9, nine: 9, "10": 10, ten: 10 };
/* the word that starts a comment on the mark just said, as engines tend to hear it,
   and "note" for anyone who finds that easier to have heard */
const VOICE_COMMENT = ["comment", "comments", "commented", "combat", "commit", "comet", "commend", "coment", "kommet", "comma", "note", "notes"];
/* "comment" heard as two words: "come in", "come it", "come and" */
const VOICE_COMMENT_SPLIT = ["in", "it", "and", "ent", "met", "mint"];
/* how long a language download runs before the tray says more than "Downloading" */
const VOICE_SLOW_MS = 120000;
/* words said between a name and a number that are neither */
const VOICE_FILLER = ["and", "gets", "got", "get", "is", "a", "an", "the", "give", "gave", "mark", "score", "um", "uh", "er", "then", "next", "okay", "ok", "so", "has"];

function voiceSR() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
function voiceCloudOK() { try { return localStorage.getItem(VOICE_CLOUD_KEY) === "1"; } catch (e) { return false; } }
function voiceSetCloud(on) { try { if (on) localStorage.setItem(VOICE_CLOUD_KEY, "1"); else localStorage.removeItem(VOICE_CLOUD_KEY); } catch (e) {} }

/* UI.voice holds one session: where its marks go, and what has been heard */
function voiceState() { return UI.voice; }

/* the button that goes in the roster heading (empty where the browser has no speech) */
function voiceButtonHTML() {
  if (!voiceSR()) return '<button class="btn sm" disabled title="This browser can’t recognise speech. Chrome, Edge and Safari can.">Speak marks</button>';
  const on = UI.voice && UI.voice.listening;
  return '<button class="btn sm' + (on ? " primary" : "") + '" id="voice-btn" aria-pressed="' + (on ? "true" : "false") + '">' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' +
    (on ? "Listening" : "Speak marks") + "</button>";
}
function wireVoiceButton(el) {
  const b = el.querySelector("#voice-btn");
  if (b) b.onclick = () => (UI.voice && UI.voice.listening ? voiceStop() : voiceOpen());
}

/* ---------- opening a session ---------- */
async function voiceOpen() {
  const SR = voiceSR();
  if (!SR || !UI.enterStd) return;
  if (!UI.voice) {
    UI.voice = { code: UI.enterStd, date: UI.enterDate, ctx: UI.enterCtx || "", items: [], heard: "", interim: "", mode: "", listening: false, msg: "" };
  }
  const v = UI.voice;
  /* a tray left open from another assignment: its unsaved chips would land in the wrong place */
  if (v.code !== UI.enterStd || v.date !== UI.enterDate || v.ctx !== (UI.enterCtx || "")) {
    if (v.items.length) { v.msg = "Save or discard these first — they belong to " + dispCode(v.code) + " on " + v.date.slice(5) + "."; voiceRender(); return; }
    v.code = UI.enterStd; v.date = UI.enterDate; v.ctx = UI.enterCtx || ""; v.heard = "";
  }
  v.msg = "";
  v.mode = await voiceLocalStatus();
  if (v.mode === "downloading") voiceWatchDownload();
  if (v.mode === "available" || (v.mode !== "downloadable" && v.mode !== "downloading" && voiceCloudOK())) voiceStart();
  else voiceRender();
}

/* "available" | "downloadable" | "downloading" | "unavailable" | "none" (browser has no local mode) */
async function voiceLocalStatus() {
  const SR = voiceSR();
  if (!SR || typeof SR.available !== "function") return "none";
  try { return await SR.available({ langs: [VOICE_LANG], processLocally: true }); }
  catch (e) { return "none"; }
}
async function voiceDownload() {
  const SR = voiceSR(), v = UI.voice;
  if (!SR || typeof SR.install !== "function" || !v) return;
  v.mode = "downloading"; v.msg = "";
  voiceWatchDownload();
  voiceRender();
  let ok = false;
  try { ok = await SR.install({ langs: [VOICE_LANG], processLocally: true }); } catch (e) { ok = false; }
  if (UI.voice !== v || v.mode !== "downloading") return;     /* the watcher got there first, or the tray closed */
  const now = ok ? "available" : await voiceLocalStatus();
  if (now === "available") voiceDownloaded(v);
  else if (now !== "downloading") { voiceUnwatch(v); v.mode = now; v.msg = "The download didn’t finish. Check the connection and try again."; voiceRender(); }
}
/* Chrome's install() can sit unresolved long after the pack has arrived, so
   the tray also asks every few seconds, and says more once it has been a while */
function voiceWatchDownload() {
  const v = UI.voice;
  if (!v || v.dlPoll) return;
  v.dlStart = v.dlStart || Date.now();
  v.dlPoll = setInterval(async () => {
    if (UI.voice !== v) { voiceUnwatch(v); return; }
    const now = await voiceLocalStatus();
    if (now === "available") voiceDownloaded(v);
    else if (!v.dlSlow && Date.now() - v.dlStart > VOICE_SLOW_MS) { v.dlSlow = true; voiceRender(); }
  }, 3000);
}
function voiceUnwatch(v) { if (v && v.dlPoll) { clearInterval(v.dlPoll); v.dlPoll = null; } }
function voiceDownloaded(v) {
  voiceUnwatch(v);
  if (UI.voice !== v || v.mode === "available") return;
  v.mode = "available"; v.dlSlow = false; v.msg = "";
  toast("Speech is ready on this device");
  voiceStart();
}

function voiceStart() {
  const SR = voiceSR(), v = UI.voice;
  if (!SR || !v) return;
  const rec = new SR();
  rec.lang = VOICE_LANG;
  rec.continuous = true;
  rec.interimResults = true;
  if (v.mode === "available") { try { rec.processLocally = true; } catch (e) {} }
  voiceBias(rec);
  rec.onresult = ev => {
    let interim = "";
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const r = ev.results[i];
      if (r.isFinal) voiceTake(r[0].transcript);
      else interim += r[0].transcript;
    }
    v.interim = interim;
    voiceRender();
  };
  rec.onerror = ev => {
    if (ev.error === "no-speech" || ev.error === "aborted") return;
    v.listening = false;
    v.msg = ev.error === "not-allowed" || ev.error === "service-not-allowed"
      ? "The microphone is blocked for this site. Allow it from the icon in the address bar, then try again."
      : ev.error === "network" ? "Online speech needs a connection." : "Speech stopped (" + ev.error + ").";
    voiceRender(); renderEnter();
  };
  /* Chrome ends a continuous session after a pause; carry on until the teacher stops */
  rec.onend = () => { if (v.listening && v.rec === rec) { try { rec.start(); } catch (e) { v.listening = false; voiceRender(); renderEnter(); } } };
  v.rec = rec;
  v.listening = true;
  try { rec.start(); } catch (e) { v.listening = false; v.msg = "Couldn’t start the microphone."; }
  voiceRender(); renderEnter();
}
/* Newer Chrome lets on-device speech be told which words to expect: the
   command words and this roster's names (first, Also called, full). Without
   it "comment" often comes out "combat", and Finnley comes out anything. */
function voiceBias(rec) {
  if (typeof SpeechRecognitionPhrase !== "function" || !("phrases" in rec)) return;
  try {
    const words = ["comment", "next"];
    S.students.forEach(st => {
      [st.first].concat(akaOf(st)).concat([fullName(st)]).forEach(n => { n = String(n || "").trim(); if (n && words.indexOf(n) < 0) words.push(n); });
    });
    rec.phrases = words.slice(0, 200).map(w => new SpeechRecognitionPhrase(w, w === "comment" || w === "next" ? 6 : 3));
  } catch (e) { /* a browser that has the hint but not for this language: carry on without it */ }
}
function voiceStop() {
  const v = UI.voice;
  if (!v) return;
  v.listening = false; v.interim = ""; v.commentKey = null; v.carry = null;
  const rec = v.rec; v.rec = null;
  if (rec) { try { rec.stop(); } catch (e) {} }
  voiceRender(); renderEnter();
}
function voiceClose() {
  voiceUnwatch(UI.voice);
  voiceStop();
  UI.voice = null;
  voiceRender(); renderEnter();
}

/* ---------- understanding what was said ---------- */
function voiceTokens(text) {
  return String(text || "").toLowerCase()
    .replace(/(\d)([a-z])/g, "$1 $2").replace(/([a-z])(\d)/g, "$1 $2")
    .replace(/[^a-z0-9' ]+/g, " ").replace(/'/g, "")
    .split(/\s+/).filter(Boolean)
    .reduce((out, w, i, all) => {
      /* "come in", "come it": how "comment" often arrives, so read that way wherever it is */
      if (w === "come" && VOICE_COMMENT_SPLIT.indexOf(all[i + 1]) >= 0) { out.push("comment"); all[i + 1] = ""; }
      else if (w) out.push(w);
      return out;
    }, []);
}
function voiceEdit(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/* a name as it sounds: Finnley, Finley, Finlay and "Finn Lee" all come out "finli" */
function voiceKey(s) {
  return normName(s)
    .replace(/ph/g, "f").replace(/ck/g, "k").replace(/q/g, "k").replace(/x/g, "ks").replace(/z/g, "s")
    .replace(/(ey|ay|ee|ea|ie|i|y)$/, "I")
    .replace(/(.)\1+/g, "$1")
    .replace(/h$/, "");
}
/* every way a child can be said: first, last, Also called, and first+last run together */
function voiceNames(st) {
  const ns = [st.first, st.last].concat(akaOf(st)).concat([String(st.first || "") + String(st.last || "")]);
  return ns.map(voiceKey).filter(Boolean);
}
/* students whose first name, Also called name or last name sounds like this word */
function voiceWordMatches(tok, fuzzy) {
  const t = voiceKey(tok);
  if (!t) return [];
  return S.students.filter(st => {
    const names = voiceNames(st);
    if (!fuzzy) return names.indexOf(t) >= 0;
    const lim = t.length >= 6 ? 2 : t.length >= 4 ? 1 : 0;
    return lim > 0 && names.some(n => voiceEdit(n, t) <= lim);
  });
}
/* the children some spoken words name: "Finn Lee" joined up first, then word by word ("Sam Kim") */
function voiceMatchWords(ws, fuzzy) {
  if (ws.length > 1) {
    const joined = voiceWordMatches(ws.join(""), fuzzy);
    if (joined.length) return joined;
  }
  let set = null;
  ws.forEach(w => {
    const m = voiceWordMatches(w, fuzzy);
    set = set === null ? m : set.filter(st => m.indexOf(st) >= 0);
  });
  return set || [];
}
/* the children a run of spoken words could mean: one, several, or none */
function voiceResolve(words) {
  const ws = words.filter(w => VOICE_FILLER.indexOf(w) < 0);
  if (!ws.length) return [];
  /* every word must fit the child, sounding the same first, then allowing a near miss */
  for (const fuzzy of [false, true]) {
    const set = voiceMatchWords(ws, fuzzy);
    if (set.length) return set;
  }
  /* a stray word the engine added in front: the last word or two are usually the name */
  for (const fuzzy of [false, true]) {
    for (let k = Math.min(2, ws.length - 1); k >= 1; k--) {
      const set = voiceMatchWords(ws.slice(-k), fuzzy);
      if (set.length) return set;
    }
  }
  return [];
}
/* the four marks said plainly: these, and not "to" or "for", can end a comment */
function voiceStrongMark(t) { return ["1", "2", "3", "4", "one", "two", "three", "four", "tree", "free"].indexOf(t) >= 0; }
/* a child's name (one to three words, sounding right) followed by a mark, starting at j.
   At the start of a phrase, after a pause, "to" and "for" count as marks too. */
function voiceNameMarkAt(toks, j) {
  for (let L = 1; L <= 3 && j + L < toks.length; L++) {
    const words = toks.slice(j, j + L), m = toks[j + L];
    const isMark = voiceStrongMark(m) || (j === 0 && Object.prototype.hasOwnProperty.call(VOICE_NUM, m));
    if (!isMark || words.some(w => VOICE_FILLER.indexOf(w) >= 0 || VOICE_COMMENT.indexOf(w) >= 0)) continue;
    if (voiceMatchWords(words, false).length) return true;
  }
  return false;
}
/* a phrase that is nothing but a child's name: the mark is coming in the next phrase */
function voiceJustName(toks, i) {
  const rest = toks.slice(i).filter(w => VOICE_FILLER.indexOf(w) < 0);
  return i === 0 && rest.length >= 1 && rest.length <= 3 && voiceMatchWords(rest, false).length > 0;
}
/* where a comment that starts at i stops: "next", the next name and mark, or a name on its own */
function voiceCommentEnd(toks, i) {
  if (voiceJustName(toks, i)) return i;
  for (let j = i; j < toks.length; j++) if (toks[j] === "next" || voiceNameMarkAt(toks, j)) return j;
  return toks.length;
}
function voiceNoteAdd(key, words) {
  const x = UI.voice.items.find(i => i.key === key);
  if (!x || !words.length) return;
  let t = words.join(" ");
  if (!x.note) t = t.charAt(0).toUpperCase() + t.slice(1);
  x.note = x.note ? x.note + " " + t : t;
}
/* one finished phrase from the engine → chips, and comments on them */
function voiceTake(text) {
  const v = UI.voice;
  if (!v) return;
  v.heard = (v.heard ? v.heard + " … " : "") + String(text).trim();
  /* a name said just before a pause waits for its mark in this phrase */
  const toks = (v.carry || []).concat(voiceTokens(text));
  v.carry = null;
  let name = [];
  for (let i = 0; i < toks.length;) {
    const t = toks[i];
    /* inside a comment, which may have begun in an earlier phrase */
    if (v.commentKey) {
      const end = voiceCommentEnd(toks, i);
      voiceNoteAdd(v.commentKey, toks.slice(i, end));
      i = end;
      if (i < toks.length) { v.commentKey = null; if (toks[i] === "next") i++; }
      continue;
    }
    if (VOICE_COMMENT.indexOf(t) >= 0 && !name.some(w => VOICE_FILLER.indexOf(w) < 0)) {
      const last = v.items[v.items.length - 1];
      if (last) { v.commentKey = last.key; if (last.note === undefined) last.note = ""; }
      i++; continue;
    }
    const isMark = Object.prototype.hasOwnProperty.call(VOICE_NUM, t);
    const isBad = Object.prototype.hasOwnProperty.call(VOICE_BAD, t);
    /* "to" and "for" are only marks when a name came first */
    if (isMark && (name.length || /\d/.test(t) || ["one", "two", "three", "four"].indexOf(t) >= 0)) {
      if (name.length) voiceAdd({ v: VOICE_NUM[t], said: voiceTrim(name).join(" ") + " " + t, cands: voiceResolve(name) });
      name = [];
    } else if (isBad) {
      if (name.length) voiceAdd({ v: null, bad: VOICE_BAD[t], said: voiceTrim(name).join(" ") + " " + t, cands: voiceResolve(name) });
      name = [];
    } else if (t !== "next") {
      name.push(t);
    }
    i++;
  }
  /* words left over with no mark yet: keep the last few for the next phrase ("Marcus" … "four") */
  const left = name.filter(w => VOICE_FILLER.indexOf(w) < 0).slice(-3);
  if (left.length && !v.commentKey && voiceMatchWords(left, true).length) v.carry = left;
}
/* "and Susan" was said, but "Susan" is what the teacher wants to see quoted back */
function voiceTrim(words) { const w = words.filter(x => VOICE_FILLER.indexOf(x) < 0); return w.length ? w : words; }
function voiceAdd(it) {
  const v = UI.voice;
  const one = it.cands.length === 1 ? it.cands[0] : null;
  /* the same child said twice: the later mark wins */
  if (one && it.v) v.items = v.items.filter(x => x.sid !== one.id);
  v.items.push({
    key: uid(),
    sid: one && it.v ? one.id : null,
    v: it.v,
    said: it.said,
    cands: it.cands.map(st => st.id),
    bad: it.bad
  });
  /* a comment on the last mark ends when the next one is said */
  v.commentKey = null;
}

/* ---------- the tray ---------- */
function voiceRender() {
  let tray = document.getElementById("voice-tray");
  const v = UI.voice;
  if (!v) { if (tray) tray.remove(); document.body.classList.remove("voice-open"); return; }
  if (!tray) {
    tray = document.createElement("section");
    tray.id = "voice-tray";
    tray.setAttribute("aria-label", "Spoken marks");
    tray.setAttribute("aria-live", "polite");
    document.body.appendChild(tray);
  }
  document.body.classList.add("voice-open");
  const std = byCode[v.code];
  const ready = v.items.filter(x => x.sid && x.v);
  let h = '<div class="vt-head">' +
    (v.listening ? '<span class="vt-dot" aria-hidden="true"></span><b>Listening — say a name, then a number</b>'
      : "<b>Spoken marks</b>") +
    '<span class="tiny muted vt-for">' + esc(dispCode(v.code) + (std ? " " + std.lbl : "")) + " · " + esc(v.date.slice(5)) + (v.ctx ? " · " + esc(v.ctx) : "") + "</span>" +
    '<span class="spacer"></span>' +
    (v.listening ? '<button class="btn sm" data-vt="stop">Pause</button>'
      : (v.mode === "available" || (voiceCloudOK() && v.mode !== "downloadable") ? '<button class="btn sm" data-vt="start">Listen</button>' : "")) +
    "</div>";

  if (v.mode === "downloading" && v.dlSlow) {
    h += '<div class="vt-note">Still downloading. On school Wi-Fi this can take several minutes. You can close this and keep grading: the download carries on in Chrome, and Speak marks starts listening once it’s done.' +
      '<div class="tiny muted" style="margin-top:6px">Over 15 minutes usually means the network or a school policy is blocking it. Try once on home Wi-Fi.</div>' +
      '<div class="row" style="margin-top:8px;gap:8px"><button class="btn" data-vt="close">Close for now</button></div></div>';
  } else if (v.mode === "downloadable" || v.mode === "downloading") {
    h += '<div class="vt-note">Speech can be recognised right here on this device, so names and marks never leave it. That needs a one-time download of about 50–100 MB.' +
      '<div class="row" style="margin-top:8px;gap:8px"><button class="btn primary" data-vt="install"' + (v.mode === "downloading" ? " disabled" : "") + ">" +
      (v.mode === "downloading" ? "Downloading… usually a few minutes" : "Download speech for this device") + "</button></div></div>";
  } else if (v.mode !== "available" && !voiceCloudOK()) {
    h += '<div class="vt-note">This browser can’t recognise speech on the device. It can use its online service instead, which sends what you say, student names included, to ' +
      esc(/Apple/.test(navigator.vendor || "") ? "Apple" : "Google") + ".<div class=\"row\" style=\"margin-top:8px;gap:8px\">" +
      '<button class="btn" data-vt="cloud">Use online speech on this device</button></div></div>';
  } else if (v.mode !== "available") {
    h += '<div class="tiny muted">Using online speech on this device. <button class="btn ghost sm" data-vt="nocloud">Turn off</button></div>';
  }

  if (v.msg) h += '<div class="vt-note warn">' + esc(v.msg) + "</div>";
  if (v.commentKey && v.listening) h += '<div class="tiny muted">Taking a comment. Keep going with the next name and number, or say “next”.</div>';
  if (v.heard || v.interim) h += '<div class="vt-heard">“' + esc(v.heard) + (v.interim ? ' <span class="muted">' + esc(v.interim) + "</span>" : "") + "”</div>";

  const chips = v.items.filter(x => x.sid && x.v);
  if (chips.length) {
    h += '<div class="vt-chips">' + chips.map(x => {
      const st = S.students.find(s => s.id === x.sid);
      const toks = voiceTokens(x.said), said = toks.slice(0, -1).filter(w => VOICE_FILLER.indexOf(w) < 0);
      const own = st ? [st.first, st.last].concat(akaOf(st)).map(normName) : [];
      const plain = said.every(w => own.indexOf(normName(w)) >= 0) && ["1", "2", "3", "4", "one", "two", "three", "four"].indexOf(toks[toks.length - 1]) >= 0;
      return '<span class="vt-chip' + (x.note !== undefined ? " has-note" : "") + '"><span>' + esc(fullName(st)) + "</span>" +
        (plain ? "" : ' <span class="tiny muted">heard “' + esc(x.said) + "”</span>") +
        '<button class="vt-num v' + x.v + '" data-vt-cycle="' + x.key + '" aria-label="' + esc(fullName(st)) + ", mark " + x.v + '. Tap to change">' + x.v + "</button>" +
        '<button class="vt-x" data-vt-drop="' + x.key + '" aria-label="Remove ' + esc(fullName(st)) + '">×</button>' +
        (x.note !== undefined ? '<input class="vt-note-in" data-vt-note="' + x.key + '" value="' + esc(x.note) + '" aria-label="Comment for ' + esc(fullName(st)) + '"' + (v.commentKey === x.key ? ' placeholder="Listening for the comment…"' : ' placeholder="Comment"') + ">" : "") +
        "</span>";
    }).join("") + "</div>";
  }
  v.items.filter(x => !(x.sid && x.v)).forEach(x => {
    if (x.bad !== undefined && x.bad !== null) {
      h += '<div class="vt-ask"><span>Heard “' + esc(x.said) + '” — marks go 1 to 4.</span><span class="spacer"></span>' +
        '<button class="btn sm" data-vt-drop="' + x.key + '">Skip</button></div>';
    } else if (x.cands.length > 1) {
      h += '<div class="vt-ask"><span>Who gets the <b>' + x.v + "</b>? <span class=\"tiny muted\">heard “" + esc(x.said) + "”</span></span><span class=\"spacer\"></span>" +
        x.cands.slice(0, 4).map(id => '<button class="btn sm" data-vt-pick="' + x.key + '" data-sid="' + id + '">' + esc(fullName(S.students.find(s => s.id === id))) + "</button>").join("") +
        '<button class="btn sm ghost" data-vt-drop="' + x.key + '">Skip</button></div>';
    } else {
      h += '<div class="vt-ask"><span>No one on the roster matches “' + esc(x.said) + "”.</span><span class=\"spacer\"></span>" +
        '<button class="btn sm" data-vt-drop="' + x.key + '">Skip</button></div>';
    }
  });
  if (!v.items.length && !v.heard && v.listening) h += '<div class="tiny muted">Try “Susan 3, Marcus 4.” Say “comment” (or “note”) after a number to add a note: “Susan 3 comment showed her work.” Nothing saves until you tap Save.</div>';

  h += '<div class="vt-foot"><span class="tiny muted">' + (ready.length ? "Nothing is saved until you tap Save." : "") + '</span><span class="spacer"></span>' +
    '<button class="btn" data-vt="close">' + (v.items.length ? "Discard" : "Close") + "</button>" +
    '<button class="btn primary" data-vt="save"' + (ready.length ? "" : " disabled") + ">Save " + (ready.length ? ready.length + (ready.length === 1 ? " mark" : " marks") : "") + "</button></div>";
  tray.innerHTML = h;

  tray.querySelectorAll("[data-vt]").forEach(b => {
    b.onclick = () => {
      const a = b.dataset.vt;
      if (a === "stop") voiceStop();
      else if (a === "start") voiceStart();
      else if (a === "install") voiceDownload();
      else if (a === "cloud") { voiceSetCloud(true); voiceStart(); }
      else if (a === "nocloud") { voiceSetCloud(false); voiceStop(); }
      else if (a === "close") voiceClose();
      else if (a === "save") voiceSave();
    };
  });
  tray.querySelectorAll("[data-vt-cycle]").forEach(b => {
    b.onclick = () => { const x = v.items.find(i => i.key === b.dataset.vtCycle); if (x) { x.v = x.v % 4 + 1; voiceRender(); } };
  });
  tray.querySelectorAll("[data-vt-note]").forEach(inp => {
    inp.oninput = () => { const x = v.items.find(i => i.key === inp.dataset.vtNote); if (x) x.note = inp.value; };
    inp.onfocus = () => { v.commentKey = null; };
  });
  tray.querySelectorAll("[data-vt-drop]").forEach(b => {
    b.onclick = () => { v.items = v.items.filter(i => i.key !== b.dataset.vtDrop); voiceRender(); };
  });
  tray.querySelectorAll("[data-vt-pick]").forEach(b => {
    b.onclick = () => {
      const x = v.items.find(i => i.key === b.dataset.vtPick);
      if (!x) return;
      v.items = v.items.filter(i => i === x || i.sid !== b.dataset.sid);
      x.sid = b.dataset.sid; x.cands = [b.dataset.sid];
      voiceRender();
    };
  });
}

/* ---------- saving ---------- */
/* Like a tap on the number, except saying a mark a child already has keeps
   it rather than clearing it. Each mark is its own step for Undo last. */
function voiceSave() {
  const v = UI.voice;
  if (!v) return;
  const ready = v.items.filter(x => x.sid && x.v);
  if (!ready.length) return;
  UI.lastAll = null;
  ready.forEach(x => {
    const st = S.students.find(s => s.id === x.sid);
    if (!st) return;
    const i = S.scores.findIndex(s => s.sid === x.sid && s.std === v.code && s.date === v.date && !s.source && sameCtx(s, v.ctx));
    (UI.undo = UI.undo || []).push({ sid: x.sid, code: v.code, date: v.date, ctx: v.ctx,
      prev: i >= 0 ? Object.assign({}, S.scores[i]) : null,
      miss: S.missing.filter(m => m.sid === x.sid && m.std === v.code && m.date === v.date && sameCtx(m, v.ctx)).map(m => Object.assign({}, m)) });
    if (UI.undo.length > 50) UI.undo.shift();
    const note = String(x.note || "").trim();
    if (i >= 0) {
      S.scores[i].v = x.v; S.scores[i].ctx = v.ctx;
      /* a comment adds to a note already there rather than replacing it */
      if (note) { const was = String(S.scores[i].note || "").trim(); S.scores[i].note = was && was !== note ? was + "; " + note : note; }
    }
    else S.scores.push({ id: uid(), sid: x.sid, std: v.code, v: x.v, date: v.date, note: note, ctx: v.ctx });
    UI.log.push(fullName(st) + " — " + v.code + " = " + x.v + (note ? " “" + note + "”" : "") + " (spoken)");
    clearMissingOnScore(x.sid, v.code, v.date, v.ctx);
  });
  save();
  v.items = v.items.filter(x => !(x.sid && x.v));
  v.heard = ""; v.commentKey = null; v.carry = null;
  toast("Saved " + ready.length + (ready.length === 1 ? " spoken mark" : " spoken marks"));
  voiceRender(); renderEnter();
}

/* ---------- joining the page ---------- */
(function voiceInstall() {
  const css = document.createElement("style");
  css.id = "voice-css";
  css.textContent = [
    "#voice-tray{position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:min(760px,100%);box-sizing:border-box;z-index:60;background:var(--panel);border-radius:18px 18px 0 0;box-shadow:0 -8px 30px rgba(16,24,32,.14);padding:16px 20px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;max-height:70vh;overflow-y:auto}",
    "body.voice-open{padding-bottom:300px}",
    "/* the floating tool switcher would sit over Save; it comes back when the tray closes */",
    "body.voice-open #suitenav{display:none}",
    "#voice-tray .vt-head,#voice-tray .vt-foot,#voice-tray .vt-ask{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
    "#voice-tray .spacer{flex:1}",
    "#voice-tray .vt-dot{width:10px;height:10px;border-radius:5px;background:var(--s1);animation:vtpulse 1.4s ease-in-out infinite}",
    "@keyframes vtpulse{50%{opacity:.35}}",
    "@media (prefers-reduced-motion:reduce){#voice-tray .vt-dot{animation:none}}",
    "#voice-tray .vt-heard{font-style:italic;color:var(--ink-2);background:var(--shell-top,#F6F8F9);border-radius:8px;padding:8px 12px;font-size:14.5px}",
    "#voice-tray .vt-note{background:var(--accent-soft);border-radius:10px;padding:10px 14px;font-size:14px}",
    "#voice-tray .vt-note.warn,#voice-tray .vt-ask{background:var(--s2-bg);border-radius:10px;padding:8px 12px;font-size:14px}",
    "#voice-tray .vt-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}",
    "#voice-tray .vt-chip{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line-strong);border-radius:24px;padding:4px 4px 4px 14px;font-size:14.5px;font-weight:500}",
    "#voice-tray .vt-num{width:34px;height:34px;border-radius:17px;border:0;color:#fff;font-weight:650;font-size:15px}",
    "#voice-tray .vt-num.v1{background:var(--s1)}#voice-tray .vt-num.v2{background:var(--s2)}#voice-tray .vt-num.v3{background:var(--s3)}#voice-tray .vt-num.v4{background:var(--s4)}",
    "#voice-tray .vt-x{width:34px;height:34px;border-radius:17px;border:0;background:transparent;color:var(--ink-3);font-size:20px}",
    "#voice-tray .vt-x:hover{background:var(--s1-bg);color:var(--s1)}",
    "#voice-tray .vt-chip.has-note{flex-wrap:wrap;border-radius:14px;padding:6px 6px 8px 14px;max-width:100%}",
    "#voice-tray .vt-note-in{flex:1 1 100%;min-width:0;border:1px solid var(--line-strong);border-radius:8px;padding:6px 10px;font:inherit;font-size:14px;font-weight:400;color:var(--ink)}"
  ].join("\n");
  document.head.appendChild(css);
  /* after each render of Enter marks, the mic goes beside "Log the rest as
     not turned in" (that button only shows when one standard is open) */
  const inner = renderEnter;
  renderEnter = function () {
    inner.apply(this, arguments);
    voicePlaceButton();
  };
  voicePlaceButton();
})();
function voicePlaceButton() {
  const el = document.getElementById("panel-enter");
  const rest = el && el.querySelector('button[onclick="logRestAsMissing()"]');
  if (!rest || el.querySelector("#voice-btn")) return;
  rest.insertAdjacentHTML("beforebegin", voiceButtonHTML());
  wireVoiceButton(el);
}
