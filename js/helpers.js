/* =========================================================
   HELPERS
========================================================= */
function escapeHtml(str){
  return String(str??'').replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function escapeAttr(str){ return escapeHtml(str); }
// safe to embed as a JS string argument inside an inline onclick="..." handler
function jsArg(str){ return escapeHtml(JSON.stringify(String(str??''))); }

/* Shared answer normalizer for Learn + Test.
   exact:   NFC + trim + lowercase (so Unikey "Unicode tổ hợp" input still matches)
   lenient: also drops punctuation and collapses spaces, keeping Vietnamese letters */
function normalizeAnswer(str, lenient){
  let v = String(str??'').normalize('NFC').trim().toLowerCase();
  if(lenient) v = v.replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim();
  return v;
}

/* ---------------------------------------------------------
   BULK IMPORT PARSER
   One term per line. Supported formats:
   - Tab separated (Excel / Google Sheets / Anki export):
       term <TAB> definition <TAB> example <TAB> part of speech <TAB> phonetic
   - CSV with the same column order ("quoted, fields" allowed)
   - term - definition   (also –, —, =, :, or a comma)
     only the FIRST separator splits, so the definition may contain commas/dashes
   Lines starting with # (Anki headers) are ignored. Basic HTML from Anki is stripped.
--------------------------------------------------------- */
function stripImportHtml(s){
  if(!/[<&]/.test(s)) return s;
  return s.replace(/<br\s*\/?>/gi,'; ')
    .replace(/<[^>]+>/g,'')
    .replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
    .replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
}

function parseCsvLine(line){
  const out = [];
  let cur = '', inQ = false;
  for(let i=0;i<line.length;i++){
    const c = line[i];
    if(inQ){
      if(c === '"' && line[i+1] === '"'){ cur += '"'; i++; }
      else if(c === '"') inQ = false;
      else cur += c;
    } else if(c === '"') inQ = true;
    else if(c === ',' || c === ';'){ out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const IMPORT_SEPARATORS = [' - ', ' – ', ' — ', ' = ', ': ', ':', ','];

function parseImportLine(line, csv){
  let cols;
  if(line.includes('\t')){
    cols = line.split('\t');
  } else if(csv || line.startsWith('"')){
    cols = parseCsvLine(line);
  } else {
    cols = [line];
    for(const sep of IMPORT_SEPARATORS){
      const at = line.indexOf(sep);
      if(at > 0){ cols = [line.slice(0, at), line.slice(at + sep.length)]; break; }
    }
  }
  cols = cols.map(c => stripImportHtml(c).trim());
  const [term = '', definition = '', example = '', pos = '', phonetic = ''] = cols;
  if(!term) return null;
  const t = { term, definition };
  if(example) t.example = example;
  if(pos) t.pos = pos;
  if(phonetic) t.phonetic = phonetic;
  return t;
}

// opts.csv: treat every line as CSV (used when a .csv file is loaded)
function parseImportText(text, opts){
  const csv = !!(opts && opts.csv);
  return String(text||'').split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#'))
    .map(l => parseImportLine(l, csv))
    .filter(Boolean);
}

/* Card faces shared by the detail preview and flashcards:
   front = term + part of speech + phonetic, back = definition + example */
function frontFaceHtml(t, metaId){
  const meta = [t.pos ? `<span class="pos-tag">${escapeHtml(t.pos)}</span>` : '', t.phonetic ? `<span class="phonetic">${escapeHtml(t.phonetic)}</span>` : ''].filter(Boolean).join(' ');
  const idAttr = metaId ? ` id="${escapeAttr(metaId)}"` : '';
  return `<div>${escapeHtml(t.term)}</div>${(meta || metaId) ? `<div class="face-meta${meta ? '' : ' hidden'}"${idAttr}>${meta}</div>` : ''}`;
}
function backFaceHtml(t, emptyText){
  return `<div>${escapeHtml(t.definition || emptyText)}</div>${t.example ? `<div class="face-example">“${escapeHtml(t.example)}”</div>` : ''}`;
}

/* ---------------------------------------------------------
   AUTO PHONETIC (IPA) FOR SINGLE ENGLISH WORDS
   Shared by Editor, Detail preview, Flashcards, and Learn.
--------------------------------------------------------- */
const _phoneticCache = {}; // single word (lowercased) -> phonetic string | null

function isSingleWord(term){
  const s = String(term || '').trim();
  return /^[A-Za-z][A-Za-z'-]*$/.test(s);
}

async function fetchPhonetic(word){
  const key = String(word || '').trim().toLowerCase();
  if(!isSingleWord(key)) return '';
  if(Object.prototype.hasOwnProperty.call(_phoneticCache, key)){
    return _phoneticCache[key] || '';
  }
  const url = 'https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key);
  const res = await fetch(url);
  if(!res.ok){
    if(res.status === 404) _phoneticCache[key] = null;
    throw new Error('phonetic failed');
  }
  const data = await res.json();
  let phonetic = '';
  if(Array.isArray(data)){
    for(const entry of data){
      if(entry && entry.phonetic && String(entry.phonetic).trim()){
        phonetic = String(entry.phonetic).trim();
        break;
      }
      if(entry && Array.isArray(entry.phonetics)){
        const hit = entry.phonetics.find(p => p && p.text && String(p.text).trim());
        if(hit){ phonetic = String(hit.text).trim(); break; }
      }
    }
  }
  _phoneticCache[key] = phonetic || null;
  return phonetic;
}

function injectPhoneticIntoEl(el, ph){
  if(!el || !el.isConnected || el.querySelector('.phonetic')) return;
  const span = document.createElement('span');
  span.className = 'phonetic';
  span.textContent = ph;
  const setLink = el.querySelector('.mistake-set-link');
  if(setLink){
    el.insertBefore(span, setLink);
    el.insertBefore(document.createTextNode(' '), setLink);
  } else {
    el.appendChild(span);
  }
  el.classList.remove('hidden');
}

function ensurePhonetic(setId, termId, metaElId){
  if(typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const owner = typeof findTermOwner === 'function' ? findTermOwner(termId, setId) : null;
  const term = owner && owner.term;
  if(!term || term.phonetic || !isSingleWord(term.term)) return;
  fetchPhonetic(term.term).then(ph => {
    if(!ph) return;
    if(!term.phonetic){
      term.phonetic = ph;
      if(typeof saveSets === 'function') saveSets(SETS);
    }
    if(metaElId) injectPhoneticIntoEl(document.getElementById(metaElId), ph);
    injectPhoneticIntoEl(document.getElementById('termMeta_' + term.id), ph);
  }).catch(() => {});
}

let _setPhoneticRunId = 0;
function ensureSetPhonetics(s){
  if(!s || !Array.isArray(s.terms)) return;
  if(typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const targets = s.terms.filter(t => t && !t.phonetic && isSingleWord(t.term));
  if(!targets.length) return;
  const runId = ++_setPhoneticRunId;
  const queue = targets.slice();
  let updated = false;
  async function worker(){
    while(queue.length && runId === _setPhoneticRunId){
      const t = queue.shift();
      try{
        const ph = await fetchPhonetic(t.term);
        if(!ph || runId !== _setPhoneticRunId) continue;
        if(!t.phonetic){
          t.phonetic = ph;
          updated = true;
        }
        injectPhoneticIntoEl(document.getElementById('termMeta_' + t.id), ph);
        if(typeof previewIndex === 'number' && s.terms[previewIndex] && s.terms[previewIndex].id === t.id){
          injectPhoneticIntoEl(document.getElementById('previewFaceMeta'), ph);
        }
      }catch(e){ /* ignore offline / not found */ }
    }
  }
  Promise.all([worker(), worker(), worker()]).then(() => {
    if(updated && runId === _setPhoneticRunId && typeof saveSets === 'function'){
      saveSets(SETS);
    }
  });
}
