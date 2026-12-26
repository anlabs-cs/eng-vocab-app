/* =========================================================
   MISTAKES NOTEBOOK VIEW (cross-set virtual notebook)
========================================================= */
let mistakesTab = 'active'; // 'active' | 'resolved'

function renderMistakes(){
  currentSetId = MISTAKES_SET_ID;
  loadHideState();

  const active = allActiveMistakes();
  const resolved = allResolvedMistakes();
  if(mistakesTab === 'resolved' && resolved.length === 0 && active.length > 0){
    mistakesTab = 'active';
  }
  const showingResolved = mistakesTab === 'resolved';
  const rows = showingResolved ? resolved : active;

  let listHtml;
  if(rows.length > 0){
    listHtml = `<div class="ruled">${rows.map(entry => mistakeRowHtml(entry, showingResolved)).join('')}</div>`;
  } else if(showingResolved){
    listHtml = `
      <div class="empty-state">
        <div class="big">No fixed terms yet</div>
        <div>Answer a missed term right ${MISTAKE_FIX_TARGET} times in a row to move it here.</div>
      </div>
    `;
  } else {
    listHtml = `
      <div class="empty-state">
        <div class="big">All caught up!</div>
        <div>Wrong answers from Flashcards, Learn, and Test will appear here automatically.</div>
      </div>
    `;
  }

  root.innerHTML = `
    ${topNav()}
    <div class="page">
      <div class="crumb"><a onclick="go('home')">← Library</a></div>
      <div class="set-header">
        <h1 class="set-title">Mistakes</h1>
        ${(active.length + resolved.length) > 0 ? `
          <div class="set-header-actions">
            <button class="btn-ghost" onclick="clearAllMistakesPrompt('all')">Clear all</button>
          </div>
        ` : ''}
      </div>
      <p class="mistakes-lead">Sorted by most missed. Answer right ${MISTAKE_FIX_TARGET} times in a row to mark a term fixed.</p>

      ${active.length > 0 ? `
        <div class="mode-tabs">
          <div class="mode-tab" title="Flashcards (F)" onclick="go('flashcards')">Flashcards</div>
          <div class="mode-tab" title="Learn (L)" onclick="go('learn')">Learn</div>
          <div class="mode-tab" title="Test (T)" onclick="go('test-setup')">Test</div>
        </div>
      ` : ''}

      <div class="term-section">
        <div class="term-list-header sticky-bar">
          <div class="term-filter-tabs">
            <button class="term-filter-tab ${!showingResolved ? 'active' : ''}" onclick="setMistakesTab('active')">To practice (${active.length})</button>
            <button class="term-filter-tab ${showingResolved ? 'active' : ''}" onclick="setMistakesTab('resolved')">Fixed (${resolved.length})</button>
          </div>
          <div class="mistake-header-actions">
            ${showingResolved && resolved.length > 0 ? `<button class="btn-ghost" onclick="clearAllMistakesPrompt('resolved')">Clear fixed</button>` : ''}
            ${rows.length > 0 ? `<button class="btn-ghost" onclick="toggleHideDefinitions()">${hideDefinitions ? 'Show' : 'Hide'}</button>` : ''}
          </div>
        </div>
        ${listHtml}
      </div>
    </div>
  `;
}

function mistakeRowHtml(entry, isResolved){
  const t = entry.term;
  const streak = Number(t.mistakeFixStreak) || 0;
  const badgeHtml = isResolved
    ? `<span class="fixed-badge">✓ Fixed</span> <span class="mistake-badge muted" title="Missed ${t.wrongCount} time${t.wrongCount===1?'':'s'}">×${t.wrongCount}</span>`
    : `<span class="mistake-badge" title="Missed ${t.wrongCount} time${t.wrongCount===1?'':'s'}">×${t.wrongCount}</span>${streak > 0 ? ` <span class="fix-progress-tag" title="${streak} of ${MISTAKE_FIX_TARGET} consecutive right answers">${streak}/${MISTAKE_FIX_TARGET}</span>` : ''}`;
  return `
    <div class="term-row">
      <div class="t">
        <div>${escapeHtml(t.term)} ${badgeHtml}</div>
        <div class="t-meta">
          ${t.pos ? `<span class="pos-tag">${escapeHtml(t.pos)}</span>` : ''}
          ${t.phonetic ? `<span class="phonetic">${escapeHtml(t.phonetic)}</span>` : ''}
          <a class="mistake-set-link" onclick="jumpToSourceSet('${entry.setId}')">${escapeHtml(entry.setTitle)}</a>
        </div>
      </div>
      <div class="sep"></div>
      <div class="d-def ${hideDefinitions ? 'revealable' : ''} ${hideDefinitions && !revealedIds.has(t.id) ? 'hidden-def' : ''}" ${hideDefinitions ? `onclick="toggleRevealTerm('${t.id}')" title="Click to show / hide this definition"` : ''}><span>${escapeHtml(t.definition)}</span></div>
      <div class="term-row-icons">
        <button class="icon-btn round-btn small" title="Read aloud" onclick="speak(${jsArg(t.term)},'en-US')"><img src="img/icon/volume-2.png" class="theme-icon"></button>
        <button class="icon-btn round-btn small" title="Remove from mistakes" onclick="dismissMistake('${entry.setId}', '${t.id}')"><img src="img/icon/x.png" class="theme-icon"></button>
      </div>
      ${t.example ? `<div class="d-example">“${escapeHtml(t.example)}”</div>` : ''}
    </div>
  `;
}

function setMistakesTab(tab){
  mistakesTab = tab === 'resolved' ? 'resolved' : 'active';
  renderMistakes();
}

function dismissMistake(setId, termId){
  const y = window.scrollY;
  clearTermMistake(setId, termId);
  renderMistakes();
  window.scrollTo(0, y);
}

function clearAllMistakesPrompt(scope){
  const mode = scope || 'all';
  const msg = mode === 'resolved'
    ? 'Clear all fixed terms from the Mistakes notebook? Your vocabulary and mastery progress will be kept.'
    : 'Clear the entire Mistakes notebook? Your vocabulary and mastery progress will be kept.';
  if(!confirm(msg)) return;
  clearMistakesScope(MISTAKES_SET_ID, mode);
  if(mode === 'all') mistakesTab = 'active';
  renderMistakes();
}

function jumpToSourceSet(setId){
  currentSetId = setId;
  const s = SETS.find(x => x.id === setId);
  if(s){ s.lastOpened = Date.now(); saveSets(SETS); }
  go('detail');
}
