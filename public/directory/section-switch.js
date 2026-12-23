// The original position client handles corresponding sections and local bookmarks.
// For asymmetric outlines, make a deliberate return to the opening visible.
const lang = document.querySelector('[data-language-switch]');
const position = document.querySelector('[data-reading-position]');
const fallbackId = 'reader-unpaired-section';
const zh = document.documentElement.lang.startsWith('zh');

if (location.hash === '#' + fallbackId) {
  const intro = document.querySelector('.reader-article-head h1');
  if (intro) {
    const note = document.createElement('p');
    note.id = fallbackId;
    note.className = 'notice';
    note.setAttribute('role', 'status');
    note.textContent = zh ? '原來的章節未有已核對的繁中對應，請由本文導讀開始。' :
      'There is no verified English version of that section. Start with this article’s introduction.';
    intro.after(note);
  }
}
if (lang && position) {
  const sections = JSON.parse(position.dataset.sections);
  const locale = position.dataset.locale;
  const counterpart = zh ? 'en' : 'zh-Hant';
  const headings = JSON.parse(position.dataset.headings);
  let scrolled = false;
  // A hash navigation may still be animating when the language control is
  // pressed. Only a reader-initiated movement can supersede that destination.
  const moved = () => { scrolled = true; };
  window.addEventListener('hashchange', () => { scrolled = false; });
  window.addEventListener('wheel', moved, {passive:true});
  window.addEventListener('touchmove', moved, {passive:true});
  window.addEventListener('keydown', event => {
    if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)
        && !event.target.closest('input,textarea,button,select,summary,a')) moved();
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-language-switch], [data-reader-language]');
    if (!link) return;
    let current;
    try { current = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const line = (document.querySelector('.kc-head,.site-header')?.getBoundingClientRect().height || 78) + 28;
    const visible = headings.filter(item => {
      const node = document.getElementById(item.slug);
      return node && node.getBoundingClientRect().top <= line;
    });
    // Prefer an explicitly addressed section when its anchor is still in view.
    const anchor = document.getElementById(current);
    if (scrolled && (!anchor || Math.abs(anchor.getBoundingClientRect().top - line) > 85)) {
      current = visible.at(-1)?.slug;
    }
    if (!current || !headings.some(item => item.slug === current)) return;
    const dest = new URL(link.href);
    const pair = sections.find(row => row[locale] === current);
    dest.hash = pair ? pair[counterpart] : fallbackId;
    link.href = dest.href;
  });
}
