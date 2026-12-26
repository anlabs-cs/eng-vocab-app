/* =========================================================
   HOME VIEW
   Search + "Recent" sort + history grouped by time
========================================================= */
let homeSearchQuery = '';
let homeSortMode = 'recent'; // 'recent' | 'starred' | 'title'

function setCardHtml(s){
  const ms = setMasteryStats(s);
  const displayTitle = s.title && s.title.trim() ? escapeHtml(s.title) : '(Draft)';
  return `
    <div class="set-card" onclick="openSet('${s.id}')">
      <div class="set-card-main">
        <div class="name">${displayTitle}${s.starred ? ' <svg class="bookmark-icon saved" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' : ''}</div>
        <div class="meta">${s.terms.length} term${s.terms.length===1?'':'s'}${s.terms.length ? ` · ${ms.pct}% known` : ''}</div>
        ${s.terms.length ? `<div class="mini-progress"><div class="mini-progress-fill" style="width:${ms.pct}%"></div></div>` : ''}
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
      : `<div class="empty-state"><div class="big">No saved sets</div><div>Open a set and click the star icon to save it here.</div></div>`;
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

      <div class="section-head">
        <h2 class="section-title">Sets</h2>
        <button class="btn-ghost" title="Create a new set (N)" onclick="createNewSet()"><img src="img/icon/plus.png" class="theme-icon"> New</button>
      </div>

      ${SETS.length>1 ? `
        <div class="home-toolbar">
          <div class="search-box">
            <img src="img/icon/search.png" class="theme-icon search-icon" alt="">
            <input type="text" id="homeSearchInput" placeholder="Search sets" title="Search sets (/)"
              value="${escapeAttr(homeSearchQuery)}" oninput="setSearchQuery(this.value)">
          </div>
          <select class="sort-select" onchange="setSortMode(this.value)" aria-label="Sort sets">
            <option value="recent" ${homeSortMode==='recent'?'selected':''}>Recent</option>
            <option value="starred" ${homeSortMode==='starred'?'selected':''}>Saved</option>
            <option value="title" ${homeSortMode==='title'?'selected':''}>A–Z</option>
          </select>
        </div>
      ` : ''}

      ${bodyHtml}
    </div>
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

/* "Today" block: daily header + TikTok-style streak badge */
function todayHtml(streak){
  const cur = streak.current || 0;
  const tier = (cur > 0 && streak.studiedToday) ? streakTierClass(cur) : 'streak-t0';
  const title = cur > 0
    ? (streak.studiedToday ? `${cur}-day streak` : `Study today to keep your ${cur}-day streak`)
    : 'Study today to start a streak';
  const badgeHtml = `<span class="streak-badge ${tier}" title="${title}">${STREAK_FLAME_SVG}<span class="streak-num">${cur}</span></span>${streak.longest > cur ? `<span class="streak-best">best ${streak.longest}</span>` : ''}`;
  const active = allActiveMistakes();
  const resolved = allResolvedMistakes();
  let mistakesHtml = '';
  if(active.length > 0){
    const setCount = new Set(active.map(x => x.setId)).size;
    const preview = active.slice(0, 3).map(x => `${escapeHtml(x.term.term)} (×${x.term.wrongCount})`).join(', ');
    const more = active.length > 3 ? ` · +${active.length - 3} more` : '';
    const sub = `${preview}${more}${setCount > 1 ? ` · across ${setCount} sets` : ''}`;
    mistakesHtml = `
      <button class="mistakes-home-btn" onclick="openMistakes()">
        <span class="mistakes-home-main">
          <span class="mistakes-home-title">Mistakes <span class="mistake-badge">${active.length}</span></span>
          <span class="mistakes-home-sub">${sub}</span>
        </span>
        <span class="mistakes-home-go">Practice →</span>
      </button>
    `;
  } else if(resolved.length > 0){
    mistakesHtml = `
      <button class="mistakes-home-link" onclick="openMistakes()">Mistakes · all caught up (${resolved.length} fixed) →</button>
    `;
  }
  return `
    <section class="today">
      <div class="today-head">
        <h1 class="today-title">Today</h1>
        <div class="today-streak">${badgeHtml}</div>
      </div>
      ${mistakesHtml}
    </section>
  `;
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