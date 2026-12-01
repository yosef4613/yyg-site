/* כתובת (עסק לדוגמה): התנהגות קטנה של הממשק בכל העמודים. תפריט בטלפון, ומגירת סינון בטלפון (בגרסה הסופית).
   התפריט: כפתור .menu-btn עם aria-controls על ה־nav. הסינון: כפתור [data-sheet-open="id"] פותח את הטופס כמגירה, [data-sheet-close] סוגר. */
(() => {
  'use strict';
  const btn = document.querySelector('.menu-btn');
  if (btn) {
    const nav = document.getElementById(btn.getAttribute('aria-controls'));
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    matchMedia('(min-width: 1101px)').addEventListener('change', () => set(false));
  }
  /* מגירת סינון בטלפון: הטופס עצמו הופך למגירה מלמטה. בלי מצב מודאלי, כדי שהתוצאות יתעדכנו מאחור */
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-sheet-open]');
    if (o) { const s = document.getElementById(o.getAttribute('data-sheet-open')); if (s) { s.classList.add('is-sheet-open'); document.documentElement.classList.add('sheet-open'); o.setAttribute('aria-expanded', 'true'); const f = s.querySelector('select, input, button'); if (f) f.focus(); } return; }
    const c = e.target.closest('[data-sheet-close]');
    if (c) { const s = c.closest('.is-sheet-open'); if (s) close(s); }
  });
  function close(s) {
    s.classList.remove('is-sheet-open'); document.documentElement.classList.remove('sheet-open');
    const o = document.querySelector(`[data-sheet-open="${s.id}"]`); if (o) { o.setAttribute('aria-expanded', 'false'); o.focus({ preventScroll: true }); }
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const s = document.querySelector('.is-sheet-open'); if (s) close(s); } });
  /* כותרת עם צל אחרי גלילה */
  const top = document.querySelector('.top');
  if (top) { const on = () => top.classList.toggle('is-scrolled', scrollY > 8); addEventListener('scroll', on, { passive: true }); on(); }
})();
