/* כתובת (עסק לדוגמה): מסך ניהול הנכסים. כל הנתונים עוברים דרך window.Ktovet (realestate.js), ונשמרים רק בדפדפן הזה.
   הכול נכתב עם textContent ובניית אלמנטים. כל שינוי משדר אירוע storage, והאתר בלשונית אחרת מתעדכן מיד. */
(() => {
  'use strict';
  const K = window.Ktovet; if (!K) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const icon = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };
  const NF = new Intl.NumberFormat('he-IL');
  let show = 'all', rshow = 'all', find = '';
  const toastEl = $('[data-toast]'); let tt = 0;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('is-show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-show'), 2600); };
  const when = (iso) => { const [d, t] = String(iso).split('T'); const [y, m, dd] = d.split('-'); return `${Number(dd)}.${Number(m)} ${t || ''}`.trim(); };

  /* ---------- לשוניות ---------- */
  const tabs = $$('[role=tab]');
  function tab(k, focus) {
    tabs.forEach((b) => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('#p-' + b.dataset.tab).hidden = !on; if (on && focus) b.focus(); });
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => { if (b.dataset.tab === 'edit') openForm(null); else tab(b.dataset.tab); });
    b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; if (n.dataset.tab === 'edit') { openForm(null); n.focus(); } else tab(n.dataset.tab, true); });
  });

  /* ---------- מספרים ---------- */
  function stats(d) {
    const vis = d.props.filter((x) => !x.hidden), open = vis.filter((x) => x.status === 'open');
    $('[data-s=open]').textContent = open.length;
    $('[data-s=open-sub]').textContent = `${vis.length - open.length} נמכרו או הושכרו · ${d.props.length - vis.length} מוסתרים`;
    $('[data-s=sale]').textContent = open.filter((x) => x.deal === 'sale').length;
    $('[data-s=rent]').textContent = open.filter((x) => x.deal === 'rent').length;
    const nw = d.requests.filter((r) => r.state === 'new').length;
    $('[data-s=new]').textContent = nw; $('[data-s=new-sub]').textContent = `מתוך ${d.requests.length} פניות`;
    $('[data-n-props]').textContent = d.props.length; $('[data-n-reqs]').textContent = nw; $('[data-n-reqs]').hidden = !nw;
  }

  /* ---------- רשימת הנכסים ---------- */
  function rows(d) {
    const ul = $('[data-rows]'), keepFocus = document.activeElement && document.activeElement.closest('[data-rows]') ? [document.activeElement.closest('li')?.dataset.id, document.activeElement.dataset.k] : null;
    let xs = d.props.slice();
    if (show === 'open') xs = xs.filter((x) => x.status === 'open' && !x.hidden);
    if (show === 'closed') xs = xs.filter((x) => x.status !== 'open');
    if (show === 'hidden') xs = xs.filter((x) => x.hidden);
    if (find) { const q = find.trim(); xs = xs.filter((x) => (x.title + ' ' + K.areaName(x.area) + ' ' + x.id).includes(q)); }
    ul.replaceChildren(...xs.map((x) => {
      const li = el('li', 'row' + (x.hidden ? ' is-hidden' : '')); li.dataset.id = x.id;
      const im = el('img'); im.src = K.imgSrc(x.imgs[0] || 'living', 560); im.alt = ''; im.width = 560; im.height = 373; im.loading = 'lazy';
      const info = el('div'); info.append(el('h3', null, x.title), el('p', 'meta', `נכס ${x.id} · ${K.areaName(x.area)} · ${x.deal === 'rent' ? 'להשכרה' : 'למכירה'} · ${K.format(x.price)}${x.deal === 'rent' ? ' לחודש' : ''}`));
      const flags = el('p', 'flags');
      if (x.status === 'sold') flags.append(el('span', 'flag sold', 'נמכר')); else if (x.status === 'rented') flags.append(el('span', 'flag sold', 'הושכר')); else flags.append(el('span', 'flag', 'זמין'));
      if (x.featured) flags.append(el('span', 'flag feat', 'מומלץ בדף הבית'));
      if (x.hidden) flags.append(el('span', 'flag off', 'מוסתר מהאתר'));
      info.append(flags);
      const c = el('div', 'ctrls');
      const pl = el('label'); pl.append(el('span', null, 'מחיר (₪)')); const pw = el('span', 'price'); const pi = el('input'); pi.type = 'text'; pi.inputMode = 'numeric'; pi.dir = 'ltr'; pi.value = String(x.price); pi.dataset.k = 'price'; pi.setAttribute('aria-label', `מחיר: ${x.title}`);
      const ps = el('button', 'btn btn-line mini', 'שמירה'); ps.type = 'button'; ps.dataset.k = 'psave'; ps.setAttribute('aria-label', `שמירת המחיר של ${x.title}`); pw.append(pi, ps); pl.append(pw);
      const sl = el('label'); sl.append(el('span', null, 'מצב')); const ss = el('select'); ss.dataset.k = 'status'; ss.setAttribute('aria-label', `מצב: ${x.title}`);
      [['open', 'זמין'], [x.deal === 'rent' ? 'rented' : 'sold', x.deal === 'rent' ? 'הושכר' : 'נמכר']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; ss.append(o); }); ss.value = x.status === 'open' ? 'open' : (x.deal === 'rent' ? 'rented' : 'sold'); sl.append(ss);
      const acts = el('div', 'acts');
      const tf = el('button', 'tog'); tf.type = 'button'; tf.dataset.k = 'featured'; tf.setAttribute('aria-pressed', String(!!x.featured)); tf.append(icon('i-check'), document.createTextNode('מומלץ')); tf.setAttribute('aria-label', `מומלץ בדף הבית: ${x.title}`);
      const th = el('button', 'tog'); th.type = 'button'; th.dataset.k = 'visible'; th.setAttribute('aria-pressed', String(!x.hidden)); th.append(icon('i-home'), document.createTextNode('מוצג באתר')); th.setAttribute('aria-label', `מוצג באתר: ${x.title}`);
      const ed = el('button', 'btn btn-line mini', 'עריכה'); ed.type = 'button'; ed.dataset.k = 'edit'; ed.setAttribute('aria-label', `עריכה: ${x.title}`);
      const vw = el('a', 'btn btn-line mini', 'באתר'); vw.href = `/demo/realestate/final/#p-${x.id}`; vw.target = '_blank'; vw.rel = 'noopener'; vw.setAttribute('aria-label', `לראות באתר: ${x.title}`); if (x.hidden) vw.hidden = true;
      const dl = el('button', 'btn btn-danger mini', 'מחיקה'); dl.type = 'button'; dl.dataset.k = 'del'; dl.setAttribute('aria-label', `מחיקה: ${x.title}`);
      acts.append(tf, th, ed, vw, dl);
      c.append(pl, sl);
      info.append(acts);
      li.append(im, info, c);
      return li;
    }));
    $('[data-rows-empty]').hidden = xs.length > 0;
    if (keepFocus && keepFocus[0]) { const t = ul.querySelector(`li[data-id="${keepFocus[0]}"] [data-k="${keepFocus[1]}"]`); if (t) t.focus(); }
  }
  $('[data-rows]').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    const id = b.closest('li').dataset.id, x = K.prop(id); if (!x) return;
    if (b.dataset.k === 'psave') { const v = Number(String(b.closest('li').querySelector('[data-k=price]').value).replace(/[^\d]/g, '')); if (!v) { toast('צריך מחיר במספרים'); return; } K.update(id, { price: v }); toast(`המחיר עודכן: ${K.format(v)}. האתר התעדכן.`); }
    if (b.dataset.k === 'featured') { K.toggle(id, 'featured'); toast(x.featured ? 'הוסר מהנכסים המומלצים' : 'נוסף לנכסים המומלצים בדף הבית'); }
    if (b.dataset.k === 'visible') { K.toggle(id, 'hidden'); toast(x.hidden ? 'הנכס מוצג שוב באתר' : 'הנכס הוסתר מהאתר'); }
    if (b.dataset.k === 'edit') openForm(id);
    if (b.dataset.k === 'del') { if (confirm(`למחוק את "${x.title}"? אי אפשר לבטל. אפשר במקום זה להסתיר אותו.`)) { K.remove(id); toast('הנכס נמחק'); } }
  });
  $('[data-rows]').addEventListener('change', (e) => {
    const s = e.target.closest('select[data-k=status]'); if (!s) return;
    const id = s.closest('li').dataset.id; K.setStatus(id, s.value);
    toast(s.value === 'open' ? 'הנכס סומן כזמין' : s.value === 'sold' ? 'הנכס סומן "נמכר". באתר הוא עבר לפס של הנמכרים.' : 'הנכס סומן "הושכר". באתר הוא עבר לפס של המושכרים.');
  });
  $('[data-rows]').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-k=price]')) { e.preventDefault(); e.target.closest('li').querySelector('[data-k=psave]').click(); } });
  $$('[data-show]').forEach((b) => b.addEventListener('click', () => { show = b.dataset.show; $$('[data-show]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); rows(K.load()); }));
  $('[data-find]').addEventListener('input', (e) => { find = e.target.value; rows(K.load()); });
  $('[data-new]').addEventListener('click', () => openForm(null));

  /* ---------- טופס נכס ---------- */
  const F = $('[data-pform]'); let order = [];
  function setPics(list) { order = list.slice(); $$('input[name=imgs]', F).forEach((c) => { c.checked = order.includes(c.value); }); ord(); }
  function ord() { $$('.pic', F).forEach((l) => { const v = l.querySelector('input').value, i = order.indexOf(v); l.querySelector('[data-ord]').textContent = i >= 0 ? (i === 0 ? 'ראשית' : String(i + 1)) : ''; }); }
  F.addEventListener('change', (e) => {
    if (e.target.name === 'imgs') { const v = e.target.value; order = e.target.checked ? order.concat(v) : order.filter((x) => x !== v); ord(); }
    if (e.target.name === 'type' && e.target.value === 'commercial') { F.elements.mamad.checked = false; }
  });
  function openForm(id) {
    const x = id ? K.prop(id) : null;
    F.reset(); $('[data-ferr]').hidden = true; $$('[aria-invalid]', F).forEach((i) => i.removeAttribute('aria-invalid'));
    $('[data-ftitle]').textContent = x ? `עריכה: ${x.title}` : 'נכס חדש';
    $('#t-edit').firstChild.textContent = x ? 'עריכת נכס' : 'נכס חדש';
    F.elements.id.value = x ? x.id : '';
    const v = x || { deal: 'sale', type: 'apartment', area: 'illit', entry: 'גמיש', imgs: ['living', 'kitchen', 'bedroom'] };
    for (const k of ['title', 'deal', 'type', 'area', 'price', 'rooms', 'sqm', 'floor', 'floors', 'parking', 'balcony', 'garden', 'entry', 'desc']) if (F.elements[k] && v[k] != null && v[k] !== 0) F.elements[k].value = String(v[k]);
    if (x && x.floor === 0) F.elements.floor.value = '0';
    for (const k of ['mamad', 'elevator', 'featured', 'hidden']) F.elements[k].checked = !!v[k];
    setPics(v.imgs || []);
    tab('edit'); F.elements.title.focus();
  }
  const n = (v) => { const s = String(v || '').replace(/[^\d.]/g, ''); return s ? Number(s) : 0; };
  F.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [];
    for (const k of ['title', 'price', 'sqm']) { const i = F.elements[k]; const ok = k === 'title' ? i.value.trim().length > 2 : n(i.value) > 0; i.setAttribute('aria-invalid', String(!ok)); if (!ok) bad.push(i); }
    if (!order.length) bad.push($('input[name=imgs]', F));
    const err = $('[data-ferr]');
    if (bad.length) { err.hidden = false; err.textContent = !order.length && bad.length === 1 ? 'בחרו לפחות תמונה אחת.' : 'חסרים פרטים: שם, מחיר ושטח הם חובה, ולפחות תמונה אחת.'; bad[0].focus(); return; }
    const o = { title: F.elements.title.value.trim(), deal: F.elements.deal.value, type: F.elements.type.value, area: F.elements.area.value, price: n(F.elements.price.value), rooms: n(F.elements.rooms.value), sqm: n(F.elements.sqm.value),
      floor: n(F.elements.floor.value), floors: n(F.elements.floors.value), parking: n(F.elements.parking.value), balcony: n(F.elements.balcony.value), garden: n(F.elements.garden.value), entry: F.elements.entry.value.trim() || 'גמיש',
      desc: F.elements.desc.value.trim(), mamad: F.elements.mamad.checked, elevator: F.elements.elevator.checked, featured: F.elements.featured.checked, hidden: F.elements.hidden.checked, imgs: order.slice() };
    const id = F.elements.id.value;
    let x;
    if (id) { const cur = K.prop(id); if (cur && cur.deal !== o.deal && cur.status !== 'open') o.status = o.deal === 'rent' ? 'rented' : 'sold'; x = K.update(id, o); toast('השינויים נשמרו. האתר התעדכן.'); }
    else { x = K.add(o); toast(o.hidden ? 'הנכס נשמר, מוסתר מהאתר' : 'הנכס נוסף לאתר'); }
    show = 'all'; $$('[data-show]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === 'all')));
    tab('props'); $('#t-edit').firstChild.textContent = 'נכס חדש';
    const row = x && $(`[data-rows] li[data-id="${x.id}"]`); if (row) { row.scrollIntoView({ block: 'center' }); row.querySelector('[data-k=edit]').focus({ preventScroll: true }); }
  });
  $('[data-fcancel]').addEventListener('click', () => { tab('props', true); $('#t-edit').firstChild.textContent = 'נכס חדש'; });

  /* ---------- פניות ---------- */
  function reqs(d) {
    let rs = d.requests.slice();
    if (rshow !== 'all') rs = rs.filter((r) => r.state === rshow);
    const ul = $('[data-reqs]');
    ul.replaceChildren(...rs.map((r) => {
      const li = el('li', 'req' + (r.state === 'new' ? ' is-new' : '')); li.dataset.id = r.id;
      const x = r.prop ? K.prop(r.prop, d) : null;
      const a = el('div');
      a.append(el('h3', null, `${r.name}${x ? ' · ' + x.title : r.need ? ' · רוצה ' + r.need : ' · פנייה כללית'}`));
      a.append(el('p', 'meta', `${when(r.date)} · ${r.source === 'contact' ? 'מטופס יצירת הקשר' : 'מעמוד הנכס'} · נוח לחזור: ${r.time || 'לא משנה'}`));
      if (r.note) a.append(el('p', 'note', r.note));
      const st = el('span', 'state' + (r.state === 'done' ? ' done' : ''), r.state === 'done' ? 'טופלה' : 'חדשה'); a.prepend(st);
      const acts = el('div', 'acts');
      const call = el('a', 'btn btn-olive mini'); call.href = 'tel:' + String(r.phone).replace(/\D/g, ''); call.append(icon('i-phone'), el('span', 'ltr', r.phone)); call.setAttribute('aria-label', `להתקשר ל${r.name}: ${r.phone}`);
      const tg = el('button', 'btn btn-line mini', r.state === 'done' ? 'להחזיר לחדשות' : 'סימון "טופלה"'); tg.type = 'button'; tg.dataset.k = 'rstate';
      acts.append(call, tg);
      if (x) { const v = el('a', 'btn btn-line mini', 'הנכס באתר'); v.href = `/demo/realestate/final/#p-${x.id}`; v.target = '_blank'; v.rel = 'noopener'; acts.append(v); }
      li.append(a, acts); return li;
    }));
    $('[data-reqs-empty]').hidden = rs.length > 0;
    const al = d.alerts.length;
    $('[data-subs]').textContent = al ? `נרשמו להתראות על נכסים חדשים: ${al}. באתר אמיתי הם מקבלים מייל כשנכנס נכס שמתאים להם.` : 'עוד אין הרשמות להתראות על נכסים חדשים. באתר אמיתי, מי שנרשם מקבל מייל כשנכנס נכס שמתאים לו.';
  }
  $('[data-reqs]').addEventListener('click', (e) => { const b = e.target.closest('[data-k=rstate]'); if (!b) return; const id = b.closest('li').dataset.id, r = K.requests().find((q) => q.id === id); K.setRequest(id, { state: r.state === 'done' ? 'new' : 'done' }); toast(r.state === 'done' ? 'הפנייה חזרה לחדשות' : 'הפנייה סומנה כטופלה'); const nb = $(`[data-reqs] li[data-id="${id}"] [data-k=rstate]`); if (nb) nb.focus(); });
  $$('[data-rshow]').forEach((b) => b.addEventListener('click', () => { rshow = b.dataset.rshow; $$('[data-rshow]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reqs(K.load()); }));

  /* ---------- הגדרות ---------- */
  $('[data-notice-save]').addEventListener('click', () => { K.setNotice($('[data-notice]').value); toast($('[data-notice]').value.trim() ? 'ההודעה מופיעה עכשיו בראש האתר' : 'אין הודעה באתר'); });
  $('[data-notice-clear]').addEventListener('click', () => { $('[data-notice]').value = ''; K.setNotice(''); toast('ההודעה הוסרה מהאתר'); });
  $('[data-reset-all]').addEventListener('click', () => { if (confirm('לאפס את כל הדוגמה למצב ההתחלה?')) { K.reset(); toast('הדוגמה חזרה למצב ההתחלה'); } });

  function all() { const d = K.load(); stats(d); rows(d); reqs(d); if (document.activeElement !== $('[data-notice]')) $('[data-notice]').value = d.notice; }
  document.addEventListener('re:change', all);
  window.addEventListener('storage', all);
  all();
})();
