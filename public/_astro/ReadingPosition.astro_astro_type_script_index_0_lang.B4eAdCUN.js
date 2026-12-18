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

var e=`kenneth:research-blog:reading-position:v1`,t=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,n=/^[a-zA-Z0-9-]{1,80}$/,r=(e,t)=>e&&typeof e==`object`&&!Array.isArray(e)&&Object.keys(e).every(e=>t.includes(e)),i=e=>Number.isSafeInteger(e)&&e>=0&&e<2**53-1,a=e=>typeof e==`string`&&e.length<=180&&t.test(e),o=e=>typeof e==`string`&&e.length>0&&e.length<=512&&!/[\u0000-\u001f\u007f]/u.test(e),s=e=>r(e,[`clock`,`actor`])&&i(e.clock)&&typeof e.actor==`string`&&n.test(e.actor),c=()=>({clock:0,actor:`initial`}),l=()=>({version:1,records:[]}),u=(e,t)=>e.clock-t.clock||(e.actor>t.actor?1:e.actor<t.actor?-1:0);function d(e){return r(e,[`headingId`,`locale`,`sectionId`,`outline`,`stamp`,`at`])&&o(e.headingId)&&[`en`,`zh-Hant`].includes(e.locale)&&(e.sectionId===null||a(e.sectionId))&&typeof e.outline==`string`&&/^[a-f0-9]{8}$/.test(e.outline)&&s(e.stamp)&&i(e.at)}function f(e){return r(e,[`id`,`reset`,`position`])&&a(e.id)&&s(e.reset)&&(e.position===null||d(e.position)&&u(e.position.stamp,e.reset)>0)}function p(e){let t=e.position;return{id:e.id,reset:{...e.reset},position:t?{headingId:t.headingId,locale:t.locale,sectionId:t.sectionId,outline:t.outline,stamp:{...t.stamp},at:t.at}:null}}function m(...e){let t=new Map;for(let n of e)for(let e of n?.records||[]){if(!f(e))continue;let n=t.get(e.id),r=n?u(e.reset,n.reset):1;(!n||r>0||r===0&&e.position&&(!n.position||u(e.position.stamp,n.position.stamp)>0||u(e.position.stamp,n.position.stamp)===0&&JSON.stringify(p(e).position)>JSON.stringify(n.position)))&&t.set(e.id,p(e))}return{version:1,records:[...t.values()].sort((e,t)=>e.id.localeCompare(t.id,`en`))}}function h(e){if(!e)return l();try{if(typeof e==`string`&&e.length>2e6)return l();let t=typeof e==`string`?JSON.parse(e):e;return!r(t,[`version`,`records`])||t.version!==1||!Array.isArray(t.records)||t.records.length>5e3||!t.records.every(f)?l():m(t)}catch{return l()}}function g(e,t){return e.records.find(e=>e.id===t)?.reset||c()}function _(e,t){return e.records.find(e=>e.id===t)?.position||null}function v(e,t,r,o,c=Date.now(),l=g(e,t)){if(!a(t)||!n.test(o)||!i(c)||!s(l))throw Error(`Invalid position operation`);let f=e.records.find(e=>e.id===t),p=g(e,t);if(u(p,l)!==0)return e;let h=Math.max(p.clock,f?.position?.stamp.clock||0)+1,_={headingId:r.headingId,locale:r.locale,sectionId:r.sectionId??null,outline:r.outline,stamp:{clock:h,actor:o},at:c};if(!d(_))throw Error(`Invalid article position`);return m(e,{records:[{id:t,reset:p,position:_}]})}function y(e,t,r){if(!a(t)||!n.test(r))throw Error(`Invalid position clear`);let i=e.records.find(e=>e.id===t);return m(e,{records:[{id:t,reset:{clock:Math.max(i?.reset.clock||0,i?.position?.stamp.clock||0)+1,actor:r},position:null}]})}function b(e,t,n,r){return r.find(n=>n[t]===e)?.[n]||null}function x(e,t,n,r){if(!e)return{status:`empty`};let i=e.headingId;if(e.locale!==r){let t=n.find(t=>t.id===e.sectionId&&t[e.locale]===e.headingId);if(!t)return{status:`unmapped`};i=t[r]}let a=t.find(e=>e.slug===i);return a?{status:`ready`,headingId:i,label:a.text}:{status:`stale`}}function S(t){if(t.dataset.positionInitialized===`true`)return;let n=document.querySelector(`[data-article-reader]`),r=n?.querySelector(`.reader-prose`);if(!n||!r)return;let i,a;try{i=JSON.parse(t.dataset.headings||`[]`),a=JSON.parse(t.dataset.sections||`[]`)}catch{return}window.__readerPositionCleanup?.(),t.dataset.positionInitialized=`true`;let o=new AbortController,s={signal:o.signal},c=t.dataset.articleId,l=t.dataset.locale===`zh-Hant`?`zh-Hant`:`en`,d=l===`zh-Hant`,f=(e,t)=>d?t:e,p=crypto.randomUUID?.()||`tab-${Date.now()}-${Math.random().toString(36).slice(2)}`,S=t.querySelector(`[data-position-continue]`),C=t.querySelector(`[data-position-clear]`),w=t.querySelector(`[data-position-message]`),T=t.querySelector(`[data-position-storage]`),E=t.querySelector(`[data-position-status]`),D=h(null),O=!0,k=!1,A=!1,j=!1,M,N=``,P,F;function I(){try{return h(localStorage.getItem(e))}catch{return O=!1,h(null)}}D=I();let L={...g(D,c)},R=e=>{let t=document.getElementById(e);return t&&r.contains(t)?t:null},z=()=>x(_(D,c),i,a,l);function B(){try{let e=decodeURIComponent(location.hash.slice(1));return R(e)?e:void 0}catch{return}}F=location.hash?B():z().headingId;function V(){let e=_(D,c),t=z();S.hidden=t.status!==`ready`,C.hidden=!e,S.textContent=f(`Continue from last section`,`由上次章節繼續`),k?w.textContent=f(`This position was cleared. It will be remembered again when you reopen this article.`,`本篇位置已清除。重新開啟文章後，才會再次記住閱讀位置。`):t.status===`ready`?w.textContent=f(`Last section: ${t.label}`,`上次閱讀章節：${t.label}`):t.status===`stale`?w.textContent=f(`The article sections have changed; the saved section is no longer available. Start at the article opening or clear this position.`,`文章章節已更新，上次位置已失效。請由文章開頭閱讀，或清除本篇位置。`):t.status===`unmapped`?w.textContent=f(`The saved section has no verified English counterpart. Start at the article opening; your position in the other language is kept.`,`上次章節未有已核對的繁中對應。請由文章開頭閱讀；另一語言的位置仍保留。`):w.textContent=f(`Your reading position stays in this browser, separately from your saved reading list.`,`閱讀位置只會保存在這個瀏覽器，與「稍後閱讀」清單分開。`),T.textContent=O?``:f(`Browser storage is unavailable. This position lasts for this page only.`,`瀏覽器未允許儲存；閱讀位置只會暫存於本頁，關閉後不會保留。`)}function H(){try{localStorage.setItem(e,JSON.stringify(D)),O=!0}catch{O=!1}V()}function U(e){D=m(D,e),u(g(D,c),L)!==0&&(k=!0,M&&clearTimeout(M),M=void 0)}function W(){let e=(document.querySelector(`.site-header`)?.getBoundingClientRect().height||80)+24,t;for(let n of i){let r=R(n.slug);if(r)if(r.getBoundingClientRect().top<=e)t=n;else break}return t}function G(){if(M&&clearTimeout(M),M=void 0,!A||k)return;if(U(I()),k){V();return}let e=P;if(P=void 0,!e||e.slug===N)return;let n=a.find(t=>t[l]===e.slug)?.id||null;D=v(D,c,{headingId:e.slug,locale:l,sectionId:n,outline:t.dataset.outline},p,Date.now(),L),N=e.slug,H()}let K=()=>{if(!j||k||document.visibilityState===`hidden`)return;let e=W();e&&(P=e,F=e.slug,M&&clearTimeout(M),M=setTimeout(G,700))},q=e=>{if(e.type===`pointerdown`&&e.target?.closest?.(`.site-header`)){j=!1;return}A=!0,j=!0};window.addEventListener(`pointerdown`,q,{...s,passive:!0}),window.addEventListener(`wheel`,q,{...s,passive:!0}),window.addEventListener(`touchmove`,q,{...s,passive:!0}),window.addEventListener(`keydown`,e=>{[`ArrowDown`,`ArrowUp`,`PageDown`,`PageUp`,`Home`,`End`,` `].includes(e.key)&&!e.target?.closest?.(`input,textarea,select,button,a,summary,[contenteditable="true"]`)&&(A=!0,j=!0)},s),window.addEventListener(`focusin`,e=>{e.target?.closest?.(`.site-header`)&&(j=!1)},s),window.addEventListener(`hashchange`,()=>{F=B(),j=!1},s),n.addEventListener(`click`,e=>{let t=e.target?.closest(`a[href^="#"]`);if(!t?.closest(`.reader-desktop-toc,.reader-mobile-toc`))return;let n;try{n=decodeURIComponent(t.hash.slice(1))}catch{return}let r=i.find(e=>e.slug===n);!r||!R(n)||k||(A=!0,j=!1,P=r,F=n,M&&clearTimeout(M),M=setTimeout(G,700))},s),window.addEventListener(`scroll`,K,{...s,passive:!0}),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`hidden`&&G()},s),window.addEventListener(`pagehide`,G,s),window.addEventListener(`pageshow`,e=>{e.persisted&&(U(I()),V(),A=!1,j=!1,P=void 0,F=location.hash?B():z().headingId)},s),window.addEventListener(`storage`,e=>{if(!(e.key!==`kenneth:research-blog:reading-position:v1`&&e.key!==null)){if(!e.newValue){D=h(null),k=!0,M&&clearTimeout(M),V();return}U(h(e.newValue)),JSON.stringify(D)===e.newValue?V():H()}},s),S.addEventListener(`click`,()=>{U(I());let e=z(),t=e.status===`ready`&&e.headingId?R(e.headingId):null;if(!t){V();return}M&&clearTimeout(M),M=void 0,P=void 0,j=!1,t.tabIndex=-1,t.focus({preventScroll:!0}),F=e.headingId,t.scrollIntoView({block:`start`,behavior:`instant`});let n=new URL(location.href);n.hash=e.headingId,history.replaceState(history.state,``,n),E.textContent=f(`Continued from the saved section.`,`已跳到上次閱讀章節。`)},s),C.addEventListener(`click`,()=>{D=y(m(D,I()),c,p),k=!0,M&&clearTimeout(M),H(),E.textContent=f(`This article position was cleared. Saved articles and learning records were kept.`,`已清除本篇位置；稍後閱讀清單及學習紀錄已保留。`),w.tabIndex=-1,w.focus({preventScroll:!0})},s);let J=document.querySelector(`[data-language-switch]`);if(J){let e=new URL(J.href,location.href);J.dataset.readingPositionLanguageManaged=`true`;let t=()=>{let t=new URL(e);t.search=location.search,t.hash=``;let n=F,r=n&&b(n,l,d?`en`:`zh-Hant`,a);r&&(t.hash=r),J.href=t.href};J.addEventListener(`focus`,t,s),J.addEventListener(`click`,t,s),t()}V(),window.__readerPositionCleanup=()=>{o.abort(),M&&clearTimeout(M),delete J?.dataset.readingPositionLanguageManaged}}function C(){let e=document.querySelector(`[data-reading-position]`);e?S(e):window.__readerPositionCleanup?.()}window.__readerPositionBooted||(window.__readerPositionBooted=!0,document.addEventListener(`astro:page-load`,C)),C();