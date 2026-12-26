/* =========================================================
   LAYOUT: render dispatcher (+ login gate) + shared top nav.
   Loaded on every page, before the view files.
   Views that don't exist on the current page are skipped via
   typeof checks (e.g. index.html only loads home.js).
========================================================= */
const VIEW_RENDERERS = {
  'home': 'renderHome',
  'detail': 'renderDetail',
  'mistakes': 'renderMistakes',
  'editor': 'renderEditor',
  'flashcards': 'renderFlashcards',
  'learn': 'renderLearn',
  'test-setup': 'renderTestSetup',
  'test': 'renderTest',
  'results': 'renderResults'
};

function render(){
  if(typeof DriveSync !== 'undefined' && DriveSync.needsLogin()){
    document.title = 'EngVocabs';
    root.innerHTML = DriveSync.loginHtml();
    return;
  }
  const s = typeof currentSetId !== 'undefined' && typeof getSet === 'function' ? getSet(currentSetId) : null;
  document.title = (view !== 'home' && s && s.title) ? `EngVocabs - ${s.title}` : 'EngVocabs';
  const fn = window[VIEW_RENDERERS[view]];
  if(typeof fn === 'function') return fn();
}

function topNav(){
  return `
    <div class="topnav">
      <div class="brand" onclick="go('home')">EngVocabs</div>
      <div class="spacer"></div>
      <div class="drive-box" id="driveBox">${typeof driveUiHtml === 'function' ? driveUiHtml() : ''}</div>
      <button class="icon-btn" title="${currentTheme()==='light'?'Switch to dark mode':'Switch to light mode'} (D)" onclick="toggleTheme()">${currentTheme()==='light'?'<img src="img/icon/moon.png" class="theme-icon">':'<img src="img/icon/sun.png" class="theme-icon">'}</button>
    </div>
  `;
}

/* Light/dark button for the study screens (Flashcards / Learn / Test).
   Switches the theme in place WITHOUT re-rendering, so half-typed answers
   and the current card/question are left untouched. */
function studyThemeBtnHtml(){
  const light = currentTheme()==='light';
  return `<button class="icon-btn" id="studyThemeBtn" title="${light?'Switch to dark mode':'Switch to light mode'} (D)" onclick="studyToggleTheme()"><img src="img/icon/${light?'moon':'sun'}.png" class="theme-icon"></button>`;
}
function studyToggleTheme(){
  applyTheme(currentTheme()==='light' ? 'dark' : 'light');
  const b = document.getElementById('studyThemeBtn');
  if(b){
    const light = currentTheme()==='light';
    const label = (light ? 'Switch to dark mode' : 'Switch to light mode') + ' (D)';
    if(b.hasAttribute('data-tip')) b.dataset.tip = label;
    else b.title = label;
    b.innerHTML = `<img src="img/icon/${light?'moon':'sun'}.png" class="theme-icon">`;
  }
}

/* ---------- Instant hover tooltip (replaces delayed native title) ---------- */
(function initInstantTooltip(){
  let tipEl = null;
  let activeEl = null;

  function ensureEl(){
    if(tipEl && tipEl.isConnected) return tipEl;
    tipEl = document.createElement('div');
    tipEl.id = 'appTooltip';
    tipEl.className = 'app-tooltip';
    tipEl.setAttribute('role', 'tooltip');
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function formatTipHtml(text){
    const m = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(text);
    const esc = typeof escapeHtml === 'function'
      ? escapeHtml
      : s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    if(m && m[1]) return `${esc(m[1])} <kbd>${esc(m[2])}</kbd>`;
    return esc(text);
  }

  function hide(){
    activeEl = null;
    if(tipEl) tipEl.classList.remove('show');
  }

  function show(target){
    let text = target.getAttribute('title');
    if(text !== null){
      target.dataset.tip = text;
      target.removeAttribute('title');
    } else {
      text = target.dataset.tip || '';
    }
    text = text.trim();
    if(!text){ hide(); return; }

    const el = ensureEl();
    el.innerHTML = formatTipHtml(text);
    el.classList.remove('show');
    el.style.left = '-9999px';
    el.style.top = '-9999px';

    const r = target.getBoundingClientRect();
    const tw = el.offsetWidth;
    const th = el.offsetHeight;
    const gap = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = r.left + r.width / 2 - tw / 2;
    left = Math.max(8, Math.min(vw - tw - 8, left));
    let top = r.top - th - gap;
    if(top < 8) top = Math.min(vh - th - 8, r.bottom + gap);

    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
    activeEl = target;
    el.classList.add('show');
  }

  document.addEventListener('pointerover', e => {
    if(e.pointerType === 'touch') return;
    const target = e.target && e.target.closest ? e.target.closest('[title], [data-tip]') : null;
    if(!target || target.disabled){ hide(); return; }
    if(target === activeEl) return;
    show(target);
  });

  document.addEventListener('pointerout', e => {
    if(!activeEl) return;
    const next = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[title], [data-tip]') : null;
    if(next !== activeEl) hide();
  });

  document.addEventListener('pointerdown', hide, true);
  window.addEventListener('scroll', hide, true);
  window.addEventListener('blur', hide);
})();
