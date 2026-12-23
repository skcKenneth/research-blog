// Bilingual reading lists. URL keys remain identical for every locale.
const root = document.querySelector('[data-writing-index]');
if (root) {
  const zh = root.dataset.locale === 'zh-Hant';
  const form = root.querySelector('form');
  const count = root.querySelector('.reader-result-count');
  const empty = root.querySelector('.reader-empty');
  const pages = root.querySelector('.reader-pagination');
  const notice = root.querySelector('[data-archive-notice]');
  const switcher = document.querySelector('[data-language-switch]');
  const normalize = value => value.normalize('NFKC').trim().toLowerCase();
  const cards = [...root.querySelectorAll('[data-article-card]')].map(element => ({
    element,
    topics: element.dataset.topicIds.split(' '),
    type: element.dataset.type,
    year: element.dataset.year,
    archived: element.dataset.archived === 'true',
    text: normalize(element.dataset.search || '')
  }));
  const hint = document.createElement('div');
  hint.className = 'writing-archive-options';
  const showArchive = document.createElement('a');
  hint.append(showArchive);
  count.after(hint);
  const fields = ['q', 'topic', 'type', 'year'];
  const pageSize = 12;
  let state;

  function url(params, path = location.href) {
    const target = new URL(path, location.href);
    for (const key of fields) {
      if (params[key]) target.searchParams.set(key, params[key]);
      else target.searchParams.delete(key);
    }
    target.searchParams.set('archive', params.archive ? '1' : '0');
    if (params.page > 1) target.searchParams.set('page', String(params.page));
    else target.searchParams.delete('page');
    return target.href;
  }

  function focusResults() {
    const target = state.archive ? notice : count;
    target.tabIndex = -1;
    target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  function linkFor(label, page) {
    const a = document.createElement('a');
    a.href = url({...state, page});
    a.textContent = label;
    if (page === state.page) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      state.page = page;
      render(true);
      focusResults();
    });
    return a;
  }

  function render(push) {
    const terms = normalize(state.q).split(/\s+/).filter(Boolean);
    const matches = cards.filter(row => (!state.topic || row.topics.includes(state.topic)) &&
      (!state.type || row.type === state.type) && (!state.year || row.year === state.year) &&
      terms.every(word => row.text.includes(word)));
    const current = matches.filter(row => !row.archived);
    const rows = state.archive ? matches : current;
    const extra = matches.length - current.length;
    const last = Math.max(1, Math.ceil(rows.length / pageSize));
    state.page = Math.max(1, Math.min(last, state.page));
    const visible = new Set(rows.slice((state.page - 1) * pageSize, state.page * pageSize));
    cards.forEach(row => { row.element.hidden = !visible.has(row); });
    count.textContent = zh ? rows.length + ' 篇文章 · 第 ' + state.page + ' / ' + last + ' 頁' :
      rows.length + (rows.length === 1 ? ' article' : ' articles') + ' · Page ' + state.page + ' of ' + last;
    notice.hidden = !state.archive;
    // Distinguish archived matches from a genuinely empty catalogue.
    hint.hidden = state.archive || !extra;
    empty.hidden = rows.length > 0 || !hint.hidden;
    showArchive.textContent = zh ? '另有 ' + extra + ' 篇符合條件的典藏文章，一併顯示 →' :
      'Include ' + extra + ' matching archived ' + (extra === 1 ? 'article' : 'articles') + ' →';
    showArchive.href = url({...state, archive:true, page:1});
    pages.replaceChildren();
    pages.hidden = last <= 1;
    if (state.page > 1) pages.append(linkFor(zh ? '上一頁' : 'Previous', state.page - 1));
    let prev = 0;
    const numbers = new Set([1, last, state.page - 1, state.page, state.page + 1]);
    for (const page of [...numbers].sort((a,b) => a-b)) {
      if (page < 1 || page > last) continue;
      if (page > prev + 1) pages.append('…');
      pages.append(linkFor(String(page), page));
      prev = page;
    }
    if (state.page < last) pages.append(linkFor(zh ? '下一頁' : 'Next', state.page + 1));
    if (push && location.href !== url(state)) history.pushState(null, '', url(state));
    if (switcher) switcher.href = url(state, switcher.href);
  }

  function apply() {
    const data = new FormData(form);
    state = {page:1, archive:data.has('archive')};
    for (const key of fields) state[key] = String(data.get(key) || '').trim();
    render(true);
  }
  function restore(params = new URLSearchParams(location.search), push = false) {
    state = {page: parseInt(params.get('page'), 10) || 1, archive:params.get('archive') === '1'};
    for (const key of fields) {
      const field = form.elements.namedItem(key);
      field.value = (params.get(key) || '').trim();
      if (field.selectedIndex === -1) field.selectedIndex = 0;
      state[key] = field.value;
    }
    form.elements.namedItem('archive').checked = state.archive;
    render(push);
  }
  showArchive.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    restore(new URL(showArchive.href).searchParams, true);
    focusResults();
  });
  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  form.addEventListener('change', event => { if (event.target.name !== 'q') apply(); });
  form.addEventListener('reset', event => { event.preventDefault(); restore(new URLSearchParams(), true); });
  window.addEventListener('popstate', () => restore());
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  restore();
}
