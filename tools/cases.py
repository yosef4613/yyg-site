# יוצר עמודי "מקרה בוחן" לעבודות שבאוויר, ועמוד עבודות שמרכז אותם, בעברית ובאנגלית
# שימוש: python3 tools/cases.py
# כל עובדה כאן לקוחה מהאתרים החיים ומההמלצות שהלקוחות אישרו. לא מוסיפים מספרים שלא נמדדו.
import html, json, os, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://yygweb.com'
CSS_V = re.search(r'site\.css\?v=(\d+)', (ROOT / 'index.html').read_text()).group(1)
STYLE = re.search(r"STYLE = '''(.*?)'''", (ROOT / 'tools' / 'guides.py').read_text(), re.S).group(1)
CASE_STYLE = '''<style>
 .cs .wrap{max-width:980px}
 .cs-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:24px}
 .cs-facts div{padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
 .cs-facts dt{font-size:.86rem;color:var(--muted)}
 .cs-facts dd{margin:4px 0 0;color:#fff;font-weight:700;line-height:1.4}
 .cs-media{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:22px;align-items:end;margin-top:28px}
 .cs-media figure{margin:0}
 .cs-media img{display:block;width:100%;height:auto}
 .cs-desk img{border-radius:12px;border:1px solid var(--line-2);box-shadow:0 30px 60px -30px rgba(0,0,0,.9)}
 .cs-phone>div{border:7px solid #0b0d11;border-radius:28px;overflow:hidden;background:#0b0d11;box-shadow:0 0 0 1px var(--line-2),0 26px 44px -18px rgba(0,0,0,.9)}
 .cs-media figcaption{margin-top:8px;font-size:.86rem;color:var(--muted);text-align:center}
 .cs-needs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;list-style:none!important;padding:0!important}
 .cs-needs li{margin:0;padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(96,165,250,.07),rgba(167,139,250,.05))}
 .cs-steps{list-style:none!important;padding:0!important;counter-reset:cs}
 .cs-steps li{position:relative;padding-inline-start:52px;counter-increment:cs}
 .cs-steps li::before{content:counter(cs);position:absolute;inset-inline-start:0;top:0;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#0b0d11;background:linear-gradient(135deg,var(--c-sky),var(--c-violet))}
 .cs-dirs{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:10px;list-style:none!important;padding:0!important;margin-top:18px}
 .cs-dirs li{margin:0;text-align:center;font-size:.88rem;color:var(--muted)}
 .cs-dirs img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--line);margin-bottom:6px;transition:transform .3s}
 .cs-dirs li:hover img{transform:translateY(-4px)}
 .cs-bp{margin:22px 0 0}
 .cs-bp img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line-2)}
 .cs-bp figcaption{margin-top:8px;font-size:.86rem;color:var(--muted)}
 .cs-stat{display:flex;flex-wrap:wrap;align-items:center;gap:14px 28px;margin-top:20px;padding:22px clamp(18px,3vw,28px);border-radius:16px;border:1px solid var(--line-2);background:radial-gradient(120% 140% at 100% 0,rgba(52,211,153,.12),transparent 60%),var(--panel)}
 .cs-stat div{display:grid}
 .cs-stat span{font-size:.9rem;color:var(--muted)}
 .cs-stat b{font-family:var(--display);font-size:clamp(2.8rem,2rem + 3vw,4.2rem);line-height:1;color:#8C96A6}
 .cs-stat .is-new b{color:var(--c-mint)}
 .cs-stat i{font-style:normal;font-size:1.6rem;color:var(--muted)}
 .cs-stat p{margin:0;flex:1 1 220px;color:#fff;font-weight:700}
 .cs-method{font-size:.88rem;color:var(--muted)!important}
 .cs-links{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-top:22px}
 .cs-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:28px}
 .cs-card{display:block;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--panel);color:var(--text);text-decoration:none;transition:border-color .25s,transform .25s}
 .cs-card:hover{border-color:var(--gold);transform:translateY(-3px)}
 .cs-card img{display:block;width:100%;height:auto;border-bottom:1px solid var(--line)}
 .cs-card div{padding:16px 18px 18px}
 .cs-card b{display:block;font-size:var(--step-1);color:#fff}
 .cs-card span{display:block;margin-top:6px;color:var(--muted);line-height:1.6}
 .cs-card em{display:inline-block;margin-top:10px;font-style:normal;color:var(--gold);font-weight:700}
 @media (max-width:720px){
  .cs-media{grid-template-columns:1fr}
  .cs-phone{width:62%;margin:0 auto}
  .cs-needs,.cs-cards{grid-template-columns:1fr}
  .cs-dirs{grid-template-columns:repeat(2,minmax(0,1fr))}
 }
 html.motion-off .cs-dirs img,html.motion-off .cs-card{transition:none}
</style>'''

T = {
    'he': dict(dir='rtl', locale='he_IL', home='/', work='עבודות', skip='דילוג לתוכן', services='שירותים', calc='מחשבון מחיר', contact='יצירת קשר',
               other='English', other_lang='en', logo_alt='YYG Web Design, לעמוד הבית', new_win=' (נפתח בחלון חדש)',
               desk='במחשב', phone='בטלפון',
               cta_t='רוצים אתר כזה לעסק שלכם?', cta_p='שאלון האפיון לוקח כ־10 דקות, ובסופו רואים מיד הערכת מחיר לפי התשובות. ההצעה המסודרת מגיעה במייל תוך יום עבודה.',
               cta_btn='להצעת מחיר: לשאלון האפיון', cta_more='או להשאיר שם ומייל', calls='', rel='עוד עבודות ושירותים',
               foot='YYG Web Design, יהודה גורדון. עיצוב ובניית אתרים',
               foot_links=[('/services/', 'שירותים'), ('/work/', 'עבודות'), ('/guides/', 'מדריכים'), ('/accessibility.html', 'הצהרת נגישות'), ('/privacy.html', 'מדיניות פרטיות'), ('/terms.html', 'תקנון'), ('/account/', 'אזור אישי')]),
    'en': dict(dir='ltr', locale='en_US', home='/en/', work='Work', skip='Skip to content', services='Services', calc='Price calculator', contact='Contact',
               other='עברית', other_lang='he', logo_alt='YYG Web Design, to the home page', new_win=' (opens in a new window)',
               desk='On a computer', phone='On a phone',
               cta_t='Want a site like this for your business?', cta_p='The project questionnaire takes about 10 minutes, and at the end you see a price estimate based on your answers. The formal quote arrives by email within one business day.',
               cta_btn='Get a quote: the questionnaire', cta_more='or just leave your name and email', calls='', rel='More work and services',
               foot='YYG Web Design, Yehuda Gordon. Web design and development',
               foot_links=[('/en/services/', 'Services'), ('/en/work/', 'Work'), ('/en/guides/', 'Guides'), ('/en/accessibility.html', 'Accessibility statement'), ('/en/privacy.html', 'Privacy policy'), ('/en/terms.html', 'Terms of service')]),
}


LAZY = ' loading="lazy"'


def img(src, w, h, alt, srcset='', sizes='', lazy=True):
    s = f' srcset="{srcset}" sizes="{sizes}"' if srcset else ''
    return f'<img src="{src}"{s} width="{w}" height="{h}" alt="{html.escape(alt)}"{LAZY if lazy else ""}>'


def ext(href, text, lang, cls='text-link'):
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener">{text}<span class="sr">{T[lang]["new_win"]}</span></a>'


def media(lang, d_base, d_alt, m_base, m_alt):
    t = T[lang]
    return f'''<div class="cs-media">
 <figure class="cs-desk">{img(f"/assets/img/{d_base}-1200.webp", 1200, 750, d_alt, f"/assets/img/{d_base}-720.webp 720w, /assets/img/{d_base}-1200.webp 1200w", "(min-width: 1000px) 720px, 92vw", lazy=False)}<figcaption>{t["desk"]}</figcaption></figure>
 <figure class="cs-phone"><div>{img(f"/assets/img/{m_base}-390.webp", 390, 844, m_alt, f"/assets/img/{m_base}-390.webp 390w, /assets/img/{m_base}-780.webp 780w", "(max-width: 720px) 62vw, 206px", lazy=False)}</div><figcaption>{t["phone"]}</figcaption></figure>
</div>'''


def dirs(items, label, owner=''):
    return f'<ul class="cs-dirs" style="--n:{len(items)}" aria-label="{html.escape(label)}">' + ''.join(
        f'<li>{img(src, w, h, (name + " · " + owner) if owner else name)}<span aria-hidden="true">{name}</span></li>' for src, w, h, name in items) + '</ul>'


def quote(text, who, where):
    return f'<figure class="quote"><blockquote><p>{text}</p></blockquote><figcaption><b>{who}</b>, {where}</figcaption></figure>'


HK_DIRS = [('/assets/img/hk-noir-360.webp', 360, 225, ('נואר', 'Noir')), ('/assets/img/hk-royal-360.webp', 360, 225, ('רויאל', 'Royal')),
           ('/assets/img/hk-ivory-360.webp', 360, 225, ('אטלייה', 'Atelier')), ('/assets/img/hk-rose-360.webp', 360, 225, ('רוז', 'Rose'))]
PS_DIRS = [('/assets/img/ps-premiere-480.webp', 480, 300, ('פרמיירה', 'Premiere')), ('/assets/img/ps-noir-480.webp', 480, 300, ('נואר', 'Noir')),
           ('/assets/img/ps-aurora-480.webp', 480, 300, ('אורורה', 'Aurora')), ('/assets/img/ps-lumiere-480.webp', 480, 300, ('היכל האור', 'Hall of Light')),
           ('/assets/img/ps-symphony-480.webp', 480, 300, ('סימפוניה', 'Symphony'))]


def hk(lang):
    he = lang == 'he'
    L = 0 if he else 1
    facts = [('הלקוח', 'הכיף שבאפיה'), ('תחום', 'קייטרינג בוטיק ובר פטיפורים, ירושלים והסביבה'), ('מה בניתי', 'אתר חדש במקום האתר הקודם'), ('באוויר', ext('https://hakef.com/', 'hakef.com', lang))] if he else \
            [('Client', 'HaKef SheBaAfiya'), ('Field', 'Boutique catering and petit-four bars, Jerusalem area'), ('What I built', 'A new site to replace the previous one'), ('Live at', ext('https://hakef.com/', 'hakef.com', lang))]
    body = '<dl class="cs-facts">' + ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts) + '</dl>\n'
    body += media(lang, 'hk-site', 'דף הבית של hakef.com במחשב, כמו שהוא באוויר' if he else 'The hakef.com home page on a computer, as it is live',
                  'hk-live-m', 'דף הבית של hakef.com בטלפון: לוגו, כותרת וכפתור לתכנון הבר' if he else 'The hakef.com home page on a phone: logo, headline and the bar-planner button')
    if he:
        body += '''
<h2>מה האתר היה צריך לעשות</h2>
<ul class="cs-needs">
<li><b>להיפתח מהר בטלפון.</b> האתר הקודם נפתח בקליטה חלשה רק אחרי 8.5 שניות.</li>
<li><b>לשמור על הדירוג בגוגל</b> שהאתר הקודם כבר צבר.</li>
<li><b>להביא בקשות לאירועים מסודרות</b>, עם כל הפרטים שהעסק צריך כדי לתת מחיר.</li>
<li><b>לתת לבעלת העסק להוסיף מתכונים לבד</b>, בלי לחכות למעצב.</li>
</ul>
<h2>איך עבדנו</h2>
<ol class="cs-steps">
<li><b>שרטוט.</b> לפני צבעים ותמונות, שרטטתי את דף הבית: מה הלקוח רואה קודם, איפה הכפתור, ומה מוכיח לו שהוא במקום הנכון. כל קו בשרטוט עונה על שאלה אחת.</li>
<li><b>שישה עיצובים מלאים.</b> על אותו שרטוט הכנתי שישה עיצובים מלאים, עם התוכן האמיתי. בעלת העסק גללה בהם בטלפון, כמו באתר אמיתי, ובחרה.</li>
<li><b>בנייה.</b> הכיוון שנבחר הפך לאתר קל ומהיר, עם אותן כתובות עמודים כמו באתר הקודם.</li>
</ol>
<figure class="cs-bp">''' + img('/assets/img/hk-bp-1200.webp', 1200, 750, 'השרטוט של דף הבית: מיקום הכותרת, הכפתור, התמונה ושורת האמון, עם הערות של מעצב', '/assets/img/hk-bp-720.webp 720w, /assets/img/hk-bp-1200.webp 1200w', '(min-width: 1000px) 920px, 92vw') + '''<figcaption>השרטוט של דף הבית, לפני שבחרנו צבעים</figcaption></figure>
''' + dirs([(s, w, h, n[L]) for s, w, h, n in HK_DIRS], 'ארבעה מתוך ששת העיצובים שהכנתי', 'עיצוב לאתר של הכיף שבאפיה') + '''
<p>ארבעה מתוך ששת העיצובים. אותו תוכן ואותו שרטוט, ובכל אחד אווירה אחרת. ''' + ext('https://yosef4613.github.io/hakef-boutique/', 'לכל כיווני העיצוב', lang) + '''</p>
<h2>התוצאה</h2>
<div class="cs-stat"><div><span>האתר הקודם</span><b>8.5</b><span>שניות</span></div><i aria-hidden="true">←</i><div class="is-new"><span>האתר החי</span><b>2.9</b><span>שניות</span></div><p>פי שלושה מהר יותר, בטלפון בקליטה חלשה.</p></div>
<p class="cs-method">פרטי הבדיקה: 4G איטי ומעבד מואט פי 4, עד שהתוכן הראשי במסך מוכן. האתר הקודם נמדד לפני ההחלפה, והאתר החי ב־hakef.com בנובמבר 2026, חציון של 3 מדידות.</p>
<ul>
<li>קטלוג מוצרים לפי קטגוריות</li>
<li>מתכנן בר ששולח לעסק בקשה מסודרת, עם כל הפרטים</li>
<li>תבנית מתכונים שבעלת העסק ממלאת לבד, והאתר מעצב בעצמו</li>
<li>אותן כתובות עמודים כמו באתר הקודם, כדי לשמור על הדירוג בגוגל</li>
</ul>
''' + quote('האתר יצא מושלם: יוקרתי, מהיר בטלפון ונוח להפליא. מתכנן הבר שולח לי בקשות מסודרות, ואת המתכונים אני מוסיפה לבד בתבנית מוכנה שמעצבת הכול. ממליצה בחום.', 'רחלי', 'הכיף שבאפיה') + '''
<p class="cs-links">''' + ext('https://hakef.com/', 'לאתר החי: hakef.com', lang, 'btn btn-line') + '</p>\n'
    else:
        body += '''
<h2>What the site needed to do</h2>
<ul class="cs-needs">
<li><b>Load fast on a phone.</b> With weak reception, the previous site took 8.5 seconds to open.</li>
<li><b>Keep the Google ranking</b> the previous site had already earned.</li>
<li><b>Bring in organized event requests</b>, with every detail the business needs to give a price.</li>
<li><b>Let the owner add recipes herself</b>, without waiting for a designer.</li>
</ul>
<h2>How we worked</h2>
<ol class="cs-steps">
<li><b>Blueprint.</b> Before any colors or photos, I drew the home page: what the customer sees first, where the button goes, and what tells them they've come to the right place. Every line answers one question.</li>
<li><b>Six complete designs.</b> On that one blueprint I created six complete designs with the real content. The owner scrolled through them on her phone, like a real site, and chose.</li>
<li><b>Build.</b> The chosen direction became a light, fast site, with the same page addresses as the previous one.</li>
</ol>
<figure class="cs-bp">''' + img('/assets/img/hk-bp-1200.webp', 1200, 750, "Home page blueprint: placement of the headline, the button, the photo and the trust bar, with designer's notes", '/assets/img/hk-bp-720.webp 720w, /assets/img/hk-bp-1200.webp 1200w', '(min-width: 1000px) 920px, 92vw') + '''<figcaption>The home page blueprint, before choosing colors</figcaption></figure>
''' + dirs([(s, w, h, n[L]) for s, w, h, n in HK_DIRS], 'Four of the six designs I made', 'a design for the HaKef SheBaAfiya site') + '''
<p>Four of the six designs. Same content, same blueprint, a different mood in each. ''' + ext('https://yosef4613.github.io/hakef-boutique/', 'See all the design directions', lang) + '''</p>
<h2>The result</h2>
<div class="cs-stat"><div><span>Previous site</span><b>8.5</b><span>seconds</span></div><i aria-hidden="true">→</i><div class="is-new"><span>Live site</span><b>2.9</b><span>seconds</span></div><p>Three times faster, on a phone with weak reception.</p></div>
<p class="cs-method">How it was measured: slow 4G and a 4x CPU slowdown, timed until the main content on screen was ready. The previous site was measured before the switch, and the live site at hakef.com in November 2026. Median of 3 runs.</p>
<ul>
<li>A product catalog organized by category</li>
<li>A dessert-bar planner that sends the business a clear, complete request</li>
<li>A recipe template the owner fills in herself, while the site handles the design</li>
<li>The same page addresses as the previous site, to protect its Google ranking</li>
</ul>
''' + quote('The site came out perfect: elegant, fast on the phone and a pleasure to use. The bar planner sends me organized requests, and I add recipes myself in a ready template that lays everything out. Highly recommended.', 'Racheli', 'HaKef SheBaAfiya (translated from Hebrew)') + '''
<p class="cs-links">''' + ext('https://hakef.com/', 'Visit the live site: hakef.com', lang, 'btn btn-line') + '</p>\n'
    return body


PS_URL = 'https://xn--cebeaqd7a2ak.com/'


def ps(lang):
    he = lang == 'he'
    L = 0 if he else 1
    dom = '<span lang="he">פרחישמים.com</span>'
    facts = [('הלקוח', 'מקהלת פרחי שמיים'), ('תחום', 'מקהלת ילדים וחוגי פיתוח קול לבנים'), ('מה בניתי', 'אתר עם חיפוש חוגים והרשמה, בעברית ובאנגלית'), ('באוויר', ext(PS_URL, 'פרחישמים.com', lang))] if he else \
            [('Client', "Pirchei Shomayim Boys' Choir"), ('Field', "A children's choir and voice-training classes for boys"), ('What I built', 'A site with class search and registration, in Hebrew and English'), ('Live at', ext(PS_URL, dom, lang))]
    body = '<dl class="cs-facts">' + ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts) + '</dl>\n'
    body += media(lang, 'ps-live', 'דף הבית של מקהלת פרחי שמיים במחשב, כמו שהוא באוויר' if he else "The Pirchei Shomayim home page on a computer, as it is live",
                  'ps-live-m', 'דף הבית של פרחי שמיים בטלפון: המקהלה על הבמה, כותרת וכפתור למציאת חוג' if he else 'The Pirchei Shomayim home page on a phone: the choir on stage, a headline and a find-a-class button')
    full_he = 'יהודה בנה לנו אתר שעושה בדיוק את מה שהמקהלה צריכה, ויותר. הורים מוצאים חוג לפי גיל ועיר תוך שניות ונרשמים ישר מהאתר, והפניות מגיעות אלינו מסודרות עם כל הפרטים. השירים שלנו נמצאים במקום אחד, עם נגן שלא מאט את האתר. לפני שהתחלנו קיבלנו חמש אפשרויות עיצוב ושלוש הצעות ברורות לגודל האתר, כך שבחרנו בדיוק את מה שמתאים לנו, בלי הפתעות. הכול בנוי נכון, נראה מרשים ועובד חלק גם בטלפון. עבודה מקצועית ונעימה מההתחלה ועד הסוף.'
    full_en = "Yehuda built us a website that does exactly what the choir needs, and more. Parents find a class by age and city within seconds and sign up right on the site, and inquiries reach us organized, with all the details. Our songs are all in one place, with a player that doesn't slow the site down. Before we started, we received five design options and three clear proposals for the size of the site, so we chose exactly what suits us, with no surprises. Everything is built right, looks impressive, and works smoothly on phones too. Professional, pleasant work from start to finish."
    if he:
        body += '''
<h2>מה האתר היה צריך לעשות</h2>
<ul class="cs-needs">
<li><b>להציג את המוזיקה</b> של המקהלה, בלי להאט את האתר.</li>
<li><b>לעזור להורים למצוא חוג</b> שמתאים לגיל של הילד ולעיר שלהם.</li>
<li><b>לקבל הרשמות מסודרות</b>, עם כל הפרטים, ישר מהאתר.</li>
<li><b>לדבר גם באנגלית</b>, להורים שמעדיפים.</li>
</ul>
<h2>איך עבדנו</h2>
<ol class="cs-steps">
<li><b>חמישה עיצובים ושלוש הצעות.</b> הכנתי חמישה עיצובים לבחירה, והצעת מחיר בשלושה מסלולים לגודל האתר, כדי שהמקהלה תבחר בדיוק את מה שמתאים לה.</li>
<li><b>בחירה.</b> המקהלה בחרה עיצוב ומסלול, בלי הפתעות במחיר.</li>
<li><b>בנייה.</b> על העיצוב שנבחר בניתי את האתר שבאוויר היום, עם חיפוש חוגים, הרשמה וספריית שירים.</li>
</ol>
''' + dirs([(s, w, h, n[L]) for s, w, h, n in PS_DIRS], 'חמשת העיצובים שהצגתי למקהלה', 'עיצוב לאתר של פרחי שמיים') + '''
<p>חמשת העיצובים שהמקהלה בחרה מתוכם. ''' + ext('https://yosef4613.github.io/pirchei-shomayim-designs/', 'לחמשת העיצובים', lang) + '''</p>
<h2>התוצאה</h2>
<ul>
<li>חיפוש חוג לפי גיל הילד ועיר, עם הסבר על מבדק ההתאמה</li>
<li>טופס הרשמה מלא, עם אפשרות לפתוח חשבון ולקבל עדכונים</li>
<li>ספריית שירים מהערוץ, עם נגן שנטען רק אחרי לחיצה ולכן לא מאט את האתר</li>
<li>גרסה באנגלית</li>
</ul>
''' + quote(full_he, 'מרדכי', 'מקהלת פרחי שמיים') + '''
<p class="cs-links">''' + ext(PS_URL, 'לאתר החי: פרחישמים.com', lang, 'btn btn-line') + '</p>\n'
    else:
        body += '''
<h2>What the site needed to do</h2>
<ul class="cs-needs">
<li><b>Showcase the choir's music</b>, without slowing the site down.</li>
<li><b>Help parents find a class</b> that fits their child's age and their city.</li>
<li><b>Take organized registrations</b>, with all the details, right on the site.</li>
<li><b>Speak English too</b>, for parents who prefer it.</li>
</ul>
<h2>How we worked</h2>
<ol class="cs-steps">
<li><b>Five designs and three proposals.</b> I created five designs to choose from, and a quote with three package options for the size of the site, so the choir could choose exactly what suits it.</li>
<li><b>Choosing.</b> The choir picked a design and a package, with no surprises in the price.</li>
<li><b>Build.</b> On the chosen design I built the site that's live today, with class search, registration and a song library.</li>
</ol>
''' + dirs([(s, w, h, n[L]) for s, w, h, n in PS_DIRS], 'The five designs I showed the choir', 'a design for the Pirchei Shomayim site') + '''
<p>The five designs the choir chose from. ''' + ext('https://yosef4613.github.io/pirchei-shomayim-designs/', 'See all five designs', lang) + '''</p>
<h2>The result</h2>
<ul>
<li>Class search by the child's age and city, with an explanation of the placement audition</li>
<li>A full registration form, with the option to open an account and get updates</li>
<li>A song library from the choir's channel, with a player that loads only when clicked, so it never slows the site down</li>
<li>An English version</li>
</ul>
''' + quote(full_en, 'Mordechai', "Pirchei Shomayim Boys' Choir (translated from Hebrew)") + '''
<p class="cs-links">''' + ext(PS_URL, f'Visit the live site: {dom}', lang, 'btn btn-line') + '</p>\n'
    return body


CASES = [
    dict(slug='hakef', body=hk, card_img='hk-site', svc='catering',
         he=dict(title='מקרה בוחן: אתר לקייטרינג בוטיק, פי 3 מהר בטלפון | YYG Web Design',
                 desc='איך נבנה האתר של הכיף שבאפיה: שרטוט, שישה עיצובים מלאים לבחירה, קטלוג ומתכנן בר. בטלפון בקליטה חלשה האתר החי נפתח אחרי 2.9 שניות, במקום 8.5.',
                 h1='הכיף שבאפיה: מהשרטוט לאתר שנפתח פי 3 מהר', name='הכיף שבאפיה',
                 lead='קייטרינג בוטיק ובר פטיפורים בירושלים והסביבה. בניתי להם אתר חדש במקום הקודם: יוקרתי, מהיר בטלפון, ועם מתכנן בר ששולח לעסק בקשות מסודרות.',
                 card='קייטרינג בוטיק. שישה עיצובים לבחירה, מתכנן בר, ואתר שנפתח פי 3 מהר בטלפון.', svc_name='אתר לקייטרינג ועסקי אוכל'),
         en=dict(title='Case study: a boutique catering site, 3x faster on phones | YYG Web Design',
                 desc='How the HaKef SheBaAfiya site was built: a blueprint, six complete designs to choose from, a catalog and a bar planner. On a weak phone connection the live site loads in 2.9 seconds instead of 8.5.',
                 h1='HaKef SheBaAfiya: from blueprint to a site three times faster', name='HaKef SheBaAfiya',
                 lead='Boutique catering and petit-four bars in and around Jerusalem. I built them a new site to replace the old one: elegant, fast on the phone, with a bar planner that sends the business organized requests.',
                 card='Boutique catering. Six designs to choose from, a bar planner, and a site three times faster on phones.', svc_name='Websites for catering and food businesses')),
    dict(slug='pirchei-shomayim', body=ps, card_img='ps-live', svc='institutions',
         he=dict(title='מקרה בוחן: אתר למקהלת ילדים עם הרשמה לחוגים | YYG Web Design',
                 desc='איך נבנה האתר של מקהלת פרחי שמיים: חמישה עיצובים לבחירה, חיפוש חוג לפי גיל ועיר, טופס הרשמה, ספריית שירים וגרסה באנגלית.',
                 h1='פרחי שמיים: אתר שבו הורים מוצאים חוג ונרשמים', name='פרחי שמיים',
                 lead='מקהלת ילדים וחוגי פיתוח קול לבנים. המקהלה רצתה אתר שמציג את המוזיקה ועוזר להורים למצוא חוג, ובניתי את האתר שבאוויר היום בכתובת פרחישמים.com.',
                 card='מקהלת ילדים. חמישה עיצובים לבחירה, חיפוש חוג לפי גיל ועיר, הרשמה וספריית שירים.', svc_name='אתר למוסד, לחוג או לעמותה'),
         en=dict(title="Case study: a children's choir site with class registration | YYG Web Design",
                 desc="How the Pirchei Shomayim Boys' Choir site was built: five designs to choose from, class search by age and city, a registration form, a song library and an English version.",
                 h1='Pirchei Shomayim: a site where parents find a class and sign up', name="Pirchei Shomayim Boys' Choir",
                 lead="A children's choir and voice-training classes for boys. The choir wanted a site that showcases its music and helps parents find a class, and I built the site that's live today.",
                 card="A children's choir. Five designs to choose from, class search by age and city, registration and a song library.", svc_name='Websites for institutions, classes and nonprofits')),
]


def page(lang, path, title, desc, h1, lead, body, crumbs, og_img, other_path):
    t = T[lang]
    url = SITE + path
    he_url = SITE + (path if lang == 'he' else path[3:])
    en_url = SITE + (path if lang == 'en' else '/en' + path)
    ld = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (u, n) in enumerate(crumbs)]}]
    crumb_html = ' › '.join(f'<a href="{u}">{n}</a>' for u, n in crumbs[:-1])
    svc_base = t['home'] + 'services/'
    return f'''<!doctype html>
<html lang="{lang}" dir="{t['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>if(location.protocol==="http:"&&location.hostname==="yygweb.com")location.replace("https://yygweb.com"+location.pathname+location.search+location.hash)</script>
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="he" href="{he_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="x-default" href="{he_url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="{t['locale']}">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{html.escape(h1)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{SITE}/assets/img/{og_img}">
<meta name="theme-color" content="#151920">
<link rel="icon" href="/assets/img/yyg-icon-96.png" type="image/png">
<link rel="preload" href="/assets/fonts/karantina-700-hebrew.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={CSS_V}">
{STYLE}
{CASE_STYLE}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
</head>
<body>
<a class="skip" href="#main">{t['skip']}</a>
<header class="g-top">
 <div class="wrap">
  <a href="{t['home']}"><img src="/assets/img/yyg-logo-160.webp" width="160" height="122" alt="{t['logo_alt']}"></a>
  <nav aria-label="{'ניווט' if lang == 'he' else 'Navigation'}">
   <a class="text-link" href="{t['home']}work/">{t['work']}</a>
   <a class="text-link" href="{svc_base}">{t['services']}</a>
   <a class="text-link" href="{t['home']}#plan">{t['calc']}</a>
   <a class="text-link" href="{t['home']}#contact">{t['contact']}</a>
   <a class="text-link" href="{other_path}" hreflang="{t['other_lang']}" lang="{t['other_lang']}">{t['other']}</a>
  </nav>
 </div>
</header>
<main id="main" class="g-main cs">
 <div class="wrap">
  <p class="g-crumb">{crumb_html}</p>
  <h1>{h1}</h1>
  <p class="g-lead">{lead}</p>
{body}
  <section class="g-cta" aria-labelledby="cta-t">
   <h2 id="cta-t">{t['cta_t']}</h2>
   <p>{t['cta_p']}</p>
   <a class="btn btn-gold" href="{t['home']}questionnaire/" data-q="src=case">{t['cta_btn']}</a>
   <p style="margin-top:12px"><a class="text-link" href="{t['home']}#contact">{t['cta_more']}</a> · <a class="text-link" href="tel:0548540700">054-854-0700</a> {t['calls']}</p>
  </section>
 </div>
</main>
<footer class="foot">
 <div class="wrap foot-in">
  <p class="foot-brand"><img src="/assets/img/yyg-logo-160.webp" width="160" height="122" alt="" loading="lazy"> {t['foot']}</p>
  <p>{' · '.join(f'<a class="foot-link" href="{u}">{n}</a>' for u, n in t['foot_links'])}</p>
 </div>
</footer>
<script src="/assets/q.js" defer></script>
<script src="/assets/fx.js?v=1" defer></script>
<script src="/assets/mbar.js?v=1" defer></script>
<script>if(location.hostname==="yygweb.com"&&navigator.sendBeacon){{try{{var q=new URLSearchParams(location.search);navigator.sendBeacon("/hit.php",new Blob([JSON.stringify({{e:"view",p:location.pathname,r:document.referrer,s:q.get("src")||""}})],{{type:"application/json"}}))}}catch(e){{}}}}</script>
</body>
</html>
'''


def card(lang, c, base):
    d = c[lang]
    more = 'לסיפור המלא' if lang == 'he' else 'Read the full story'
    return (f'<a class="cs-card" href="{base}work/{c["slug"]}.html">' + img(f'/assets/img/{c["card_img"]}-720.webp', 720, 450, ('דף הבית של ' if lang == 'he' else 'The home page of ') + d['name']) +
            f'<div><b>{d["name"]}</b><span>{d["card"]}</span><em>{more}</em></div></a>')


for lang in ('he', 'en'):
    base = T[lang]['home']
    out = ROOT / base.strip('/') / 'work' if lang == 'en' else ROOT / 'work'
    os.makedirs(out, exist_ok=True)
    home = 'YYG Web Design'
    work_n = T[lang]['work']
    for c in CASES:
        d = c[lang]
        other = [x for x in CASES if x is not c][0]
        rel = ('<aside class="g-rel" aria-labelledby="rel-t"><h2 id="rel-t">' + T[lang]['rel'] + '</h2><ul>' +
               f'<li><a class="text-link" href="{base}work/{other["slug"]}.html">{other[lang]["name"]}</a></li>' +
               f'<li><a class="text-link" href="{base}services/{c["svc"]}.html">{d["svc_name"]}</a></li>' +
               f'<li><a class="text-link" href="{base}#examples">{"8 פרויקטים לדוגמה, מהשאלון ועד הגרסה הסופית" if lang == "he" else "8 example projects, from questionnaire to final version"}</a></li>' +
               '</ul></aside>')
        path = f'{base}work/{c["slug"]}.html'
        other_path = (f'/en/work/{c["slug"]}.html' if lang == 'he' else f'/work/{c["slug"]}.html')
        (out / f'{c["slug"]}.html').write_text(page(lang, path, d['title'], d['desc'], d['h1'], d['lead'], c['body'](lang) + rel,
                                                    [(base, home), (base + 'work/', work_n), (path, d['name'])], f'{c["card_img"]}-1200.webp', other_path))
    he = lang == 'he'
    idx_body = '<div class="cs-cards">' + ''.join(card(lang, c, base) for c in CASES) + '</div>\n' + (
        '<h2>רוצים לראות את התהליך מקרוב?</h2><p>שמונה פרויקטים לדוגמה, לעסקים מסוגים שונים, מהשאלון ועד הגרסה הסופית: העיצובים שהוצגו, מה נבחר, ואיך זה נראה באוויר. הם מסומנים כדוגמה, כדי שיהיה ברור מה אמיתי ומה הדגמה. <a class="text-link" href="/#examples">לכל שמונת הפרויקטים לדוגמה</a></p>'
        if he else
        '<h2>Want a closer look at the process?</h2><p>Eight example projects for different kinds of businesses, from the questionnaire to the final version: the designs shown, what was chosen, and how it looks live. They are labeled as examples, so it is always clear what is real and what is a demo. <a class="text-link" href="/en/#examples">See all eight example projects</a></p>')
    (out / 'index.html').write_text(page(lang, base + 'work/',
        'עבודות: אתרים שבניתי לעסקים ולמוסדות | YYG Web Design' if he else 'Work: websites I built for businesses and institutions | YYG Web Design',
        'אתרים אמיתיים שבאוויר, כל אחד עם הסיפור המלא: מה היה צריך, איך עבדנו, אילו עיצובים הוצגו ומה יצא. קייטרינג בוטיק ומקהלת ילדים.' if he else
        'Real, live websites, each with the full story: what was needed, how we worked, which designs were shown and what came out. A boutique caterer and a children\'s choir.',
        'עבודות' if he else 'Work',
        'אתרים אמיתיים של לקוחות אמיתיים, שבאוויר היום. בכל אחד: מה האתר היה צריך לעשות, אילו עיצובים הוצגו לפני הבנייה, ומה יצא.' if he else
        'Real websites for real clients, live today. For each one: what the site needed to do, which designs were shown before the build, and what came out.',
        idx_body, [(base, home), (base + 'work/', work_n)], 'hk-site-1200.webp', '/en/work/' if he else '/work/'))
print('ok', [c['slug'] for c in CASES])
