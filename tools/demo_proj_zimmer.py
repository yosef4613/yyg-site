# YYG Web Design: הפרויקט לדוגמה "קורת עץ": שלוש בקתות עץ (צימרים) בעמק יזרעאל, אתר תדמית עם לוח זמינות שמתעדכן ובקשת הזמנה.
# נטען כמו tools/demo_projects_more.py: exec מתוך tools/demo_projects.py, אחרי demo_projects_more.py, ומשתמש בפונקציות ובקבועים של tools/demo.py
# (T, QUOTE, E, json, ROOT) ובעוזרים t_for, hi_generic, files_from, data_of, admin_step. אם הם עוד לא קיימים, מוגדרים כאן עותקים זהים.
# הנתונים: tools/demo-zimmer.json. העמודים: demo/zimmer/design-1..3, final, admin. המנוע: demo/zimmer/zimmer.js.
# הצעת המחיר: אתר תדמית 4,900 ₪ + לוח זמינות שמתעדכן 700 ₪ + לוגו בסיסי 590 ₪ = 6,190 ₪. 14 ימי עבודה למסלול ועוד 2 ללוח: 16.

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
        return lambda ans, he: [((a if he else b), fn(ans, he)) for a, b, fn in rows]

    def files_from(rows):
        return lambda he: [(f, (a if he else b), w) for f, a, b, w in rows]

    def data_of(slug):
        return json.loads((ROOT / f'tools/demo-{slug}.json').read_text())

# ---------- קורת עץ: שלוש בקתות עץ בעמק יזרעאל ----------
DESIGNS_ZIMMER = [
 dict(n=1, he=dict(name='עץ ואבן', text='עיצוב חם, שקט ואיטי, כמו בוקר במרפסת: פשתן, עץ אגוז ואבן, כותרות סריף גדולות, תמונות גדולות שנכנסות לאט, והבקתות בשורות רחבות, עם כרטיס שנח על התמונה.', fonts='פרנק רוהל ליברה ואסיסטנט'),
      en=dict(name='Wood and Stone', text='A warm, quiet, unhurried design, like a morning on the porch: linen, walnut and stone, large serif headlines, big photos that fade in slowly, and the cabins in wide rows, with a card resting on each photo.', fonts='Frank Ruhl Libre and Assistant'),
      colors=['#F5EFE5', '#2E2117', '#A8642F', '#55603F']),
 dict(n=2, he=dict(name='שדה פתוח', text='עיצוב בהיר ואוורירי, בירוק זית ובחול: לוח הזמינות כבר בפתיחה, עם שני חודשים ומחיר על כל לילה, כרטיסים מעוגלים, תמונות בפס גלילה, וכפתור קבוע בטלפון לבדיקת תאריכים.', fonts='רוביק ואסיסטנט'),
      en=dict(name='Open Field', text='A light, airy design in olive green and sand: the availability calendar right at the top, with two months and a price on every night, rounded cards, photos in a scrolling strip, and a fixed button on phones to check dates.', fonts='Rubik and Assistant'),
      colors=['#FAF7F0', '#20271A', '#5B6B36', '#E3A93E']),
 dict(n=3, he=dict(name='ערב בעמק', text='עיצוב כהה ורגוע, בכחול של לילה ובאור חם של מנורה: הבקתה מוארת בערב, שרשרת נורות מתחת לכותרת, ציר זמן של ערב אחד מהתה במרפסת ועד הכוכבים, והג׳קוזי והמדורה במרכז.', fonts='סואץ וואן והיבו'),
      en=dict(name='Evening in the Valley', text='A dark, calm design in night blue and warm lamplight: the cabin lit up at dusk, a string of lights under the header, a timeline of one evening from tea on the porch to the stars, and the jacuzzi and fire pit at the center.', fonts='Suez One and Heebo'),
      colors=['#0E1729', '#F6ECDF', '#F2B266', '#1F3354']),
]
T_ZIMMER = t_for(dict(
  title='אתר לדוגמה: צימרים עם לוח זמינות ובקשת הזמנה | YYG Web Design',
  desc='שלוש בקתות עץ דמיוניות בעמק יזרעאל עוברות את כל התהליך של YYG Web Design: שאלון, הצעת מחיר, 3 עיצובים מלאים של עמוד הבית, משוב, הגרסה הסופית עם לוח זמינות ובקשת הזמנה, ומסך עדכון לבעל המקום.',
  h1='אתר לצימרים: לוח זמינות, מחירים ובקשת הזמנה ישירה',
  lead='שלוש בקתות עץ דמיוניות בשם "קורת עץ", בקצה מושב בעמק יזרעאל, מול הגלבוע. עד היום יואב, בעל המקום, קיבל הזמנות רק בטלפון ובאתרי השכרה עם עמלה. הוא ביקש אתר שבו אורחים רואים מה פנוי וכמה זה עולה, ושולחים בקשה ישירות אליו, ומסך שבו הוא חוסם תאריכים ומעדכן מחירים מהטלפון. עברנו את כל התהליך: שאלון, הצעת מחיר, 3 עיצובים, משוב, הגרסה הסופית ומסך העדכון.',
  note='עסק דמיוני לדוגמה: השם, הפרטים, האורחים וההמלצות בדויים, ושום בקשה לא נשלחת. התמונות הן הדמיות תלת־ממד שבניתי במיוחד, וגם הלוגו עוצב לדוגמה.',
  s1p='יואב מילא את השאלון בכ־10 דקות. לא היה לו לוגו, רק שלט עץ בכניסה, והתמונות שלו היו מהטלפון. הוא לא היה בטוח בין דף נחיתה לאתר, וביקש המלצה. אלה התשובות שהכי השפיעו:',
  files='מה הכנתי בשבילו: לוגו חדש, והדמיות תלת־ממד של הבקתות',
  s2p='מהשאלון יצא אתר תדמית, ולא דף נחיתה: יש שלוש בקתות, גלריה, האזור והזמנה, ויואב רוצה לעדכן לבד את מה שמשתנה כל יום. לזה נוספו לוח זמינות שמתעדכן, ולוגו בסיסי. אין סליקה באתר: האורח שולח בקשה, ויואב מאשר בטלפון. בונה ההצעות שלי הכין טיוטה, עברתי עליה, ויואב קיבל במייל הצעה מסודרת עם אישור בלחיצה.',
  s3p='אחרי ה־30% הראשונים מכינים 3 עיצובים מלאים של עמוד הבית, שונים לגמרי, עם התוכן האמיתי של המקום. בכל אחד מהם הלוח עובד: בוחרים בקתה ותאריכים, רואים את המחיר, ושולחים בקשה לדוגמה.',
  s5p='', changes=[]),
 dict(
  title='Example website: holiday cabins with an availability calendar and booking requests | YYG Web Design',
  desc='Three fictional wooden cabins in the Jezreel Valley go through the whole YYG Web Design process: a questionnaire, a quote, 3 complete home page designs, feedback, the final version with an availability calendar and booking requests, and an update screen for the owner.',
  h1='A website for holiday cabins: availability, prices and direct booking requests',
  lead='Three fictional wooden cabins called "Koret Etz", at the edge of a moshav in the Jezreel Valley, facing the Gilboa. Until now Yoav, the owner, took bookings only by phone and through listing sites that charge a commission. He asked for a site where guests see what\'s free and what it costs, and send a request straight to him, and a screen where he blocks dates and updates prices from his phone. We went through the whole process: a questionnaire, a quote, 3 designs, feedback, the final version and the update screen.',
  note='A fictional example business: the name, details, guests and testimonials are made up, and no request is sent. The images are 3D renders I built specially, and the logo was designed for the example too.',
  s1p='Yoav filled in the questionnaire in about 10 minutes. He had no logo, only a wooden sign at the entrance, and his photos were from his phone. He wasn\'t sure between a landing page and a website, and asked for a recommendation. These are the answers that shaped the work most:',
  files='What I prepared for him: a new logo, and 3D renders of the cabins',
  s2p='From the questionnaire came a business website, not a landing page: there are three cabins, a gallery, the area and booking, and Yoav wants to update what changes every day himself. On top of that came an availability calendar that updates, and a basic logo. There are no card payments on the site: the guest sends a request, and Yoav confirms by phone. My quote builder drafted it, I reviewed it, and Yoav got a formal quote by email with one-click approval.',
  s3p='After the first 30%, I prepare 3 complete, completely different designs of the home page, with the place\'s real content. In each one the calendar works: you pick a cabin and dates, see the price, and send an example request.',
  s5p='', changes=[]))
QUOTE_ZIMMER = {
 'he': dict(items=[('אתר תדמית', 4900), ('לוח זמינות שמתעדכן: לכל בקתה לוח של לילות פנויים ותפוסים, מחיר ללילה וטופס בקשת הזמנה. יואב חוסם ומשחרר לילות מהטלפון', 700), ('לוגו בסיסי', 590)],
   incl=['עד 6 עמודים: בית, הבקתות, גלריה, האזור, זמינות והזמנה, וצור קשר', 'מסך עדכון: בקשות הזמנה, לילות תפוסים, מחירים, הודעה בראש האתר, ובקתה סגורה לשיפוץ', 'טופס בקשת הזמנה עם התאריכים והמחיר, שמגיע למייל', 'גלריה עם הגדלה', 'הדרכה: שיחה אישית ומדריך כתוב', 'דומיין, אחסון ומייל עסקי לשנה הראשונה', 'טקסטים לאתר: כתיבה בעזרת AI ועריכה אישית', 'התאמה לטלפון, לגוגל ולנגישות, והצהרת נגישות'],
   terms=['3 כיווני עיצוב', '3 סבבי תיקונים', '16 ימי עבודה לאספקה', '4 חודשי ליווי'],
   pay=QUOTE['he']['pay'], annual=QUOTE['he']['annual'],
   notes=['סימן 6 עמודים וחלקים: בית, הבקתות (עמוד אחד, עם חלק לכל בקתה), גלריה, האזור, זמינות והזמנה, וצור קשר. המלצות ושאלות נפוצות הן חלקים בדף הבית. בדיוק 6, כמו שכלול במסלול.', 'בלי תשלום באתר: האורח שולח בקשה, ויואב מאשר ולוקח מקדמה בטלפון. כך אין חברת סליקה ואין עמלות.', 'אין לוגו, רק שלט עץ בכניסה: לוגו בסיסי, ואת הצבעים שלו לוקחים לאתר. צריך גם לרשום דומיין עם השם קורת עץ, וזה כלול בשנה הראשונה.', 'התמונות מהטלפון חשוכות, אז בינתיים הכנתי הדמיות, ומחליפים אותן בצילומים כשיהיו. לוח זמנים: עד 15.2.2027, לפני חופשות האביב והפסח. התקציב שציין: 5,000 עד 8,000 ₪.']),
 'en': dict(items=[('Business website', 4900), ('An availability calendar that updates: for each cabin, a calendar of free and booked nights, a price per night and a booking request form. Yoav blocks and frees nights from his phone', 700), ('Basic logo', 590)],
   incl=['Up to 6 pages: home, the cabins, gallery, the area, availability and booking, and contact', 'An update screen: booking requests, booked nights, prices, a notice at the top of the site, and a cabin closed for renovation', 'A booking request form with the dates and the price, delivered by email', 'A gallery with zoom', 'Training: a personal call and a written guide', 'Domain, hosting and business email for the first year', 'Website copy: written with AI and personally edited', 'Mobile, Google and accessibility ready, with an accessibility statement'],
   terms=['3 design directions', '3 revision rounds', '16 business days to deliver', '4 months of support'],
   pay=QUOTE['en']['pay'], annual=QUOTE['en']['annual'],
   notes=['Marked 6 pages and sections: home, the cabins (one page, with a section for each cabin), gallery, the area, availability and booking, and contact. Testimonials and the FAQ are sections on the home page. Exactly 6, as included in the package.', 'No payment on the site: the guest sends a request, and Yoav confirms and takes a deposit by phone. So there\'s no payment provider and no fees.', 'No logo, only a wooden sign at the entrance: a basic logo, and its colors carry over to the site. A domain with the name Koret Etz needs registering too, and that\'s included in the first year.', 'The phone photos are dark, so for now I prepared renders, to be swapped for real photos when there are some. Timing: by 15.2.2027, before the spring and Passover holidays. Stated budget: ₪5,000 to ₪8,000.']),
}
ZIMMER = dict(prefix='demo/zimmer/', data=data_of('zimmer'), designs=DESIGNS_ZIMMER, T=T_ZIMMER, quote=QUOTE_ZIMMER, extra=None,
  hi=hi_generic([
    ('העסק', 'The business', lambda a, he: a('intake', 'biz_what')),
    ('מה מייחד אותם', 'What sets them apart', lambda a, he: a('intake', 'biz_unique')),
    ('האורחים', 'The guests', lambda a, he: a('intake', 'cust_who') + '. ' + a('intake', 'biz_area_where')),
    ('מה אורחים שואלים בטלפון', 'What guests ask on the phone', lambda a, he: a('intake', 'cust_questions')),
    ('מה הוא רוצה לעדכן בעצמו', 'What he wants to update himself', lambda a, he: a('intake', 'update_what')),
    ('הכי חשוב לו', 'What matters most to him', lambda a, he: a('intake', 'extra')),
    ('3 מילים שהאתר צריך לשדר', '3 words the site should convey', lambda a, he: a('intake', 'feel') + '. ' + ('רקע: ' if he else 'Background: ') + a('intake', 'bg') + '.'),
    ('מסלול, תקציב וזמנים', 'Package, budget and timing', lambda a, he: ('מסלול: ' if he else 'Package: ') + a('intake', 'package') + '\n' + ('תקציב: ' if he else 'Budget: ') + a('intake', 'budget') + '\n' + ('מתי: ' if he else 'When: ') + a('intake', 'deadline_date') + ', ' + a('intake', 'deadline_why')),
  ]),
  files=files_from([('koret-logo-sm.webp', 'הלוגו החדש של קורת עץ', 'The new Koret Etz logo', 249),
                    ('exterior-560.webp', 'הדמיה: בקתת הזית והמרפסת', 'Render: the Olive cabin and its porch', 126),
                    ('jacuzzi-560.webp', 'הדמיה: הג׳קוזי של בקתת התאנה, בערב', "Render: the Fig cabin's jacuzzi at dusk", 126),
                    ('interior-560.webp', 'הדמיה: חדר השינה תחת תקרת העץ', 'Render: the bedroom under the wooden ceiling', 126),
                    ('cabin-oak-560.webp', 'הדמיה: בקתת האלון למשפחות', 'Render: the Oak family cabin', 126)]),
  card={'he': ('אתר לצימרים, עם לוח זמינות ובקשת הזמנה', 'שלוש בקתות, מחיר לכל לילה, ומסך עדכון לבעל המקום'),
        'en': ('A holiday cabins site, with availability and booking requests', 'Three cabins, a price for every night, and an update screen for the owner')},
  after=None)

# ---------- קורת עץ: הגרסה הסופית ומסך העדכון ----------
T_ZIMMER['he'].update(
  s5p='יואב בחר בעיצוב 1, "עץ ואבן", ושילם 40%. בניתי את האתר על עיצוב 1, עם מה שביקש מהעיצובים האחרים: לוח הזמינות מעיצוב 2 עלה לפתיחה, ממש מתחת לתמונה הגדולה, ופס הערב מעיצוב 3, עם הג׳קוזי, המרפסת והמדורה, נכנס כחלק כהה אחד באמצע העמוד. שניהם צוירו מחדש בעץ ובאבן של עיצוב 1. הוספתי גם את מה שהיה חסר לו: ליד כל בקתה כתוב לבד מתי סוף השבוע הפנוי הבא. משם יואב מאשר, משלם את ה־30% האחרונים, והאתר עולה לאוויר. מאותו יום הוא מעדכן לבד לילות, מחירים והודעות.',
  changes=['לוח הזמינות מעיצוב 2 בפתיחה, מתחת לתמונה: בוחרים בקתה ותאריכים, ורואים מחיר על כל לילה. בעץ, באבן ובגופנים של עיצוב 1', 'פס "ערב בקורת עץ" מעיצוב 3, כחלק כהה אחד באמצע העמוד: הג׳קוזי, המרפסת והמדורה בשעת ערב', 'בטלפון: ימי הלוח גדולים יותר ועם מחיר, ופס קבוע בתחתית עם התאריכים שנבחרו, המחיר וכפתור לבקשה', 'ליד כל בקתה: סוף השבוע הפנוי הבא, שמחושב לבד מהלוח', 'האתר מתעדכן מיד ממסך העדכון: לילות תפוסים, מחירים, הודעה בראש האתר, ובקתה שסגורה לשיפוץ'],
)
T_ZIMMER['en'].update(
  s5p='Yoav chose design 1, "Wood and Stone", and paid 40%. I built the site on design 1, with what he asked for from the other designs: the availability calendar from design 2 moved to the top, right under the big photo, and the evening band from design 3, with the jacuzzi, the porch and the fire pit, came in as one dark section in the middle of the page. Both were redrawn in the wood and stone of design 1. I also added what he felt was missing: next to each cabin, the next free weekend is shown automatically. From here Yoav approves, pays the final 30%, and the site goes live. From that day on he updates nights, prices and notices himself.',
  changes=['The availability calendar from design 2 at the top, under the photo: pick a cabin and dates, and see a price on every night. In the wood, stone and typefaces of design 1', 'The "Evening at Koret Etz" band from design 3, as one dark section in the middle of the page: the jacuzzi, the porch and the fire pit at dusk', 'On phones: bigger calendar days with the price, and a fixed bar at the bottom with the chosen dates, the price and a button to send the request', 'Next to each cabin: the next free weekend, worked out automatically from the calendar', 'The site updates instantly from the update screen: booked nights, prices, a notice at the top of the site, and a cabin closed for renovation'],
)
ZIMMER['after'] = admin_step(
  ('מסך העדכון של יואב', "Yoav's update screen"),
  ('בגלל זה יש באתר לוח זמינות שמתעדכן: עד היום התפוסה של יואב הייתה במחברת, וההזמנות הגיעו בטלפון ובאתרי השכרה. במסך הזה, מהטלפון, הוא רואה בקשה חדשה ברגע שהיא נשלחת, מאשר אותה אחרי שיחה, וחוסם או משחרר לילה בנגיעה. האתר מתעדכן מיד.',
   "This is why the site has an availability calendar that updates: until now Yoav kept his bookings in a notebook, and they came in by phone and through listing sites. On this screen, from his phone, he sees a new request the moment it's sent, confirms it after a call, and blocks or frees a night with one tap. The site updates right away."),
  (['בקשות הזמנה: בקשה חדשה מופיעה מיד, ו"אישרתי בטלפון" חוסם את הלילות שלה בלוח', 'לוח לכל בקתה: נגיעה בלילה חוסמת או משחררת אותו, גם כשמישהו הזמין בטלפון', 'מחיר לאמצע שבוע ולסוף שבוע, ומינימום לילות בסוף שבוע', 'הודעה קצרה בראש האתר, למשל לפני החגים', 'בקתה שסגורה לשיפוץ, עם תאריך חזרה, נעלמת מהלוח באתר עד אז'],
   ['Booking requests: a new request shows up right away, and "confirmed by phone" blocks its nights in the calendar', 'A calendar for each cabin: one tap on a night blocks it or frees it, also when someone booked by phone', 'A midweek and a weekend price, and a minimum number of nights at the weekend', 'A short notice at the top of the site, for example before the holidays', 'A cabin closed for renovation, with a reopening date, drops out of the site\'s calendar until then']),
  ('מסך העדכון של קורת עץ: בקשות הזמנה, לוח התפוסה של כל בקתה ומחירים', "The Koret Etz update screen: booking requests, each cabin's occupancy calendar and prices"),
  ('לנסות את מסך העדכון', 'Try the update screen'))
