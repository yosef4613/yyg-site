/* ===== פס קבוע בתחתית המסך בטלפון: "התקשרו" ו"השאירו מספר ואחזור אליכם" =====
   הפס נכנס רק אחרי שגוללים מעבר לפתיחה, ויוצא כשטופס הפנייה על המסך, כשהמקלדת פתוחה,
   כשהתפריט פתוח וכשפס המחשבון מוצג. "השאירו מספר" פותח חלון קצר: שם וטלפון, בלי מייל.
   מי שמעדיף פגישת זום מסמן את זה באותו חלון (ואז צריך גם מייל, לשליחת הקישור).
   כל קישור עם data-cb="zoom" בעמוד פותח את אותו חלון, מוכן לקביעת זום, גם במחשב. */
(() => {
  const root = document.documentElement;
  const EN = root.lang === 'en';
  const T = (he, en) => (EN ? en : he);
  const PHONE = '054-854-0700';
  const TEL = 'tel:' + PHONE.replace(/[^\d+]/g, '');
  const API = '/send.php';
  const mq = matchMedia('(max-width:700px)');
  const smooth = () => !root.classList.contains('motion-off') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, props, kids) => { const n = Object.assign(document.createElement(tag), props || {}); (kids || []).forEach((k) => n.append(k)); return n; };
  let sent = false;
  try { sent = sessionStorage.getItem('yyg-cb') === '1'; } catch (e) { /* בלי אחסון */ }

  /* ---------- החלון: שם, טלפון, מתי נוח, ובקשה לזום ---------- */
  const dlg = el('dialog', { className: 'cb-sheet' });
  dlg.setAttribute('aria-labelledby', 'cb-t');
  const form = el('form', { className: 'cb-form', method: 'post', action: API, noValidate: true });
  const title = el('p', { className: 'cb-title', id: 'cb-t' });
  const sub = el('p', { className: 'cb-sub', textContent: T('חוזר לכל פנייה תוך יום עבודה. בלי שאלון ובלי התחייבות.', 'I reply to every inquiry within one business day. No questionnaire, no commitment.') });
  const x = el('button', { type: 'button', className: 'cb-x', textContent: '×' });
  x.setAttribute('aria-label', T('סגירה', 'Close'));
  const field = (label, input, extra) => el('label', { className: 'field' + (extra ? ' ' + extra : '') }, [el('span', { innerHTML: label }), input]);
  const fName = el('input', { name: 'name', autocomplete: 'name', required: true });
  const fPhone = el('input', { name: 'phone', type: 'tel', inputMode: 'tel', autocomplete: 'tel', dir: 'ltr', required: true });
  const fWhen = el('select', { name: 'when' }, (EN ? ['Any time', 'Morning', 'Noon', 'Afternoon', 'Evening'] : ['בכל זמן', 'בבוקר', 'בצהריים', 'אחר הצהריים', 'בערב']).map((t) => el('option', { textContent: t })));
  const fZoom = el('input', { type: 'checkbox', name: 'zoom' });
  const zoomRow = el('label', { className: 'toggle cb-zoom' }, [fZoom, el('span', { textContent: T('מעדיפים פגישת זום', 'I’d rather meet on Zoom') })]);
  const fMail = el('input', { name: 'email', type: 'email', inputMode: 'email', autocomplete: 'email', dir: 'ltr' });
  const mailRow = field(T('מייל <small>לשליחת הקישור לזום</small>', 'Email <small>for the Zoom link</small>'), fMail, 'cb-mail');
  mailRow.hidden = true;
  const honey = el('input', { type: 'text', name: '_honey', className: 'hp', tabIndex: -1, autocomplete: 'off' });
  honey.setAttribute('aria-hidden', 'true');
  const send = el('button', { type: 'submit', className: 'btn btn-gold cb-send' });
  const privacy = el('p', { className: 'cb-privacy' }, [T('הפרטים משמשים רק כדי לחזור אליכם. ', 'Your details are used only to get back to you. '), el('a', { className: 'text-link', href: EN ? '/en/privacy.html' : '/privacy.html', textContent: T('מדיניות פרטיות', 'Privacy policy') })]);
  const status = el('p', { className: 'ql-status cb-status', role: 'status' });
  status.setAttribute('aria-live', 'polite');
  const fields = el('div', { className: 'cb-fields' }, [
    field(T('שם', 'Name'), fName),
    field(T('טלפון', 'Phone'), fPhone),
    field(T('מתי נוח שאתקשר? <small>לא חובה</small>', 'When should I call? <small>optional</small>'), fWhen),
    zoomRow, mailRow, honey, send, privacy
  ]);
  form.append(x, title, sub, fields, status);
  dlg.append(form);

  const setMode = (zoom) => {
    fZoom.checked = zoom;
    mailRow.hidden = !zoom;
    fMail.required = zoom;
    title.textContent = zoom ? T('קביעת שיחת זום', 'Book a Zoom call') : T('השאירו מספר, ואחזור אליכם', 'Leave your number, and I’ll call you back');
    send.textContent = zoom ? T('לקביעת שיחת הזום', 'Book the Zoom call') : T('שליחת המספר', 'Send my number');
  };
  fZoom.addEventListener('change', () => setMode(fZoom.checked));

  /* אסימון מהשרת: בלעדיו הפנייה מסומנת כחשודה. נטען מראש, כדי שלא יחכו לו בשליחה */
  let token = '';
  const getToken = () => fetch(API + '?token=1', { cache: 'no-store' }).then((r) => r.json()).then((t) => { token = t.token || ''; }).catch(() => {});

  let opener = null;
  const open = (zoom, from) => {
    if (!dlg.isConnected) document.body.append(dlg);
    opener = from || null;
    form.classList.remove('is-sent');
    status.textContent = ''; status.className = 'ql-status cb-status';
    setMode(!!zoom);
    if (!token) getToken();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    root.classList.add('cb-open');
    setTimeout(() => fName.focus({ preventScroll: true }), 30);
  };
  const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
  dlg.addEventListener('close', () => { root.classList.remove('cb-open'); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); update(); });
  x.addEventListener('click', close);
  /* לחיצה על הרקע סוגרת */
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.classList.contains('is-sent')) { close(); return; }
    const name = fName.value.trim();
    const phone = fPhone.value.trim();
    const zoom = fZoom.checked;
    const email = zoom ? fMail.value.trim() : '';
    const okPhone = phone.replace(/\D/g, '').length >= 9;
    const okMail = !zoom || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    fName.setAttribute('aria-invalid', String(!name));
    fPhone.setAttribute('aria-invalid', String(!okPhone));
    fMail.setAttribute('aria-invalid', String(!okMail));
    status.className = 'ql-status cb-status';
    if (!name) { status.textContent = T('נא לכתוב שם.', 'Please enter your name.'); fName.focus(); return; }
    if (!okPhone) { status.textContent = T('נא לכתוב מספר טלפון מלא, למשל 050-1234567.', 'Please enter a full phone number, e.g. +972 50-123-4567.'); fPhone.focus(); return; }
    if (!okMail) { status.textContent = T('לקישור לזום צריך מייל תקין, למשל name@gmail.com.', 'For the Zoom link I need a valid email, e.g. name@gmail.com.'); fMail.focus(); return; }
    if (honey.value) return;
    const data = {
      name, phone, email, when: fWhen.value,
      notes: zoom ? T('מבקש/ת לקבוע פגישת זום', 'Would like to book a Zoom call') : '',
      plan: (zoom ? T('קביעת שיחת זום', 'Zoom call request') : T('בקשה לחזרה בטלפון', 'Callback request')) + T(', מהעמוד ', ', from the page ') + location.pathname + (EN ? '\n(Sent from the English site)' : ''),
      lang: EN ? 'en' : 'he',
      _token: token
    };
    if (!token) { await getToken(); data._token = token; }
    send.disabled = true;
    status.textContent = T('שולח…', 'Sending…');
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || String(j.success) !== 'true') throw new Error(j.message || res.status);
      form.reset(); setMode(zoom);
      form.classList.add('is-sent');
      status.className = 'ql-status cb-status is-ok';
      status.textContent = zoom
        ? T(`תודה, ${name}. קיבלתי, ואחזור אליכם תוך יום עבודה כדי לקבוע מועד. את הקישור לזום אשלח למייל.`, `Thank you, ${name}. Got it. I’ll get back to you within one business day to set a time, and email you the Zoom link.`)
        : T(`תודה, ${name}. קיבלתי את המספר, ואחזור אליכם תוך יום עבודה.`, `Thank you, ${name}. I got your number and will call you back within one business day.`);
      send.textContent = T('סגירה', 'Close');
      sent = true;
      try { sessionStorage.setItem('yyg-cb', '1'); } catch (err) { /* בלי אחסון */ }
      bar.classList.add('is-sent');
    } catch (err) {
      status.textContent = '';
      status.append(T('לא הצלחנו לשלוח מכאן. אפשר להתקשר ל־', 'We couldn’t send this from here. You can call '), el('a', { className: 'text-link', href: TEL, textContent: PHONE }), '.');
    } finally { send.disabled = false; }
  });

  /* קישורים בעמוד לקביעת זום (בלי JS הם מובילים לטופס הפנייה) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-cb]');
    if (!a) return;
    e.preventDefault();
    open(a.dataset.cb === 'zoom', a);
  });

  /* ---------- הפס עצמו ---------- */
  const bar = el('aside', { className: 'mbar is-off' + (sent ? ' is-sent' : '') });
  bar.setAttribute('aria-label', T('יצירת קשר מהירה', 'Quick contact'));
  const call = el('a', { className: 'mbar-call', href: TEL }, [el('span', { textContent: T('התקשרו', 'Call') })]);
  const cb = el('button', { type: 'button', className: 'mbar-cb', textContent: T('השאירו מספר ואחזור אליכם', 'Leave your number, I’ll call back') });
  cb.setAttribute('aria-haspopup', 'dialog');
  cb.addEventListener('click', () => open(false, cb));
  bar.append(call, cb);

  /* מתי הפס מוצג */
  const start = document.querySelector('.hero-cta') || document.querySelector('main h1') || document.querySelector('h1');
  const avoid = [...document.querySelectorAll('#contact, .lead-form, .quick-lead, .g-cta, .cs-cta, [data-mbar-off]')];
  const onScreen = new Set();
  let typing = false;
  const update = () => {
    if (!mq.matches) { bar.classList.add('is-off'); root.classList.remove('has-mbar'); return; }
    root.classList.add('has-mbar');
    const past = start ? start.getBoundingClientRect().bottom < 0 : scrollY > innerHeight * 0.6;
    const menu = document.querySelector('.menu.is-open');
    const planBar = document.getElementById('plan-bar');
    const off = !past || onScreen.size > 0 || typing || !!menu || (planBar && !planBar.hidden && getComputedStyle(planBar).display !== 'none') || root.classList.contains('cb-open');
    bar.classList.toggle('is-off', off);
    bar.inert = off;
    if (!off && !token) getToken();
  };
  if ('IntersectionObserver' in window && avoid.length) {
    const io = new IntersectionObserver((es) => {
      es.forEach((en) => { if (en.isIntersecting && !en.target.hidden) onScreen.add(en.target); else onScreen.delete(en.target); });
      update();
    }, { rootMargin: '0px 0px -10% 0px' });
    avoid.forEach((n) => io.observe(n));
  }
  let tick = 0;
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; update(); }); }, { passive: true });
  addEventListener('resize', update, { passive: true });
  mq.addEventListener ? mq.addEventListener('change', update) : mq.addListener(update);
  /* כשהמקלדת פתוחה (שדה בעמוד בפוקוס), הפס מפנה מקום */
  document.addEventListener('focusin', (e) => { if (!dlg.contains(e.target) && e.target.matches('input, textarea, select')) { typing = true; update(); } });
  document.addEventListener('focusout', () => { typing = false; setTimeout(update, 50); });
  /* התפריט ופס המחשבון משנים מצב בלי גלילה */
  const mo = new MutationObserver(update);
  const menuEl = document.querySelector('.menu');
  if (menuEl) mo.observe(menuEl, { attributes: true, attributeFilter: ['class'] });
  const pb = document.getElementById('plan-bar');
  if (pb) mo.observe(pb, { attributes: true, attributeFilter: ['hidden'] });

  document.body.append(bar);
  update();
})();
