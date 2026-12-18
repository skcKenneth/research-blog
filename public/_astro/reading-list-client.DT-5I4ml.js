/* GitHub Pages project paths share one origin. Keep old keys read-only. */
(() => {
  const site = "research-blog";
  const guard = Symbol.for("kenneth:reading-bridge:" + site);
  if (window[guard]) return;
  window[guard] = true;
  const allowed = new Set(/*blog-ids*/["a-ripple-that-fooled-the-average","when-sparsification-invents-a-turing-instability","when-local-precision-hides-the-wrong-source","do-more-test-time-steps-make-better-forecasts","two-networks-one-spectrum-different-alarms","how-many-equilibria-did-the-optimizer-miss","what-must-a-traffic-model-remember","did-the-hotspot-move-or-did-it-grow","can-aggregate-observations-bound-an-epidemic","when-taking-turns-makes-a-system-unstable","when-early-warnings-cannot-tell-the-difference","when-solar-power-changes-fast","when-starting-over-finds-the-target-faster","assimilating-what-you-can-observe","can-a-mesh-preserve-the-event","from-simulation-to-certificate","one-integrator-across-the-fast-slow-boundary","random-stress-tests-are-not-certificates","when-a-reduced-ventilation-model-leaves-its-training-regime","when-a-traffic-solver-invents-a-jam","from-pixels-to-patrols","how-rare-is-a-flip","when-effective-diffusivity-stops-being-effective","when-polynomial-chaos-crosses-a-fold","topology-at-the-edge-of-resolution","when-entanglement-expires","can-adhesion-alone-sort-cells-into-tissues","how-much-tail-risk-a-gaussian-model-hides","when-an-american-put-should-be-exercised","when-simple-drug-release-laws-stop-being-enough","how-noise-flips-a-genetic-switch","tracking-mains-noise-without-losing-the-muscle-signal","when-michaelis-menten-stops-being-valid","when-one-reactor-has-three-temperatures","when-publication-count-selects-the-method","growing-domain-turing-topology","heterogeneous-morphoelastic-folding","robust-cstr-safety-envelope","positive-conservative-time-stepping","scientific-incentives-reliability","when-sustainable-harvesting-becomes-a-trap","rough-volatility-robust-hedging","intervention-calibrated-neural-odes","when-more-dna-makes-the-wrong-tree-more-certain","dimensional-equation-discovery","sparse-wave-blocking-excitable-media","when-randomness-defeats-natural-selection","sequential-nonlinear-model-discrimination","when-the-fit-is-not-the-model","when-treatment-spills-over","when-the-timetable-lies","designing-for-the-missing-sensor","the-alarm-before-the-heat","2026-02-23-blog-post-2","2026-02-15-blog-post-1","2026-01-19-blog-post-4","2026-01-17-blog-post-1","2026-01-10-blog-post-2","2025-12-26-blog-post-5","2025-12-19-blog-post-4","2025-11-28-blog-post-5","2025-11-22-blog-post-3","2025-11-22-blog-post-4","2025-11-02-blog-post-2","2025-11-01-blog-post-1","2025-10-31-blog-post-8","2025-10-28-blog-post-7","2025-10-25-blog-post-6","2025-10-18-blog-post-5","2025-10-11-blog-post-4","2025-10-07-blog-post-3","2025-10-05-blog-post-2","2025-10-04-blog-post-1","2025-07-25-blog-post-3","2025-07-24-blog-post-2","2025-07-23-blog-post-1","2025-02-23-blog-post-1","2024-12-26-blog-post-4","2024-10-30-blog-post-2"]/*end-blog-ids*/);
  const lists = (()=>{
/** Reading references only: independent of every teaching/learning storage key. */
const READING_STORAGE_KEY='kenneth-reading-list:v1';
const READING_VERSION=1;
const ID=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ACTOR=/^[a-zA-Z0-9-]{1,80}$/;
const timestamp=value=>Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
const validId=id=>typeof id==='string'&&id.length<=180&&ID.test(id);
const emptyReadingState=()=>({version:READING_VERSION,records:[]});
function validRecord(record) {
  return record&&typeof record==='object'&&!Array.isArray(record)&&validId(record.id)&&typeof record.saved==='boolean'&&timestamp(record.at)&&typeof record.actor==='string'&&ACTOR.test(record.actor);
}
function parseReadingState(raw) {
  if(!raw)return emptyReadingState();
  try {
    const data=typeof raw==='string'?JSON.parse(raw):raw;
    if(!data||data.version!==READING_VERSION||!Array.isArray(data.records)||data.records.length>20000||!data.records.every(validRecord))return emptyReadingState();
    return mergeReadingStates(emptyReadingState(),{version:READING_VERSION,records:data.records});
  }catch{return emptyReadingState();}
}
/** Tombstones survive imports and cross-tab updates, preventing stale saves from reappearing. */
function mergeReadingStates(...states) {
  const records=new Map();
  for(const state of states)for(const candidate of state.records||[]) {
    if(!validRecord(candidate))continue;
    const previous=records.get(candidate.id);
    if(!previous||candidate.at>previous.at||candidate.at===previous.at&&(Number(!candidate.saved)>Number(!previous.saved)||candidate.saved===previous.saved&&candidate.actor>previous.actor)) {
      records.set(candidate.id,{id:candidate.id,saved:candidate.saved,at:candidate.at,actor:candidate.actor});
    }
  }
  return {version:READING_VERSION,records:[...records.values()].sort((a,b)=>a.id.localeCompare(b.id))};
}
function setReadingArticle(state,id,saved,at=Date.now(),actor='local') {
  if(!validId(id)||typeof saved!=='boolean'||!timestamp(at)||!ACTOR.test(actor))throw new Error('Invalid reading-list operation');
  const latest=Math.max(-1,...state.records.filter(item=>item.id===id).map(item=>item.at));
  return mergeReadingStates(state,{records:[{id,saved,at:Math.max(at,latest+1),actor}]});
}
const savedReadingArticles=state=>state.records.filter(record=>record.saved).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
function exportReadingList(state) {
  return JSON.stringify({format:'kenneth-reading-list',version:READING_VERSION,items:savedReadingArticles(state).map(record=>({id:record.id,savedAt:record.at}))},null,2);
}
function importReadingList(raw,state,knownIds,now=Date.now(),actor='import') {
  if(typeof raw!=='string'||raw.length>2000000)throw new Error('Invalid reading-list file');
  const data=JSON.parse(raw);
  if(!data||data.format!=='kenneth-reading-list'||data.version!==READING_VERSION||!Array.isArray(data.items)||data.items.length>10000)throw new Error('Unsupported reading-list file');
  if(!data.items.every(item=>item&&typeof item==='object'&&!Array.isArray(item)&&validId(item.id)&&timestamp(item.savedAt)&&Object.keys(item).every(key=>['id','savedAt'].includes(key))))throw new Error('Invalid reading-list entries');
  const allowed=new Set(knownIds),seen=new Set();let next=state,imported=0,skipped=0;
  for(const item of data.items) {
    if(seen.has(item.id))continue;seen.add(item.id);
    if(!allowed.has(item.id)){skipped++;continue;}
    next=setReadingArticle(next,item.id,true,Math.max(now,item.savedAt),actor);imported++;
  }
  return {state:next,imported,skipped};
}

return {parseReadingState,mergeReadingStates};})();
  const positions = (()=>{
/** Article positions only. Never reads or writes bookmarks or learning records. */
const POSITION_STORAGE_KEY = 'kenneth-reading-position:v1';
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ACTOR = /^[a-zA-Z0-9-]{1,80}$/;
const own = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key));
const integer = value => Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER;
const validId = value => typeof value === 'string' && value.length <= 180 && ID.test(value);
const validHeading = value => typeof value === 'string' && value.length > 0 && value.length <= 512 && !/[\u0000-\u001f\u007f]/u.test(value);
const validStamp = value => own(value, ['clock', 'actor']) && integer(value.clock) && typeof value.actor === 'string' && ACTOR.test(value.actor);
const initialReset = () => ({ clock: 0, actor: 'initial' });
const emptyPositionState = () => ({ version: 1, records: [] });
const comparePositionStamp = (a, b) => a.clock - b.clock || (a.actor > b.actor ? 1 : a.actor < b.actor ? -1 : 0);
function validPosition(value) {
  return own(value, ['headingId', 'locale', 'sectionId', 'outline', 'stamp', 'at']) && validHeading(value.headingId)
    && ['en', 'zh-Hant'].includes(value.locale) && (value.sectionId === null || validId(value.sectionId))
    && typeof value.outline === 'string' && /^[a-f0-9]{8}$/.test(value.outline) && validStamp(value.stamp) && integer(value.at);
}
function validRecord(value) {
  return own(value, ['id', 'reset', 'position']) && validId(value.id) && validStamp(value.reset)
    && (value.position === null || validPosition(value.position) && comparePositionStamp(value.position.stamp, value.reset) > 0);
}
function copyRecord(record) {
  const position = record.position;
  return { id: record.id, reset: { ...record.reset }, position: position ? {
    headingId: position.headingId, locale: position.locale, sectionId: position.sectionId,
    outline: position.outline, stamp: { ...position.stamp }, at: position.at
  } : null };
}
/** The greatest reset generation wins before positions are compared. Old queued writes cannot revive it. */
function mergePositionStates(...states) {
  const records = new Map();
  for (const state of states) for (const candidate of state?.records || []) {
    if (!validRecord(candidate)) continue;
    const previous = records.get(candidate.id);
    const resetOrder = previous ? comparePositionStamp(candidate.reset, previous.reset) : 1;
    if (!previous || resetOrder > 0 || resetOrder === 0 && candidate.position && (!previous.position ||
      comparePositionStamp(candidate.position.stamp, previous.position.stamp) > 0 ||
      comparePositionStamp(candidate.position.stamp, previous.position.stamp) === 0 && JSON.stringify(copyRecord(candidate).position) > JSON.stringify(previous.position))) {
      records.set(candidate.id, copyRecord(candidate));
    }
  }
  return { version: 1, records: [...records.values()].sort((a, b) => a.id.localeCompare(b.id, 'en')) };
}
function parsePositionState(raw) {
  if (!raw) return emptyPositionState();
  try {
    if (typeof raw === 'string' && raw.length > 2000000) return emptyPositionState();
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!own(value, ['version', 'records']) || value.version !== 1 || !Array.isArray(value.records)
      || value.records.length > 5000 || !value.records.every(validRecord)) return emptyPositionState();
    return mergePositionStates(value);
  } catch { return emptyPositionState(); }
}
function positionGeneration(state, id) {
  return state.records.find(record => record.id === id)?.reset || initialReset();
}
function getReadingPosition(state, id) {
  return state.records.find(record => record.id === id)?.position || null;
}
/** expectedReset is captured when the document starts; a clear in another tab invalidates it. */
function setReadingPosition(state, id, value, actor, at = Date.now(), expectedReset = positionGeneration(state, id)) {
  if (!validId(id) || !ACTOR.test(actor) || !integer(at) || !validStamp(expectedReset)) throw new Error('Invalid position operation');
  const record = state.records.find(item => item.id === id);
  const reset = positionGeneration(state, id);
  if (comparePositionStamp(reset, expectedReset) !== 0) return state;
  const clock = Math.max(reset.clock, record?.position?.stamp.clock || 0) + 1;
  const position = { headingId: value.headingId, locale: value.locale, sectionId: value.sectionId ?? null,
    outline: value.outline, stamp: { clock, actor }, at };
  if (!validPosition(position)) throw new Error('Invalid article position');
  return mergePositionStates(state, { records: [{ id, reset, position }] });
}
function clearReadingPosition(state, id, actor) {
  if (!validId(id) || !ACTOR.test(actor)) throw new Error('Invalid position clear');
  const record = state.records.find(item => item.id === id);
  const clock = Math.max(record?.reset.clock || 0, record?.position?.stamp.clock || 0) + 1;
  return mergePositionStates(state, { records: [{ id, reset: { clock, actor }, position: null }] });
}
/** Outline fingerprint detects editorial changes, not a security or content-proof hash. */
function headingOutline(headings) {
  let hash = 2166136261;
  for (const char of headings.map(heading => heading.slug).join('\n')) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 16777619); }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
function mappedHeading(headingId, fromLocale, toLocale, sections) {
  return sections.find(section => section[fromLocale] === headingId)?.[toLocale] || null;
}
function resolveReadingPosition(position, headings, sections, locale) {
  if (!position) return { status: 'empty' };
  let headingId = position.headingId;
  if (position.locale !== locale) {
    const section = sections.find(item => item.id === position.sectionId && item[position.locale] === position.headingId);
    if (!section) return { status: 'unmapped' };
    headingId = section[locale];
  }
  const heading = headings.find(item => item.slug === headingId);
  if (!heading) return { status: 'stale' };
  return { status: 'ready', headingId, label: heading.text };
}

return {parsePositionState,mergePositionStates};})();
  const listKey = "kenneth:" + site + ":reading-list:v1";
  const positionKey = "kenneth:" + site + ":reading-position:v1";
  function checked(raw, parse) {
    if (!raw) return parse(null);
    if (raw.length > 2000000) throw Error("Size");
    const value = JSON.parse(raw);
    const state = parse(value);
    if (value?.version !== 1 || !Array.isArray(value.records) || state.records.length !== value.records.length)
      throw Error("Format");
    return state;
  }
  function addMissing(current, incoming, merge) {
    const local = new Set(current.records.map(row => row.id));
    return merge(current, {
      records: incoming.records.filter(row => allowed.has(row.id) && !local.has(row.id))
    });
  }
  function copyOnce(kind, key, parse, merge) {
    try {
      const marker = key + ":legacy-read";
      if (localStorage.getItem(marker)) return;
      const current = checked(localStorage.getItem(key), parse);
      const legacy = checked(localStorage.getItem("kenneth-" + kind + ":v1"), parse);
      const next = addMissing(current, legacy, merge);
      if (next.records.length > current.records.length)
        localStorage.setItem(key, JSON.stringify(next));
      localStorage.setItem(marker, "1");
    } catch { /* Leave both states in place if storage is blocked or malformed. */ }
  }
  copyOnce("reading-list", listKey, lists.parseReadingState, lists.mergeReadingStates);
  copyOnce("reading-position", positionKey, positions.parsePositionState, positions.mergePositionStates);

  const list = document.querySelector("[data-reading-list]");
  if (!list) return;
  // Include articles released after the split in local export and import.
  for (const row of JSON.parse(list.dataset.articles || "[]")) allowed.add(row.id);
  const status = list.querySelector("[data-position-status]");
  const exportButton = list.querySelector("[data-position-export]");
  const fileInput = list.querySelector("[data-position-import]");
  if (!exportButton || !status || !fileInput) return;
  const zh = list.dataset.locale === "zh-Hant";
  const read = () => checked(localStorage.getItem(positionKey), positions.parsePositionState);
  const format = "kenneth-reading-position";
  exportButton.addEventListener("click", () => {
    try {
      const state = read();
      state.records = state.records.filter(row => allowed.has(row.id));
      const file = new Blob([JSON.stringify({format, site, state}, null, 2)], {type:"application/json"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = site + "-positions.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      status.textContent = zh ? "已匯出閱讀位置。" : "Positions exported.";
    } catch {
      status.textContent = zh ? "無法讀取本機紀錄。" : "Unable to read local data.";
    }
  });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2000000) throw Error("Size");
      const bundle = JSON.parse(await file.text());
      if (bundle.format !== format || bundle.site !== site || !bundle.state) throw Error("Site");
      const incoming = checked(JSON.stringify(bundle.state), positions.parsePositionState);
      const before = read();
      const next = addMissing(before, incoming, positions.mergePositionStates);
      const count = next.records.length - before.records.length;
      if (count) localStorage.setItem(positionKey, JSON.stringify(next));
      status.textContent = zh ? "新增 " + count + " 筆閱讀紀錄。" : "Added " + count + " records.";
    } catch {
      status.textContent = zh ? "請選擇本站的閱讀位置備份。原有紀錄已保留。" :
        "Choose a position backup from this blog. Existing records were kept.";
    } finally {
      fileInput.value = "";
    }
  });
})();

var e=`kenneth:research-blog:reading-list:v1`,t=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,n=/^[a-zA-Z0-9-]{1,80}$/,r=e=>Number.isSafeInteger(e)&&e>=0&&e<=864e13,i=e=>typeof e==`string`&&e.length<=180&&t.test(e),a=()=>({version:1,records:[]});function o(e){return e&&typeof e==`object`&&!Array.isArray(e)&&i(e.id)&&typeof e.saved==`boolean`&&r(e.at)&&typeof e.actor==`string`&&n.test(e.actor)}function s(e){if(!e)return a();try{let t=typeof e==`string`?JSON.parse(e):e;return!t||t.version!==1||!Array.isArray(t.records)||t.records.length>2e4||!t.records.every(o)?a():c(a(),{version:1,records:t.records})}catch{return a()}}function c(...e){let t=new Map;for(let n of e)for(let e of n.records||[]){if(!o(e))continue;let n=t.get(e.id);(!n||e.at>n.at||e.at===n.at&&(Number(!e.saved)>Number(!n.saved)||e.saved===n.saved&&e.actor>n.actor))&&t.set(e.id,{id:e.id,saved:e.saved,at:e.at,actor:e.actor})}return{version:1,records:[...t.values()].sort((e,t)=>e.id.localeCompare(t.id))}}function l(e,t,a,o=Date.now(),s=`local`){if(!i(t)||typeof a!=`boolean`||!r(o)||!n.test(s))throw Error(`Invalid reading-list operation`);let l=Math.max(-1,...e.records.filter(e=>e.id===t).map(e=>e.at));return c(e,{records:[{id:t,saved:a,at:Math.max(o,l+1),actor:s}]})}var u=e=>e.records.filter(e=>e.saved).sort((e,t)=>t.at-e.at||e.id.localeCompare(t.id));function d(e){return JSON.stringify({format:`kenneth-reading-list`,version:1,items:u(e).map(e=>({id:e.id,savedAt:e.at}))},null,2)}function f(e,t,n,a=Date.now(),o=`import`){if(typeof e!=`string`||e.length>2e6)throw Error(`Invalid reading-list file`);let s=JSON.parse(e);if(!s||s.format!==`kenneth-reading-list`||s.version!==1||!Array.isArray(s.items)||s.items.length>1e4)throw Error(`Unsupported reading-list file`);if(!s.items.every(e=>e&&typeof e==`object`&&!Array.isArray(e)&&i(e.id)&&r(e.savedAt)&&Object.keys(e).every(e=>[`id`,`savedAt`].includes(e))))throw Error(`Invalid reading-list entries`);let c=new Set(n),u=new Set,d=t,f=0,p=0;for(let e of s.items)if(!u.has(e.id)){if(u.add(e.id),!c.has(e.id)){p++;continue}d=l(d,e.id,!0,Math.max(a,e.savedAt),o),f++}return{state:d,imported:f,skipped:p}}var p=s(null),m=!0,h=globalThis.crypto?.randomUUID?.()||`tab-${Date.now()}-${Math.random().toString(36).slice(2)}`,g=new Set,_=()=>{for(let e of g)e()};function v(){try{return s(localStorage.getItem(e))}catch{return m=!1,s(null)}}p=v();function y(){try{localStorage.setItem(e,JSON.stringify(p)),m=!0}catch{m=!1}_()}function b(e,t){p=l(c(p,v()),e,t,Date.now(),h),y()}window.addEventListener(`storage`,t=>{if(t.key!==`kenneth:research-blog:reading-list:v1`||!t.newValue)return;let n=c(p,s(t.newValue)),r=JSON.stringify(n),i=r!==JSON.stringify(p);if(p=n,r!==t.newValue)try{localStorage.setItem(e,r)}catch{m=!1}i&&_()}),window.addEventListener(`pageshow`,e=>{e.persisted&&(p=c(p,v()),_())});for(let e of document.querySelectorAll(`[data-save-article]`)){if(e.dataset.readingInitialized===`true`)continue;e.dataset.readingInitialized=`true`;let t=e.querySelector(`button`),n=e.querySelector(`[data-save-status]`),r=e.dataset.articleId,i=e.dataset.locale===`zh-Hant`,a=()=>{let e=p.records.some(e=>e.id===r&&e.saved);t.disabled=!1,t.setAttribute(`aria-pressed`,String(e)),t.textContent=i?e?`已加入稍後閱讀`:`加入稍後閱讀`:e?`Saved for later`:`Save for later`,n.textContent=m?``:i?`瀏覽器未允許儲存；清單暫存於本頁。`:`Browser storage is unavailable; this list lasts for this page only.`};t.addEventListener(`click`,()=>{b(r,!p.records.some(e=>e.id===r&&e.saved)),m&&(n.textContent=i?`清單已更新，只儲存在這個瀏覽器。`:`List updated, in this browser only.`)}),g.add(a),a()}for(let e of document.querySelectorAll(`[data-reading-list]`)){if(e.dataset.readingInitialized===`true`)continue;e.dataset.readingInitialized=`true`;let t=e.dataset.locale===`zh-Hant`,n=(e,n)=>t?n:e,r=JSON.parse(e.dataset.articles||`[]`),i=new Map(r.map(e=>[e.id,e])),a=e.querySelector(`[data-reading-items]`),o=e.querySelector(`[data-reading-count]`),s=e.querySelector(`[data-reading-status]`),l=e.querySelector(`[data-reading-storage-status]`),_=e.querySelector(`[data-reading-export]`),x=e.querySelector(`[data-reading-import]`),S=()=>{a.replaceChildren();let e=u(p);if(_.disabled=e.length===0,o.textContent=n(`${e.length} saved article${e.length===1?``:`s`}`,`已收藏 ${e.length} 篇文章`),l.textContent=m?``:n(`Browser storage is unavailable. Export the list before closing this page.`,`瀏覽器未允許儲存，請在關閉本頁前匯出清單。`),!e.length){let e=document.createElement(`p`);e.className=`reading-empty`,e.textContent=n(`Your list is empty. Save an article to return to it later.`,`清單暫時未有文章。在文章頁按「加入稍後閱讀」，便可在這裡繼續閱讀。`),a.append(e)}for(let r of e){let e=i.get(r.id),o=document.createElement(`article`),c=document.createElement(`h2`),l=document.createElement(`button`);if(o.className=`reading-item`,e){let t=document.createElement(`a`);t.href=e.url,t.textContent=e.title,c.append(t)}else{c.textContent=r.id;let e=document.createElement(`p`);e.textContent=n(`This article is no longer in the current catalogue.`,`目前文章目錄已沒有這篇文章。`),o.append(e)}let u=document.createElement(`p`);u.className=`small`,u.textContent=n(`Saved `,`收藏於 `)+new Intl.DateTimeFormat(t?`zh-Hant`:`en-GB`,{dateStyle:`medium`}).format(r.at),l.type=`button`,l.className=`button secondary`,l.textContent=n(`Remove`,`移除`),l.setAttribute(`aria-label`,n(`Remove ${e?.title||r.id}`,`移除 ${e?.title||r.id}`)),l.addEventListener(`click`,()=>{let e=Array.from(a.children).indexOf(o);b(r.id,!1),s.textContent=n(`Article removed.`,`已移除文章。`);let t=a.querySelectorAll(`button`);(t[Math.min(e,t.length-1)]||x).focus()}),o.prepend(c),o.append(u,l),a.append(o)}};_.addEventListener(`click`,()=>{let e=new Blob([d(p)],{type:`application/json`}),t=URL.createObjectURL(e),r=document.createElement(`a`);r.href=t,r.download=`kenneth-reading-list.json`,r.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3),s.textContent=n(`Reading list exported.`,`已匯出閱讀清單。`)}),x.addEventListener(`change`,async()=>{let e=x.files?.[0];if(e)try{if(e.size>2e6)throw Error(`File too large`);let t=f(await e.text(),c(p,v()),[...i.keys()],Date.now(),h);p=t.state,y(),s.textContent=n(`Imported ${t.imported} articles${t.skipped?`; ${t.skipped} unavailable entries skipped`:``}.`,`已匯入 ${t.imported} 篇文章${t.skipped?`，略過 ${t.skipped} 個已無法提供的項目`:``}。`)}catch{s.textContent=n(`This is not a supported reading-list JSON file. The existing list was kept.`,`這不是支援的閱讀清單 JSON 檔案，原有清單已保留。`)}finally{x.value=``}}),g.add(S),S()}