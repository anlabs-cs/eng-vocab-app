/* =========================================================
   TEST MODE
========================================================= */
function testBaseTerms(s){
  if(!s || !Array.isArray(s.terms)) return [];
  if(Array.isArray(session.onlyIds)){
    const only = new Set(session.onlyIds);
    const picked = s.terms.filter(t => only.has(t.id));
    if(picked.length) return picked;
  }
  return s.terms;
}

function renderTestSetup(){
  const s = getSet(currentSetId);
  if(!s){ go('home'); return; }
  if(s.terms.length === 0){ go('detail'); return; }
  const isFiltered = Array.isArray(session.onlyIds) || !!s.isVirtualMistakes;
  const base = testBaseTerms(s);
  const starredCount = base.filter(t=>t.starred).length;
  const max = base.length;
  if(!session.testConfig){
    session.testConfig = {
      count: Math.min(20, max),
      starredOnly: false,
      trueFalse: false,
      multipleChoice: true,
      matching: false,
      written: false,
      answerWith: 'definition',   // 'definition' | 'term'
      grading: 'exact'            // 'exact' | 'lenient'
    };
  }
  const isMultiSet = Array.isArray(session.testSetIds) && session.testSetIds.length > 1;
  const closeTarget = isMultiSet ? 'home' : 'detail';
  const cfg = session.testConfig;
  if(isFiltered) cfg.starredOnly = false;
  if(session.autoStart){
    delete session.autoStart;
    startTest();
    return;
  }
  const poolSize = cfg.starredOnly ? starredCount : max;

  root.innerHTML = `
    <div class="modal-overlay">
      <div class="modal" style="position:relative;">
        <button class="modal-close" title="Close (Esc)" onclick="go('${closeTarget}')"><img src="img/icon/x.png" class="theme-icon"></button>
        <h2>Test options</h2>
        ${session.testMinutes ? `<p class="modal-hint">${escapeHtml(s.title)} · ${session.testMinutes} minutes</p>` : ''}
        ${isFiltered ? `<p class="modal-hint" style="margin:-6px 0 12px;">Practicing <strong>${base.length}</strong> missed term${base.length===1?'':'s'}.</p>` : ''}

        <div class="modal-row">
          <span>Questions <span style="color:var(--ink-3); font-weight:400;">(max ${poolSize||1})</span></span>
          <input type="number" class="num-input" id="qCount" min="1" max="${poolSize||1}" oninput="session.testConfig.count = Number(this.value) || 1; session.customCount = true" value="${Math.min(cfg.count, poolSize||1)}">
        </div>

        ${isFiltered ? '' : `
          <div class="modal-row">
            <span>Study only starred terms</span>
            <button class="switch ${cfg.starredOnly?'on':''}" onclick="toggleTestOpt('starredOnly', this)"><span class="knob"></span></button>
          </div>
        `}

        <hr class="modal-sep">

        <div class="modal-row">
          <span>True/False</span>
          <button class="switch ${cfg.trueFalse?'on':''}" onclick="toggleTestOpt('trueFalse', this)"><span class="knob"></span></button>
        </div>
        <div class="modal-row">
          <span>Multiple choice</span>
          <button class="switch ${cfg.multipleChoice?'on':''}" onclick="toggleTestOpt('multipleChoice', this)"><span class="knob"></span></button>
        </div>
        <div class="modal-row">
          <span>Matching</span>
          <button class="switch ${cfg.matching?'on':''}" onclick="toggleTestOpt('matching', this)"><span class="knob"></span></button>
        </div>
        <div class="modal-row">
          <span>Written</span>
          <button class="switch ${cfg.written?'on':''}" onclick="toggleTestOpt('written', this)"><span class="knob"></span></button>
        </div>

        <hr class="modal-sep">

        <div class="modal-row" style="cursor:pointer;" onclick="toggleTestSection('formatOpen')">
          <span>Question format</span>
          <span class="modal-row-link">View <span style="display:inline-block; transform:${session.formatOpen?'rotate(180deg)':'rotate(0)'};"><img src="img/icon/chevron-down.png" class="theme-icon"></span></span>
        </div>
        ${session.formatOpen ? `
          <div class="modal-subpanel">
            <div class="modal-row">
              <span>Answer with</span>
              <select class="select-input" onchange="setTestOpt('answerWith', this.value)">
                <option value="definition" ${cfg.answerWith==='definition'?'selected':''}>Definition</option>
                <option value="term" ${cfg.answerWith==='term'?'selected':''}>Term</option>
                <option value="both" ${cfg.answerWith==='both'?'selected':''}>Mix both</option>
              </select>
            </div>
          </div>
        ` : ''}

        <div class="modal-row" style="cursor:pointer;" onclick="toggleTestSection('gradingOpen')">
          <span>Grading options</span>
          <span class="modal-row-link">View <span style="display:inline-block; transform:${session.gradingOpen?'rotate(180deg)':'rotate(0)'};"><img src="img/icon/chevron-down.png" class="theme-icon"></span></span>
        </div>
        ${session.gradingOpen ? `
          <div class="modal-subpanel">
            <div class="modal-row">
              <span>Grading strictness</span>
              <select class="select-input" onchange="setTestOpt('grading', this.value)">
                <option value="exact" ${cfg.grading==='exact'?'selected':''}>Exact match</option>
                <option value="lenient" ${cfg.grading==='lenient'?'selected':''}>Lenient (ignore case/typos)</option>
              </select>
            </div>
          </div>
        ` : ''}

        <div class="modal-actions">
          <button class="btn-primary" title="Create new test (Enter)" onclick="startTest()">Create new test</button>
        </div>

        <div class="modal-footer-row">
          <span></span>
          <button class="btn-ghost" title="Cancel (Esc)" onclick="go('${closeTarget}')">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

function toggleTestSection(key){
  session[key] = !session[key];
  renderTestSetup();
}


function setTestOpt(key, value){
  session.testConfig[key] = value;
}

function toggleTestOpt(key, btn){
  session.testConfig[key] = !session.testConfig[key];
  if(key === 'starredOnly'){
    renderTestSetup(); // re-render to update the max question count shown
    return;
  }
  btn.classList.toggle('on');
}

function startTest(){
  const s = getSet(currentSetId);
  const cfg = session.testConfig;
  const base = testBaseTerms(s);
  const basePool = cfg.starredOnly ? base.filter(t=>t.starred) : base;
  if(basePool.length === 0){
    alert('No starred terms found. Turn off "Study only starred terms" or star some terms first.');
    return;
  }
  const qCountEl = document.getElementById('qCount');
  const requested = qCountEl ? parseInt(qCountEl.value) : parseInt(cfg.count);
  cfg.count = Math.max(1, Math.min(basePool.length, requested || basePool.length));

  const types = [];
  if(cfg.trueFalse) types.push('tf');
  if(cfg.multipleChoice) types.push('mc');
  if(cfg.matching) types.push('matching');
  if(cfg.written) types.push('written');
  if(types.length===0) types.push('mc');

  const shuffled = shuffle(basePool);
  let chosenTerms = shuffled.slice(0, cfg.count);
  if(session.testSetIds?.length > 1){
    const represented = new Set();
    const first = [], rest = [];
    shuffled.forEach(t => {
      (represented.has(t._sourceSetId) ? rest : first).push(t);
      represented.add(t._sourceSetId);
    });
    chosenTerms = first.concat(rest).slice(0, cfg.count);
  }

  // Matching is always added as its own question block (when enabled),
  // and can appear alongside other question types.
  const nonMatchingTypes = types.filter(t=>t!=='matching');
  const questions = [];

  if(types.includes('matching')){
    const matchTerms = chosenTerms.slice(0, Math.min(8, chosenTerms.length));
    questions.push(buildMatchingQuestion(matchTerms, cfg));
  }
  if(nonMatchingTypes.length>0){
    chosenTerms.forEach(term=>{
      const type = nonMatchingTypes[Math.floor(Math.random()*nonMatchingTypes.length)];
      questions.push(buildTestQuestion(type, term, s, cfg));
    });
  }

  session.testQuestions = questions;
  if(session.testMinutes) session.testDeadline = Date.now() + session.testMinutes * 60000;
  go('test', session);
}

let testClockTimeout;
function updateTestClock(){
  clearTimeout(testClockTimeout);
  if(view !== 'test' || !session.testDeadline) return;
  const remaining = session.testDeadline - Date.now();
  if(remaining <= 0){ submitTest(); return; }
  const seconds = Math.ceil(remaining / 1000);
  const clock = document.getElementById('testClock');
  if(clock) clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  testClockTimeout = setTimeout(updateTestClock, remaining % 1000 || 1000);
}
document.addEventListener('visibilitychange', () => { if(!document.hidden) updateTestClock(); });

function buildTestQuestion(type, term, s, cfg){
  const answerWithTerm = cfg.answerWith === 'both'
    ? Math.random() < 0.5
    : cfg.answerWith === 'term';
  if(type==='tf'){
    const isTrue = Math.random() < 0.5;
    const field = answerWithTerm ? 'term' : 'definition';
    let shownDef = answerWithTerm ? term.term : term.definition;
    if(!isTrue){
      const others = distractorPoolFor(s, term.id, field);
      if(others.length>0) shownDef = others[Math.floor(Math.random()*others.length)][field];
      else shownDef = shownDef + ' (other)';
    }
    return { type:'tf', term, shownDef, correctAnswer: isTrue, userAnswer:null, answerWithTerm };
  } else if(type==='written'){
    return { type:'written', term, userAnswer:'', answerWithTerm };
  } else {
    const field = answerWithTerm ? 'term' : 'definition';
    const pool = distractorPoolFor(s, term.id, field);
    const wrongs = shuffle(pool).slice(0, Math.min(3,pool.length)).map(t=>t[field]);
    const options = shuffle([term[field], ...wrongs]);
    return { type:'mc', term, options, userAnswer:null, answerWithTerm };
  }
}

function buildMatchingQuestion(terms, cfg){
  const right = shuffle(terms.map(t=>({id:t.id, text:t.definition})));
  return { type:'matching', terms, right, matches:{}, selectedRight:null };
}

function matchingAnswerCorrect(q, term){
  const chosen = q.right.find(answer => answer.id === q.matches[term.id]);
  return !!chosen && chosen.text === term.definition;
}

function renderTest(){
  const s = getSet(currentSetId);
  const qs = session.testQuestions;
  const prevScrollEl = root.querySelector('.study-body');
  const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

  const qHtml = qs.map((q,i)=>{
    let body='';
    if(q.type==='tf'){
      body = `
        <div style="margin-bottom:12px; color:var(--ink-3);">${q.answerWithTerm?'Term':'Definition'}: <strong style="color:var(--ink);">${escapeHtml(q.shownDef)}</strong></div>
        <div class="tf-row">
          <div class="tf-choice ${q.userAnswer===true?'sel':''}" onclick="setTfAnswer(${i}, true)">True</div>
          <div class="tf-choice ${q.userAnswer===false?'sel':''}" onclick="setTfAnswer(${i}, false)">False</div>
        </div>
      `;
    } else if(q.type==='mc'){
      body = `<div class="choices">
        ${q.options.map((opt,oi)=>`
          <button class="choice ${q.userAnswer===opt?'sel':''}" style="${q.userAnswer===opt?'border-color:var(--accent);':''}" onclick="setMcAnswer(${i}, ${jsArg(opt)})">
            <span class="idx">${oi+1}</span><span>${escapeHtml(opt||'(empty)')}</span>
          </button>
        `).join('')}
      </div>`;
    } else if(q.type==='matching'){
      body = renderMatchingBody(q, i);
    } else {
      body = `<input type="text" class="written-input" placeholder="Your answer" value="${escapeAttr(q.userAnswer)}" oninput="setWrittenAnswer(${i}, this.value)">`;
    }
    const qterm = q.type==='matching' ? 'Match each term to its definition' : (q.answerWithTerm ? q.term.definition : q.term.term);
    return `
      <div class="test-q">
        <div class="qn">${i+1} of ${qs.length}</div>
        <div class="qterm">${escapeHtml(qterm)}</div>
        ${body}
      </div>
    `;
  }).join('');

  const isMultiSet = Array.isArray(session.testSetIds) && session.testSetIds.length > 1;
  root.innerHTML = `
    <div class="study-screen">
     <div class="study-sheet">
      <div class="study-top">
        <div class="left">Test ${session.testDeadline ? '<span id="testClock" role="timer" aria-label="Time remaining"></span>' : ''}</div>
        <div class="center"><span class="setname">${escapeHtml(s.title)}${session.reviewLabel && !s.isVirtualMistakes ? ' · ' + escapeHtml(session.reviewLabel) : ''}</span></div>
        <div class="right">${studyThemeBtnHtml()}<button class="icon-btn" title="Close (Esc)" onclick="go('${isMultiSet ? 'home' : 'detail'}')"><img src="img/icon/x.png" class="theme-icon"></button></div>
      </div>
      <div class="study-body">
        <div class="study-inner">
          ${qHtml}
          <div style="text-align:center; margin-top:10px;">
            <button class="btn-primary" title="Submit test (Ctrl+Enter)" onclick="submitTest()">Submit</button>
          </div>
        </div>
      </div>
     </div>
    </div>
  `;
  const newScrollEl = root.querySelector('.study-body');
  if(newScrollEl) newScrollEl.scrollTop = prevScrollTop;
  if(session.testDeadline) updateTestClock();
}

function renderMatchingBody(q, qi){
  const usedRightIds = new Set(Object.values(q.matches));
  const bankItems = q.right.filter(r=>!usedRightIds.has(r.id));

  const rows = q.terms.map(t=>{
    const rightId = q.matches[t.id];
    const rightItem = rightId ? q.right.find(r=>r.id===rightId) : null;
    return `
      <div class="matching-row">
        <div class="matching-fixed">${escapeHtml(t.term)}</div>
        <div class="matching-drop ${rightItem?'filled':''}"
          ondragover="matchZoneDragOver(event)"
          ondragleave="matchZoneDragLeave(event)"
          ondrop="matchZoneDrop(event, ${qi}, ${jsArg(t.id)})"
          onclick="matchZoneClick(${qi}, ${jsArg(t.id)})">
          <span>${rightItem ? escapeHtml(rightItem.text) : 'Drag an answer here'}</span>
          ${rightItem ? `<span class="remove-x" onclick="event.stopPropagation(); matchRemove(${qi}, ${jsArg(t.id)})"><img src="img/icon/x.png" class="theme-icon"></span>` : ''}
        </div>
      </div>
    `;
  }).join('');

  const bankHtml = bankItems.map(r=>`
    <div class="matching-chip ${q.selectedRight===r.id?'picked':''}"
      draggable="true"
      ondragstart="matchChipDragStart(event, ${qi}, ${jsArg(r.id)})"
      ondragend="matchChipDragEnd(event)"
      onclick="matchChipClick(${qi}, ${jsArg(r.id)})">
      ${escapeHtml(r.text)}
    </div>
  `).join('');

  return `
    <div class="matching-rows">${rows}</div>
    <div class="matching-bank-label"></div>
    <div class="matching-bank">${bankHtml || '<span style="color:var(--ink-3);">All matched</span>'}</div>
  `;
}

function matchZoneDragOver(e){ e.preventDefault(); e.currentTarget.classList.add('over'); }
function matchZoneDragLeave(e){ e.currentTarget.classList.remove('over'); }

function matchZoneDrop(e, qi, leftId){
  e.preventDefault();
  e.currentTarget.classList.remove('over');
  const rightId = e.dataTransfer.getData('text/plain');
  if(!rightId) return;
  assignMatch(qi, leftId, rightId);
}

function matchChipDragStart(e, qi, rightId){
  e.dataTransfer.setData('text/plain', rightId);
  e.dataTransfer.effectAllowed = 'move';
  e.currentTarget.classList.add('dragging');
}
function matchChipDragEnd(e){ e.currentTarget.classList.remove('dragging'); }

// Fallback tap/click for devices without good drag-and-drop support (mobile)
function matchChipClick(qi, rightId){
  const q = session.testQuestions[qi];
  q.selectedRight = (q.selectedRight === rightId) ? null : rightId;
  renderTest();
}
function matchZoneClick(qi, leftId){
  const q = session.testQuestions[qi];
  if(q.matches[leftId]) return; // already filled: use the <img src="img/icon/x.png" class="theme-icon"> button to remove
  if(q.selectedRight){
    assignMatch(qi, leftId, q.selectedRight);
    q.selectedRight = null;
  }
}

function assignMatch(qi, leftId, rightId){
  const q = session.testQuestions[qi];
  q.matches[leftId] = rightId;
  q.selectedRight = null;
  renderTest();
}
function matchRemove(qi, leftId){
  const q = session.testQuestions[qi];
  delete q.matches[leftId];
  renderTest();
}

function setTfAnswer(i, val){ session.testQuestions[i].userAnswer = val; renderTest(); }
function setMcAnswer(i, val){ session.testQuestions[i].userAnswer = val; renderTest(); }
function setWrittenAnswer(i, val){ session.testQuestions[i].userAnswer = val; }

function submitTest(){
  if(view !== 'test') return;
  clearTimeout(testClockTimeout);
  const qs = session.testQuestions;
  const cfg = session.testConfig || {};
  const lenient = cfg.grading === 'lenient';
  let correct = 0;
  let totalGraded = 0;
  const wrongIds = new Set();
  qs.forEach(q=>{
    if(q.type==='matching'){
      let allCorrect = q.terms.length>0;
      q.terms.forEach(t=>{
        const isRight = matchingAnswerCorrect(q, t);
        if(!isRight){ allCorrect = false; wrongIds.add(t.id); }
        setTermMastery(currentSetId, t.id, isRight);
      });
      q.isCorrect = allCorrect;
      totalGraded += q.terms.length;
      correct += q.terms.filter(t=>matchingAnswerCorrect(q, t)).length;
      return;
    }
    let isCorrect = false;
    if(q.type==='tf') isCorrect = (q.userAnswer===q.correctAnswer);
    else if(q.type==='mc') isCorrect = (q.userAnswer===(q.answerWithTerm?q.term.term:q.term.definition));
    else if(q.type==='written'){
      // Only a first guess: on the results page the learner decides for
      // themselves whether each written answer was right (see setWrittenVerdict).
      const target = q.answerWithTerm ? q.term.term : q.term.definition;
      isCorrect = String(q.userAnswer||'').trim() !== '' && normalizeAnswer(q.userAnswer, lenient) === normalizeAnswer(target, lenient);
    }
    q.isCorrect = isCorrect;
    totalGraded++;
    if(isCorrect) correct++; else wrongIds.add(q.term.id);
    const prevSnap = setTermMastery(currentSetId, q.term.id, isCorrect);
    if(q.type==='written') q.prevSnap = prevSnap; // lets a changed verdict undo this update
  });
  recordStudyActivity();
  go('results', {mode:'test', correct, total:totalGraded, questions:qs, retryIds:[...wrongIds], onlyIds:session.onlyIds, reviewLabel:session.reviewLabel, testSetIds:session.testSetIds, testMinutes:session.testMinutes, testConfig:session.testConfig});
}
