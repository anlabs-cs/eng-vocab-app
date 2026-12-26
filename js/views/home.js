/* =========================================================
   HOME VIEW
   Clean notebook layout: Today summary + Quick tools + Sets
========================================================= */
let homeSearchQuery = '';
let homeSortMode = 'recent'; // 'recent' | 'starred' | 'title'
let multiTestModalOpen = false;
let multiTestDraft = null;

function defaultMultiTestDraft(){
  return {
    selectedIds: [],
    count: 20,
    customCount: false,
    minutes: 10,
    multipleChoice: true,
    trueFalse: false,
    matching: false,
    written: false,
    answerWith: 'definition',
    grading: 'exact'
  };
}

function setCardHtml(s){
  const ms = setMasteryStats(s);
  const displayTitle = s.title && s.title.trim() ? escapeHtml(s.title) : '(Draft)';
  return `
    <div class="set-card" onclick="openSet('${s.id}')">
      <div class="set-card-main">
        <div class="name">${displayTitle}${s.starred ? ' <svg class="bookmark-icon saved" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' : ''}</div>
        <div class="meta">${s.terms.length} term${s.terms.length===1?'':'s'}${s.terms.length ? ` · ${ms.pct}% known` : ''}</div>
        ${s.terms.length ? `<div class="mini-progress" title="${ms.mastered} / ${ms.total} known"><div class="mini-progress-fill" style="width:${ms.pct}%"></div></div>` : ''}
      </div>
      <button class="del" title="Delete set" aria-label="Delete set" onclick="event.stopPropagation(); deleteSet('${s.id}')"><img src="img/icon/x.png" class="theme-icon" alt=""></button>
    </div>
  `;
}

function groupSetsByRecency(sets){
  const now = Date.now();
  const drafts = sets.filter(s=>s.terms.length===0);
  const rest = sets.filter(s=>s.terms.length>0)
    .slice()
    .sort((a,b)=>(b.lastOpened||b.createdAt||0)-(a.lastOpened||a.createdAt||0));

  const groups = [];
  if(drafts.length>0){
    groups.push({
      label:'IN PROGRESS',
      sets: drafts.slice().sort((a,b)=>(b.lastOpened||b.createdAt||0)-(a.lastOpened||a.createdAt||0))
    });
  }

  const bucketIndex = {};
  rest.forEach(s=>{
    const ts = s.lastOpened || s.createdAt || now;
    const diffDays = (now - ts) / 86400000;
    let label;
    if(diffDays <= 7){
      label = 'THIS WEEK';
    } else {
      const d = new Date(ts);
      label = `IN ${d.toLocaleString('en-US',{month:'long'}).toUpperCase()} ${d.getFullYear()}`;
    }
    if(!(label in bucketIndex)){
      bucketIndex[label] = groups.length;
      groups.push({label, sets:[]});
    }
    groups[bucketIndex[label]].sets.push(s);
  });

  return groups;
}

function renderHome(){
  const streak = getStreak();
  const q = homeSearchQuery.trim().toLowerCase();
  const filtered = SETS.filter(s => !q || (s.title||'').toLowerCase().includes(q));

  let bodyHtml;
  if(SETS.length===0){
    bodyHtml = `
      <div class="empty-state">
        <div class="big">No sets yet</div>
        <div>Create a set, or import one from Data.</div>
        <div style="margin-top:20px;"><button class="btn-primary" title="Create a new set (N)" onclick="createNewSet()">Create a set</button></div>
      </div>
    `;
  } else if(filtered.length===0){
    bodyHtml = `
      <div class="empty-state">
        <div class="big">No results</div>
        <div>Try a different search term.</div>
      </div>
    `;
  } else if(homeSortMode==='starred'){
    const starred = filtered.filter(s=>s.starred)
      .slice()
      .sort((a,b)=>(b.lastOpened||b.createdAt||0)-(a.lastOpened||a.createdAt||0));
    bodyHtml = starred.length
      ? `<div class="set-grid">${starred.map(setCardHtml).join('')}</div>`
      : `<div class="empty-state"><div class="big">No saved sets</div><div>Open a set and click the bookmark icon to save it here.</div></div>`;
  } else if(homeSortMode==='title'){
    const sorted = filtered.slice().sort((a,b)=>(a.title||'').localeCompare(b.title||''));
    bodyHtml = `<div class="set-grid">${sorted.map(setCardHtml).join('')}</div>`;
  } else {
    const groups = groupSetsByRecency(filtered);
    bodyHtml = groups.map(g=>`
      <div class="set-group">
        <div class="set-group-label">${g.label}</div>
        <div class="set-grid">${g.sets.map(setCardHtml).join('')}</div>
      </div>
    `).join('');
  }

  root.innerHTML = `
    ${topNav()}
    <div class="page">
      ${SETS.length>0 ? todayHtml(streak) : ''}

      <section class="sets-section">
        <div class="section-head">
          <h2 class="section-title">Sets</h2>
          <button class="btn-ghost home-new-btn" title="Create a new set (N)" onclick="createNewSet()"><img src="img/icon/plus.png" class="theme-icon"> New</button>
        </div>

        ${SETS.length>1 ? `
          <div class="home-toolbar">
            <div class="search-box">
              <img src="img/icon/search.png" class="theme-icon search-icon" alt="">
              <input type="text" id="homeSearchInput" placeholder="Search sets" title="Search sets (/)"
                value="${escapeAttr(homeSearchQuery)}" oninput="setSearchQuery(this.value)">
            </div>
            <div class="sort-tabs" role="tablist" aria-label="Sort sets">
              <button type="button" class="sort-tab ${homeSortMode==='recent'?'active':''}" role="tab" aria-selected="${homeSortMode==='recent'}" onclick="setSortMode('recent')">Recent</button>
              <button type="button" class="sort-tab ${homeSortMode==='starred'?'active':''}" role="tab" aria-selected="${homeSortMode==='starred'}" onclick="setSortMode('starred')">Saved</button>
              <button type="button" class="sort-tab ${homeSortMode==='title'?'active':''}" role="tab" aria-selected="${homeSortMode==='title'}" onclick="setSortMode('title')">A–Z</button>
            </div>
          </div>
        ` : ''}

        ${bodyHtml}
      </section>
    </div>
    ${multiTestModalOpen ? multiSetTestModalHtml() : ''}
  `;
}

const STREAK_FLAME_SVG = '<svg class="streak-flame" viewBox="0 0 24 24" aria-hidden="true">'
  + '<path fill="currentColor" d="M12.2 1.8c.2 2.4-.9 4.2-2.2 5.7-.9 1.1-1.7 2-1.8 3.4-.7-.5-1.1-1.3-1.1-2.2 0-.4.1-.8.2-1.2-2.1 1.6-3.5 4.2-3.5 7 0 4.6 3.6 8.1 8.2 8.1s8.2-3.5 8.2-8.1c0-2.6-1.2-5.1-3.2-6.8.1.5.1 1 0 1.5-.2 1-.9 1.8-1.8 2.2.5-1.6.1-3.4-.9-4.8-.7-1-1.5-2.1-2.1-4.8z"/>'
  + '<path class="streak-flame-inner" d="M12.3 10.6c.2 1.6-.6 2.8-1.5 3.8-.6.7-1.1 1.3-1.1 2.2 0 1.8 1.4 3.2 3.2 3.2s3.2-1.4 3.2-3.2c0-1.6-.9-3.1-2.2-4-.5-.4-1.1-1-1.6-2z"/>'
  + '</svg>';

function streakTierClass(days){
  if(days >= 1000) return 'streak-t6';
  if(days >= 300) return 'streak-t5';
  if(days >= 200) return 'streak-t4';
  if(days >= 100) return 'streak-t3';
  if(days >= 30) return 'streak-t2';
  if(days >= 1) return 'streak-t1';
  return 'streak-t0';
}

/* "Today" block: daily header + streak badge + recommended practice + quick tools */
function todayHtml(streak){
  const cur = streak.current || 0;
  const tier = (cur > 0 && streak.studiedToday) ? streakTierClass(cur) : 'streak-t0';
  const title = cur > 0
    ? (streak.studiedToday ? `${cur}-day streak` : `Study today to keep your ${cur}-day streak`)
    : 'Study today to start a streak';
  const badgeHtml = `<span class="streak-badge ${tier}" title="${title}">${STREAK_FLAME_SVG}<span class="streak-num">${cur}</span></span>${streak.longest > cur ? `<span class="streak-best">best ${streak.longest}</span>` : ''}`;

  const activeMistakes = typeof allActiveMistakes === 'function' ? allActiveMistakes() : [];
  const resolvedMistakes = typeof allResolvedMistakes === 'function' ? allResolvedMistakes() : [];
  const hasMistakes = activeMistakes.length > 0 || resolvedMistakes.length > 0;
  const canMultiTest = SETS.filter(set => set.terms.length).length >= 2;

  const chips = [];
  if(hasMistakes){
    const pill = activeMistakes.length > 0
      ? `<span class="home-chip-count bad">${activeMistakes.length}</span>`
      : `<span class="home-chip-count ok">✓</span>`;
    chips.push(`<button type="button" class="home-chip" onclick="openMistakes()"><span>Mistakes</span>${pill}</button>`);
  }
  if(canMultiTest){
    chips.push(`<button type="button" class="home-chip" onclick="openMultiTestModal()"><span>Timed multi-set test</span></button>`);
  }

  return `
    <section class="today">
      <div class="today-head">
        <h1 class="today-title">Today</h1>
        <div class="today-streak">${badgeHtml}</div>
      </div>
      ${reviewPlanHtml()}
      ${chips.length ? `<div class="home-actions">${chips.join('')}</div>` : ''}
    </section>
  `;
}

function reviewPlanHtml(){
  const plan = typeof recommendedReview === 'function' ? recommendedReview(SETS) : {};
  if(!plan.set && !plan.nextDate) return '';
  if(!plan.set){
    return `<div class="today-caught-up"><span class="caught-up-tick">✓</span> All caught up · next review on <strong>${escapeHtml(plan.nextDate)}</strong></div>`;
  }
  const counts = [];
  if(plan.reviews) counts.push(`${plan.reviews} due`);
  if(plan.fresh) counts.push(`${plan.fresh} new`);
  return `
    <button type="button" class="today-card" onclick="startRecommendedReview()">
      <span class="today-card-main">
        <span class="today-card-kicker">Recommended practice</span>
        <span class="today-card-title">${escapeHtml(plan.set.title || '(Untitled)')}</span>
        ${counts.length ? `<span class="today-card-meta">${counts.join(' · ')}</span>` : ''}
      </span>
      <span class="today-card-go">Start →</span>
    </button>
  `;
}

function multiSetTestModalHtml(){
  const sets = SETS.filter(set => set.terms.length);
  if(sets.length < 2) return '';
  if(!multiTestDraft) multiTestDraft = defaultMultiTestDraft();
  const d = multiTestDraft;
  const selectedSet = new Set(d.selectedIds);
  const selectedSets = sets.filter(s => selectedSet.has(s.id));
  const totalTerms = selectedSets.reduce((n, s) => n + s.terms.length, 0);
  const maxQ = Math.max(1, totalTerms);
  const shownCount = d.customCount ? Math.min(Math.max(1, parseInt(d.count) || 1), maxQ) : Math.min(20, maxQ);
  const allSelected = selectedSets.length === sets.length;
  const canStart = selectedSets.length >= 2;

  return `
    <div class="modal-overlay" onclick="closeMultiTestModal()">
      <div class="modal multi-test-modal" onclick="event.stopPropagation()" role="dialog" aria-modal="true" aria-label="Timed multi-set test">
        <button class="modal-close" type="button" title="Close (Esc)" onclick="closeMultiTestModal()"><img src="img/icon/x.png" class="theme-icon" alt=""></button>
        <h2>Timed multi-set test</h2>
        <div class="multi-test-grid">
          <div class="multi-test-col">
            <div class="multi-test-col-head">
              <span class="multi-test-col-title">Sets</span>
              <button class="multi-test-link" type="button" onclick="toggleAllMultiTestSets()">${allSelected ? 'Clear all' : 'Select all'}</button>
            </div>
            <div class="multi-set-list">
              ${sets.map(set => {
                const checked = selectedSet.has(set.id);
                return `
                  <label class="multi-set-item${checked ? ' selected' : ''}">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleMultiTestSet('${escapeAttr(set.id)}')">
                    <span class="multi-set-name">${escapeHtml(set.title || '(Untitled)')}</span>
                    <span class="multi-set-count">${set.terms.length}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>

          <div class="multi-test-col multi-test-options-col">
            <div class="multi-test-col-head">
              <span class="multi-test-col-title">Test options</span>
            </div>

            <div class="multi-opt-row">
              <span>Questions${totalTerms > 0 ? ` <span class="multi-opt-sub">(max ${totalTerms})</span>` : ''}</span>
              <input class="num-input" type="number" min="1" max="${maxQ}" value="${shownCount}" oninput="setMultiTestField('count', Number(this.value) || 1, true)">
            </div>

            <div class="multi-opt-row">
              <span>Time limit (min)</span>
              <input class="num-input" type="number" min="1" max="180" value="${d.minutes}" oninput="setMultiTestField('minutes', Number(this.value) || 1)">
            </div>

            <div class="multi-opt-group">
              <span class="multi-opt-sub-label">Question types</span>
              <div class="multi-type-grid">
                <button class="pill-toggle${d.multipleChoice ? ' on' : ''}" type="button" onclick="toggleMultiTestType('multipleChoice')">Multiple choice</button>
                <button class="pill-toggle${d.trueFalse ? ' on' : ''}" type="button" onclick="toggleMultiTestType('trueFalse')">True/False</button>
                <button class="pill-toggle${d.matching ? ' on' : ''}" type="button" onclick="toggleMultiTestType('matching')">Matching</button>
                <button class="pill-toggle${d.written ? ' on' : ''}" type="button" onclick="toggleMultiTestType('written')">Written</button>
              </div>
            </div>

            <div class="multi-opt-row">
              <span>Answer with</span>
              <select class="select-input" onchange="setMultiTestField('answerWith', this.value)">
                <option value="definition"${d.answerWith === 'definition' ? ' selected' : ''}>Definition</option>
                <option value="term"${d.answerWith === 'term' ? ' selected' : ''}>Term</option>
                <option value="both"${d.answerWith === 'both' ? ' selected' : ''}>Mix both</option>
              </select>
            </div>

            ${d.written ? `
              <div class="multi-opt-row">
                <span>Written grading</span>
                <select class="select-input" onchange="setMultiTestField('grading', this.value)">
                  <option value="exact"${d.grading === 'exact' ? ' selected' : ''}>Exact match</option>
                  <option value="lenient"${d.grading === 'lenient' ? ' selected' : ''}>Lenient</option>
                </select>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="multi-test-footer">
          <div class="multi-test-summary">
            ${canStart
              ? `<strong>${selectedSets.length}</strong> sets · <strong>${totalTerms}</strong> terms`
              : 'Select at least 2 sets'}
          </div>
          <div class="multi-test-actions">
            <button class="btn-ghost" type="button" onclick="closeMultiTestModal()">Cancel</button>
            <button class="btn-primary" type="button" ${canStart ? '' : 'disabled'} onclick="startMultiTestFromHome()">Start test</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openMultiTestModal(){
  const validIds = new Set(SETS.filter(s => s.terms.length).map(s => s.id));
  if(!multiTestDraft){
    multiTestDraft = defaultMultiTestDraft();
  } else {
    multiTestDraft.selectedIds = multiTestDraft.selectedIds.filter(id => validIds.has(id));
  }
  multiTestModalOpen = true;
  renderHome();
}

function closeMultiTestModal(){
  if(!multiTestModalOpen) return;
  multiTestModalOpen = false;
  renderHome();
}

function toggleMultiTestSet(id){
  if(!multiTestDraft) multiTestDraft = defaultMultiTestDraft();
  const listEl = document.querySelector('.multi-set-list');
  const scrollTop = listEl ? listEl.scrollTop : 0;
  const idx = multiTestDraft.selectedIds.indexOf(id);
  if(idx >= 0) multiTestDraft.selectedIds.splice(idx, 1);
  else multiTestDraft.selectedIds.push(id);
  renderHome();
  const nextList = document.querySelector('.multi-set-list');
  if(nextList) nextList.scrollTop = scrollTop;
}

function toggleAllMultiTestSets(){
  if(!multiTestDraft) multiTestDraft = defaultMultiTestDraft();
  const allIds = SETS.filter(s => s.terms.length).map(s => s.id);
  const listEl = document.querySelector('.multi-set-list');
  const scrollTop = listEl ? listEl.scrollTop : 0;
  multiTestDraft.selectedIds = multiTestDraft.selectedIds.length === allIds.length ? [] : allIds;
  renderHome();
  const nextList = document.querySelector('.multi-set-list');
  if(nextList) nextList.scrollTop = scrollTop;
}

function toggleMultiTestType(key){
  if(!multiTestDraft) multiTestDraft = defaultMultiTestDraft();
  const keys = ['multipleChoice', 'trueFalse', 'matching', 'written'];
  const activeCount = keys.filter(k => multiTestDraft[k]).length;
  if(multiTestDraft[key] && activeCount <= 1) return; // keep at least one type enabled
  multiTestDraft[key] = !multiTestDraft[key];
  renderHome();
}

function setMultiTestField(key, val, markCustom){
  if(!multiTestDraft) multiTestDraft = defaultMultiTestDraft();
  multiTestDraft[key] = val;
  if(markCustom) multiTestDraft.customCount = true;
}

function startMultiTestFromHome(){
  if(!multiTestDraft) return;
  const d = multiTestDraft;
  const validSets = SETS.filter(s => s.terms.length && d.selectedIds.includes(s.id));
  if(validSets.length < 2){ alert('Choose at least two sets.'); return; }
  const ids = validSets.map(s => s.id);
  const totalTerms = validSets.reduce((n, s) => n + s.terms.length, 0);
  const minutes = Math.max(1, Math.min(180, parseInt(d.minutes) || 10));
  const testConfig = {
    count: Math.max(1, Math.min(totalTerms, d.customCount ? (parseInt(d.count) || 1) : Math.min(20, totalTerms))),
    starredOnly: false,
    trueFalse: !!d.trueFalse,
    multipleChoice: !!d.multipleChoice,
    matching: !!d.matching,
    written: !!d.written,
    answerWith: d.answerWith,
    grading: d.grading
  };
  multiTestModalOpen = false;
  currentSetId = ids[0];
  go('test-setup', { testSetIds: ids, testMinutes: minutes, testConfig, autoStart: true });
}

function startRecommendedReview(){
  const plan = recommendedReview(SETS);
  if(!plan.set){ renderHome(); return; }
  currentSetId = plan.set.id;
  go('learn', {onlyIds: plan.ids, reviewLabel: 'Recommended practice'});
}

function openMistakes(){
  currentSetId = MISTAKES_SET_ID;
  go('mistakes');
}

function setSearchQuery(val){
  homeSearchQuery = val;
  renderHome();
  const el = document.getElementById('homeSearchInput');
  if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}

function setSortMode(val){
  homeSortMode = val;
  renderHome();
}

function createNewSet(){
  const now = Date.now();
  const newSet = { id: uid(), title: '', terms: [], createdAt: now, lastOpened: now };
  SETS.unshift(newSet);
  saveSets(SETS);
  currentSetId = newSet.id;
  go('editor', {isNew:true});
}

function openSet(id){
  currentSetId = id;
  const s = getSet(id);
  if(s){ s.lastOpened = Date.now(); saveSets(SETS); }
  go('detail');
}

function deleteSet(id){
  if(!confirm('Delete this set? This action cannot be undone.')) return;
  SETS = SETS.filter(s=>s.id!==id);
  render(); // vanish first, persist after
  saveSets(SETS);
  if(typeof driveSyncNow === 'function') driveSyncNow(); // push the deletion to Drive right away
}
