/* YYG Web Design: מנוע השאלונים. שלבים, פס התקדמות, שמירה אוטומטית בדפדפן, סיכום לפני שליחה, ושליחה לשרת.
   התוכן עצמו נמצא ב־q-defs.js. הדף מגדיר <div id="qf" data-form="intake|feedback|request">.
   שאלות מותנות (show): שאלה מוסתרת לא נבדקת, לא מופיעה בסיכום ולא נשלחת (גם לא ב־raw), ושלב בלי אף שאלה מוצגת מדלגים עליו. */
(() => {
  const root = document.getElementById('qf');
  if (!root || !window.YYG_FORMS) return;
  const EN = document.documentElement.lang === 'en';
  const t = (he, en) => (EN ? en : he);
  const FORM = root.dataset.form;
  const def = window.YYG_FORMS[FORM](t);
  /* שאלות ואפשרויות שהוצאו משימוש נשארות ב־q-defs.js רק בשביל תשובות ישנות: כאן הן לא קיימות */
  const steps = def.steps.map((s) => ({ ...s, qs: s.qs.filter((q) => !q.retired).map((q) => (q.retiredOptions ? { ...q, options: q.options.filter((o) => !q.retiredOptions.includes(o)) } : q)) }));
  const QS = {};          // מזהה → שאלה
  const STEP_OF = {};     // מזהה → מספר השלב
  steps.forEach((s, i) => s.qs.forEach((q) => { QS[q.id] = q; STEP_OF[q.id] = i; }));
  const KEY = 'yyg-q-' + FORM + (EN ? '-en' : '');
  const OTHER = '__other';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const REVIEW = steps.length;

  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
  /* תשובות שנשמרו בדפדפן לפני שאפשרות הוצאה משימוש: אי אפשר לבטל אותן במסך, אז לא שומרים אותן */
  def.steps.forEach((s) => s.qs.forEach((q) => { if (q.retiredOptions && Array.isArray(state[q.id])) state[q.id] = state[q.id].filter((o) => !q.retiredOptions.includes(o)); }));
  const params = new URLSearchParams(location.search);
  ['name', 'phone', 'email', 'business', 'quote'].forEach((k) => { if (params.get(k) && !state[k]) state[k] = params.get(k).slice(0, 120); });
  /* פרטים שהגיעו אחרי #pf= (מהאתר או מהמייל): ממלאים, ומוחקים מהכתובת ומההיסטוריה של הדפדפן. כך גם עם קישורים ישנים עם פרטים בשאילתה */
  const pf = (location.hash.match(/[#&]pf=([\w-]+)/) || [])[1];
  if (pf) {
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob(pf.replace(/-/g, '+').replace(/_/g, '/')))));
      ['name', 'phone', 'email', 'business'].forEach((k) => { if (typeof d[k] === 'string' && d[k] && !state[k]) state[k] = d[k].slice(0, 120); });
    } catch (e) { /* קישור פגום: פשוט לא ממלאים */ }
  }
  if (pf || ['name', 'phone', 'email', 'business'].some((k) => params.has(k))) {
    ['name', 'phone', 'email', 'business'].forEach((k) => params.delete(k));
    const rest = params.toString();
    try { history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '')); } catch (e) { /* בלי היסטוריה */ }
  }
  /* מסלול שנבחר במחשבון או בכרטיס המסלול (?package=landing|site|club|store|basic|brand): מסומן מראש בשאלה על המסלול */
  const PKG_INDEX = { basic: 0, landing: 1, site: 2, club: 3, store: 4, brand: 5 };
  const pkgQ = QS.package;
  if (pkgQ && params.get('package') in PKG_INDEX && !state.package) state.package = pkgQ.options[PKG_INDEX[params.get('package')]];
  /* זמן ההתחלה נשמר עם התשובות, כדי שגם מי שחוזר אחרי הפסקה ייחשב לפי הזמן הכולל (הגנה מרובוטים בשרת) */
  if (!state.__t0) state.__t0 = Date.now();
  let step = Math.min(Number(state.__step) || 0, REVIEW);
  let visited = Math.max(step, Number(state.__visited) || 0);
  const save = () => { state.__step = step; state.__visited = visited; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* בלי שמירה */ } };

  /* קבצים מצורפים: נשמרים בזיכרון עד השליחה (אי אפשר לשמור קבצים בדפדפן) */
  const FILES = {};
  const MAX_MB = 60;          // לקובץ אחד. כמו FORM_FILE_MAX_MB בשרת
  const MAX_TOTAL_MB = 400;   // לכל השאלון
  const MAIL = ['yehuda', 'yygweb.com'].join('@');
  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const shrink = (file) => new Promise((resolve) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 700 * 1024) return resolve(file);
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => resolve(b && b.size < file.size ? new File([b], file.name.replace(/\.(png|webp)$/i, '.jpg'), { type: 'image/jpeg' }) : file), 'image/jpeg', 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
  /* תמונה קטנה ליד כל תמונה שצורפה, כדי לראות שצירפו את הנכונה (blob: מותר ב־CSP) */
  const THUMBS = new WeakMap();
  const thumb = (f) => {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type)) return '';
    if (!THUMBS.has(f)) THUMBS.set(f, URL.createObjectURL(f));
    return `<img src="${THUMBS.get(f)}" alt="" width="40" height="40" style="width:40px;height:40px;object-fit:cover;border-radius:6px;flex:none">`;
  };
  const unthumb = (f) => { if (THUMBS.has(f)) { URL.revokeObjectURL(THUMBS.get(f)); THUMBS.delete(f); } };
  root.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && e.target.closest('.qf-files')) e.target.remove(); }, true);   // קובץ שהוא לא באמת תמונה: בלי תמונה שבורה
  const fileList = (q) => (FILES[q.id] || []).map((f, i) => `<li>${thumb(f)}<span>${esc(f.name)}</span> <small>${kb(f.size)}</small> <button type="button" class="qf-x" data-rm="${esc(q.id)}" data-i="${i}" aria-label="${t('הסרת', 'Remove')} ${esc(f.name)}">✕</button></li>`).join('');

  const hasAnswer = (q) => { if (q.type === 'file') return (FILES[q.id] || []).length > 0; const v = state[q.id]; return Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== ''; };

  /* ---------- תנאים: show בשאלה או בשלב ----------
     { id, in: [...] }, { id, notIn: [...] }, { id, filled: true|false }, { any: [...] }, { all: [...] }, ומערך = all.
     תשובה של שאלה מוסתרת נחשבת כאילו אין תשובה, כך ששרשרת של תנאים נסגרת מעצמה. */
  const busy = new Set();   // הגנה מתנאי שמפנה לעצמו
  const answered = (id) => { const q = QS[id]; if (!q) return state[id] != null && String(state[id]).trim() !== ''; return visible(q) && hasAnswer(q); };
  const valueOf = (id) => { const q = QS[id]; if (q && !visible(q)) return []; const v = state[id]; return Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]); };
  const test = (c) => {
    if (!c) return true;
    if (Array.isArray(c)) return c.every(test);
    if (c.all) return c.all.every(test);
    if (c.any) return c.any.some(test);
    if ('filled' in c) return answered(c.id) === Boolean(c.filled);
    const v = valueOf(c.id);
    if (c.in) return v.some((x) => c.in.includes(x));
    if (c.notIn) return !v.some((x) => c.notIn.includes(x));
    return true;
  };
  function visible(q) {
    if (busy.has(q.id)) return true;
    busy.add(q.id);
    try { return test(steps[STEP_OF[q.id]].show) && test(q.show); } finally { busy.delete(q.id); }
  }
  const stepOn = (i) => i >= REVIEW || steps[i].qs.some(visible);
  const activeSteps = () => steps.map((_, i) => i).filter(stepOn);
  const nextOn = (i) => { for (let j = i + 1; j < REVIEW; j++) if (stepOn(j)) return j; return REVIEW; };
  const prevOn = (i) => { for (let j = Math.min(i, REVIEW) - 1; j >= 0; j--) if (stepOn(j)) return j; return -1; };
  if (step < REVIEW && !stepOn(step)) step = nextOn(step);
  /* שדה ריק שאפשר למלא מתשובה קודמת (למשל המייל להצעה מהמייל שיופיע באתר). פעם אחת, כדי לא לדרוס מחיקה מכוונת */
  const prefill = (s) => s.qs.forEach((q) => {
    if (!q.prefill || hasAnswer(q) || state['__pf_' + q.id] || !answered(q.prefill)) return;
    state[q.id] = state[q.prefill]; state['__pf_' + q.id] = 1;
  });
  const qTitle = (q) => q.label || [q.prefix, q.from && q.to ? `${q.from} / ${q.to}` : ''].filter(Boolean).join(': ');
  const answerText = (q) => {
    const v = state[q.id];
    const other = (state[q.id + OTHER] || '').trim();
    if (q.type === 'checks') return (v || []).map((x) => (x === OTHER ? t('אחר: ', 'Other: ') + other : x)).join(', ');
    if (q.type === 'radio') return v === OTHER ? t('אחר: ', 'Other: ') + other : v;
    if (q.type === 'scale') return `${q.prefix ? q.prefix + ': ' : ''}${v} ${t('מתוך 5', 'of 5')} (1 = ${q.from}, 5 = ${q.to})`;
    if (q.type === 'file') return (FILES[q.id] || []).map((f) => f.name).join(', ');
    return String(v).trim();
  };

  /* ---------- שאלה אחת ---------- */
  const field = (q) => {
    const id = 'q-' + q.id;
    const hint = q.hint ? `<small class="qf-hint" id="${id}-h">${esc(q.hint)}</small>` : '';
    const showAttr = ` data-q="${esc(q.id)}"${visible(q) ? '' : ' hidden'}`;
    const req = q.required ? ' <b class="qf-req" aria-hidden="true">*</b>' : '';
    const v = state[q.id] ?? '';
    if (['text', 'email', 'tel', 'url', 'date'].includes(q.type)) {
      const ltr = q.ltr || ['email', 'tel', 'url'].includes(q.type) ? ' dir="ltr"' : '';
      const im = q.type === 'tel' ? ' inputmode="tel"' : q.type === 'email' ? ' inputmode="email"' : '';
      return `<div class="qf-q"${showAttr}><label class="field" for="${id}"><span>${esc(q.label)}${req}</span>${hint}<input id="${id}" name="${esc(q.id)}" type="${q.type}"${ltr}${im}${q.auto ? ` autocomplete="${q.auto}"` : ''}${q.required ? ' required' : ''}${q.hint ? ` aria-describedby="${id}-h"` : ''} value="${esc(v)}"></label><small class="qf-err" id="${id}-e" aria-live="polite"></small></div>`;
    }
    if (q.type === 'textarea') {
      return `<div class="qf-q"${showAttr}><label class="field" for="${id}"><span>${esc(q.label)}</span>${hint}<textarea id="${id}" name="${esc(q.id)}" rows="${q.rows || 3}" dir="auto"${q.hint ? ` aria-describedby="${id}-h"` : ''}>${esc(v)}</textarea></label></div>`;
    }
    if (q.type === 'file') {
      return `<div class="qf-q"${showAttr}><label class="field qf-file" for="${id}"><span>${esc(q.label)}</span>${hint}<input id="${id}" type="file" data-file="${esc(q.id)}" accept="${esc(q.accept || '')}"${(q.max || 1) > 1 ? ' multiple' : ''}${q.hint ? ` aria-describedby="${id}-h"` : ''}></label><ul class="qf-files" id="${id}-list">${fileList(q)}</ul><small class="qf-err" id="${id}-e" aria-live="polite"></small></div>`;
    }
    if (q.type === 'radio' || q.type === 'checks') {
      const type = q.type === 'radio' ? 'radio' : 'checkbox';
      const opts = q.options.concat(q.other ? [OTHER] : []);
      const isOn = (o) => (q.type === 'radio' ? v === o : (v || []).includes(o));
      const chips = opts.map((o) => `<label><input type="${type}" name="${esc(q.id)}" value="${esc(o)}"${isOn(o) ? ' checked' : ''}><span>${o === OTHER ? t('אחר', 'Other') : esc(o)}</span></label>`).join('');
      const otherOn = q.other && isOn(OTHER);
      const desc = [q.hint ? `${id}-h` : '', q.max || q.required ? `${id}-e` : ''].filter(Boolean).join(' ');
      return `<fieldset class="qf-q" id="${id}"${showAttr}${desc ? ` aria-describedby="${desc}"` : ''}><legend>${esc(q.label)}${req}${q.required ? `<span class="sr">${t(' (חובה)', ' (required)')}</span>` : ''}</legend>${hint}<div class="chips">${chips}</div>`
        + (q.other ? `<input class="qf-other" type="text" name="${esc(q.id + OTHER)}" aria-label="${t('פירוט', 'Details')}" placeholder="${t('פרטו כאן', 'Tell me more')}" value="${esc(state[q.id + OTHER] || '')}"${otherOn ? '' : ' hidden'}>` : '')
        + (q.max || q.required ? `<small class="qf-err" id="${id}-e" aria-live="polite"></small>` : '') + '</fieldset>';
    }
    if (q.type === 'scale') {
      const legend = q.label ? esc(q.label) : `<span class="sr">${esc(qTitle(q))}</span>`;
      const chips = [1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${esc(q.id)}" value="${n}"${String(v) === String(n) ? ' checked' : ''}><span>${n}</span></label>`).join('');
      return `<fieldset class="qf-q qf-scale${q.label ? '' : ' qf-tight'}"${showAttr}><legend>${legend}</legend>${hint}${q.prefix ? `<p class="qf-prefix">${esc(q.prefix)}</p>` : ''}<div class="qf-scale-row"><span class="qf-end">${esc(q.from)}</span><div class="chips">${chips}</div><span class="qf-end">${esc(q.to)}</span></div></fieldset>`;
    }
    return '';
  };

  /* ---------- שלב ---------- */
  /* רק שלבים שיש בהם שאלה מוצגת נספרים ומופיעים */
  const head = () => {
    const on = activeSteps();
    const pos = on.indexOf(step);
    const pct = step >= REVIEW ? 100 : Math.round((Math.max(0, pos) / on.length) * 100);
    const names = on.map((i) => `<li><button type="button" data-go="${i}" ${i > visited ? 'disabled' : ''} class="${i === step ? 'on' : ''}">${esc(steps[i].title)}</button></li>`).join('')
      + `<li><button type="button" data-go="${REVIEW}" ${visited < REVIEW ? 'disabled' : ''} class="${step === REVIEW ? 'on' : ''}">${t('סיכום ושליחה', 'Review and send')}</button></li>`;
    return `<div class="qf-head"><p class="qf-k">${step < REVIEW ? t(`שלב ${pos + 1} מתוך ${on.length}`, `Step ${pos + 1} of ${on.length}`) : t('כמעט סיימנו', 'Almost done')}</p><div class="qf-bar" aria-hidden="true"><i style="width:${pct}%"></i></div><ol class="qf-steps">${names}</ol></div>`;
  };
  const navBtns = () => `${prevOn(step) >= 0 ? `<button type="button" class="btn btn-line" data-prev>${t('הקודם', 'Back')}</button>` : '<span></span>'}<button type="submit" class="btn btn-gold">${nextOn(step) === REVIEW ? t('לסיכום', 'Review') : t('המשך', 'Next')}</button>`;
  let shape = '';
  const render = () => {
    if (step === REVIEW) return renderReview();
    const s = steps[step];
    prefill(s);
    root.innerHTML = head() + `<form class="qf-step" novalidate><h2 class="qf-title" tabindex="-1">${esc(s.title)}</h2>${s.intro ? `<p class="qf-intro">${esc(s.intro)}</p>` : ''}`
      + s.qs.map(field).join('')
      + `<div class="qf-nav">${navBtns()}</div>`
      + `<p class="qf-saved">${t('התשובות נשמרות אצלכם בדפדפן. אפשר לסגור ולחזור.', 'Your answers are saved in your browser. You can close this and come back.')} <button type="button" class="qf-reset" data-reset>${t('להתחיל מחדש', 'Start over')}</button></p></form>`;
    shape = activeSteps().join();
  };
  /* אחרי כל תשובה: מציגים או מסתירים שאלות בשלב, ואם השתנו השלבים עצמם, מעדכנים את הכותרת והכפתורים */
  const syncShow = () => {
    if (step >= REVIEW) return;
    steps[step].qs.forEach((q) => { const el = root.querySelector(`[data-q="${CSS.escape(q.id)}"]`); if (el) el.hidden = !visible(q); });
    const now = activeSteps().join();
    if (now === shape) return;
    shape = now;
    const h = root.querySelector('.qf-head'); if (h) h.outerHTML = head();
    const n = root.querySelector('.qf-nav'); if (n) n.innerHTML = navBtns();
  };
  const renderReview = () => {
    const blocks = activeSteps().map((i) => {
      const s = steps[i];
      const rows = s.qs.filter((q) => visible(q) && hasAnswer(q)).map((q) => `<div class="qf-row"><dt>${esc(qTitle(q))}</dt><dd>${esc(answerText(q))}</dd></div>`).join('');
      return `<section class="qf-sum"><div class="qf-sum-h"><h3>${esc(s.title)}</h3><button type="button" class="text-link as-button" data-go="${i}">${t('עריכה', 'Edit')}</button></div>${rows ? `<dl>${rows}</dl>` : `<p class="qf-empty">${t('לא מולא. זה בסדר.', 'Skipped. That\'s fine.')}</p>`}</section>`;
    }).join('');
    const privacy = FORM === 'intake' ? t('הפרטים משמשים רק כדי להכין לכם הצעה ולבנות את האתר.', 'Your details are used only to prepare your quote and build your site.') : t('הפרטים משמשים רק לעבודה על האתר שלכם.', 'Your details are used only for work on your site.');
    root.innerHTML = head() + `<div class="qf-step"><h2 class="qf-title" tabindex="-1">${t('סיכום ושליחה', 'Review and send')}</h2><p class="qf-intro">${t('כך התשובות יגיעו אליי. אפשר לחזור ולערוך כל חלק.', 'This is how your answers will reach me. You can go back and edit any part.')}</p>${blocks}`
      + `<input type="text" name="_hpq" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">`
      + `<p class="qf-privacy">${privacy} <a class="text-link" href="${t('/privacy.html', '/en/privacy.html')}">${t('מדיניות פרטיות', 'Privacy policy')}</a></p>`
      + `<div class="qf-nav"><button type="button" class="btn btn-line" data-prev>${t('הקודם', 'Back')}</button><button type="button" class="btn btn-gold" data-send>${t('שליחה', 'Send')}</button></div><p class="qf-status" role="status" aria-live="polite"></p></div>`;
  };
  /* מעבר לשלב: שלב בלי שאלות מוצגות מדלגים עליו (קדימה) */
  const go = (n) => { step = Math.max(0, Math.min(REVIEW, n)); if (step < REVIEW && !stepOn(step)) step = nextOn(step); visited = Math.max(visited, step); save(); render(); root.scrollIntoView({ behavior: 'auto', block: 'start' }); const h = root.querySelector('.qf-title'); if (h) h.focus({ preventScroll: true }); };

  /* ---------- בדיקה של שלב: רק שאלות מוצגות ----------
     שם ומייל חובה (מייל תקין), טלפון לא חובה (אבל אם כתבו, שיהיה מלא), ושאלה עם required חייבת תשובה */
  const problems = (i) => {
    const out = [];
    steps[i].qs.forEach((q) => {
      if (!visible(q)) return;
      const v = String(state[q.id] ?? '').trim();
      let msg = '';
      if (q.id === 'name' && v.length < 2) msg = t('נא לכתוב שם.', 'Please enter your name.');
      else if (q.type === 'email' && !v && q.required) msg = FORM === 'intake' ? t('נא לכתוב מייל, כדי שאוכל לשלוח לכם את ההצעה.', 'Please enter your email, so I can send you the quote.') : t('נא לכתוב מייל, כדי שאוכל לחזור אליכם.', 'Please enter your email, so I can get back to you.');
      else if (q.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = t('כתובת המייל לא נראית תקינה.', 'This email address doesn\'t look right.');
      else if (q.type === 'tel' && v && v.replace(/\D/g, '').length < 9) msg = t('מספר הטלפון לא נראה מלא.', 'This phone number looks incomplete.');
      else if (q.required && !hasAnswer(q)) msg = ['radio', 'checks'].includes(q.type) ? t('נא לבחור אחת מהאפשרויות.', 'Please choose one of the options.') : t('נא למלא כאן.', 'Please fill this in.');
      out.push([q, msg]);
    });
    return out.filter(([, m]) => m);
  };
  const validStep = () => {
    const bad = new Map(problems(step).map(([q, m]) => [q.id, m]));
    let first = null;
    steps[step].qs.forEach((q) => {
      const e = document.getElementById('q-' + q.id + '-e');
      const i = document.getElementById('q-' + q.id);
      const msg = bad.get(q.id) || '';
      if (e) e.textContent = msg;
      if (i && i.tagName !== 'FIELDSET') { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
      if (msg && !first && i) first = i.tagName === 'FIELDSET' ? i.querySelector('input') : i;
    });
    if (first) first.focus();
    return !bad.size;
  };

  /* ---------- אירועים ---------- */
  root.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.type !== 'file' || !el.dataset.file) return;
    const q = steps[step].qs.find((x) => x.id === el.dataset.file);
    const errEl = document.getElementById('q-' + q.id + '-e');
    const allowed = (q.accept || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    const list = FILES[q.id] || (FILES[q.id] = []);
    errEl.textContent = '';
    for (const f of [...el.files]) {
      const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
      if (allowed.length && !allowed.includes(ext)) { errEl.textContent = t(`הקובץ ${f.name} מסוג שלא מתאים כאן.`, `${f.name} isn't a supported file type here.`); continue; }
      if (list.length >= (q.max || 1)) { errEl.textContent = t(`אפשר לצרף עד ${q.max || 1} קבצים כאן.`, `You can attach up to ${q.max || 1} files here.`); break; }
      const ready = q.resize ? await shrink(f) : f;
      if (ready.size > MAX_MB * 1048576) { errEl.textContent = t(`הקובץ ${f.name} גדול מ־${MAX_MB} MB. שימו אותו בתיקייה בגוגל דרייב והדביקו את הקישור בשאלה על הקישור לתיקייה, או שלחו אותו במייל ל־${MAIL}.`, `${f.name} is larger than ${MAX_MB} MB. Put it in a Google Drive folder and paste the link in the folder link question, or email it to ${MAIL}.`); continue; }
      const used = Object.values(FILES).flat().reduce((a, x) => a + x.size, 0);
      if (used + ready.size > MAX_TOTAL_MB * 1048576) { errEl.textContent = t(`הגעתם ל־${MAX_TOTAL_MB} MB בשאלון. את השאר שימו בתיקייה בגוגל דרייב והדביקו את הקישור בהמשך, או שלחו במייל ל־${MAIL}.`, `You've reached ${MAX_TOTAL_MB} MB in this form. Put the rest in a Google Drive folder and paste the link below, or email them to ${MAIL}.`); break; }
      list.push(ready);
    }
    el.value = '';
    document.getElementById('q-' + q.id + '-list').innerHTML = fileList(q);
    syncShow();
  });
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.name || el.type === 'file') return;
    const q = steps[step]?.qs.find((x) => x.id === el.name);
    if (el.type === 'checkbox' && q) {
      const cur = new Set(state[q.id] || []);
      if (el.checked) cur.add(el.value); else cur.delete(el.value);
      if (q.max && [...cur].filter((x) => x !== OTHER).length > q.max) { el.checked = false; cur.delete(el.value); const m = el.closest('fieldset').querySelector('.qf-err'); if (m) m.textContent = t(`אפשר לבחור עד ${q.max}.`, `You can pick up to ${q.max}.`); }
      state[q.id] = [...cur];
    } else if (el.type === 'radio') state[el.name] = el.value;
    else state[el.name] = el.value;
    if (q && q.other) { const o = root.querySelector(`input[name="${CSS.escape(q.id + OTHER)}"]`); const on = q.type === 'radio' ? state[q.id] === OTHER : (state[q.id] || []).includes(OTHER); if (o) { o.hidden = !on; if (on && e.type === 'input' && el.value === OTHER) o.focus(); } }
    if (q && q.required && hasAnswer(q)) { const m = document.getElementById('q-' + q.id + '-e'); if (m && el.type !== 'checkbox') m.textContent = ''; }
    save(); syncShow();
  });
  root.addEventListener('submit', (e) => { e.preventDefault(); if (validStep()) go(nextOn(step)); });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-prev')) { if (prevOn(step) >= 0) go(prevOn(step)); }
    else if (b.dataset.go != null) go(Number(b.dataset.go));
    else if (b.hasAttribute('data-reset')) { if (confirm(t('למחוק את כל התשובות ולהתחיל מחדש?', 'Clear all your answers and start over?'))) { state = { __t0: Date.now() }; visited = 0; go(0); } }
    else if (b.hasAttribute('data-send')) send(b);
    else if (b.dataset.rm) { const q = steps[step].qs.find((x) => x.id === b.dataset.rm); FILES[q.id].splice(Number(b.dataset.i), 1).forEach(unthumb); document.getElementById('q-' + q.id + '-list').innerHTML = fileList(q); syncShow(); }
  });

  /* ---------- שליחה ---------- */
  const send = async (btn) => {
    const status = root.querySelector('.qf-status');
    const bad = activeSteps().find((i) => problems(i).length);
    if (bad != null) { go(bad); validStep(); return; }   // למשל שם או מייל חסרים
    const items = [];
    /* התשובות לפי מזהה (בשביל ההערכה ובונה ההצעות): רק שאלות מוצגות, כך שתשובה ששונתה אחר כך לא "דולפת" */
    const raw = {};
    steps.forEach((s) => s.qs.forEach((q) => {
      if (!visible(q) || !hasAnswer(q)) return;
      const v = state[q.id];
      if (q.type !== 'file') raw[q.id] = v;
      if (q.other && (v === OTHER || (Array.isArray(v) && v.includes(OTHER))) && state[q.id + OTHER]) raw[q.id + OTHER] = state[q.id + OTHER];
      if (!['name', 'phone', 'email', 'business', 'quote'].includes(q.id)) items.push({ s: s.title, q: qTitle(q), a: answerText(q) });
    }));
    btn.disabled = true;
    const payload = {
      form: FORM, lang: EN ? 'en' : 'he', t: Date.now() - Number(state.__t0 || Date.now()), hp: root.querySelector('[name=_hpq]')?.value || '',
      contact: { name: state.name || '', phone: state.phone || '', email: state.email || '', business: state.business || '', quote: state.quote || '' }, items,
      raw };
    const queue = [];
    Object.entries(FILES).forEach(([qid, arr]) => { const q = QS[qid]; if (!q || !visible(q)) return; arr.forEach((f) => queue.push({ q: qid, f })); });
    const total = queue.reduce((a, x) => a + x.f.size, 0);
    payload.files_expected = { count: queue.length, bytes: total };
    const fd = new FormData();
    fd.append('payload', JSON.stringify(payload));
    status.textContent = t('שולח את התשובות…', 'Sending your answers…');
    try {
      const j = await new Promise((resolve, reject) => {
        const x = new XMLHttpRequest();
        x.open('POST', '/forms/submit.php');
        x.setRequestHeader('Accept', 'application/json');
        x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch (e) { /* תשובה לא תקינה */ } if (x.status >= 200 && x.status < 300 && String(r.success) === 'true') resolve(r); else reject(new Error(r.message || x.status)); };
        x.onerror = () => reject(new Error('network'));
        x.send(fd);
      });
      try { localStorage.removeItem(KEY); } catch (e) { /* לא קריטי */ }
      /* התשובות הגיעו. עכשיו הקבצים, אחד־אחד, כל אחד בבקשה משלו (עם ניסיון חוזר) */
      const failed = [];
      if (queue.length && j.id && j.up) {
        const leave = (ev) => { ev.preventDefault(); ev.returnValue = ''; };
        window.addEventListener('beforeunload', leave);
        let sent = 0;
        const one = (item) => new Promise((resolve, reject) => {
          const u = new FormData();
          u.append('id', j.id); u.append('up', j.up); u.append('q', item.q); u.append('file', item.f, item.f.name);
          const x = new XMLHttpRequest();
          x.open('POST', '/forms/upload.php');
          x.setRequestHeader('Accept', 'application/json');
          x.upload.onprogress = (ev) => { if (ev.lengthComputable) status.textContent = t(`התשובות הגיעו. מעלה קבצים: ${sent + 1} מתוך ${queue.length} (${Math.round(((sent + ev.loaded / ev.total) / queue.length) * 100)}%). לא לסגור את הדף.`, `Your answers arrived. Uploading files: ${sent + 1} of ${queue.length} (${Math.round(((sent + ev.loaded / ev.total) / queue.length) * 100)}%). Please keep this page open.`); };
          x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch (e) { /* */ } if (x.status >= 200 && x.status < 300 && String(r.success) === 'true') resolve(); else reject(new Error(r.message || x.status)); };
          x.onerror = () => reject(new Error('network'));
          x.send(u);
        });
        for (const item of queue) {
          let ok = false;
          for (let attempt = 0; attempt < 3 && !ok; attempt++) {
            try { await one(item); ok = true; } catch (er) { if (/too_big|type|full|expired|token/.test(er.message)) break; await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); }
          }
          if (!ok) failed.push(item.f.name);
          sent++;
        }
        try { const d = new FormData(); d.append('id', j.id); d.append('up', j.up); d.append('done', '1'); d.append('failed', JSON.stringify(failed)); await fetch('/forms/upload.php', { method: 'POST', body: d, headers: { Accept: 'application/json' } }); } catch (e) { /* המייל המסכם לא קריטי: הקבצים כבר אצלי */ }
        window.removeEventListener('beforeunload', leave);
      }
      const filesNote = !queue.length ? '' : (failed.length
        ? `<div class="qf-files-note is-warn"><p><b>${t(`${queue.length - failed.length} מתוך ${queue.length} קבצים הגיעו.`, `${queue.length - failed.length} of ${queue.length} files arrived.`)}</b> ${t('אלה לא הצליחו לעלות:', 'These didn\'t upload:')} ${failed.map(esc).join(', ')}.</p><p>${t('כדי שלא נפספס אף חומר, שלחו אותם במייל, או שימו אותם בתיקייה בגוגל דרייב ושלחו את הקישור:', 'So nothing gets missed, email them, or put them in a Google Drive folder and send the link:')} <a class="text-link" href="mailto:${MAIL}?subject=${encodeURIComponent(t('קבצים לשאלון של ', 'Files for the questionnaire from ') + (state.name || ''))}">${MAIL}</a></p></div>`
        : `<div class="qf-files-note"><p><b>${t(`כל ${queue.length} הקבצים הגיעו.`, `All ${queue.length} files arrived.`)}</b> ${t('יש עוד חומרים? אפשר תמיד לשלוח במייל או בקישור לגוגל דרייב:', 'More materials? You can always email them or send a Google Drive link:')} <a class="text-link" href="mailto:${MAIL}">${MAIL}</a></p></div>`);
      try { if (location.hostname === 'yygweb.com' && navigator.sendBeacon) navigator.sendBeacon('/hit.php', new Blob([JSON.stringify({ e: 'lead', p: location.pathname, r: '', s: '' })], { type: 'application/json' })); } catch (e) { /* בלי מונה */ }
      /* הערכת מחיר מיידית מהשרת, לפי התשובות (רק בשאלון האפיון) */
      const e = j.estimate;
      const nis = (n) => (EN ? '₪' + Number(n).toLocaleString('en-US') : Number(n).toLocaleString('en-US') + '\u00A0₪');   // כמו nis ב־site.js: באנגלית ₪ לפני המספר
      const est = e && e.total ? `<div class="qf-est" role="region" aria-labelledby="qf-est-t">
        <p class="qf-est-k" id="qf-est-t">${t('הערכת מחיר לפי התשובות שלכם', 'A price estimate from your answers')}</p>
        <p class="qf-est-v">${nis(e.total)}${e.todo && e.todo.length ? `<small>${t(' ועוד מה שיתומחר בהצעה', ' plus the items priced in the quote')}</small>` : ''}</p>
        <ul class="qf-est-lines">${e.lines.map(([l, p]) => `<li><span>${esc(l)}</span><b>${nis(p)}</b></li>`).join('')}</ul>
        ${e.todo && e.todo.length ? `<p class="qf-est-h">${t('יתומחר אישית בהצעה:', 'Priced personally in the quote:')}</p><ul class="qf-est-todo">${e.todo.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <p class="qf-est-h">${t('אחרי ההשקה:', 'After launch:')}</p><ul class="qf-est-todo">${(e.yearly || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <p class="qf-est-fine">${t('לא מוסיפים מע״מ. זו הערכה אוטומטית: אני עובר על התשובות, ותוך יום עבודה מגיעה אליכם במייל הצעה מסודרת עם אישור בלחיצה. מתחילים ב־30%, ורואים 3 עיצובים לפני שממשיכים.', 'No VAT added. This is an automatic estimate: I go over your answers, and within one business day you get a formal quote by email with one-click approval. You start with 30% and see 3 designs before going ahead.')}</p>
      </div>` : '';
      root.innerHTML = `<div class="qf-step qf-done"><h2 class="qf-title" tabindex="-1">${t('נשלח', 'Sent')}</h2><p class="qf-intro">${esc(def.done)}</p>${filesNote}${est}<p><a class="btn btn-line" href="${t('/', '/en/')}">${t('חזרה לאתר', 'Back to the site')}</a></p></div>`;
      root.querySelector('.qf-title').focus();
    } catch (err) {
      btn.disabled = false;
      status.innerHTML = t('לא הצלחנו לשלוח מכאן. התשובות שמורות אצלכם. אפשר לנסות שוב, או להתקשר ל־', 'We couldn\'t send this. Your answers are saved. You can try again, or call ') + '<a class="text-link" href="tel:0548540700">054-854-0700</a>.';
    }
  };

  render();
})();
