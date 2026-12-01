# YYG Web Design: הפרויקט לדוגמה "כתובת": משרד תיווך נדל״ן בעפולה, אתר תדמית מורחב עם מאגר נכסים, חיפוש וסינון, עמוד לכל נכס ומסך ניהול למתווך.
# נטען כמו tools/demo_projects_more.py: exec מתוך tools/demo_projects.py, אחרי demo_projects_more.py, ומשתמש בפונקציות ובקבועים של tools/demo.py
# (T, QUOTE, E, json, ROOT) ובעוזרים t_for, hi_generic, files_from, data_of, admin_step. אם הם עוד לא קיימים, מוגדרים כאן עותקים זהים.
# הנתונים: tools/demo-realestate.json. העמודים: demo/realestate/design-1..3, final, admin. המנוע: demo/realestate/realestate.js.
# הצעת המחיר: אתר תדמית מורחב 6,900 ₪ + מאגר נכסים עם סינון ומסך ניהול (יכולת שלא במחירון) 2,400 ₪ + רשימת תפוצה 900 ₪ = 10,200 ₪.
# 20 ימי עבודה למסלול, 5 למאגר ו־2 לרשימת התפוצה: 27. תשלומים: 3,060 ₪, 4,080 ₪, 3,060 ₪.

if 'T' not in globals():   # נטען לבד (import), ולא מתוך demo.py: לוקחים את הקבועים מ־demo.py
    from demo import T, QUOTE, E, ROOT, json

if 't_for' not in globals():
    def admin_step(title, p, pts, alt, btn, h=660):
        """שלב "מסך הניהול" בעמוד הסיפור. כל טקסט הוא זוג (עברית, אנגלית)"""
        def f(lang, pfx, n):
            he = lang == 'he'; L = lambda x: x[0] if he else x[1]
            return f'''  <section class="d-step" id="sa" aria-labelledby="sa-t">
   <div class="d-step-h"><span class="d-num" aria-hidden="true">{n}</span><h2 id="sa-t">{E(L(title))}</h2></div>
   <p>{E(L(p))}</p>
   <div class="d-hours">
    <a href="/{pfx}admin/"{'' if he else ' hreflang="he"'}><img src="/{pfx}shots/admin-d.webp" width="960" height="{h}" alt="{E(L(alt))}" loading="lazy"></a>
    <div><ul>{''.join(f'<li>{E(x)}</li>' for x in L(pts))}</ul>
     <a class="btn btn-gold" href="/{pfx}admin/"{'' if he else ' hreflang="he"'}>{E(L(btn))}</a>
     <small>{E('בדוגמה השינוי נשמר רק אצלכם בדפדפן, כדי שכל אחד יוכל לנסות. פתחו את הגרסה הסופית בלשונית אחרת, ותראו אותה מתעדכנת.' if he else 'The screen is in Hebrew. In the example, changes are saved only in your browser, so anyone can try. Open the final version in another tab and watch it update.')}</small></div>
   </div>
  </section>
'''
        return f

    def t_for(he_upd, en_upd):
        t = {lang: dict(T[lang]) for lang in T}
        t['he'].update(nav=['שאלון אפיון', 'הצעת מחיר', '3 עיצובים', 'משוב ובחירה', 'הגרסה הסופית', 'מסך הניהול'], **he_upd)
        t['en'].update(nav=['Questionnaire', 'Quote', '3 designs', 'Feedback', 'Final version', 'Admin screen'], **en_upd)
        return t

    def hi_generic(rows):
        """rows: (תווית עברית, תווית אנגלית, פונקציה שמקבלת ans ו־he ומחזירה טקסט)"""
        return lambda ans, he: [((a if he else b), fn(ans, he)) for a, b, fn in rows]

    def files_from(rows):
        return lambda he: [(f, (a if he else b), w) for f, a, b, w in rows]

    def data_of(slug):
        return json.loads((ROOT / f'tools/demo-{slug}.json').read_text())

# ---------- כתובת: משרד תיווך נדל״ן בעפולה ----------
DESIGNS_REALESTATE = [
 dict(n=1, he=dict(name='בהיר ומקצועי', text='עיצוב לבן ומדויק, כמו משרד נדל״ן מסודר: כחול עמוק ופליז, שורת חיפוש גדולה ישר בפתיחה, כרטיסי נכסים עם אייקונים לחדרים, למ״ר ולקומה, וסינון קבוע בצד הרשימה.', fonts='היבו ואסיסטנט'),
      en=dict(name='Clean and professional', text='A white, precise design, like a well-run real estate office: deep navy and brass, a big search bar right at the top, property cards with icons for rooms, size and floor, and filters fixed beside the list.', fonts='Heebo and Assistant'),
      colors=['#FFFFFF', '#14284B', '#A9844A', '#F4F6F9']),
 dict(n=2, he=dict(name='חם ומקומי', text='עיצוב חם בצבעי אבן, זית וטרקוטה: שדות העמק כפס של טלאים, השכונות ככרטיסים מאוירים, תמונות בתוך קשת, והאנשים במשרד, יואב ועידו, בחלק משלהם.', fonts='סואץ וואן ורוביק'),
      en=dict(name='Warm and local', text='A warm design in stone, olive and terracotta: the valley fields as a patchwork band, the neighborhoods as illustrated cards, photos inside an arch, and the people in the office, Yoav and Ido, in a section of their own.', fonts='Suez One and Rubik'),
      colors=['#F3EDE3', '#4D5937', '#B4623A', '#333C22']),
 dict(n=3, he=dict(name='מגזין נדל״ן', text='עיצוב נועז כמו מגזין: ראש גיליון עם שם המשרד בענק, תמונה גדולה בשער, מספרים ענקיים לחדרים ולמ״ר, וסינון שנכתב כמו משפט: "אני מחפש דירה לקנייה בעפולה עילית".', fonts='פרנק רוהל ליברה והיבו'),
      en=dict(name='Property magazine', text='A bold, magazine-like design: a masthead with the office name in huge type, a big cover photo, huge numbers for rooms and size, and filters you write as a sentence: "I\'m looking for an apartment to buy in Afula Illit".', fonts='Frank Ruhl Libre and Heebo'),
      colors=['#F4F0E8', '#141414', '#B3402A', '#EAE4D8']),
]
T_REALESTATE = t_for(dict(
  title='אתר לדוגמה: משרד תיווך עם חיפוש נכסים, עמוד לכל נכס וניהול עצמי | YYG Web Design',
  desc='משרד תיווך דמיוני בעפולה עובר את כל התהליך של YYG Web Design: שאלון, הצעת מחיר, 3 עיצובים לאתר תדמית מורחב עם חיפוש וסינון נכסים, משוב, הגרסה הסופית, ומסך ניהול שבו המתווך מוסיף נכסים ומסמן "נמכר".',
  h1='אתר למשרד תיווך: חיפוש נכסים, עמוד לכל נכס, ומסך ניהול למתווך',
  lead='משרד תיווך דמיוני בשם "כתובת" בעפולה, שני מתווכים שמכירים כל שכונה בעיר ובעמק. עד היום פרסמו באתרי מודעות ובקבוצות, ואותן שאלות חזרו בטלפון. הם ביקשו אתר שבו קונים ושוכרים מסננים לבד, רואים את כל הפרטים והתמונות של נכס ומשאירים עליו פנייה, והמתווך מעדכן הכול בעצמו. עברנו את כל התהליך: שאלון, הצעת מחיר, 3 עיצובים, משוב, הגרסה הסופית ומסך הניהול.',
  note='משרד דמיוני לדוגמה: השם, הנכסים, המחירים וההמלצות בדויים, ושום פנייה לא נשלחת. התמונות הן הדמיות תלת־ממד שבניתי במיוחד, וגם הלוגו עוצב לדוגמה.',
  s1p='המתווך מילא את השאלון בכ־10 דקות. היה לו רק צילום של השלט הישן של המשרד, וכמה תמונות טלפון של נכסים. אלה התשובות שהכי השפיעו:',
  files='מה הכנתי בשבילו: לוגו מחודש, והדמיות במקום תמונות הטלפון',
  s2p='מהשאלון יצא אתר תדמית מורחב: עד 12 עמודים ומדור תוכן, בשביל המדריכים. מאגר הנכסים, עם חיפוש וסינון, עמוד לכל נכס ומסך ניהול, לא מופיע במחירון, אז תמחרתי אותו כשורה נפרדת והסברתי למה. נוספה גם רשימת תפוצה, להתראות על נכסים חדשים. בונה ההצעות שלי הכין טיוטה, עברתי עליה, והמתווך קיבל במייל הצעה מסודרת עם אישור בלחיצה.',
  s3p='אחרי ה־30% הראשונים מכינים 3 עיצובים מלאים של עמוד הבית, שונים לגמרי זה מזה. בכל אחד מהם החיפוש והסינון עובדים, עמוד הנכס נפתח עם גלריה וכל הפרטים, ואפשר להשאיר פנייה לדוגמה:',
  s5p='', changes=[]),
 dict(
  title='Example website: a real estate office with property search, a page per property and self-managed listings | YYG Web Design',
  desc='A fictional real estate office in Afula goes through the whole YYG Web Design process: a questionnaire, a quote, 3 designs for an extended business website with property search and filters, feedback, the final version, and an admin screen where the broker adds properties and marks them "sold".',
  h1='A website for a real estate office: property search, a page for every property, and an admin screen for the broker',
  lead='A fictional real estate office called "Ktovet" in Afula, two brokers who know every neighborhood in town and in the valley. Until now they posted on listing sites and in groups, and the same questions kept coming up on the phone. They asked for a site where buyers and renters filter by themselves, see all the details and photos of a property and leave a request about it, while the broker updates everything himself. We went through the whole process: a questionnaire, a quote, 3 designs, feedback, the final version and the admin screen.',
  note='A fictional example office: the name, properties, prices and testimonials are made up, and no request is sent. The images are 3D renders I built specially, and the logo was designed for the example too.',
  s1p='The broker filled in the questionnaire in about 10 minutes. He had only a photo of the office\'s old sign, and a few phone photos of properties. These are the answers that shaped the work most:',
  files='What I prepared for him: a refreshed logo, and renders in place of the phone photos',
  s2p='From the questionnaire came an extended business website: up to 12 pages and a content section, for the guides. The property database, with search and filters, a page for every property and an admin screen, isn\'t in the price list, so I priced it as a separate line and explained why. A mailing list was added too, for alerts about new properties. My quote builder drafted it, I reviewed it, and the broker got a formal quote by email with one-click approval.',
  s3p='After the first 30%, I prepare 3 complete designs of the home page, completely different from each other. In each, search and filters work, the property page opens with a gallery and all the details, and you can leave an example request:',
  s5p='', changes=[]))
QUOTE_REALESTATE = {
 'he': dict(items=[('אתר תדמית מורחב', 6900), ('מאגר נכסים: חיפוש וסינון, עמוד לכל נכס עם גלריה ופנייה, ומסך ניהול נכסים', 2400), ('רשימת תפוצה ו־3 תבניות מייל: "נכס חדש שמתאים לכם"', 900)],
   incl=['עד 12 עמודים ומדור תוכן', 'מדור מדריכים, עם 3 מדריכים ראשונים כתובים', 'מסך ניהול לנכסים: הוספה עם תמונות מהטלפון, מחיר, "נמכר" ו"הושכר", מומלץ והסתרה', 'פניות על נכס מסוים, שמגיעות למסך הניהול עם שם הנכס, הטלפון והשעה הנוחה', 'טופס פנייה, כפתורי חיוג ווואטסאפ', 'חידוש הלוגו מתוך הצילום של השלט, לקובץ נקי', 'הדרכה: שיחה אישית ומדריך כתוב', 'דומיין, אחסון ומייל עסקי לשנה הראשונה', 'טקסטים לאתר: כתיבה בעזרת AI ועריכה אישית', 'התאמה לטלפון, לגוגל ולנגישות, והצהרת נגישות'],
   terms=['3 כיווני עיצוב', '3 סבבי תיקונים', '27 ימי עבודה לאספקה', '4 חודשי ליווי'],
   pay=QUOTE['he']['pay'], annual=QUOTE['he']['annual'],
   notes=['מאגר נכסים עם סינון, עמוד לכל נכס ומסך ניהול לא מופיע במחירון, כי כל משרד צריך משהו קצת אחר. לכן תמחרתי אותו כשורה נפרדת: 2,400 ₪, ועוד 5 ימי עבודה. הוא זול מחנות, כי אין בו עגלה, סליקה ומלאי.', 'סימן 9 עמודים ומדור תוכן: בית, נכסים, עמוד נכס, שכונות, למוכרים ולמשכירים, המשרד, מדריכים, שאלות נפוצות וצור קשר, ועוד הצהרת נגישות ומדיניות פרטיות. 11 עמודים, בתוך ה־12 של המסלול.', 'יש רק צילום של השלט הישן. מחדשים ממנו סמל נקי לאתר ולשלט החדש, בלי עלות נוספת. צריך לרשום דומיין עם השם כתובת, וזה כלול בשנה הראשונה.', 'לוח זמנים: עד סוף ינואר 2027, יחד עם השלט החדש. 27 ימי עבודה מספיקים.']),
 'en': dict(items=[('Extended business website', 6900), ('Property database: search and filters, a page for every property with a gallery and a request form, and a property admin screen', 2400), ('A mailing list and 3 email templates: "a new property that suits you"', 900)],
   incl=['Up to 12 pages and a content section', 'A guides section, with the first 3 guides written', 'An admin screen for properties: adding with photos from the phone, price, "sold" and "rented", featured and hidden', 'Requests about a specific property, arriving in the admin screen with the property name, phone number and a good time to call', 'A contact form, call and WhatsApp buttons', 'A refresh of the logo from the photo of the sign, into a clean file', 'Training: a personal call and a written guide', 'Domain, hosting and business email for the first year', 'Website copy: written with AI and personally edited', 'Mobile, Google and accessibility ready, with an accessibility statement'],
   terms=['3 design directions', '3 revision rounds', '27 business days to deliver', '4 months of support'],
   pay=QUOTE['en']['pay'], annual=QUOTE['en']['annual'],
   notes=['A property database with filters, a page per property and an admin screen isn\'t in the price list, because every office needs something a little different. So I priced it as a separate line: ₪2,400, plus 5 business days. It costs less than a store, since there\'s no cart, card payments or stock.', 'Marked 9 pages and a content section: home, properties, the property page, neighborhoods, for sellers and landlords, the office, guides, FAQ and contact, plus an accessibility statement and a privacy policy. 11 pages, within the package\'s 12.', 'There\'s only a photo of the old sign. I refresh it into a clean mark for the site and the new sign, at no extra cost. A domain with the name Ktovet needs registering, and that\'s included in the first year.', 'Timing: by the end of January 2027, together with the new sign. 27 business days are enough.']),
}
REALESTATE = dict(prefix='demo/realestate/', data=data_of('realestate'), designs=DESIGNS_REALESTATE, T=T_REALESTATE, quote=QUOTE_REALESTATE, extra=None,
  hi=hi_generic([
    ('העסק', 'The business', lambda a, he: a('intake', 'biz_what')),
    ('מה מייחד אותם', 'What sets them apart', lambda a, he: a('intake', 'biz_unique')),
    ('הלקוחות', 'The clients', lambda a, he: a('intake', 'cust_who') + '. ' + a('intake', 'cust_need')),
    ('מה שואלים בטלפון', 'What people ask on the phone', lambda a, he: a('intake', 'cust_questions')),
    ('מה הוא רוצה לעדכן בעצמו', 'What he wants to update himself', lambda a, he: a('intake', 'update_what')),
    ('רגישויות', 'Sensitivities', lambda a, he: a('intake', 'cust_sensitive')),
    ('3 מילים שהאתר צריך לשדר', '3 words the site should convey', lambda a, he: a('intake', 'feel') + '. ' + ('רקע: ' if he else 'Background: ') + a('intake', 'bg') + '.'),
    ('מסלול וזמנים', 'Package and timing', lambda a, he: ('מסלול: ' if he else 'Package: ') + a('intake', 'package') + '\n' + ('מתי: עד 31.1.2027. ' if he else 'When: by 31.1.2027. ') + a('intake', 'deadline_why')),
  ]),
  files=files_from([('ktovet-logo-sm.webp', 'הלוגו המחודש של כתובת', 'The refreshed Ktovet logo', 235),
                    ('living-560.webp', 'הדמיה: סלון עם יציאה למרפסת', 'Render: a living room opening onto a balcony', 126),
                    ('kitchen-560.webp', 'הדמיה: מטבח עם אי', 'Render: a kitchen with an island', 126),
                    ('house-560.webp', 'הדמיה: בית פרטי עם גינה', 'Render: a private house with a garden', 126),
                    ('building-560.webp', 'הדמיה: בניין מגורים', 'Render: an apartment building', 126)]),
  card={'he': ('אתר למשרד תיווך, עם חיפוש וסינון נכסים', 'עמוד לכל נכס, פניות, ומסך ניהול שבו המתווך מסמן "נמכר"'),
        'en': ('A real estate office website, with property search and filters', 'A page for every property, requests, and an admin screen where the broker marks "sold"')},
  after=None)

# ---------- כתובת: הגרסה הסופית ומסך הניהול ----------
T_REALESTATE['he'].update(
  s5p='יואב בחר בעיצוב 2, "חם ומקומי", ושילם 40%. בניתי את האתר על עיצוב 2, עם מה שביקש מהעיצובים האחרים: שורת החיפוש הגדולה מעיצוב 1, ישר בפתיחה, ועמוד הנכס מעיצוב 3, עם תמונה גדולה ומספרים גדולים. שניהם צוירו מחדש בצבעי האבן והזית ובגופנים של עיצוב 2. הוספתי גם את מה שהיה חסר לו: הערכה גסה של ההחזר החודשי בכל נכס למכירה, ובטלפון כפתור "סינון" שנפתח מלמטה. משם יואב מאשר, משלם את ה־30% האחרונים, והאתר באוויר. מאותו יום הוא מוסיף נכסים, משנה מחירים ומסמן "נמכר" לבד.',
  changes=['שורת החיפוש הגדולה מעיצוב 1, ישר בפתיחה: קנייה או שכירות, סוג, אזור, חדרים ומחיר, בצבעי האבן והזית', 'עמוד הנכס מעיצוב 3: תמונה גדולה עם גלריה, ומספרים גדולים לחדרים, למ״ר ולקומה', 'בכל נכס למכירה: הערכה גסה של ההחזר החודשי, עם משפט ברור שזו רק הערכה ושכדאי לבדוק מול יועץ משכנתאות', 'בטלפון: כפתור "סינון" שפותח מגירה מלמטה, ומספר התוצאות נשאר גלוי בזמן הגלילה', 'על כל כרטיס נכס: ממ״ד, חניה ומרפסת, ונכסים שנמכרו או הושכרו עוברים לפס נפרד', 'פנייה על נכס מגיעה ישר למסך הניהול, עם שם הנכס, הטלפון והשעה הנוחה לחזור'],
)
T_REALESTATE['en'].update(
  s5p='Yoav chose design 2, "Warm and local", and paid 40%. I built the site on design 2, with what he asked for from the other designs: the big search bar from design 1, right at the top, and the property page from design 3, with a big photo and big numbers. Both were redrawn in design 2\'s stone and olive colors and fonts. I also added what he felt was missing: a rough estimate of the monthly payment on every property for sale, and on phones a "filter" button that opens from the bottom. From here Yoav approves, pays the final 30%, and the site goes live. From that day on he adds properties, changes prices and marks "sold" himself.',
  changes=['The big search bar from design 1, right at the top: buy or rent, type, area, rooms and price, in stone and olive', 'The property page from design 3: a big photo with a gallery, and big numbers for rooms, size and floor', 'On every property for sale: a rough estimate of the monthly payment, with a clear note that it\'s only an estimate and worth checking with a mortgage advisor', 'On phones: a "filter" button that opens a drawer from the bottom, and the number of results stays visible while scrolling', 'On every property card: safe room, parking and balcony, and properties that sold or rented move to a separate strip', 'A request about a property goes straight to the admin screen, with the property name, the phone number and a good time to call back'],
)
REALESTATE['after'] = admin_step(
  ('מסך ניהול הנכסים', 'The property admin screen'),
  ('בגלל זה יש באתר מסך ניהול לנכסים: נכסים נכנסים ויוצאים כל שבוע, ויואב רוצה לעדכן לבד, גם מהטלפון כשהוא עוד בנכס. במסך הזה הוא מוסיף נכס עם תמונות, משנה מחיר, מסמן "נמכר" או "הושכר", בוחר אילו נכסים מומלצים, ורואה כל פנייה שהגיעה מהאתר. האתר מתעדכן מיד.',
   'This is why the site has a property admin screen: properties come and go every week, and Yoav wants to update them himself, even from his phone while he\'s still at the property. On this screen he adds a property with photos, changes a price, marks "sold" or "rented", picks which properties are featured, and sees every request that came in from the site. The site updates right away.'),
  (['נכס חדש: כל הפרטים ותמונות לפי הסדר, והראשונה היא התמונה הראשית', 'מחיר ומצב לכל נכס: זמין, "נמכר" או "הושכר", בלחיצה אחת', 'מומלץ בדף הבית, או מוסתר מהאתר עד שהצילומים מוכנים', 'פניות מהאתר: על איזה נכס, טלפון ושעה נוחה, וסימון "טופלה"', 'הודעה קצרה בראש האתר, למשל לפני חג'],
   ['A new property: all the details and photos in order, with the first one as the main photo', 'Price and status for every property: available, "sold" or "rented", in one tap', 'Featured on the home page, or hidden from the site until the photos are ready', 'Requests from the site: which property, phone and a good time to call, and marking them "handled"', 'A short notice at the top of the site, for example before a holiday']),
  ('מסך ניהול הנכסים של כתובת: נכסים, מחירים ומצב, ופניות מהאתר', 'The Ktovet property admin screen: properties, prices and status, and requests from the site'),
  ('לנסות את מסך הניהול', 'Try the admin screen'))
