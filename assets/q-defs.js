/* YYG Web Design: התוכן של השאלונים, בעברית ובאנגלית: אפיון (intake), משוב (feedback) ובקשה מלקוח קיים (request).
   סוגי שאלות: text, email, tel, url, date, textarea, radio, checks (אפשר max), scale (1 עד 5 עם תוויות בקצוות),
   file (max, accept, resize; סוגי הקבצים המותרים לכל שאלה מוגדרים גם בשרת, FORM_FILE_TYPES ב־admin/_lib.php).
   other: true מוסיף "אחר" עם שדה טקסט. required: true מחייב תשובה (כשהשאלה מוצגת).
   show: מציג שאלה (או שלב שלם) רק בתנאי. שאלה מוסתרת לא נבדקת ולא נשלחת, ושלב שכל השאלות בו מוסתרות מדלגים עליו:
     { id, in: [...] }      התשובה היא אחת מהאפשרויות (בבחירה מרובה: לפחות אחת מהן)
     { id, notIn: [...] }   אף אחת מהן (גם כשאין תשובה)
     { id, filled: true }   ענו על השאלה (false: לא ענו). שאלה מוסתרת נחשבת בלי תשובה
     { any: [...] } או { all: [...] }, ומערך של תנאים פירושו all
   prefill: 'id' ממלא שדה ריק מתשובה קודמת (פעם אחת).
   retired: true (שאלה) ו־retiredOptions (אפשרויות): לא מוצגות ולא נשלחות. נשארות כאן רק כדי שתשובות ישנות
   ופרויקטים לדוגמה (tools/demo-*.json) ימשיכו להיות מתורגמים. */
window.YYG_FORMS = {
  intake: (t) => {
    const PKG = [t('דף נחיתה בסיסי (1,490 ₪)', 'Basic landing page (₪1,490)'), t('דף נחיתה (מ־2,290 ₪)', 'Landing page (from ₪2,290)'), t('אתר תדמית (מ־4,900 ₪)', 'Business website (from ₪4,900)'), t('אתר תדמית מורחב (מ־6,900 ₪)', 'Extended business website (from ₪6,900)'), t('חנות אונליין (מ־7,900 ₪)', 'Online store (from ₪7,900)'), t('מותג מ־0 עד 100% (מ־6,190 ₪)', 'Brand from 0 to 100% (from ₪6,190)')];
    const STORE = PKG[4], BRAND = PKG[5];
    const YES = t('כן', 'Yes'), NO = t('לא', 'No');
    const DOM = { mine: t('כן, רשומה על שמי', 'Yes, it\'s registered to me'), other: t('כן, אבל רשומה אצל מישהו אחר', 'Yes, but someone else registered it'), no: t('לא, צריך לרשום', 'No, it needs registering'), unsure: t('לא יודע/ת', 'Not sure') };
    const LOCAL = t('בעיר או באזור מסוים', 'In a specific city or area'), ONLINE = t('אונליין', 'Online');
    const BUY = t('לקנות ולשלם באתר', 'Buy and pay on the site');
    const CH = { phone: t('טלפון', 'Phone'), wa: t('וואטסאפ', 'WhatsApp'), mail: t('מייל', 'Email'), form: t('טופס עם כל הפרטים', 'A form with all the details'), order: t('הזמנה מסודרת באתר', 'A structured order on the site') };
    const STORE_PAGE = t('חנות', 'Store'), TESTIMONIALS = t('המלצות', 'Testimonials');
    const CARD = t('תשלום באשראי', 'Card payments'), DONATE = t('תרומות באשראי', 'Card donations');
    const PRICES = { full: t('כן, מחירים מלאים', 'Yes, full prices'), from: t('רק "החל מ־"', 'Only "from" prices'), no: t('לא, רק אחרי פנייה', 'No, only after an inquiry'), unsure: t('עוד לא החלטתי', 'Not sure yet') };
    const UPD_NONE = t('כמעט לא צריך עדכונים', 'It hardly needs updates');
    const TEXTS = { ready: t('יש טקסטים מוכנים, אצרף', 'I have text ready, I\'ll attach it'), some: t('יש חלק', 'I have some'), write: t('אשמח שתכתוב', 'I\'d like you to write it') };
    const LOGO = { file: t('יש לוגו בקובץ איכותי', 'I have a good-quality logo file'), pic: t('יש רק תמונה או צילום של הלוגו', 'I only have a picture of it'), none: t('אין, צריך לוגו', 'None, I need a logo'), renew: t('יש, אבל רוצים לחדש', 'I have one, but want a new one') };
    const PHOTOS = { pro: t('יש תמונות מקצועיות', 'I have professional photos'), phone: t('יש תמונות מהטלפון', 'I have phone photos'), none: t('אין, צריך תמונות', 'None, I need photos') };
    const REVIEWS_HAVE = t('יש', 'I have some');
    const DATE = t('יש תאריך מסוים', 'By a specific date');
    /* חנות: לפי המסלול, העמודים או הפעולה העיקרית באתר */
    const isStore = { any: [{ id: 'package', in: [STORE] }, { id: 'pages', in: [STORE_PAGE] }, { id: 'goal_action', in: [BUY] }] };
    const notStore = [{ id: 'package', notIn: [STORE] }, { id: 'pages', notIn: [STORE_PAGE] }, { id: 'goal_action', notIn: [BUY] }];
    return {
      title: t('שאלון אפיון לאתר', 'Website discovery questionnaire'),
      done: t('תודה! השאלון הגיע אליי. אעבור עליו ואחזור אליכם תוך יום עבודה, עם שאלות אם יהיו, ועם הצעת מחיר מסודרת.', 'Thank you! Your questionnaire reached me. I\'ll go over it and get back to you within one business day, with any questions and a formal quote.'),
      steps: [
        { title: t('העסק', 'The business'), intro: t('כ־10 דקות. אפשר לדלג על כל שאלה, ומה שלא יודעים סוגרים יחד בשיחה. השאלות מתאימות את עצמן לתשובות, כך שתראו רק את מה שרלוונטי לכם. התשובות נשמרות אצלכם בדפדפן תוך כדי, כך שאפשר להפסיק ולחזור.', 'About 10 minutes. You can skip any question, and we\'ll settle anything you\'re unsure about on a call. The questions adapt to your answers, so you only see what applies to you. Your answers are saved in your browser as you go, so you can stop and come back.'),
          qs: [
            { id: 'business', type: 'text', label: t('שם העסק, כמו שיופיע באתר', 'Business name, as it should appear on the site'), hint: t('בדיוק כמו שצריך להיכתב, כולל אותיות באנגלית אם יש.', 'Exactly as it should be written.'), auto: 'organization' },
            { id: 'site_name', retired: true, type: 'text', label: t('השם שיופיע באתר', 'The name shown on the site') },
            { id: 'biz_what', type: 'textarea', label: t('מה העסק עושה, ולמי?', 'What does the business do, and for whom?'), hint: t('במשפט או שניים, כמו שהייתם מסבירים לחבר: מה אתם עושים, ואיזה צורך או בעיה אתם פותרים ללקוחות.', 'In a sentence or two, the way you\'d explain it to a friend: what you do, and what need or problem you solve for customers.') },
            { id: 'biz_field', type: 'radio', label: t('באיזה תחום?', 'Which field?'), other: true, options: [t('מוצרים או חנות', 'Products or a store'), t('שירות מקצועי', 'A professional service'), t('אוכל, קייטרינג ואירועים', 'Food, catering and events'), t('מוסד, עמותה או חוג', 'An institution, nonprofit or classes'), t('בריאות וטיפול', 'Health and therapy'), t('חינוך והוראה', 'Education and tutoring')] },
            { id: 'biz_area', type: 'radio', label: t('איפה אתם נותנים שירות?', 'Where do you serve customers?'), options: [LOCAL, t('בכל הארץ', 'Across the country'), ONLINE, t('גם בחו״ל', 'Abroad too')] },
            { id: 'biz_area_where', type: 'text', label: t('באיזו עיר או אזור?', 'Which city or area?'), show: { id: 'biz_area', in: [LOCAL] } },
            { id: 'biz_age', retired: true, type: 'radio', label: t('כמה זמן העסק קיים?', 'How long has the business existed?'), options: [t('מתחיל עכשיו', 'Just starting'), t('עד שנה', 'Up to a year'), t('שנה עד 5 שנים', '1 to 5 years'), t('יותר מ־5 שנים', 'More than 5 years')] },
            { id: 'biz_unique', type: 'textarea', label: t('למה לקוחות בוחרים בכם ולא במישהו אחר?', 'Why do customers choose you over someone else?'), hint: t('שלושה דברים מספיקים. זה הלב של האתר.', 'Three things are enough. This is the heart of the site.') },
            { id: 'competitors', retired: true, type: 'textarea', label: t('מתחרים או עסקים דומים שאתם מכירים', 'Competitors or similar businesses you know') }
          ] },
        { title: t('נקודת הפתיחה', 'Where you\'re starting from'), intro: t('מה כבר יש לכם, ומה צריך. לפי זה, בהמשך אשאל רק את מה שרלוונטי.', 'What you already have, and what you need. Based on this, the rest of the questions only cover what\'s relevant.'),
          qs: [
            { id: 'package', type: 'radio', label: t('איזה מסלול מעניין אתכם?', 'Which package interests you?'), hint: t('לא בטוחים? בחרו "אשמח להמלצה", ואמליץ לפי התשובות.', 'Not sure? Choose "I\'d like a recommendation", and I\'ll recommend one from your answers.'), options: PKG.concat(t('לא בטוח/ה, אשמח להמלצה', 'Not sure, I\'d like a recommendation')) },
            { id: 'site_now', type: 'radio', label: t('יש לעסק אתר היום?', 'Does the business have a website today?'), options: [YES, NO] },
            { id: 'site_url', type: 'url', label: t('הכתובת של האתר הקיים', 'Your current site\'s address'), show: { id: 'site_now', in: [YES] } },
            { id: 'site_good_bad', type: 'textarea', label: t('מה לשמור מהאתר הקיים, ומה לא עובד בו?', 'What should we keep from the current site, and what isn\'t working?'), hint: t('עמודים, טקסטים, תמונות או יכולות שחשוב להעביר. כך גם שומרים על מה שכבר עובד בגוגל.', 'Pages, text, photos or features worth bringing over. This also keeps what already works on Google.'), show: { id: 'site_now', in: [YES] } },
            { id: 'domain', type: 'radio', label: t('יש לכם כתובת לאתר (דומיין)?', 'Do you have a web address (domain)?'), hint: t('למשל mybusiness.co.il', 'For example mybusiness.com'), options: [DOM.mine, DOM.other, DOM.no, DOM.unsure] },
            { id: 'domain_name', type: 'text', ltr: true, label: t('מה הכתובת?', 'What\'s the address?'), show: [{ id: 'domain', in: [DOM.mine, DOM.other] }, { id: 'site_now', notIn: [YES] }] },
            { id: 'domain_wish', type: 'text', label: t('איזו כתובת הייתם רוצים?', 'Which address would you like?'), hint: t('לא בטוחים? אציע כמה אפשרויות ואבדוק מה פנוי. הכתובת כלולה בשנה הראשונה.', 'Not sure? I\'ll suggest a few and check what\'s available. The address is included for the first year.'), show: { id: 'domain', in: [DOM.no, DOM.unsure] } },
            { id: 'biz_email', type: 'radio', label: t('מייל עסקי (שם@העסק)', 'Business email (name@yourbusiness)'), options: [t('יש', 'I have one'), t('אין, רוצה', 'None, I want one'), t('לא צריך', 'I don\'t need one')] },
            { id: 'languages', type: 'checks', label: t('באילו שפות האתר?', 'Which languages should the site be in?'), other: true, options: [t('עברית', 'Hebrew'), t('אנגלית', 'English'), t('יידיש', 'Yiddish'), t('רוסית', 'Russian'), t('צרפתית', 'French')] }
          ] },
        { title: t('הלקוחות', 'Your customers'),
          qs: [
            { id: 'cust_who', type: 'checks', label: t('מי הלקוחות שלכם?', 'Who are your customers?'), other: true, options: [t('לקוחות פרטיים', 'Private customers'), t('בעלי עסקים', 'Business owners'), t('מוסדות וארגונים', 'Institutions and organizations'), t('הורים', 'Parents'), t('צעירים', 'Young people'), t('מבוגרים', 'Older people'), t('ציבור דתי וחרדי', 'A religious community'), t('דוברי אנגלית', 'English speakers')] },
            { id: 'cust_need', retired: true, type: 'textarea', label: t('איזה צורך או בעיה הלקוח בא לפתור אצלכם?', 'What need or problem does the customer come to solve with you?') },
            { id: 'cust_questions', type: 'textarea', label: t('מה לקוחות שואלים הכי הרבה לפני שהם מזמינים?', 'What do customers ask most before they order?'), hint: t('התשובות האלה יהפכו לשאלות הנפוצות באתר, וחוסכות לכם שיחות.', 'These become the site\'s FAQ, and save you calls.') },
            { id: 'seo_terms', type: 'text', label: t('מה לקוחות מחפשים בגוגל כשהם צריכים אתכם?', 'What do customers search on Google when they need you?'), hint: t('כמה מילים או ביטויים. למשל: נגר בבית שמש, מטבח בהתאמה אישית.', 'A few words or phrases. For example: carpenter in Beit Shemesh, custom kitchens.') },
            { id: 'cust_from', type: 'checks', label: t('איך לקוחות מגיעים אליכם היום?', 'How do customers find you today?'), other: true, options: [t('המלצות מפה לאוזן', 'Word of mouth'), t('גוגל', 'Google'), t('רשתות חברתיות', 'Social media'), t('קבוצות וואטסאפ', 'WhatsApp groups'), t('פרסום בעלונים ובעיתונים', 'Print ads'), t('חנות או שלט', 'A shop or a sign'), t('עוד אין לקוחות', 'No customers yet')] },
            { id: 'cust_sensitive', retired: true, type: 'textarea', label: t('יש רגישויות של הקהל שחשוב לשמור עליהן?', 'Are there audience sensitivities to respect?') }
          ] },
        { title: t('המטרה ודרכי הפנייה', 'Goal and ways to reach you'),
          qs: [
            { id: 'goal_action', type: 'radio', label: t('מה הדבר הכי חשוב שגולש יעשה באתר?', 'What\'s the single most important thing a visitor should do?'), other: true, options: [t('להתקשר', 'Call'), t('לשלוח הודעת וואטסאפ', 'Send a WhatsApp message'), t('להשאיר פרטים בטופס', 'Leave details in a form'), t('להזמין או לבקש הצעת מחיר', 'Order or request a quote'), t('להירשם', 'Sign up'), BUY, t('להתרשם ולקרוא', 'Read and get to know us')] },
            { id: 'goal_success', retired: true, type: 'textarea', label: t('איך תדעו שהאתר הצליח?', 'How will you know the site is working?') },
            { id: 'goal_channels', type: 'checks', label: t('אילו דרכי פנייה יהיו באתר?', 'Which ways to reach you should the site offer?'), hint: t('אפשר לסמן כמה.', 'You can pick several.'), options: [CH.phone, CH.wa, CH.mail, CH.form, CH.order] },
            { id: 'site_phone', type: 'tel', label: t('טלפון שיופיע באתר', 'Phone number to show on the site'), show: { id: 'goal_channels', in: [CH.phone, CH.wa] } },
            { id: 'site_whatsapp', type: 'tel', label: t('מספר וואטסאפ, אם שונה מהטלפון', 'WhatsApp number, if different from the phone'), show: { id: 'goal_channels', in: [CH.wa] } },
            { id: 'site_email', type: 'email', label: t('מייל לפניות מהאתר', 'Email for inquiries from the site'), hint: t('לכאן יגיעו הפניות. אם סימנתם "מייל", הוא גם יוצג באתר.', 'Inquiries arrive here. If you ticked "Email", it\'s also shown on the site.'), show: { id: 'goal_channels', in: [CH.mail, CH.form, CH.order] } },
            { id: 'site_address', type: 'text', label: t('כתובת העסק', 'Business address'), hint: t('רק אם לקוחות מגיעים אליכם, או שיש איסוף או משלוחים מאזור מסוים. אחרת, השאירו ריק.', 'Only if customers come to you, or there\'s pickup or delivery from a specific area. Otherwise, leave it empty.'), show: { id: 'biz_area', notIn: [ONLINE] } },
            { id: 'site_hours', type: 'text', label: t('שעות פתיחה, אם רוצים שיופיעו באתר', 'Opening hours, if you want them on the site'), hint: t('לא חובה. אם משאירים ריק, לא יופיעו שעות באתר.', 'Optional. Leave it empty and no hours will appear on the site.'), show: { id: 'site_address', filled: true } },
            { id: 'social', type: 'textarea', label: t('קישורים לרשתות ולפרופיל העסק בגוגל', 'Links to your social profiles and Google Business Profile'), hint: t('אם יש, כדי שהאתר יקשר אליהם.', 'If you have them, so the site can link to them.') }
          ] },
        { title: t('מה יהיה באתר', 'What goes on the site'),
          qs: [
            { id: 'pages', type: 'checks', label: t('אילו עמודים או חלקים צריך?', 'Which pages or sections do you need?'), other: true, options: [t('עמוד בית', 'Home'), t('אודות', 'About'), t('שירותים', 'Services'), t('מוצרים או קטלוג', 'Products or a catalog'), t('מחירון', 'Price list'), t('עבודות וגלריה', 'Work and gallery'), TESTIMONIALS, t('שאלות נפוצות', 'FAQ'), t('מדור תוכן או בלוג', 'Content section or blog'), t('צור קשר', 'Contact'), t('הרשמה', 'Sign-up'), STORE_PAGE, t('אזור אישי ללקוחות', 'Customer accounts')] },
            { id: 'features', type: 'checks', label: t('אילו יכולות?', 'Which features?'), hint: t('טלפון, וואטסאפ וטופס פנייה כבר בפנים, לפי מה שסימנתם בשלב הקודם.', 'Phone, WhatsApp and a contact form are already covered by your answer in the previous step.'), other: true,
              options: [t('טופס פנייה', 'Contact form'), t('כפתור וואטסאפ', 'WhatsApp button'), t('כפתור חיוג', 'Call button'), t('זימון תורים ביומן', 'Appointment booking'), CARD, t('הרשמה עם אישור במייל', 'Sign-up with email confirmation'), t('רשימת תפוצה', 'Mailing list'), DONATE, t('לוח זמנים או אירועים שמתעדכן', 'An updatable schedule or events'), t('מפה והוראות הגעה', 'Map and directions'), t('גלריה עם הגדלה', 'Gallery with zoom'), t('נגן מוזיקה או וידאו', 'Music or video player'), t('מחשבון או שאלון', 'A calculator or questionnaire')],
              retiredOptions: [t('טופס פנייה', 'Contact form'), t('כפתור וואטסאפ', 'WhatsApp button'), t('כפתור חיוג', 'Call button')] },
            { id: 'store_count', type: 'radio', label: t('כמה מוצרים יהיו בחנות, בערך?', 'Roughly how many products will the store have?'), hint: t('החנות כוללת עד 30 מוצרים, ואפשר להוסיף עוד.', 'The store includes up to 30 products, and you can add more.'), options: [t('עד 30', 'Up to 30'), t('30 עד 100', '30 to 100'), t('יותר מ־100', 'More than 100')], show: isStore },
            { id: 'store_ship', type: 'checks', label: t('איך ההזמנות מגיעות ללקוח?', 'How do orders reach the customer?'), other: true, options: [t('משלוח לכל הארץ', 'Shipping nationwide'), t('משלוח באזור שלי', 'Local delivery'), t('איסוף עצמי', 'Pickup'), t('מוצר דיגיטלי, בלי משלוח', 'Digital products, no shipping')], show: isStore },
            { id: 'store_notes', type: 'textarea', label: t('מחירי משלוח, מינימום הזמנה, החזרות וחשבוניות', 'Shipping prices, minimum order, returns and invoices'), hint: t('מה שכבר ידוע. למשל: "משלוח 30 ₪, חינם מעל 250 ₪". אם יש לכם תוכנה לחשבוניות, כתבו איזו.', 'Whatever you already know. For example: "Shipping ₪30, free over ₪250". If you use invoicing software, say which.'), show: isStore },
            { id: 'pay_provider', type: 'radio', label: t('יש לכם חשבון לסליקת אשראי?', 'Do you have a card-processing account?'), hint: t('החברה שמעבירה אליכם את התשלומים בכרטיס. אם אין, אמליץ ואעזור לפתוח.', 'The company that passes card payments on to you. If you don\'t have one, I\'ll recommend one and help you open it.'), options: [t('יש', 'I have one'), t('אין', 'Not yet'), t('לא יודע/ת', 'Not sure')], show: { any: [isStore, { id: 'features', in: [CARD, DONATE] }] } },
            { id: 'prices_show', type: 'radio', label: t('להציג מחירים באתר?', 'Show prices on the site?'), options: [PRICES.full, PRICES.from, PRICES.no, PRICES.unsure], show: notStore },
            { id: 'prices_text', type: 'textarea', label: t('המחירים שיופיעו באתר', 'The prices to show on the site'), hint: t('לכל שירות או מוצר, או טווח. יש מחירון בקובץ? אפשר לצרף אותו בהמשך.', 'Per service or product, or a range. Have a price list file? You can attach it later on.'), show: { id: 'prices_show', in: [PRICES.full, PRICES.from] } },
            { id: 'update_who', type: 'radio', label: t('מי יעדכן את האתר אחרי שיעלה?', 'Who will update the site after launch?'), options: [t('אני או מישהו מהעסק', 'Me or someone in the business'), t('אשמח שאתה תעדכן', 'I\'d like you to do it'), UPD_NONE] },
            { id: 'update_what', type: 'textarea', label: t('מה צריך להתעדכן לעיתים קרובות?', 'What needs updating often?'), hint: t('למשל מוצרים, מבצעים, אירועים או שעות פתיחה.', 'For example products, offers, events or opening hours.'), show: { id: 'update_who', notIn: [UPD_NONE] } }
          ] },
        { title: t('הטקסטים', 'The text'), intro: t('אני כותב ומנסח, אבל הכי טוב כשהחומר מגיע מכם. נקודות מספיקות.', 'I write and polish the text, but it\'s best when the raw material comes from you. Bullet points are enough.'),
          qs: [
            { id: 'texts', type: 'radio', label: t('הטקסטים לאתר', 'The website text'), options: [TEXTS.ready, TEXTS.some, TEXTS.write] },
            { id: 'slogan', type: 'text', label: t('משפט קצר מתחת לשם (סלוגן)', 'A short line under the name (tagline)'), hint: t('אם אין, אציע כמה אפשרויות.', 'If you don\'t have one, I\'ll suggest a few.') },
            { id: 'about_text', type: 'textarea', rows: 5, label: t('כמה משפטים עליכם, לעמוד "אודות"', 'A few sentences about you, for the About page'), hint: t('מי אתם, איך התחלתם, ומה חשוב לכם. גם נקודות מספיקות, ואני אנסח.', 'Who you are, how you started, and what matters to you. Bullet points are fine; I\'ll write it up.'), show: { id: 'texts', notIn: [TEXTS.ready] } },
            { id: 'services_text', type: 'textarea', rows: 6, label: t('השירותים או המוצרים, אחד בכל שורה', 'Your services or products, one per line'), hint: t('עם תיאור קצר. רשימה ארוכה? אפשר לצרף קובץ בשלב הבא.', 'With a short description. A long list? You can attach a file in the next step.') },
            { id: 'reviews', type: 'radio', label: t('המלצות של לקוחות', 'Customer testimonials'), options: [REVIEWS_HAVE, t('אפשר לאסוף', 'I can collect some'), t('עוד אין', 'None yet')], show: { any: [{ id: 'pages', filled: false }, { id: 'pages', in: [TESTIMONIALS] }] } },
            { id: 'reviews_text', type: 'textarea', rows: 4, label: t('ההמלצות עצמן', 'The testimonials themselves'), hint: t('שם הממליץ, ומה כתב. מה שיש. צילומי מסך אפשר לצרף בשלב הבא.', 'The person\'s name and what they wrote. Whatever you have. Screenshots can go in the next step.'), show: { id: 'reviews', in: [REVIEWS_HAVE] } }
          ] },
        { title: t('לוגו, תמונות וקבצים', 'Logo, photos and files'), intro: t('שלחו כמה שיותר. ככל שיש לי יותר חומר, האתר מדויק יותר ומוכן מהר יותר. כל קובץ עד 60 MB, ועד 400 MB בסך הכול. יש יותר, או קבצים ענקיים? שימו אותם בתיקייה בגוגל דרייב והדביקו את הקישור בסוף השלב. קבצים לא נשמרים אם סוגרים את הדף, אז כדאי לצרף אותם כשמוכנים לשלוח.', 'Send as much as you can. The more material I have, the more accurate the site and the sooner it\'s ready. Up to 60 MB per file and 400 MB in total. More than that, or huge files? Put them in a Google Drive folder and paste the link at the end of this step. Files aren\'t kept if you close the page, so attach them when you\'re ready to send.'),
          qs: [
            { id: 'logo', type: 'radio', label: t('לוגו', 'Logo'), options: [LOGO.file, LOGO.pic, LOGO.none, LOGO.renew] },
            { id: 'logo_file', type: 'file', max: 6, accept: '.svg,.ai,.eps,.pdf,.png,.jpg,.jpeg,.webp,.gif', label: t('צרפו את הלוגו', 'Attach your logo'), hint: t('הקובץ הכי איכותי שיש: SVG, AI, PDF או PNG. גם צילום ברור עוזר.', 'The best-quality file you have: SVG, AI, PDF or PNG. A clear photo helps too.'), show: { id: 'logo', in: [LOGO.file, LOGO.pic, LOGO.renew] } },
            { id: 'logo_brief', type: 'textarea', label: t('מה הלוגו החדש צריך לשדר?', 'What should the new logo convey?'), hint: t('רעיונות, סמלים או צבעים, ולוגואים שאתם אוהבים. גם "אין לי מושג" זו תשובה טובה.', 'Ideas, symbols or colors, and logos you like. "No idea" is a fine answer too.'), show: { any: [{ id: 'logo', in: [LOGO.none, LOGO.renew] }, { id: 'package', in: [BRAND] }] } },
            { id: 'photos', type: 'radio', label: t('תמונות', 'Photos'), options: [PHOTOS.pro, PHOTOS.phone, PHOTOS.none] },
            { id: 'photo_files', type: 'file', max: 50, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif', label: t('צרפו תמונות', 'Attach photos'), hint: t('עבודות, מוצרים, המקום והעסק. עד 50 תמונות, וכמה שיותר יותר טוב. אני מקטין אותן אוטומטית כדי שהשליחה תהיה מהירה.', 'Work, products, the place and the business. Up to 50 photos, and the more the better. They\'re shrunk automatically so sending is quick.'), show: { id: 'photos', in: [PHOTOS.pro, PHOTOS.phone] } },
            { id: 'docs', type: 'file', max: 12, accept: '.pdf,.doc,.docx,.txt,.rtf,.odt,.xls,.xlsx,.ppt,.pptx', label: t('קבצים: טקסטים, מחירון, תפריט או קטלוג', 'Files: text, price list, menu or catalog'), hint: t('Word, PDF או Excel. לא חובה.', 'Word, PDF or Excel. Optional.') },
            { id: 'reviews_files', type: 'file', max: 15, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.pdf', label: t('צילומי מסך של המלצות', 'Screenshots of testimonials'), hint: t('למשל מוואטסאפ, מגוגל או מפייסבוק. לא חובה.', 'For example from WhatsApp, Google or Facebook. Optional.'), show: { id: 'reviews', in: [REVIEWS_HAVE] } },
            { id: 'assets_link', type: 'url', label: t('קישור לתיקייה עם עוד חומרים', 'A link to a folder with more materials'), hint: t('Google Drive, Dropbox או WeTransfer. מומלץ כשיש הרבה תמונות, סרטונים או קבצים גדולים. בגוגל דרייב: לחיצה ימנית על התיקייה, "שיתוף", ו"כל מי שיש לו את הקישור".', 'Google Drive, Dropbox or WeTransfer. Recommended when you have many photos, videos or large files. In Google Drive: right-click the folder, "Share", then "Anyone with the link".') }
          ] },
        { title: t('עיצוב ותחושה', 'Design and feel'),
          qs: [
            { id: 'feel', type: 'checks', max: 3, label: t('3 מילים שהאתר צריך לשדר', '3 words the site should convey'), hint: t('בחרו עד שלוש.', 'Pick up to three.'), options: [t('יוקרתי', 'Premium'), t('חם ומשפחתי', 'Warm and personal'), t('מקצועי ואמין', 'Professional and trustworthy'), t('מודרני', 'Modern'), t('קלאסי', 'Classic'), t('צעיר ושמח', 'Young and cheerful'), t('שקט ונקי', 'Calm and clean'), t('נועז ומרשים', 'Bold and striking'), t('טבעי', 'Natural')] },
            { id: 'bg', type: 'radio', label: t('רקע מועדף', 'Preferred background'), options: [t('בהיר', 'Light'), t('כהה', 'Dark'), t('אשמח לראות את שניהם', 'I\'d like to see both'), t('לא יודע/ת', 'Not sure')] },
            { id: 'brand_colors', type: 'text', label: t('הצבעים של העסק, אם יש', 'Your brand colors, if any'), hint: t('למשל: זהב ושחור. אם יש לוגו, אתאים אליו.', 'For example: gold and black. If you have a logo, I\'ll match it.') },
            { id: 'sc_formal', retired: true, type: 'scale', label: t('איפה האתר שלכם על הסקאלה?', 'Where does your site sit on the scale?'), from: t('רשמי', 'Formal'), to: t('חם ואישי', 'Warm and personal') },
            { id: 'sc_rich', retired: true, type: 'scale', label: '', from: t('מינימליסטי', 'Minimal'), to: t('עשיר ומפורט', 'Rich and detailed') },
            { id: 'sc_bold', retired: true, type: 'scale', label: '', from: t('שקט ומאופק', 'Quiet and restrained'), to: t('בולט ונועז', 'Bold and loud') },
            { id: 'likes', type: 'textarea', label: t('אתרים שאתם אוהבים, ומה אהבתם בהם', 'Sites you like, and what you like about them'), hint: t('קישור ומשפט. לא חייב להיות מהתחום שלכם. גם אתרים של מתחרים עוזרים, אפילו אם הם לא מוצאים חן בעיניכם.', 'A link and a sentence. They don\'t have to be in your field. Competitors\' sites help too, even if you don\'t like them.') },
            { id: 'dislikes', type: 'textarea', label: t('מה לא רוצים לראות באתר?', 'What don\'t you want on your site?'), hint: t('צבעים, סגנון, סוג תמונות או ניסוחים. כולל רגישויות של הקהל שלכם.', 'Colors, styles, kinds of images or wording. Including your audience\'s sensitivities.') },
            { id: 'motion', type: 'radio', label: t('תנועה ואנימציות', 'Motion and animation'), options: [t('מעט ועדין', 'A little, subtle'), t('בינוני', 'Some'), t('הרבה, שיהיה מרשים', 'Lots, make it impressive'), t('בלי', 'None')] }
          ] },
        { title: t('זמנים ותקציב', 'Timing and budget'),
          qs: [
            { id: 'deadline', type: 'radio', label: t('מתי האתר צריך להיות באוויר?', 'When does the site need to be live?'), options: [t('אין לחץ', 'No rush'), t('תוך חודש', 'Within a month'), t('תוך שבועיים', 'Within two weeks'), DATE] },
            { id: 'deadline_date', type: 'date', label: t('איזה תאריך, ולמה?', 'Which date, and why?'), show: { id: 'deadline', in: [DATE] } },
            { id: 'deadline_why', type: 'text', label: '', hint: t('למשל השקה, אירוע או תחילת שנה.', 'For example a launch, an event or a new season.'), show: { id: 'deadline', in: [DATE] } },
            { id: 'budget', type: 'radio', label: t('תקציב משוער', 'Rough budget'), hint: t('עוזר לי להמליץ על מה שנכון לכם, ולא יותר.', 'Helps me recommend what\'s right for you, and no more.'), options: [t('עד 2,500 ₪', 'Up to ₪2,500'), t('2,500 עד 5,000 ₪', '₪2,500 to ₪5,000'), t('5,000 עד 8,000 ₪', '₪5,000 to ₪8,000'), t('מעל 8,000 ₪', 'Over ₪8,000'), t('עוד לא יודע/ת', 'Not sure yet')], show: { id: 'package', notIn: PKG } },
            { id: 'deciders', type: 'text', label: t('מי עוד מעורב בהחלטות על האתר?', 'Who else is involved in decisions about the site?'), hint: t('שותף, ועד, הנהלה. כדי שכולם יראו את העיצובים בזמן.', 'A partner, a board, management. So everyone sees the designs in time.') },
            { id: 'extra', type: 'textarea', label: t('משהו נוסף שחשוב שאדע?', 'Anything else I should know?') }
          ] },
        { title: t('לאן לשלוח את ההצעה', 'Where to send the quote'), intro: t('אחרון: לאן לשלוח את ההצעה המסודרת. מיד אחרי השליחה רואים כאן הערכת מחיר לפי התשובות.', 'Last step: where to send the formal quote. Right after you send, you see a price estimate from your answers here.'),
          qs: [
            { id: 'name', type: 'text', label: t('שם', 'Name'), required: true, auto: 'name' },
            { id: 'email', type: 'email', label: t('מייל', 'Email'), required: true, hint: t('לכאן תגיע הצעת המחיר', 'Your quote will arrive here'), auto: 'email', prefill: 'site_email' },
            { id: 'phone', type: 'tel', label: t('טלפון', 'Phone'), hint: t('לא חובה', 'Optional'), auto: 'tel', prefill: 'site_phone' },
            { id: 'when', type: 'radio', label: t('אם נצטרך לדבר בטלפון, מתי נוח לכם?', 'If we need to talk by phone, when suits you?'), options: [t('בבוקר', 'Morning'), t('בצהריים', 'Midday'), t('אחר הצהריים', 'Afternoon'), t('לא משנה', 'Any time')], show: { id: 'phone', filled: true } }
          ] }
      ]
    };
  },

  feedback: (t) => {
    const parts = [t('צבעים', 'Colors'), t('פונטים', 'Fonts'), t('תמונות', 'Images'), t('מבנה ופריסה', 'Layout'), t('הכותרת הראשית', 'The main headline'), t('כפתורים', 'Buttons'), t('תנועה ואנימציות', 'Motion'), t('התחושה הכללית', 'The overall feel')];
    const ST = { pick: t('בחירת כיוון מתוך העיצובים הראשונים', 'Choosing a direction from the first designs'), round: t('סבב תיקונים על העיצוב או על האתר', 'A revision round on the design or the site'), launch: t('בדיקה אחרונה לפני העלייה לאוויר', 'A final check before launch') };
    const D = [1, 2, 3].map((n) => t(`עיצוב ${n}`, `Design ${n}`));
    const MIX = t('שילוב של כמה', 'A mix of several'), NONE = t('אף אחד עדיין', 'None yet');
    const OWN = t('להחליף לתמונות שלנו', 'Use our own photos'), STOCK = t('תמונות אחרות מהמאגר', 'Different stock photos');
    const TXT_OK = t('מדויקים', 'Accurate');
    const MOB_BAD = t('כן, ומשהו לא נוח', 'Yes, and something isn\'t comfortable');
    const pick = { id: 'stage', in: [ST.pick] };
    const scale = (id, label, from, to) => ({ id, type: 'scale', label, from, to, show: pick });
    /* מה לקחת מכל עיצוב: לא שואלים על העיצוב שכבר נבחר (הוא הבסיס) */
    const take = (n) => ({ id: `d${n}_like`, type: 'checks', label: t(`מה לקחת מעיצוב ${n}?`, `What should we take from design ${n}?`), options: parts, show: { id: 'choice', notIn: [D[n - 1]] } });
    const old = (n) => [
      { id: `d${n}_dislike`, retired: true, type: 'checks', label: t('מה פחות?', 'What didn\'t work?'), options: parts },
      { id: `d${n}_note`, retired: true, type: 'textarea', label: t('הערה חופשית', 'Notes') }
    ];
    return {
      title: t('משוב על העיצוב והאתר', 'Design and site feedback'),
      done: t('תודה! המשוב הגיע אליי. אעבור עליו, ואחזור אליכם תוך יום עבודה עם מה שמשתנה ומה הלאה.', 'Thank you! Your feedback reached me. I\'ll go over it and get back to you within one business day with what changes and what\'s next.'),
      steps: [
        { title: t('מה בודקים', 'What we\'re reviewing'), intro: t('כ־5 דקות. כדאי לפתוח את מה שקיבלתם בחלון אחר, ולעבור עליו גם בטלפון. השאלות מתאימות את עצמן לשלב.', 'About 5 minutes. Keep what you received open in another window, and look at it on your phone too. The questions adapt to the stage.'),
          qs: [
            { id: 'stage', type: 'radio', required: true, label: t('על מה המשוב?', 'What is this feedback about?'), options: [ST.pick, ST.round, ST.launch] },
            { id: 'name', type: 'text', label: t('שם', 'Name'), required: true, auto: 'name' },
            { id: 'email', type: 'email', label: t('מייל', 'Email'), required: true, auto: 'email' },
            { id: 'phone', type: 'tel', label: t('טלפון', 'Phone'), hint: t('לא חובה', 'Optional'), auto: 'tel' },
            { id: 'business', type: 'text', label: t('שם העסק', 'Business name'), auto: 'organization' },
            { id: 'quote', type: 'text', label: t('מספר ההצעה', 'Quote number'), hint: t('לא חובה. מופיע בהצעת המחיר, למשל YYG-2026-001', 'Optional. It\'s on your quote, for example YYG-2026-001'), ltr: true }
          ] },
        { title: t('הבחירה', 'Your choice'), intro: t('גם בעיצוב שלא בחרתם יש לפעמים דבר אחד ששווה לשמור.', 'Even a design you didn\'t pick may have one thing worth keeping.'), show: pick,
          qs: [
            { id: 'choice', type: 'radio', label: t('איזה עיצוב הכי קרוב למה שרציתם?', 'Which design is closest to what you wanted?'), options: D.concat(MIX, NONE) },
            { id: 'rate1', retired: true, type: 'scale', label: t('כמה כל עיצוב מרגיש נכון לעסק שלכם?', 'How right does each design feel for your business?'), prefix: D[0], from: t('בכלל לא', 'Not at all'), to: t('בדיוק', 'Exactly') },
            { id: 'rate2', retired: true, type: 'scale', label: '', prefix: D[1], from: t('בכלל לא', 'Not at all'), to: t('בדיוק', 'Exactly') },
            { id: 'rate3', retired: true, type: 'scale', label: '', prefix: D[2], from: t('בכלל לא', 'Not at all'), to: t('בדיוק', 'Exactly') },
            { id: 'first', type: 'textarea', label: t('מה משך אתכם בבחירה הזו?', 'What drew you to this choice?'), hint: t('הרושם הראשון. גם הלקוחות שלכם ירגישו משהו דומה.', 'Your first impression. Your customers will feel something similar.'), show: { id: 'choice', in: D.concat(MIX) } },
            take(1), take(2), take(3), ...old(1), ...old(2), ...old(3)
          ] },
        { title: t('כיוון לסבב הבא', 'Direction for the next round'), show: { id: 'stage', in: [ST.pick, ST.round] },
          qs: [
            { id: 'colors', type: 'radio', label: t('צבעים', 'Colors'), other: true, options: [t('להשאיר כמו שהם', 'Keep them'), t('בהירים יותר', 'Lighter'), t('כהים יותר', 'Darker'), t('צבעים אחרים', 'Different colors')] },
            { id: 'fonts', type: 'radio', label: t('פונטים', 'Fonts'), options: [t('מתאימים', 'They work'), t('צריך קריא יותר', 'More readable'), t('צריך מיוחד יותר', 'More distinctive')] },
            { id: 'images', type: 'radio', label: t('תמונות', 'Images'), options: [t('מתאימות', 'They work'), OWN, STOCK] },
            { id: 'images_note', type: 'textarea', label: t('מה לשנות בתמונות?', 'What should change in the images?'), hint: t('את התמונות שלכם מצרפים בשלב הקבצים.', 'You attach your own photos in the files step.'), show: { id: 'images', in: [OWN, STOCK] } },
            scale('dir_warm', t('לאן לזוז?', 'Which way to move?'), t('יותר רשמי', 'More formal'), t('יותר חם', 'Warmer')),
            scale('dir_detail', '', t('פחות פרטים', 'Less detail'), t('יותר פרטים', 'More detail')),
            scale('dir_bold', '', t('יותר שקט', 'Quieter'), t('יותר בולט', 'Bolder')),
            scale('dir_modern', '', t('יותר קלאסי', 'More classic'), t('יותר מודרני', 'More modern'))
          ] },
        { title: t('הטקסטים והטלפון', 'Text and phone'),
          qs: [
            { id: 'texts_ok', type: 'radio', label: t('הטקסטים', 'The text'), options: [TXT_OK, t('צריך תיקונים', 'Needs corrections'), t('חסר תוכן', 'Something\'s missing')] },
            { id: 'texts_fix', type: 'textarea', label: t('מה לתקן או להוסיף?', 'What should be corrected or added?'), hint: t('אפשר להעתיק משפט, ולכתוב איך הוא צריך להיות. או עמוד, שירות, מידע או כפתור שחסרים.', 'You can copy a sentence and write how it should read. Or a page, service, information or button that\'s missing.'), show: { id: 'texts_ok', notIn: [TXT_OK] } },
            { id: 'missing', retired: true, type: 'textarea', label: t('משהו חסר באתר?', 'Is anything missing from the site?') },
            { id: 'mobile', type: 'radio', label: t('בדקתם בטלפון?', 'Did you check on your phone?'), options: [t('כן, והכול נוח', 'Yes, it all works'), MOB_BAD, t('עוד לא', 'Not yet')] },
            { id: 'mobile_note', type: 'textarea', label: t('מה לא נוח בטלפון?', 'What isn\'t comfortable on the phone?'), show: { id: 'mobile', in: [MOB_BAD] } },
            { id: 'checked', type: 'checks', label: t('מה בדקתם?', 'What did you check?'), hint: t('כדאי לעבור על הכול לפני שהאתר עולה. מה שעוד לא בדקתם, אפשר לבדוק עכשיו.', 'Worth going through all of it before the site goes live. Whatever you haven\'t checked yet, you can check now.'), options: [t('כל העמודים בטלפון', 'Every page on a phone'), t('כל העמודים במחשב', 'Every page on a computer'), t('שלחתי פנייה לניסיון בטופס', 'I sent a test inquiry through the form'), t('לחצתי על כפתורי הטלפון והוואטסאפ', 'I tapped the phone and WhatsApp buttons'), t('המחירים ופרטי הקשר מדויקים', 'Prices and contact details are accurate'), t('ביצעתי הזמנה לניסיון (בחנות)', 'I placed a test order (stores)')], show: { id: 'stage', in: [ST.launch] } }
          ] },
        { title: t('צילומי מסך וקבצים', 'Screenshots and files'), intro: t('הכי מהיר: צילום מסך עם סימון. בטלפון: מצלמים מסך, לוחצים על עריכה, ומסמנים בעיגול או בחץ. כל קובץ עד 60 MB. קבצים לא נשמרים אם סוגרים את הדף, אז כדאי לצרף אותם כשמוכנים לשלוח.', 'Quickest: a screenshot with markings. On a phone: take a screenshot, tap edit, and circle or arrow the spot. Up to 60 MB per file. Files aren\'t kept if you close the page, so attach them when you\'re ready to send.'),
          qs: [
            { id: 'shots', type: 'file', max: 20, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.pdf', label: t('צילומי מסך עם הערות', 'Screenshots with notes'), hint: t('לא חובה. עד 20 צילומים.', 'Optional. Up to 20 screenshots.') },
            { id: 'shots_note', type: 'textarea', label: t('מה לראות בכל צילום?', 'What should I see in each screenshot?'), hint: t('שורה לכל צילום, לפי הסדר. למשל: "1. להגדיל את הכפתור".', 'One line per screenshot, in order. For example: "1. Make the button bigger".'), show: { id: 'shots', filled: true } },
            { id: 'photo_files', type: 'file', max: 30, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif', label: t('תמונות להוספה או להחלפה באתר', 'Photos to add or replace on the site'), hint: t('כתבו בשם הקובץ, או בהערות בסוף, איפה כל תמונה צריכה להיות.', 'Say in the file name, or in the notes at the end, where each photo should go.'), show: { any: [{ id: 'stage', in: [ST.round, ST.launch] }, { id: 'images', in: [OWN] }] } },
            { id: 'more_files', type: 'file', max: 12, accept: '.pdf,.doc,.docx,.txt,.rtf,.odt,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.svg,.ai,.eps', label: t('קבצים נוספים', 'Other files'), hint: t('טקסטים מעודכנים, מחירון, לוגו או מסמכים. לא חובה.', 'Updated text, a price list, a logo or documents. Optional.') },
            { id: 'assets_link', type: 'url', label: t('קישור לתיקייה עם קבצים גדולים', 'A link to a folder with large files'), hint: t('Google Drive, Dropbox או WeTransfer. לא חובה.', 'Google Drive, Dropbox or WeTransfer. Optional.') }
          ] },
        { title: t('לסיום', 'To finish'),
          qs: [
            { id: 'top3', type: 'textarea', rows: 5, label: t('מה הכי חשוב לשנות, לפי הסדר?', 'What matters most to change, in order?'), hint: t('שורה לכל שינוי, החשוב ראשון: באיזה עמוד, ומה לשנות. הכי עוזר: "את X במקום Y". למשל: "את הכותרת מעיצוב 2, בצבעים של עיצוב 1".', 'One line per change, most important first: which page, and what to change. Most helpful: "X instead of Y". For example: "the headline from design 2, in the colors of design 1".') },
            { id: 'call', type: 'radio', label: t('לעבור יחד על המשוב?', 'Go over the feedback together?'), options: [t('אשמח לשיחה קצרה', 'I\'d like a short call'), t('אפשר להמשיך בלי שיחה', 'Go ahead without a call')] },
            { id: 'ready', type: 'checks', label: t('מוכנים להתקדם?', 'Ready to move on?'), options: [t('אני מאשר/ת להתקדם עם הכיוון שבחרתי. אחרי זה משלמים 40% ומתחילים לבנות.', 'I approve moving forward with the direction I chose. Next, the 40% payment, and the build begins.')], show: [pick, { id: 'choice', notIn: [NONE] }] },
            { id: 'launch_ok', type: 'checks', label: t('מאשרים לעלות לאוויר?', 'Ready to go live?'), options: [t('אחרי התיקונים שכתבתי, אני מאשר/ת להעלות את האתר לאוויר. אחרי זה מגיע התשלום האחרון.', 'Once the fixes I listed are done, I approve putting the site live. Next comes the final payment.')], show: { id: 'stage', in: [ST.launch] } },
            { id: 'extra', type: 'textarea', label: t('משהו נוסף?', 'Anything else?') }
          ] }
      ]
    };
  },

  /* לקוחות קיימים: שליחת חומרים לאתר שבבנייה, שינוי, עמוד או יכולת חדשה, או תקלה. בלי לחזור על שאלון האפיון */
  request: (t) => {
    const K = { mat: t('לשלוח חומרים לאתר שבבנייה', 'Send materials for a site in progress'), change: t('לשנות או לעדכן משהו באתר', 'Change or update something on the site'), add: t('להוסיף עמוד או יכולת', 'Add a page or a feature'), bug: t('משהו לא עובד באתר', 'Something isn\'t working on the site') };
    const live = { id: 'kind', in: [K.change, K.add, K.bug] };
    const M = { logo: t('לוגו', 'Logo'), access: t('פרטי גישה לדומיין, לאתר או לרשתות', 'Access to the domain, site or social accounts'), legal: t('פרטים לתקנון ולהצהרת הנגישות', 'Details for the terms and accessibility pages') };
    return {
      title: t('בקשה מלקוח', 'Client request'),
      done: t('תודה! הבקשה הגיעה אליי, ואחזור אליכם תוך יום עבודה. משהו דחוף? אפשר גם להתקשר ל־054-854-0700.', 'Thank you! Your request reached me, and I\'ll get back to you within one business day. Something urgent? You can also call 054-854-0700.'),
      steps: [
        { title: t('מה צריך', 'What you need'), intro: t('כ־3 דקות. בקשה אחת או כמה, הכול באותו טופס.', 'About 3 minutes. One request or several, all in the same form.'),
          qs: [
            { id: 'kind', type: 'radio', required: true, label: t('במה מדובר?', 'What is it about?'), options: [K.mat, K.change, K.add, K.bug] },
            { id: 'site_url', type: 'url', label: t('כתובת האתר', 'The site\'s address'), show: live },
            { id: 'urgency', type: 'radio', label: t('כמה דחוף?', 'How urgent is it?'), options: [t('דחוף, עוד היום', 'Urgent, today'), t('השבוע', 'This week'), t('אין לחץ', 'No rush')], show: live }
          ] },
        { title: t('החומרים', 'The materials'), show: { id: 'kind', in: [K.mat] },
          qs: [
            { id: 'mat_what', type: 'checks', label: t('מה אתם שולחים?', 'What are you sending?'), other: true, options: [t('טקסטים', 'Text'), t('תמונות', 'Photos'), M.logo, t('מחירון, תפריט או קטלוג', 'A price list, menu or catalog'), t('רשימת מוצרים', 'A product list'), M.access, M.legal] },
            { id: 'access_note', type: 'textarea', label: t('איפה רשומים הדומיין, האתר והרשתות, ומי מנהל אותם?', 'Where are the domain, site and social accounts registered, and who manages them?'), hint: t('בלי סיסמאות כאן, בבקשה. אשלח לכם הוראות איך להוסיף אותי כמשתמש, או שנעשה את זה יחד בטלפון.', 'Please don\'t write passwords here. I\'ll send you instructions for adding me as a user, or we\'ll do it together by phone.'), show: { id: 'mat_what', in: [M.access] } },
            { id: 'legal', type: 'textarea', label: t('השם הרשום של העסק, מספר עוסק או ח״פ, ואיש קשר לפניות נגישות', 'The registered business name, business or company number, and a contact for accessibility requests'), hint: t('לתקנון, למדיניות הפרטיות ולהצהרת הנגישות באתר. איש הקשר יכול להיות אתם.', 'For the site\'s terms, privacy policy and accessibility statement. The contact can be you.'), show: { id: 'mat_what', in: [M.legal] } },
            { id: 'mat_note', type: 'textarea', label: t('הערות לחומרים', 'Notes on the materials'), hint: t('איפה כל דבר צריך להופיע, ומה עוד חסר ויגיע בהמשך.', 'Where each thing should go, and what\'s still missing and will come later.') }
          ] },
        { title: t('הבקשה', 'The request'), show: live,
          qs: [
            { id: 'where', type: 'text', label: t('באיזה עמוד?', 'On which page?'), hint: t('הדביקו קישור לעמוד, או תארו במילים.', 'Paste a link to the page, or describe it.') },
            { id: 'change_what', type: 'textarea', rows: 5, label: t('מה לשנות או להוסיף, בדיוק?', 'What exactly should change or be added?'), hint: t('שורה לכל בקשה. בטקסט: מה כתוב עכשיו, ומה צריך להיות כתוב.', 'One line per request. For text: what it says now, and what it should say.'), show: { id: 'kind', in: [K.change, K.add] } },
            { id: 'bug_what', type: 'textarea', rows: 4, label: t('מה קורה, ומה היה אמור לקרות?', 'What happens, and what should happen?'), hint: t('למשל: "לוחצים על שליחה בטופס, ולא קורה כלום".', 'For example: "I press send on the form, and nothing happens".'), show: { id: 'kind', in: [K.bug] } },
            { id: 'bug_device', type: 'checks', label: t('איפה זה קורה?', 'Where does it happen?'), options: [t('בטלפון', 'On a phone'), t('במחשב', 'On a computer'), t('לא בדקתי', 'I didn\'t check')], show: { id: 'kind', in: [K.bug] } }
          ] },
        { title: t('קבצים', 'Files'), intro: t('צילום מסך עם סימון חוסך הרבה הסברים. כל קובץ עד 60 MB. קבצים לא נשמרים אם סוגרים את הדף, אז כדאי לצרף אותם כשמוכנים לשלוח.', 'A screenshot with markings saves a lot of explaining. Up to 60 MB per file. Files aren\'t kept if you close the page, so attach them when you\'re ready to send.'),
          qs: [
            { id: 'shots', type: 'file', max: 20, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.pdf', label: t('צילומי מסך', 'Screenshots'), hint: t('בטלפון: מצלמים מסך, לוחצים על עריכה, ומסמנים בעיגול או בחץ.', 'On a phone: take a screenshot, tap edit, and circle or arrow the spot.'), show: live },
            { id: 'logo_file', type: 'file', max: 6, accept: '.svg,.ai,.eps,.pdf,.png,.jpg,.jpeg,.webp,.gif', label: t('הלוגו', 'The logo'), hint: t('הקובץ הכי איכותי שיש: SVG, AI, PDF או PNG.', 'The best-quality file you have: SVG, AI, PDF or PNG.'), show: [{ id: 'kind', in: [K.mat] }, { id: 'mat_what', in: [M.logo] }] },
            { id: 'photo_files', type: 'file', max: 50, resize: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif,.gif', label: t('תמונות', 'Photos'), hint: t('אני מקטין אותן אוטומטית כדי שהשליחה תהיה מהירה.', 'They\'re shrunk automatically so sending is quick.'), show: { id: 'kind', notIn: [K.bug] } },
            { id: 'more_files', type: 'file', max: 12, accept: '.pdf,.doc,.docx,.txt,.rtf,.odt,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.svg,.ai,.eps', label: t('קבצים: טקסטים, מחירון, רשימת מוצרים או מסמכים', 'Files: text, a price list, a product list or documents'), hint: t('Word, PDF או Excel.', 'Word, PDF or Excel.'), show: { id: 'kind', notIn: [K.bug] } },
            { id: 'assets_link', type: 'url', label: t('קישור לתיקייה עם קבצים גדולים', 'A link to a folder with large files'), hint: t('Google Drive, Dropbox או WeTransfer. לא חובה.', 'Google Drive, Dropbox or WeTransfer. Optional.'), show: { id: 'kind', notIn: [K.bug] } }
          ] },
        { title: t('הפרטים שלכם', 'Your details'),
          qs: [
            { id: 'name', type: 'text', label: t('שם', 'Name'), required: true, auto: 'name' },
            { id: 'email', type: 'email', label: t('מייל', 'Email'), required: true, auto: 'email' },
            { id: 'phone', type: 'tel', label: t('טלפון', 'Phone'), hint: t('לא חובה, אבל בבקשה דחופה עוזר', 'Optional, but helpful for urgent requests'), auto: 'tel' },
            { id: 'business', type: 'text', label: t('שם העסק', 'Business name'), auto: 'organization' }
          ] }
      ]
    };
  }
};
