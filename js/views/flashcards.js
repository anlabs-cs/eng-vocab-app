/* =========================================================
   FLASHCARDS MODE
========================================================= */
/* ids this session studies: the whole set, or just session.onlyIds
   (e.g. "study the cards I'm still learning" from the results screen) */
function fcBaseIds(s){
  const all = s.terms.map(t=>t.id);
  if(!Array.isArray(session.onlyIds)) return all;
  const only = new Set(session.onlyIds);
  const picked = all.filter(id=>only.has(id));
  return picked.length ? picked : all;
}

function renderFlashcards(){
  const s = getSet(currentSetId);
  if(!s){ go('home'); return; }
  if(s.terms.length === 0){ go('detail'); return; }
  if(!session.order){
    session.shuffleOn = false;
    session.order = fcBaseIds(s);
    session.idx = 0;
    session.flipped = false;
    session.known = new Set();
    session.learning = new Set();
    session.history = [];
  }
  const termId = session.order[session.idx];
  const term = s.terms.find(t=>t.id===termId);
  if(!term){ session.order = null; return renderFlashcards(); } // set changed under us: restart

  root.innerHTML = `
    <div class="study-screen">
     <div class="study-sheet">
      <div class="study-top">
        <div class="left">Flashcards</div>
        <div class="center"><span>${session.idx+1} / ${session.order.length}</span><span class="setname">${escapeHtml(s.title)}${session.reviewLabel && !s.isVirtualMistakes ? ' · ' + escapeHtml(session.reviewLabel) : ''}</span></div>
        <div class="right">
          ${studyThemeBtnHtml()}
          <button class="icon-btn" title="Options (O)" onclick="fcOpenOptions()"><img src="img/icon/settings.png" class="theme-icon"></button>
          <button class="icon-btn" title="Close (Esc)" onclick="go('detail')"><img src="img/icon/x.png" class="theme-icon"></button>
        </div>
      </div>
      <div class="study-body">
        <div class="study-inner">
          <div class="fc-stats">
            <div class="stat-pill stat-orange"><span class="n">${session.learning.size}</span>Still learning</div>
            <div class="stat-pill stat-green">Know<span class="n">${session.known.size}</span></div>
          </div>

          <div class="flip-card" id="flipCardEl">
            <div class="fc-head"><span></span><span onclick="event.stopPropagation(); speak(${jsArg(session.flipped?term.definition:term.term)}, ${session.flipped?'null':"'en-US'"})" title="Read aloud (S)"><img src="img/icon/volume-2.png" class="theme-icon"></span></div>
            <div class="fc-face ${session.flipped?'def':''}">${session.flipped ? backFaceHtml(term, '(no definition yet)') : frontFaceHtml(term, 'fcFaceMeta')}</div>
            <div class="fc-foot"><img src="img/icon/keyboard.png" class="theme-icon"> Press <kbd>Space</kbd> or click to flip. <kbd>←</kbd> / <kbd>→</kbd> to mark</div>
          </div>

          <div class="fc-bottom-row">
            <div class="fc-controls">
              <button class="fc-circle no" title="Still learning (← / 1)" onclick="fcKeyMark(false)"><img src="img/icon/x.png" class="theme-icon"></button>
              <button class="fc-circle yes" title="Known (→ / 2)" onclick="fcKeyMark(true)"><img src="img/icon/check.png" class="theme-icon"></button>
            </div>
          </div>

          <div style="text-align:center; margin-top:14px;">
            <button class="link-btn" title="Undo last review (Z / Backspace)" onclick="fcUndo()" ${session.history.length===0?'disabled':''}><img src="img/icon/undo.png" class="theme-icon"> Undo</button>
          </div>
        </div>
      </div>
     </div>
      ${session.optionsOpen ? fcOptionsModalHtml() : ''}
    </div>
  `;
  fcAttachSwipe();
  if(typeof prefetchSpeech === 'function'){
    prefetchSpeech(term.term, 'en-US');
    if(term.definition) prefetchSpeech(term.definition, null);
  }
  if(!session.flipped && typeof ensurePhonetic === 'function'){
    ensurePhonetic(currentSetId, term.id, 'fcFaceMeta');
  }
}

/* Swipe gesture: swipe right = Known, swipe left = Still learning */
function fcAttachSwipe(){
  const el = document.getElementById('flipCardEl');
  if(!el) return;
  const THRESHOLD = 90;
  let startX = 0, startY = 0, dx = 0, dragging = false, moved = false;

  function point(e){ return e.touches ? e.touches[0] : e; }

  function onDown(e){
    if(e.button !== undefined && e.button !== 0) return;
    dragging = true; moved = false; dx = 0;
    const p = point(e);
    startX = p.clientX; startY = p.clientY;
    el.style.transition = 'none';
  }
  function onMove(e){
    if(!dragging) return;
    const p = point(e);
    dx = p.clientX - startX;
    const dy = p.clientY - startY;
    if(Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) moved = true;
    if(!moved) return;
    el.style.transform = `translateX(${dx}px) rotate(${dx/18}deg)`;
    el.classList.toggle('swipe-yes', dx > 24);
    el.classList.toggle('swipe-no', dx < -24);
  }
  function reset(){
    el.style.transition = 'transform .2s ease';
    el.style.transform = '';
    el.classList.remove('swipe-yes','swipe-no');
  }
  function onUp(){
    if(!dragging) return;
    dragging = false;
    if(dx > THRESHOLD){
      el.style.transition = 'transform .25s ease, opacity .25s ease';
      el.style.transform = `translateX(700px) rotate(24deg)`;
      el.style.opacity = '0';
      setTimeout(()=>fcMark(true), 160);
    } else if(dx < -THRESHOLD){
      el.style.transition = 'transform .25s ease, opacity .25s ease';
      el.style.transform = `translateX(-700px) rotate(-24deg)`;
      el.style.opacity = '0';
      setTimeout(()=>fcMark(false), 160);
    } else {
      reset();
    }
  }
  function onClick(){
    if(moved){ moved = false; return; }
    fcFlip();
  }

  if(window._fcMove) window.removeEventListener('mousemove', window._fcMove);
  if(window._fcUp) window.removeEventListener('mouseup', window._fcUp);
  window._fcMove = onMove; window._fcUp = onUp;
  el.addEventListener('mousedown', onDown);
  el.addEventListener('touchstart', onDown, {passive:true});
  window.addEventListener('mousemove', onMove);
  el.addEventListener('touchmove', onMove, {passive:true});
  window.addEventListener('mouseup', onUp);
  el.addEventListener('touchend', onUp);
  el.addEventListener('click', onClick);
}

/* Marking with the buttons, arrow keys, and the fly-out animation (same as a swipe) */
function fcKeyMark(known){
  if(session.marking) return; // ignore clicks/keys while a card is flying out
  const el = document.getElementById('flipCardEl');
  if(!el){ fcMark(known); return; }
  session.marking = true;
  el.style.transition = 'transform .25s ease, opacity .25s ease';
  if(known){
    el.classList.add('swipe-yes');
    el.style.transform = 'translateX(700px) rotate(24deg)';
  } else {
    el.classList.add('swipe-no');
    el.style.transform = 'translateX(-700px) rotate(-24deg)';
  }
  el.style.opacity = '0';
  setTimeout(()=>fcMark(known), 160);
}

function fcOptionsModalHtml(){
  return `
    <div class="modal-overlay" onclick="fcCloseOptions()">
      <div class="modal" onclick="event.stopPropagation()" style="position:relative;">
        <button class="modal-close" title="Close (Esc)" onclick="fcCloseOptions()"><img src="img/icon/x.png" class="theme-icon"></button>
        <h2>Options</h2>
        <div class="modal-row" style="cursor:pointer;" onclick="fcShuffle()">
          <span>${session.shuffleOn?'<img src="img/icon/shuffle.png" class="theme-icon">':'<img src="img/icon/arrow-right-left.png" class="theme-icon">'} Shuffle</span>
          <span class="switch ${session.shuffleOn?'on':''}"><span class="knob"></span></span>
        </div>
        <div class="modal-row" style="cursor:pointer;" onclick="fcRestart()">
          <span><img src="img/icon/rotate-ccw.png" class="theme-icon"> Restart</span>
        </div>
        <div class="modal-actions">
          <button class="btn-primary" onclick="fcCloseOptions()">Done</button>
        </div>
      </div>
    </div>
  `;
}
function fcOpenOptions(){ session.optionsOpen = true; renderFlashcards(); }
function fcCloseOptions(){ session.optionsOpen = false; renderFlashcards(); }

function fcFlip(){ session.flipped = !session.flipped; renderFlashcards(); }
function fcShuffle(){
  const s = getSet(currentSetId);
  session.shuffleOn = !session.shuffleOn;
  session.order = session.shuffleOn
    ? shuffle(fcBaseIds(s))
    : fcBaseIds(s);
  session.idx = 0; session.flipped = false;
  renderFlashcards();
}
function fcRestart(){
  session.idx = 0; session.flipped = false; session.optionsOpen = false;
  session.known = new Set(); session.learning = new Set(); session.history = [];
  renderFlashcards();
}
function fcAdvance(){
  if(session.idx < session.order.length-1){
    session.idx++; session.flipped = false;
  } else {
    recordStudyActivity();
    go('results', {mode:'flashcards', known:session.known.size, total:session.order.length, retryIds:[...session.learning], onlyIds:session.onlyIds, reviewLabel:session.reviewLabel});
    return;
  }
  renderFlashcards();
}
function fcMark(known){
  session.marking = false;
  if(view !== 'flashcards' || !session.order) return; // e.g. a queued key press after the last card
  const termId = session.order[session.idx];
  const entry = {
    idx: session.idx,
    termId,
    wasKnown: session.known.has(termId),
    wasLearning: session.learning.has(termId)
  };
  if(known){ session.known.add(termId); session.learning.delete(termId); }
  else { session.learning.add(termId); session.known.delete(termId); }
  entry.prevState = setTermMastery(currentSetId, termId, known);
  session.history.push(entry);
  fcAdvance();
}
function fcUndo(){
  if(!session.history || session.history.length===0) return;
  const last = session.history.pop();
  session.idx = last.idx;
  session.flipped = false;
  session.known.delete(last.termId);
  session.learning.delete(last.termId);
  if(last.wasKnown) session.known.add(last.termId);
  if(last.wasLearning) session.learning.add(last.termId);
  restoreTermState(currentSetId, last.termId, last.prevState);
  renderFlashcards();
}