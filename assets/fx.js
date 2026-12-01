/* YYG: תנועה בעמודי התוכן (עבודות, שירותים, מדריכים, אודות, מחירון, יצירת קשר).
   כל תנועה עם תפקיד, הכול ב־transform ו־opacity, ונכבה כשהגולש כיבה אנימציות באתר או ביקש פחות תנועה במכשיר */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let saved = null;
  try { saved = localStorage.getItem('yyg-motion'); } catch (e) { /* בלי אחסון */ }
  if (saved === 'off' || (!saved && reduce)) { root.classList.add('motion-off'); return; }
  const fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const io = (cb, opts) => ('IntersectionObserver' in window ? new IntersectionObserver(cb, opts) : null);

  /* 1. כותרות משנה נכנסות מילה אחרי מילה (תפקיד: קצב קריאה) */
  const split = (el) => {
    let i = 0;
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span');
          s.className = 'wd';
          s.style.setProperty('--wi', String(i++));
          s.textContent = t;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { n.classList.add('wd'); n.style.setProperty('--wi', String(i++)); }
    });
    return i;
  };
  const below = (el) => el.getBoundingClientRect().top > innerHeight * 0.92;   // מה שכבר על המסך לא נעלם ולא קופץ
  const heads = [...document.querySelectorAll('.g-main h2')].filter(below);
  const hio = io((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    hio.unobserve(e.target);
    e.target.classList.add('in');
    setTimeout(() => e.target.classList.remove('rvw', 'in'), 1500 + Number(e.target.dataset.words || 0) * 70);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  if (hio) heads.forEach((h) => { h.dataset.words = String(split(h)); h.classList.add('rvw'); hio.observe(h); });

  /* 2. בלוקים נכנסים לפי הסדר (תפקיד: להוביל את העין) */
  const sel = ['.g-main .wrap > p', '.g-main .wrap > ul', '.g-main .wrap > ol', '.g-main details', '.g-card', '.cs-card', '.cs-facts > div', '.cs-media figure',
    '.cs-needs li', '.cs-steps li', '.cs-dirs li', '.cs-bp', '.cs-stat', '.g-main .quote', '.g-cta', '.g-scroll', '.g-rel'].join(',');
  const blocks = [...document.querySelectorAll(sel)].filter(below);
  const bio = io((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    bio.unobserve(e.target);
    e.target.classList.add('in');
    setTimeout(() => e.target.classList.remove('rv', 'in'), 1400 + (Number(e.target.style.getPropertyValue('--rv-i')) || 0) * 90);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  if (bio) blocks.forEach((el) => {
    const sib = [...el.parentElement.children].filter((c) => c.matches(sel));
    el.style.setProperty('--rv-i', String(Math.min(5, Math.max(0, sib.indexOf(el)))));
    el.classList.add('rv');
    bio.observe(el);
  });

  /* 3. מספר התוצאה נספר עד הערך האמיתי (תפקיד: להמחיש את ההבדל במהירות) */
  const nums = [...document.querySelectorAll('.cs-stat b')];
  const nio = io((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    nio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, t0 = performance.now(), dur = 1300;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  if (nio) nums.forEach((el) => { el.dataset.to = el.textContent.trim(); if (!isNaN(parseFloat(el.dataset.to)) && below(el)) { el.textContent = (0).toFixed((el.dataset.to.split('.')[1] || '').length); nio.observe(el); } });

  /* 4. כפתורים נמשכים קצת אחרי העכבר (במחשב), וגל קטן מנקודת הלחיצה */
  if (fine) document.querySelectorAll('.btn').forEach((b) => {
    b.classList.add('mag');
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mgx', `${(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6).toFixed(1)}px`);
      b.style.setProperty('--mgy', `${(((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 4).toFixed(1)}px`);
    });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--mgx'); b.style.removeProperty('--mgy'); });
  });
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.classList.add('has-ripple');
    b.append(s);
    setTimeout(() => s.remove(), 700);
  }, { passive: true });
})();
