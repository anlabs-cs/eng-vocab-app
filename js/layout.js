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

/* ---------- Crisp inline SVG icons (Lucide-style, inherit currentColor) ---------- */
const ICON_SVGS = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'arrow-right-left': '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'import': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  'keyboard': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
  'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  'share-2': '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  'shuffle': '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  'star1': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  'undo': '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  'volume-2': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};

function iconHtml(name, extraClass){
  const body = ICON_SVGS[name] || '';
  const cls = extraClass ? `theme-icon ${extraClass}` : 'theme-icon';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function topNav(){
  return `
    <div class="topnav">
      <div class="brand" onclick="go('home')">EngVocabs</div>
      <div class="spacer"></div>
      <div class="drive-box" id="driveBox">${typeof driveUiHtml === 'function' ? driveUiHtml() : ''}</div>
      <button class="icon-btn" title="${currentTheme()==='light'?'Switch to dark mode':'Switch to light mode'} (D)" onclick="toggleTheme()">${iconHtml(currentTheme()==='light'?'moon':'sun')}</button>
    </div>
  `;
}

/* Light/dark button for the study screens (Flashcards / Learn / Test).
   Switches the theme in place WITHOUT re-rendering, so half-typed answers
   and the current card/question are left untouched. */
function studyThemeBtnHtml(){
  const light = currentTheme()==='light';
  return `<button class="icon-btn" id="studyThemeBtn" title="${light?'Switch to dark mode':'Switch to light mode'} (D)" onclick="studyToggleTheme()">${iconHtml(light?'moon':'sun')}</button>`;
}
function studyToggleTheme(){
  applyTheme(currentTheme()==='light' ? 'dark' : 'light');
  const b = document.getElementById('studyThemeBtn');
  if(b){
    const light = currentTheme()==='light';
    const label = (light ? 'Switch to dark mode' : 'Switch to light mode') + ' (D)';
    if(b.hasAttribute('data-tip')) b.dataset.tip = label;
    else b.title = label;
    b.innerHTML = iconHtml(light?'moon':'sun');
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
