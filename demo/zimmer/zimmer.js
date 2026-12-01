/* קורת עץ (עסק לדוגמה): המנוע של האתר. שלוש בקתות, מחירים, לוח זמינות, ובקשות הזמנה.
   הבקתות, המחירים והתפוסה כתובים כאן כברירת מחדל. מה שמשנים במסך הניהול לדוגמה (/demo/zimmer/admin/) נשמר רק בדפדפן הזה,
   כדי שכל אחד יוכל לנסות בלי לקלקל לאחרים. באתר אמיתי הכול נשמר בשרת, והבקשה מגיעה לבעל המקום במייל ובוואטסאפ.
   כאן אין תשלום: האורח שולח בקשה, ובעל המקום מאשר בטלפון.

   מפתח בדפדפן:
     koret-zimmer-v1  מחירים, לילות שסומנו ביד, סגירה לשיפוץ, ההודעה בראש האתר ובקשות ההזמנה (מסך הניהול כותב לכאן)

   תפוסה: לכל בקתה יש תפוסה לדוגמה שנבנית לבד מהתאריך של היום (סופי שבוע מלאים יותר, אמצע שבוע פנוי יותר),
   והיא קבועה לאורך כל החודש. כל לילה שסומן במסך הניהול גובר עליה: 1 תפוס, 0 פנוי.
   לילה = התאריך של הערב. שהייה מ־17 עד 19 היא שני לילות: 17 ו־18. סוף שבוע = ליל חמישי וליל שישי.

   שימוש בעיצוב: אלמנטים עם התכונות האלה, והסקריפט ממלא אותם. הכול נכתב עם textContent, בלי innerHTML.
     data-z-notice                ההודעה בראש האתר. מוסתר כשאין הודעה. בתוכו [data-z-notice-text]
     data-z-card="zayit"          כרטיס בקתה. שדות בתוכו (data-f): name, kind, guests, beds, size, weekday, weekend, min, next, status, desc
                                  הכרטיס מקבל class: is-closed כשהבקתה סגורה לשיפוץ
     data-z-val="zayit.weekday"   ערך אחד: weekday, weekend (מחיר), min (מינימום לילות), next (סוף השבוע הפנוי הבא), status, name
     data-z-from                  "750 ₪": המחיר הנמוך ללילה מבין הבקתות הפתוחות
     data-z-book="zayit"          כפתור "לבדוק תאריכים": בוחר את הבקתה בלוח ההזמנה הראשון בעמוד, ושולח אירוע zimmer:book
   לוח הזמינות וההזמנה
     data-z-booking               השורש. data-cabin="zayit" בקתה התחלתית, data-months="1|2" כמה חודשים להציג
       [data-z-pick="zayit"]      כפתורי בחירת בקתה (aria-pressed). בקתה סגורה מקבלת aria-disabled
       [data-z-prev] [data-z-next]  חודש קודם והבא. [data-z-month] שם החודש (בחודשיים: "דצמבר וינואר")
       [data-z-cal]               כאן נבנה הלוח (טבלה לכל חודש, וכפתור לכל יום). data-prices: מחיר ללילה בכל יום
       [data-z-summary]           סיכום. שדות: cabin, in, out, nights, total, msg, lines (רשימה של לילות באמצע שבוע ובסוף שבוע)
                                  השורש מקבל data-state: empty | in | range | error
       [data-z-clear]             ניקוי הבחירה
       form[data-z-form]          טופס הבקשה: name, phone, email, guests (select, נבנה לפי הבקתה), notes. [data-f="form-msg"] להודעה
       [data-z-result]            האישור אחרי השליחה (מוסתר עד אז). שדות: r-name, r-cabin, r-range, r-total. [data-z-again] בקשה נוספת
   אירועים על document: zimmer:change (כל שינוי), zimmer:request (בקשה חדשה), zimmer:book (בחירת בקתה מכרטיס)
   window.Zimmer: load, save, reset, render, cabin, cabins, isBooked, status, price, quote, nextWeekend, fmt ועוד, גם למסך הניהול. */
(() => {
  'use strict';
  const KEY = 'koret-zimmer-v1';

  /* ---------- תאריכים ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const today = () => iso(new Date());
  const dow = (s) => parse(s).getDay();
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const weekendNight = (s) => { const w = dow(s); return w === 4 || w === 5; };
  const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  const DAYS_LONG = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  const monthOf = (s) => s.slice(0, 7);
  const monthStart = (m) => m + '-01';
  const addMonths = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1, 12); return iso(d).slice(0, 7); };
  const monthName = (m) => { const [y, mo] = m.split('-').map(Number); return `${MONTHS[mo - 1]} ${y}`; };
  /* "מרץ ואפריל 2027", ובמעבר שנה "דצמבר 2026 וינואר 2027" */
  const twoMonths = (m) => { const n = addMonths(m, 1); return m.slice(0, 4) === n.slice(0, 4) ? `${MONTHS[Number(m.slice(5)) - 1]} ו${monthName(n)}` : `${monthName(m)} ו${monthName(n)}`; };

  /* ---------- תצוגה ---------- */
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const group = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const nis = (n) => group(n) + ' ₪';
  const dm = (s) => { const d = parse(s); return `${d.getDate()}.${d.getMonth() + 1}`; };
  const fmt = {
    nis, dm,
    day: (s) => `${DAYS[dow(s)]} ${dm(s)}`,
    long: (s) => { const d = parse(s); return `יום ${DAYS_LONG[d.getDay()]}, ${d.getDate()} ב${MONTHS[d.getMonth()]}`; },
    range: (a, b) => { const A = parse(a), B = parse(b); return A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear() ? `${A.getDate()} עד ${dm(b)}` : `${dm(a)} עד ${dm(b)}`; },
    nights: (n) => (n === 1 ? 'לילה אחד' : `${n} לילות`),
    month: monthName,
  };

  /* ---------- הבקתות (קבוע) ---------- */
  const IMG = '/demo/zimmer/img/';
  const CABINS = [
    { id: 'zayit', name: 'בקתת הזית', short: 'הזית', kind: 'לזוגות', guests: 2, beds: 'מיטה זוגית רחבה מול החלון הגדול', size: 36,
      desc: 'הבקתה הקטנה והשקטה, בפינה הכי רחוקה מהשביל. ג׳קוזי זוגי בפנים, מול חלון הגמלון, ומרפסת עם שני כיסאות נוח מול השדות.',
      amen: ['ג׳קוזי זוגי בפנים', 'מרפסת עם נוף לשדות', 'מטבחון מאובזר', 'מיזוג אוויר', 'תנור עצים לחורף'], img: 'exterior', weekday: 750, weekend: 1100, min: 2 },
    { id: 'teena', name: 'בקתת התאנה', short: 'התאנה', kind: 'לזוגות', guests: 2, beds: 'מיטה זוגית, ואפשר להוסיף עריסה לתינוק', size: 40,
      desc: 'עץ כהה מבחוץ ועץ בהיר מבפנים. הג׳קוזי בחוץ, במרפסת הצד, תחת פרגולה עם נורות חמות, והנוף פתוח עד הגלבוע.',
      amen: ['ג׳קוזי פרטי במרפסת', 'פרגולה ונורות לערב', 'מטבחון מאובזר', 'מיזוג אוויר', 'עריסה לפי בקשה'], img: 'cabin-fig', weekday: 850, weekend: 1250, min: 2 },
    { id: 'alon', name: 'בקתת האלון', short: 'האלון', kind: 'למשפחות', guests: 5, beds: 'מיטה זוגית, ובגלריה שלוש מיטות יחיד', size: 52,
      desc: 'הבקתה הגדולה, למשפחה עם ילדים. גלריה עם שלוש מיטות, מטבחון גדול יותר, שולחן פיקניק על הדשא, ועץ אלון שנותן צל בצהריים.',
      amen: ['ג׳קוזי בפנים', 'גלריה לילדים', 'מטבחון גדול', 'מיזוג אוויר', 'שולחן פיקניק ודשא'], img: 'cabin-oak', weekday: 950, weekend: 1400, min: 2 },
  ];
  const DEFAULT = { v: 1, notice: { on: true, text: 'לחופשת החורף: נשארו כמה לילות פנויים באמצע השבוע. מי שמזמין ישירות מקבל בקבוק יין מהיקב השכן.' }, cabins: {}, marks: {}, requests: [] };
  for (const c of CABINS) { DEFAULT.cabins[c.id] = { weekday: c.weekday, weekend: c.weekend, min: c.min, closed: false, until: '', note: '' }; DEFAULT.marks[c.id] = {}; }
  /* שתי בקשות לדוגמה במסך הניהול, כדי שלא יהיה ריק */
  const seedRequests = () => {
    const t = today(), mk = (cabin, inD, n, name, phone, guests, notes, status, ago) => {
      const out = add(inD, n), q = quote(cabin, inD, out, true);
      return { id: 'R' + (1000 + Math.floor(diff('2026-01-01', inD) % 900)) + cabin.slice(0, 1).toUpperCase(), cabin, in: inD, out, nights: n, total: q.total, name, phone, email: '', guests, notes, status, at: new Date(Date.now() - ago * 3600000).toISOString() };
    };
    const a = nextFreeRange('alon', add(t, 9), 2), b = nextFreeRange('zayit', add(t, 4), 1);
    return [a && mk('alon', a, 2, 'משפחת אברהם', '050-0000000', 4, 'שני ילדים, בני 6 ו־9. אפשר להגיע ב־14:00?', 'new', 2), b && mk('zayit', b, 1, 'משפחת לוי', '050-0000000', 2, 'יום נישואין. אם אפשר, משהו קטן לכבוד זה.', 'new', 20)].filter(Boolean);
  };

  /* ---------- מצב ושמירה ---------- */
  let lastError = '';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = null;
  const load = () => {
    const s = read(), d = clone(DEFAULT);
    if (s && s.v === 1) {
      if (s.notice && typeof s.notice.text === 'string') d.notice = { on: !!s.notice.on, text: s.notice.text.slice(0, 220) };
      for (const c of CABINS) {
        const x = (s.cabins || {})[c.id]; if (x) { const y = d.cabins[c.id]; y.weekday = Math.max(0, Math.round(num(x.weekday ?? y.weekday))); y.weekend = Math.max(0, Math.round(num(x.weekend ?? y.weekend))); y.min = Math.min(4, Math.max(1, Math.round(num(x.min ?? y.min)))); y.closed = !!x.closed; y.until = ISO.test(x.until || '') ? x.until : ''; y.note = String(x.note || '').slice(0, 120); }
        const m = (s.marks || {})[c.id]; if (m && typeof m === 'object') for (const [k, v] of Object.entries(m)) if (ISO.test(k) && (v === 0 || v === 1)) d.marks[c.id][k] = v;
      }
      if (Array.isArray(s.requests)) d.requests = s.requests.filter((r) => r && CABINS.some((c) => c.id === r.cabin) && ISO.test(r.in) && ISO.test(r.out)).slice(-60);
      d.seeded = !!s.seeded;
    }
    S = d;
    if (!d.seeded) { d.requests = seedRequests().concat(d.requests); d.seeded = true; }
    return S;
  };
  const save = (next) => {
    if (next) S = next;
    try { localStorage.setItem(KEY, JSON.stringify(S)); lastError = ''; }
    catch (e) { lastError = e && (e.name === 'QuotaExceededError' || e.code === 22) ? 'quota' : 'blocked'; }
    render(); document.dispatchEvent(new CustomEvent('zimmer:change')); return !lastError;
  };
  const reset = () => { try { localStorage.removeItem(KEY); } catch (e) { /* */ } S = null; load(); render(); document.dispatchEvent(new CustomEvent('zimmer:change')); };
  const state = () => S || load();

  /* ---------- תפוסה לדוגמה: נבנית מהתאריך, קבועה לאורך החודש ---------- */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const base = {};
  const baseBooked = (id) => {
    const anchor = addMonths(monthOf(today()), -1), k = id + anchor;
    if (base[k]) return base[k];
    const set = new Set(), r = rng(hash(k)), t = today(), busy = { zayit: 1, teena: 0.92, alon: 0.8 }[id] || 1;
    let d = monthStart(anchor); const end = add(d, 430);
    while (d < end) {
      const dist = diff(t, d), near = dist < 0 ? 0.7 : dist < 21 ? 1 : dist < 60 ? 0.85 : dist < 130 ? 0.55 : 0.3;
      const w = dow(d);
      if (w === 4 && r() < 0.86 * near * busy) { set.add(d); set.add(add(d, 1)); if (r() < 0.25) set.add(add(d, 2)); d = add(d, 2); continue; }
      if (w === 5 && r() < 0.5 * near * busy) { set.add(d); set.add(add(d, 1)); d = add(d, 2); continue; }
      if (w !== 4 && w !== 5 && r() < 0.1 * near * busy) { const len = 1 + Math.floor(r() * 3); for (let i = 0; i < len && dow(add(d, i)) !== 4; i++) set.add(add(d, i)); d = add(d, len); continue; }
      d = add(d, 1);
    }
    /* תמיד יש קצת לילות פנויים בשבועיים הקרובים, באמצע השבוע */
    for (const n of [1, 2, 6, 7, 8]) { const x = add(t, n); if (!weekendNight(x)) set.delete(x); }
    return (base[k] = set);
  };
  const closedOn = (id, s) => { const c = state().cabins[id]; return !!(c && c.closed && (!c.until || s < c.until)); };
  const isBooked = (id, s) => { const m = state().marks[id] || {}; if (s in m) return m[s] === 1; return baseBooked(id).has(s); };
  /* past | closed | booked | free */
  const status = (id, s) => (s < today() ? 'past' : closedOn(id, s) ? 'closed' : isBooked(id, s) ? 'booked' : 'free');
  const price = (id, s) => { const c = state().cabins[id]; return weekendNight(s) ? c.weekend : c.weekday; };
  /* מחיר לשהייה. out הוא יום היציאה (הלילה שלו לא נספר) */
  function quote(id, inD, outD, ignore) {
    const c = state().cabins[id], n = diff(inD, outD), lines = { weekday: { n: 0, sum: 0, price: c.weekday }, weekend: { n: 0, sum: 0, price: c.weekend } };
    let total = 0, error = '', hasWeekend = false;
    if (!(n > 0)) return { nights: 0, total: 0, lines, error: 'בחרו תאריך יציאה אחרי תאריך הכניסה.' };
    for (let i = 0; i < n; i++) {
      const s = add(inD, i), w = weekendNight(s), p = w ? c.weekend : c.weekday;
      total += p; const L = w ? lines.weekend : lines.weekday; L.n++; L.sum += p; if (w) hasWeekend = true;
      if (!ignore && status(id, s) !== 'free') error = 'יש בטווח הזה לילה תפוס. נסו תאריכים אחרים.';
    }
    if (!error && hasWeekend && n < c.min) error = `בסוף שבוע (ליל חמישי או שישי) מזמינים לפחות ${fmt.nights(c.min)}.`;
    return { nights: n, total, lines, error, weekend: hasWeekend };
  }
  /* הטווח הפנוי הראשון באורך n החל מתאריך */
  function nextFreeRange(id, from, n) { let d = from < today() ? today() : from; for (let i = 0; i < 200; i++, d = add(d, 1)) { let ok = true; for (let k = 0; k < n; k++) if (status(id, add(d, k)) !== 'free') { ok = false; break; } if (ok) return d; } return null; }
  /* סוף השבוע הפנוי הבא (חמישי ושישי) */
  function nextWeekend(id) { let d = today(); while (dow(d) !== 4) d = add(d, 1); for (let i = 0; i < 40; i++, d = add(d, 7)) if (status(id, d) === 'free' && status(id, add(d, 1)) === 'free') return d; return null; }
  const cabin = (id) => { const c = CABINS.find((x) => x.id === id); if (!c) return null; return Object.assign({}, c, state().cabins[id], { closedNow: closedOn(id, today()) }); };
  const cabinStatus = (id) => {
    const c = cabin(id); if (!c) return '';
    if (c.closedNow) return (c.note || 'סגורה לשיפוץ') + (c.until ? `, עד ${dm(c.until)}` : '');
    const w = nextWeekend(id); return w ? `סוף השבוע הפנוי הבא: ${fmt.range(w, add(w, 2))}` : 'סופי השבוע הקרובים מלאים';
  };
  const val = (id, key) => {
    const c = cabin(id); if (!c) return '';
    switch (key) {
      case 'weekday': return nis(c.weekday); case 'weekend': return nis(c.weekend);
      case 'min': return fmt.nights(c.min); case 'name': return c.name; case 'short': return c.short;
      case 'next': { const w = nextWeekend(id); return c.closedNow ? '' : w ? fmt.range(w, add(w, 2)) : 'הקרובים מלאים'; }
      case 'status': return cabinStatus(id);
      case 'guests': return c.guests === 2 ? 'עד 2 אורחים' : `עד ${c.guests} אורחים`;
      case 'size': return `${c.size} מ״ר`;
      default: return c[key] != null ? String(c[key]) : '';
    }
  };

  /* ---------- מילוי העמוד ---------- */
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  function render() {
    const st = state();
    for (const el of $$('[data-z-notice]')) { const on = st.notice.on && st.notice.text.trim(); el.hidden = !on; for (const t of $$('[data-z-notice-text]', el)) setText(t, st.notice.text.trim()); }
    for (const el of $$('[data-z-card]')) {
      const id = el.dataset.zCard, c = cabin(id); if (!c) continue;
      el.classList.toggle('is-closed', c.closedNow);
      for (const f of $$('[data-f]', el)) { if (f.closest('[data-z-card]') !== el) continue; const k = f.dataset.f; const map = { name: c.name, kind: c.kind, beds: c.beds, desc: c.desc, guests: val(id, 'guests'), size: val(id, 'size'), weekday: val(id, 'weekday'), weekend: val(id, 'weekend'), min: val(id, 'min'), next: val(id, 'next'), status: cabinStatus(id) }; if (k in map) setText(f, map[k]); }
      for (const b of $$('[data-z-book]', el)) { b.toggleAttribute('aria-disabled', c.closedNow); }
    }
    for (const el of $$('[data-z-val]')) { const [id, k] = el.dataset.zVal.split('.'); setText(el, val(id, k)); }
    const open = CABINS.filter((c) => !cabin(c.id).closedNow).map((c) => cabin(c.id).weekday);
    for (const el of $$('[data-z-from]')) setText(el, open.length ? nis(Math.min(...open)) : '');
    for (const root of bookings) root._z.draw();
  }

  /* ---------- לוח הזמינות וההזמנה ---------- */
  const bookings = [];
  function mountBooking(root) {
    if (root._z) return root._z;
    const z = { cabin: (CABINS.find((c) => c.id === root.dataset.cabin) || CABINS[0]).id, in: null, out: null, month: monthOf(today()), focus: null, msg: '' };
    const months = Math.max(1, Math.min(2, Number(root.dataset.months) || 1));
    const cal = root.querySelector('[data-z-cal]'), sum = root.querySelector('[data-z-summary]'), form = root.querySelector('[data-z-form]'), result = root.querySelector('[data-z-result]');
    const showPrices = cal && cal.hasAttribute('data-prices');
    const minMonth = monthOf(today()), maxMonth = addMonths(minMonth, 11);
    const live = document.createElement('p'); live.className = 'z-live'; live.setAttribute('aria-live', 'polite'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
    root.appendChild(live);
    const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 40); };
    if (cal) { cal.addEventListener('click', onDay); cal.addEventListener('keydown', onKey); cal.addEventListener('mouseover', onHover); cal.addEventListener('focusin', onHover); cal.addEventListener('mouseleave', () => hover(null)); }

    function pickCabin(id, quiet) {
      const c = cabin(id); if (!c || c.closedNow) return false;
      z.cabin = id;
      if (z.in && z.out && quote(id, z.in, z.out).error) { z.out = null; }
      if (z.in && status(id, z.in) !== 'free') { z.in = null; z.out = null; }
      draw(); if (!quiet) say(`${c.name}. ${cabinStatus(id)}`);
      return true;
    }
    root.addEventListener('click', (e) => {
      const p = e.target.closest('[data-z-pick]'); if (p && root.contains(p)) { e.preventDefault(); if (p.getAttribute('aria-disabled') === 'true') { say('הבקתה סגורה כרגע לשיפוץ.'); return; } pickCabin(p.dataset.zPick); return; }
      if (e.target.closest('[data-z-prev]')) { e.preventDefault(); go(-1); return; }
      if (e.target.closest('[data-z-next]')) { e.preventDefault(); go(1); return; }
      if (e.target.closest('[data-z-clear]')) { e.preventDefault(); z.in = z.out = null; z.msg = ''; draw(); say('הבחירה נוקתה.'); return; }
      if (e.target.closest('[data-z-again]')) { e.preventDefault(); if (form) form.hidden = false; if (result) result.hidden = true; z.in = z.out = null; z.msg = ''; root.dataset.sent = ''; draw(); const f = cal && cal.querySelector('button[tabindex="0"]'); if (f) f.focus(); }
    });
    function go(n) { const m = addMonths(z.month, n); if (m < minMonth || addMonths(m, months - 1) > addMonths(maxMonth, 0)) return; z.month = m; draw(); say(months === 2 ? twoMonths(m) : monthName(m)); }
    function onDay(e) {
      const b = e.target.closest('button[data-d]'); if (!b) return;
      const s = b.dataset.d, st = status(z.cabin, s);
      z.focus = s;
      if (st === 'past') return;
      /* יום יציאה: אפשר לבחור גם יום שהלילה שלו תפוס, אם כל הלילות שלפניו פנויים */
      if (z.in && !z.out && s > z.in) {
        const q = quote(z.cabin, z.in, s);
        if (!q.error || q.error.startsWith('בסוף שבוע')) { z.out = s; z.msg = q.error; draw(); say(z.msg || `יציאה ב${fmt.long(s)}. ${fmt.nights(q.nights)}, ${nis(q.total)}.`); return; }
        if (st !== 'free') { z.msg = q.error; draw(); say(z.msg); return; }
      }
      if (st !== 'free') { z.msg = st === 'closed' ? 'הבקתה סגורה בתאריך הזה.' : 'הלילה הזה תפוס. בחרו לילה פנוי, או בקתה אחרת.'; draw(); say(z.msg); return; }
      z.in = s; z.out = null; z.msg = ''; draw(); say(`כניסה ב${fmt.long(s)}. עכשיו בחרו את יום היציאה.`);
    }
    function onKey(e) {
      const b = e.target.closest('button[data-d]'); if (!b) return;
      const rtl = getComputedStyle(cal).direction === 'rtl';
      const step = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      let s = null;
      if (step) s = add(b.dataset.d, step);
      else if (e.key === 'Home') s = add(b.dataset.d, -dow(b.dataset.d));
      else if (e.key === 'End') s = add(b.dataset.d, 6 - dow(b.dataset.d));
      else if (e.key === 'PageUp' || e.key === 'PageDown') { const d = parse(b.dataset.d); d.setMonth(d.getMonth() + (e.key === 'PageUp' ? -1 : 1)); s = iso(d); }
      if (!s) return;
      e.preventDefault();
      if (s < today()) s = today();
      const m = monthOf(s);
      if (m > addMonths(maxMonth, months - 1)) return;
      if (m < z.month) z.month = m < minMonth ? minMonth : m; else if (m > addMonths(z.month, months - 1)) z.month = addMonths(m, -(months - 1));
      z.focus = s; draw(); const nb = cal.querySelector(`button[data-d="${s}"]`); if (nb) nb.focus();
    }
    function hover(s) {
      if (!cal) return;
      for (const b of cal.querySelectorAll('.is-hover')) b.classList.remove('is-hover');
      if (!s || !z.in || z.out || s <= z.in) return;
      for (const b of cal.querySelectorAll('button[data-d]')) { const d = b.dataset.d; if (d > z.in && d <= s) b.classList.add('is-hover'); }
    }
    function onHover(e) { const b = e.target.closest('button[data-d]'); hover(b ? b.dataset.d : null); }

    function draw() {
      const c = cabin(z.cabin);
      for (const p of root.querySelectorAll('[data-z-pick]')) { const pc = cabin(p.dataset.zPick); p.setAttribute('aria-pressed', String(p.dataset.zPick === z.cabin)); if (pc && pc.closedNow) p.setAttribute('aria-disabled', 'true'); else p.removeAttribute('aria-disabled'); const n = p.querySelector('[data-f="pick-note"]'); if (n) setText(n, pc.closedNow ? 'סגורה לשיפוץ' : `${nis(pc.weekday)} ללילה`); }
      /* אם הבקתה שנבחרה נסגרה בינתיים, עוברים לפתוחה הראשונה */
      if (c.closedNow) { const o = CABINS.find((x) => !cabin(x.id).closedNow); if (o && o.id !== z.cabin) { z.cabin = o.id; return draw(); } }
      if (z.month < minMonth) z.month = minMonth;
      for (const el of root.querySelectorAll('[data-z-month]')) setText(el, months === 2 ? twoMonths(z.month) : monthName(z.month));
      for (const el of root.querySelectorAll('[data-z-prev]')) { el.disabled = z.month <= minMonth; }
      for (const el of root.querySelectorAll('[data-z-next]')) { el.disabled = addMonths(z.month, months - 1) >= maxMonth; }
      if (cal) drawCal();
      if (sum) drawSummary();
      if (form) drawForm();
    }
    function drawCal() {
      const t = today(), q = z.in && z.out ? quote(z.cabin, z.in, z.out, true) : null;
      /* הפוקוס: היום שנבחר, אחרת הכניסה, אחרת היום הפנוי הראשון בחודש */
      const frag = document.createDocumentFragment();
      let focusDay = z.focus && monthOf(z.focus) >= z.month && monthOf(z.focus) <= addMonths(z.month, months - 1) ? z.focus : null;
      for (let k = 0; k < months; k++) {
        const m = addMonths(z.month, k), first = monthStart(m), wrap = document.createElement('div'); wrap.className = 'z-month';
        const tb = document.createElement('table'); tb.className = 'z-table';
        const cap = document.createElement('caption'); cap.className = 'z-cap'; cap.textContent = monthName(m); tb.appendChild(cap);
        const th = document.createElement('thead'), hr = document.createElement('tr');
        DAYS.forEach((d, i) => { const h = document.createElement('th'); h.scope = 'col'; h.abbr = DAYS_LONG[i]; h.textContent = d; if (i >= 4 && i <= 5) h.className = 'is-wk'; hr.appendChild(h); });
        th.appendChild(hr); tb.appendChild(th);
        const body = document.createElement('tbody');
        let d = add(first, -dow(first)), row = null;
        for (let i = 0; i < 42; i++, d = add(d, 1)) {
          if (i % 7 === 0) { if (i >= 35 && monthOf(d) !== m) break; row = document.createElement('tr'); body.appendChild(row); }
          const td = document.createElement('td');
          if (monthOf(d) === m) {
            const st = status(z.cabin, d), b = document.createElement('button'); b.type = 'button'; b.dataset.d = d; b.className = 'z-day is-' + st;
            if (weekendNight(d)) b.classList.add('is-wk');
            if (d === t) b.classList.add('is-today');
            const inRange = z.in && (d === z.in || (z.out && d > z.in && d < z.out));
            if (d === z.in) b.classList.add('is-in');
            if (d === z.out) b.classList.add('is-out');
            if (inRange) b.classList.add('is-sel');
            const sp = document.createElement('span'); sp.className = 'z-n'; sp.textContent = String(parse(d).getDate()); b.appendChild(sp);
            if (showPrices && st === 'free') { const pr = document.createElement('span'); pr.className = 'z-p'; pr.textContent = group(price(z.cabin, d)); b.appendChild(pr); }
            const word = { past: 'עבר', closed: 'סגור', booked: 'תפוס', free: `פנוי, ${nis(price(z.cabin, d))} ללילה` }[st];
            b.setAttribute('aria-label', `${fmt.long(d)}, ${word}${d === z.in ? ', כניסה' : ''}${d === z.out ? ', יציאה' : ''}`);
            if (inRange || d === z.out) b.setAttribute('aria-pressed', 'true');
            if (st === 'past' || ((st === 'booked' || st === 'closed') && !(z.in && !z.out && d > z.in))) b.setAttribute('aria-disabled', 'true');
            b.tabIndex = -1;
            if (!focusDay && (d === z.in || (!z.in && st === 'free' && d >= t))) focusDay = d;
            td.appendChild(b);
          } else td.className = 'z-empty';
          row.appendChild(td);
        }
        tb.appendChild(body); wrap.appendChild(tb); frag.appendChild(wrap);
      }
      const had = cal.contains(document.activeElement) ? document.activeElement.dataset.d : null;
      cal.replaceChildren(frag);
      const fb = cal.querySelector(`button[data-d="${had || focusDay}"]`) || cal.querySelector('button[data-d]:not([aria-disabled])') || cal.querySelector('button[data-d]');
      if (fb) { fb.tabIndex = 0; if (had) fb.focus({ preventScroll: true }); }
      root.dataset.cabin = z.cabin;
    }
    function drawSummary() {
      const c = cabin(z.cabin), f = (k) => sum.querySelector(`[data-f="${k}"]`);
      const q = z.in && z.out ? quote(z.cabin, z.in, z.out) : null;
      setText(f('cabin'), c.name);
      setText(f('in'), z.in ? fmt.day(z.in) : 'בחרו בלוח');
      setText(f('out'), z.out ? fmt.day(z.out) : z.in ? 'בחרו בלוח' : '');
      setText(f('nights'), q ? fmt.nights(q.nights) : '');
      setText(f('total'), q ? nis(q.total) : '');
      const msg = z.msg || (q && q.error) || (!z.in ? `בחרו יום כניסה. ${c.weekday === c.weekend ? '' : `אמצע שבוע ${nis(c.weekday)}, סוף שבוע ${nis(c.weekend)} ללילה.`}`.trim() : !z.out ? 'עכשיו בחרו את יום היציאה.' : '');
      setText(f('msg'), msg);
      const L = f('lines');
      if (L) {
        L.replaceChildren();
        if (q && q.nights) for (const [k, label] of [['weekday', 'לילות באמצע שבוע'], ['weekend', 'לילות בסוף שבוע']]) { const l = q.lines[k]; if (!l.n) continue; const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = `${l.n === 1 ? (k === 'weekday' ? 'לילה באמצע שבוע' : 'לילה בסוף שבוע') : `${l.n} ${label}`} × ${nis(l.price)}`; const b = document.createElement('span'); b.textContent = nis(l.sum); li.append(a, b); L.appendChild(li); }
      }
      root.dataset.state = !z.in ? 'empty' : !z.out ? 'in' : (q && q.error) ? 'error' : 'range';
    }
    function drawForm() {
      const c = cabin(z.cabin), sel = form.querySelector('select[name="guests"]');
      if (sel && sel.dataset.max !== String(c.guests)) {
        const cur = Number(sel.value) || 2; sel.replaceChildren();
        for (let i = 1; i <= c.guests; i++) { const o = document.createElement('option'); o.value = String(i); o.textContent = i === 1 ? 'אורח אחד' : `${i} אורחים`; sel.appendChild(o); }
        sel.value = String(Math.min(cur, c.guests)); sel.dataset.max = String(c.guests);
      }
      const ok = z.in && z.out && !quote(z.cabin, z.in, z.out).error;
      for (const b of form.querySelectorAll('[type="submit"]')) b.setAttribute('aria-disabled', String(!ok));
    }
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.querySelector('[data-f="form-msg"]'), q = z.in && z.out ? quote(z.cabin, z.in, z.out) : null;
      form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
      const show = (t, el) => { if (msg) { msg.textContent = ''; setTimeout(() => { msg.textContent = t; }, 30); } if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
      if (!q) { show('קודם בוחרים בלוח יום כניסה ויום יציאה.'); const b = cal && cal.querySelector('button[tabindex="0"]'); if (b) b.focus(); return; }
      if (q.error) { show(q.error); return; }
      const v = (n) => (form.elements[n] ? String(form.elements[n].value || '').trim() : '');
      if (!v('name')) return show('נא למלא שם.', form.elements.name);
      if (!/^0\d{1,2}-?\d{3}-?\d{4}$/.test(v('phone').replace(/\s/g, ''))) return show('נא למלא מספר טלפון, למשל 050-0000000.', form.elements.phone);
      if (v('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) return show('כתובת המייל לא נראית תקינה.', form.elements.email);
      const st = state(), r = { id: 'R' + String(Date.now()).slice(-5), cabin: z.cabin, in: z.in, out: z.out, nights: q.nights, total: q.total, name: v('name').slice(0, 60), phone: v('phone').slice(0, 20), email: v('email').slice(0, 80), guests: Number(v('guests')) || 2, notes: v('notes').slice(0, 300), status: 'new', at: new Date().toISOString() };
      st.requests.push(r); save();
      if (result) {
        const f = (k) => result.querySelector(`[data-f="${k}"]`);
        setText(f('r-name'), r.name.split(' ')[0]); setText(f('r-cabin'), cabin(r.cabin).name); setText(f('r-range'), `${fmt.day(r.in)} עד ${fmt.day(r.out)}, ${fmt.nights(r.nights)}`); setText(f('r-total'), nis(r.total));
        form.hidden = true; result.hidden = false; result.tabIndex = -1; result.focus({ preventScroll: true }); result.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      root.dataset.sent = '1'; form.reset();
      document.dispatchEvent(new CustomEvent('zimmer:request', { detail: r }));
    });
    z.draw = draw; z.pick = pickCabin; z.root = root; z.state = () => ({ cabin: z.cabin, in: z.in, out: z.out });
    z.select = (inD, outD) => { z.in = inD; z.out = outD || null; if (inD) z.month = monthOf(inD); draw(); };
    root._z = z; bookings.push(root); draw();
    return z;
  }
  /* כרטיס בקתה: "לבדוק תאריכים" בוחר את הבקתה בלוח הראשון */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-z-book]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    const root = bookings[0]; if (root) root._z.pick(b.dataset.zBook, true);
    document.dispatchEvent(new CustomEvent('zimmer:book', { detail: { cabin: b.dataset.zBook, root } }));
  });
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { S = null; load(); render(); document.dispatchEvent(new CustomEvent('zimmer:change')); } });

  /* ---------- שינויים ממסך הניהול ---------- */
  const api = {
    KEY, IMG, CABINS, DEFAULT, DAYS, DAYS_LONG, MONTHS, fmt, iso, parse, add, diff, today, dow, weekendNight, monthOf, addMonths, monthName,
    load, save, reset, render, state, cabin, cabins: () => CABINS.map((c) => cabin(c.id)), isBooked, status, price, quote, nextWeekend, nextFreeRange, cabinStatus, val,
    error: () => lastError, mountBooking,
    setNight(id, s, booked) { const m = state().marks[id]; if (baseBooked(id).has(s) === !!booked) delete m[s]; else m[s] = booked ? 1 : 0; return save(); },
    toggle(id, s) { return api.setNight(id, s, !isBooked(id, s)); },
    setCabin(id, patch) { const c = state().cabins[id]; if (!c) return false; for (const k of ['weekday', 'weekend']) if (k in patch) c[k] = Math.max(0, Math.round(num(patch[k]))); if ('min' in patch) c.min = Math.min(4, Math.max(1, Math.round(num(patch.min)))); if ('closed' in patch) c.closed = !!patch.closed; if ('until' in patch) c.until = ISO.test(patch.until || '') ? patch.until : ''; if ('note' in patch) c.note = String(patch.note || '').slice(0, 120); return save(); },
    setNotice(on, text) { state().notice = { on: !!on, text: String(text ?? state().notice.text).slice(0, 220) }; return save(); },
    setRequest(rid, st) {
      const r = state().requests.find((x) => x.id === rid); if (!r) return false;
      r.status = st;
      /* אישור: הלילות נחסמים בלוח. ביטול אישור: משחררים אותם */
      for (let i = 0; i < r.nights; i++) { const s = add(r.in, i), m = state().marks[r.cabin]; if (st === 'approved') { if (baseBooked(r.cabin).has(s)) delete m[s]; else m[s] = 1; } else if (m[s] === 1) delete m[s]; }
      return save();
    },
    removeRequest(rid) { const st = state(); st.requests = st.requests.filter((x) => x.id !== rid); return save(); },
  };
  /* ---------- גלריה עם הגדלה: [data-z-gallery] ובתוכו קישורים לתמונות (href לתמונה הגדולה, data-caption לכיתוב) ----------
     נפתחת ב־<dialog class="z-lb"> אחד לעמוד, עם קודם, הבא וסגירה. חצים במקלדת, Escape סוגר, והפוקוס חוזר לתמונה שנלחצה */
  let lb = null;
  function lightbox() {
    if (lb) return lb;
    const d = document.createElement('dialog'); d.className = 'z-lb'; d.setAttribute('aria-label', 'תמונה מוגדלת');
    const fig = document.createElement('figure'), img = document.createElement('img'), cap = document.createElement('figcaption'), cnt = document.createElement('span');
    img.alt = ''; img.decoding = 'async'; cnt.className = 'z-lb-n'; fig.append(img, cap); cap.appendChild(cnt);
    const btn = (cls, label, txt) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.textContent = txt; return b; };
    const close = btn('z-lb-x', 'סגירה', '×'), prev = btn('z-lb-prev', 'התמונה הקודמת', '›'), next = btn('z-lb-next', 'התמונה הבאה', '‹');
    d.append(fig, prev, next, close); document.body.appendChild(d);
    const st = { items: [], i: 0, from: null };
    const txt = document.createElement('span'); cap.prepend(txt);
    const show = (i) => { const n = st.items.length; st.i = (i + n) % n; const a = st.items[st.i]; img.src = a.getAttribute('href'); img.alt = (a.querySelector('img') || {}).alt || ''; txt.textContent = a.dataset.caption || img.alt; cnt.textContent = `${st.i + 1} מתוך ${n}`; };
    prev.addEventListener('click', () => show(st.i - 1)); next.addEventListener('click', () => show(st.i + 1)); close.addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); show(st.i + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show(st.i - 1); } });
    d.addEventListener('close', () => { document.documentElement.classList.remove('z-lb-open'); if (st.from) st.from.focus({ preventScroll: true }); });
    lb = { d, show, st, close };
    return lb;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-z-gallery] a[href]'); if (!a || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const L = lightbox(); if (typeof L.d.showModal !== 'function') return;
    e.preventDefault();
    L.st.items = Array.from(a.closest('[data-z-gallery]').querySelectorAll('a[href]')); L.st.from = a;
    L.show(L.st.items.indexOf(a)); document.documentElement.classList.add('z-lb-open'); L.d.showModal(); L.d.querySelector('.z-lb-x').focus();
  });

  window.Zimmer = api;
  const boot = () => { load(); for (const el of $$('[data-z-booking]')) mountBooking(el); render(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
