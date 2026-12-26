/* =========================================================
   PROGRESS & STREAK
========================================================= */
const STREAK_KEY = 'vocabapp_streak_v1';

function todayStr(d){
  d = d || new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

function loadStreak(){
  try{
    const raw = localStorage.getItem(STREAK_KEY);
    return raw ? JSON.parse(raw) : {lastDate:null, current:0, longest:0};
  }catch(e){ return {lastDate:null, current:0, longest:0}; }
}
function saveStreak(s){
  localStorage.setItem(STREAK_KEY, JSON.stringify(s));
  if(typeof driveMarkDirty === 'function') driveMarkDirty();
}

function recordStudyActivity(){
  const s = loadStreak();
  const today = todayStr();
  if(s.lastDate !== today){
    const yesterday = new Date(Date.now() - 86400000);
    if(s.lastDate === todayStr(yesterday)) s.current += 1;
    else s.current = 1;
    s.lastDate = today;
    if(s.current > s.longest) s.longest = s.current;
    saveStreak(s);
  }
}
function getStreak(){
  const s = loadStreak();
  const today = todayStr();
  const yesterday = todayStr(new Date(Date.now() - 86400000));
  if(s.current > 0 && s.lastDate !== today && s.lastDate !== yesterday){
    s.current = 0;
    saveStreak(s);
  }
  return { ...s, studiedToday: s.lastDate === today };
}

/* ---------------------------------------------------------
   SPACED REPETITION (Leitner boxes)
   Each studied term has box 0..6 and a due date (YYYY-MM-DD).
   Correct answer on a due term -> next box, due again after
   the box interval adjusted for past mistakes. Wrong answer -> box 0, due today.
   Answering a term correctly again before it is due does not
   push it further (no cheating by repeating a set 5x a day).
--------------------------------------------------------- */
const SRS_INTERVALS = [0, 1, 2, 4, 8, 16, 32]; // days, indexed by box
const SRS_MAX_BOX = SRS_INTERVALS.length - 1;

function addDays(dateStr, n){
  const [y,m,d] = dateStr.split('-').map(Number);
  return todayStr(new Date(y, m-1, d + n));
}
function isTermDue(t, today){
  return !!t.due && t.due <= (today || todayStr());
}
function srsSchedule(t, correct){
  const today = todayStr();
  const box = Number.isInteger(t.box) ? Math.max(0, Math.min(t.box, SRS_MAX_BOX)) : 0;
  if(!correct){
    t.box = 0;
    t.due = today;
  } else if(!t.due || t.due <= today){
    t.box = Math.min(box + 1, SRS_MAX_BOX);
    // Each recorded miss shortens the interval, down to half the base interval.
    const misses = Math.max(0, Number(t.wrongCount) || 0);
    const days = Math.max(1, Math.round(SRS_INTERVALS[t.box] / (1 + Math.min(misses, 5) / 5)));
    t.due = addDays(today, days);
  }
  t.lastReviewed = today;
}

const MISTAKE_FIX_TARGET = 2;

function isActiveMistake(t){
  return (Number(t && t.wrongCount) || 0) > 0 && (Number(t.mistakeFixStreak) || 0) < MISTAKE_FIX_TARGET;
}
function isResolvedMistake(t){
  return (Number(t && t.wrongCount) || 0) > 0 && (Number(t.mistakeFixStreak) || 0) >= MISTAKE_FIX_TARGET;
}
function compareMistakeTerms(a, b){
  const diff = (Number(b && b.wrongCount) || 0) - (Number(a && a.wrongCount) || 0);
  if(diff !== 0) return diff;
  return (Number(b && b.lastWrongAt) || 0) - (Number(a && a.lastWrongAt) || 0);
}
function setActiveMistakes(s){
  return (s && Array.isArray(s.terms) ? s.terms.filter(isActiveMistake) : []).sort(compareMistakeTerms);
}
function setResolvedMistakes(s){
  return (s && Array.isArray(s.terms) ? s.terms.filter(isResolvedMistake) : []).sort(compareMistakeTerms);
}
function allActiveMistakes(){
  const out = [];
  SETS.forEach(s => {
    const title = (s.title && s.title.trim()) || '(Untitled)';
    (s.terms || []).forEach(t => {
      if(isActiveMistake(t)) out.push({ setId: s.id, setTitle: title, term: t });
    });
  });
  return out.sort((a, b) => compareMistakeTerms(a.term, b.term));
}
function allResolvedMistakes(){
  const out = [];
  SETS.forEach(s => {
    const title = (s.title && s.title.trim()) || '(Untitled)';
    (s.terms || []).forEach(t => {
      if(isResolvedMistake(t)) out.push({ setId: s.id, setTitle: title, term: t });
    });
  });
  return out.sort((a, b) => compareMistakeTerms(a.term, b.term));
}
function findTermOwner(termId, preferredSetId){
  if(preferredSetId === currentSetId && session.testSetIds?.length > 1){
    const [sourceId, originalId] = JSON.parse(termId);
    const set = SETS.find(s => s.id === sourceId);
    const term = set?.terms.find(t => t.id === originalId);
    return term ? {set, term} : null;
  }
  if(preferredSetId && preferredSetId !== MISTAKES_SET_ID){
    const s = SETS.find(x => x.id === preferredSetId);
    const t = s && s.terms.find(x => x.id === termId);
    if(t) return { set: s, term: t };
  }
  for(let i = 0; i < SETS.length; i++){
    const s = SETS[i];
    const t = s.terms && s.terms.find(x => x.id === termId);
    if(t) return { set: s, term: t };
  }
  return null;
}
function buildMistakesVirtualSet(){
  const active = allActiveMistakes();
  const terms = active.map(e => Object.assign({}, e.term, {
    _sourceSetId: e.setId,
    _sourceSetTitle: e.setTitle
  }));
  const seen = new Set(terms.map(t => t.id));
  // Keep terms already referenced by an active study session/results view
  // even if they get auto-resolved (mistakeFixStreak === 2) mid-session.
  const sess = (typeof session !== 'undefined' && session) ? session : null;
  if(sess){
    const extraIds = [];
    const pushArr = arr => { if(Array.isArray(arr)) arr.forEach(id => { if(id != null) extraIds.push(id); }); };
    pushArr(sess.order);
    pushArr(sess.queue);
    pushArr(sess.onlyIds);
    pushArr(sess.retryIds);
    pushArr(sess.missedIds);
    if(Array.isArray(sess.history)) sess.history.forEach(h => { if(h && h.termId != null) extraIds.push(h.termId); });
    if(Array.isArray(sess.testQuestions)){
      sess.testQuestions.forEach(q => {
        if(!q) return;
        if(q.term && q.term.id != null) extraIds.push(q.term.id);
        if(Array.isArray(q.terms)) q.terms.forEach(t => { if(t && t.id != null) extraIds.push(t.id); });
      });
    }
    extraIds.forEach(id => {
      if(seen.has(id)) return;
      const owner = findTermOwner(id);
      if(!owner) return;
      seen.add(id);
      terms.push(Object.assign({}, owner.term, {
        _sourceSetId: owner.set.id,
        _sourceSetTitle: (owner.set.title && owner.set.title.trim()) || '(Untitled)'
      }));
    });
  }
  return { id: MISTAKES_SET_ID, isVirtualMistakes: true, title: 'Mistakes', terms };
}
function distractorPoolFor(s, termId, field){
  const target = s && s.terms ? s.terms.find(t => t.id === termId) : null;
  const base = (s && s.terms ? s.terms : []).filter(t => t.id !== termId);
  if(session.testSetIds?.length > 1 && field && target){
    const seen = new Set([String(target[field]).trim().toLowerCase()]);
    return base.filter(t => {
      const answer = String(t[field]).trim().toLowerCase();
      if(!answer || seen.has(answer)) return false;
      seen.add(answer);
      return true;
    });
  }
  if(!s || !s.isVirtualMistakes || base.length >= 3) return base;
  const pool = base.slice();
  const seenIds = new Set([termId, ...pool.map(t => t.id)]);
  const seenVals = new Set();
  const normVal = v => String(v == null ? '' : v).trim().toLowerCase();
  if(field && target){
    const tv = normVal(target[field]);
    if(tv) seenVals.add(tv);
    pool.forEach(t => {
      const v = normVal(t[field]);
      if(v) seenVals.add(v);
    });
  }
  const sourceSetId = target && target._sourceSetId;
  const orderedSets = sourceSetId
    ? [...SETS.filter(x => x.id === sourceSetId), ...SETS.filter(x => x.id !== sourceSetId)]
    : SETS;
  const candidates = [];
  orderedSets.forEach(st => {
    const sameSet = !!(sourceSetId && st.id === sourceSetId);
    (st.terms || []).forEach(t => {
      if(seenIds.has(t.id)) return;
      if(field){
        const v = normVal(t[field]);
        if(!v || seenVals.has(v)) return;
      }
      candidates.push({ term: t, sameSet });
    });
  });
  const same = shuffle(candidates.filter(c => c.sameSet).map(c => c.term));
  const other = shuffle(candidates.filter(c => !c.sameSet).map(c => c.term));
  const combined = [...same, ...other];
  for(let i = 0; i < combined.length && pool.length < 3; i++){
    const t = combined[i];
    if(seenIds.has(t.id)) continue;
    if(field){
      const v = normVal(t[field]);
      if(!v || seenVals.has(v)) continue;
      seenVals.add(v);
    }
    seenIds.add(t.id);
    pool.push(t);
  }
  return pool;
}

function termSnapshot(t){
  return {
    mastered: t.mastered,
    box: t.box,
    due: t.due,
    lastReviewed: t.lastReviewed,
    wrongCount: t.wrongCount,
    mistakeFixStreak: t.mistakeFixStreak,
    lastWrongAt: t.lastWrongAt
  };
}

/* Record one answer for a term: updates "Know" flag, SRS schedule, and mistake tracking.
   Returns the term's previous state so callers (flashcard Undo, verdict switch) can restore it. */
function setTermMastery(setId, termId, mastered){
  const owner = findTermOwner(termId, setId);
  if(!owner) return null;
  const t = owner.term;
  const prev = termSnapshot(t);
  t.mastered = !!mastered;
  srsSchedule(t, !!mastered);
  if(!mastered){
    t.wrongCount = (Number(t.wrongCount) || 0) + 1;
    t.mistakeFixStreak = 0;
    t.lastWrongAt = Date.now();
  } else if((Number(t.wrongCount) || 0) > 0){
    t.mistakeFixStreak = Math.min(MISTAKE_FIX_TARGET, (Number(t.mistakeFixStreak) || 0) + 1);
  }
  saveSets(SETS);
  return prev;
}
function restoreTermState(setId, termId, snap){
  const owner = findTermOwner(termId, setId);
  const t = owner && owner.term;
  if(!t || !snap) return;
  for(const k of ['mastered','box','due','lastReviewed','wrongCount','mistakeFixStreak','lastWrongAt']){
    if(snap[k] === undefined) delete t[k]; else t[k] = snap[k];
  }
  saveSets(SETS);
}
function clearTermMistake(setId, termId){
  const owner = findTermOwner(termId, setId);
  if(!owner) return false;
  const t = owner.term;
  if(!(Number(t.wrongCount) > 0) && t.mistakeFixStreak === undefined && t.lastWrongAt === undefined) return false;
  delete t.wrongCount;
  delete t.mistakeFixStreak;
  delete t.lastWrongAt;
  saveSets(SETS);
  return true;
}
function clearMistakesScope(setId, scope){
  const mode = scope || 'all';
  const targetSets = (!setId || setId === MISTAKES_SET_ID) ? SETS : [SETS.find(s => s.id === setId)].filter(Boolean);
  let changed = false;
  targetSets.forEach(s => {
    (s.terms || []).forEach(t => {
      const match = mode === 'active'
        ? isActiveMistake(t)
        : mode === 'resolved'
          ? isResolvedMistake(t)
          : (Number(t.wrongCount) || 0) > 0;
      if(!match) return;
      delete t.wrongCount;
      delete t.mistakeFixStreak;
      delete t.lastWrongAt;
      changed = true;
    });
  });
  if(changed) saveSets(SETS);
  return changed;
}

function dueTermIds(s){
  const today = todayStr();
  return s.terms.filter(t=>isTermDue(t, today)).map(t=>t.id);
}
function totalDueCount(){
  return SETS.reduce((n,s)=>n + dueTermIds(s).length, 0);
}

function compareReviewPriority(a, b){
  // Oldest due first so easier words eventually outrank today's mistakes.
  return a.due.localeCompare(b.due) || compareMistakeTerms(a, b);
}

function recommendedReview(sets, today = todayStr()){
  let chosenSet = null;
  let earliestDue = null;
  let nextDate = null;
  for(const set of sets){
    for(const term of set.terms){
      if(!term.due){
        if(!chosenSet) chosenSet = set;
      } else if(isTermDue(term, today)){
        if(!earliestDue || compareReviewPriority(term, earliestDue) < 0){
          chosenSet = set;
          earliestDue = term;
        }
      } else if(!nextDate || term.due < nextDate){
        nextDate = term.due;
      }
    }
  }
  if(!chosenSet) return {nextDate};

  const limit = 10;
  const due = chosenSet.terms.filter(t => isTermDue(t, today)).sort(compareReviewPriority);
  const fresh = chosenSet.terms.filter(t => !t.due);
  // Reserve up to two places for first encounters, fill spare places from either group.
  const reviews = due.slice(0, limit - Math.min(2, fresh.length));
  const firstEncounters = fresh.slice(0, limit - reviews.length);
  return {
    set: chosenSet,
    ids: reviews.concat(firstEncounters).map(t => t.id),
    reviews: reviews.length,
    fresh: firstEncounters.length
  };
}
function setMasteryStats(s){
  const total = s.terms.length;
  const mastered = s.terms.filter(t=>t.mastered).length;
  const pct = total ? Math.round(mastered/total*100) : 0;
  return {total, mastered, pct};
}

/* =========================================================
   TEXT-TO-SPEECH (Web Speech API — built into the browser)
========================================================= */
const TTS_SUPPORTED = 'speechSynthesis' in window;
// Keep a reference to the latest utterance: Chrome can garbage-collect an
// utterance that nothing references, which silently cuts off speech.
let _ttsCurrent = null;
let _ttsAudio = null;
let _ttsFallbackTimer = null;
let _ttsSeq = 0;
const _ttsVoiceCache = Object.create(null);
const _ttsAudioCache = new Map();
const TTS_AUDIO_CACHE_MAX = 60;

function pickVoice(lang){
  if(_ttsVoiceCache[lang] !== undefined) return _ttsVoiceCache[lang];
  const voices = window.speechSynthesis.getVoices() || [];
  if(!voices.length) return null; // wait for voiceschanged before caching
  const base = lang.split('-')[0].toLowerCase();
  const matches = v => (v.lang || '').toLowerCase().startsWith(base);
  // Local voices start speaking immediately; network voices (e.g. Chrome's
  // "Google ..." voices) can take 1-2s to start, so prefer local ones.
  const picked = voices.find(v => v.lang === lang && v.localService)
      || voices.find(v => matches(v) && v.localService)
      || voices.find(v => v.lang === lang)
      || voices.find(matches)
      || null;
  _ttsVoiceCache[lang] = picked;
  return picked;
}

if(TTS_SUPPORTED){
  try{
    window.speechSynthesis.getVoices();
    const refreshVoices = () => {
      for(const k in _ttsVoiceCache) delete _ttsVoiceCache[k];
      pickVoice('en-US');
    };
    if('onvoiceschanged' in window.speechSynthesis){
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
  }catch(e){}
}

function ttsAudioUrl(text, lang){
  const tl = (lang || 'en').split('-')[0].toLowerCase() || 'en';
  return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + encodeURIComponent(tl) + '&q=' + encodeURIComponent(text);
}

function getCachedAudio(text, lang){
  const key = (lang || 'en-US') + '|' + text.toLowerCase();
  if(_ttsAudioCache.has(key)){
    const a = _ttsAudioCache.get(key);
    _ttsAudioCache.delete(key);
    _ttsAudioCache.set(key, a); // refresh LRU order
    return a;
  }
  const a = new Audio(ttsAudioUrl(text, lang));
  a.preload = 'auto';
  _ttsAudioCache.set(key, a);
  if(_ttsAudioCache.size > TTS_AUDIO_CACHE_MAX){
    const oldest = _ttsAudioCache.keys().next().value;
    _ttsAudioCache.delete(oldest);
  }
  return a;
}

function stopSpeech(){
  if(_ttsFallbackTimer){ clearTimeout(_ttsFallbackTimer); _ttsFallbackTimer = null; }
  if(_ttsAudio){
    try{ _ttsAudio.pause(); _ttsAudio.currentTime = 0; }catch(e){}
    _ttsAudio = null;
  }
  if(TTS_SUPPORTED){
    try{
      const synth = window.speechSynthesis;
      if(synth.speaking || synth.pending) synth.cancel();
    }catch(e){}
  }
}

function speakNative(text, lang){
  if(!TTS_SUPPORTED || !text) return;
  const synth = window.speechSynthesis;
  try{
    const didCancel = !!(synth.speaking || synth.pending);
    if(didCancel) synth.cancel();
    if(synth.paused) synth.resume();

    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = lang || 'en-US';
    u.rate = 0.95;
    const voice = pickVoice(u.lang);
    if(voice) u.voice = voice;
    u.onerror = e => {
      if(e.error !== 'interrupted' && e.error !== 'canceled')
        console.warn('Speech error:', e.error);
    };
    _ttsCurrent = u;

    if(didCancel){
      setTimeout(() => {
        if(_ttsCurrent === u) synth.speak(u);
      }, 0);
    } else {
      synth.speak(u);
    }
  }catch(err){
    console.warn('Text-to-speech failed:', err);
  }
}

const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

function resolveSpeechLang(text, lang){
  if(lang === 'auto' || (!lang && VI_DIACRITIC_RE.test(text))) return 'vi-VN';
  if(VI_DIACRITIC_RE.test(text) && (!lang || lang.toLowerCase().startsWith('en'))) return 'vi-VN';
  return lang || 'en-US';
}

function prefetchSpeech(text, lang){
  const clean = String(text || '').trim();
  if(!clean || clean.length > 180 || typeof Audio !== 'function' || navigator.onLine === false) return;
  try{
    getCachedAudio(clean, resolveSpeechLang(clean, lang));
  }catch(e){}
}

function speak(text, lang){
  const clean = String(text || '').trim();
  if(!clean) return;
  const l = resolveSpeechLang(clean, lang);
  const seq = ++_ttsSeq;
  stopSpeech();

  // Online short phrases: play cached Google TTS audio (much faster than Windows SAPI).
  // Offline or long text: go straight to built-in speechSynthesis.
  if(typeof Audio === 'function' && navigator.onLine !== false && clean.length <= 180){
    try{
      const a = getCachedAudio(clean, l);
      _ttsAudio = a;
      try{ a.currentTime = 0; }catch(e){}
      const fallback = () => {
        if(seq !== _ttsSeq) return;
        if(_ttsFallbackTimer){ clearTimeout(_ttsFallbackTimer); _ttsFallbackTimer = null; }
        _ttsAudio = null;
        speakNative(clean, l);
      };
      a.onplaying = () => {
        if(seq === _ttsSeq && _ttsFallbackTimer){
          clearTimeout(_ttsFallbackTimer);
          _ttsFallbackTimer = null;
        }
      };
      a.onerror = fallback;
      // If network stalls, fall back quickly instead of leaving silence.
      _ttsFallbackTimer = setTimeout(fallback, 1500);
      const p = a.play();
      if(p && typeof p.catch === 'function') p.catch(fallback);
      return;
    }catch(e){}
  }

  speakNative(clean, l);
}
