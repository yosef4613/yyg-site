/* כתובת · תיווך נדל״ן בעמק (עסק לדוגמה): המנוע המשותף לשלושת העיצובים, לגרסה הסופית ולמסך הניהול.
   הנכסים, הפניות וההרשמות להתראות כתובים כאן כברירת מחדל. מה שמשנים במסך הניהול לדוגמה (/demo/realestate/admin/) נשמר רק בדפדפן הזה,
   כדי שכל אחד יוכל לנסות בלי לקלקל לאחרים. באתר אמיתי הכול נשמר בשרת, והפניות מגיעות למתווך במייל ובוואטסאפ.
   הכול נכתב עם textContent ובניית אלמנטים, בלי innerHTML, כך שאפשר לכתוב כל דבר במסך הניהול בלי לשבור את העמוד.

   מפתח בדפדפן: ktovet-realestate-v1  { v, notice, props: [...], requests: [...], alerts: [...], next }

   ---------- רשת נכסים ----------
     data-re-grid              הרשת. בתוכה <template data-re-card> עם כרטיס משלכם. בלי תבנית נבנה כרטיס פשוט (article.re-card).
       data-status="open"      open (ברירת מחדל: זמינים בלבד) · closed (נמכרו והושכרו) · all
       data-featured           רק נכסים מומלצים
       data-deal="sale"        sale · rent (בלי: לפי טופס הסינון, אם הרשת מחוברת אליו)
       data-limit="3"          עד כמה נכסים
       data-filtered           הרשת מסוננת לפי form[data-re-filter] (הראשון בעמוד, או data-form="#id")
       data-sizes="..."        sizes לתמונות (ברירת מחדל: (max-width: 700px) 100vw, 420px)
     [data-re-empty] בתוך הרשת (או data-empty="#id") מוצג רק כשאין תוצאות. הרשת מקבלת data-count.
   שדות בתבנית (data-f="..."), גם בכרטיס וגם בחלון הנכס (שם: data-p="..."):
     title, price ("1,690,000 ₪" / "4,900 ₪"), per ("לחודש" בשכירות, אחרת ריק), deal ("למכירה" / "להשכרה"), type ("דירה" / "בית פרטי" / "נכס מסחרי"),
     kind ("דירת 4 חדרים" וכו׳), area (שם האזור), rooms ("4 חדרים"), roomsN ("4"), sqm ("104 מ״ר"), sqmN ("104"), floor ("קומה 5 מתוך 8" / "קרקע"),
     floorN ("5" / "קרקע"), floorOf ("מתוך 8"), parking, balcony, mamad, elevator, entry ("כניסה: גמיש"), entryV ("גמיש"), desc, badge (מוסתר כשאין),
     status ("נמכר" / "הושכר", מוסתר כשזמין), id ("נכס 101"), img (על <img>: src, srcset, sizes, alt, width, height, loading)
     data-f="chips" על <ul>: נבנים <li> עם המאפיינים (חניה, מרפסת, ממ״ד, מעלית). שורש הכרטיס מקבל data-prop, data-deal, data-type,
     ו־class: is-sale / is-rent, is-closed, is-featured. כל [data-re-open] בכרטיס מקבל את המזהה, ו־aria-label עם שם הנכס.
   ---------- סינון ----------
     form[data-re-filter]      שדות לפי name: deal (all|sale|rent), type (all|apartment|house|commercial), area (all|center|illit|moreh|valley),
                               rooms (0 = הכול, אחרת "לפחות"), min ו־max (טווח מחירים), sort (new|price-asc|price-desc|rooms|sqm).
                               select[name=min] ו־select[name=max] מתמלאים לבד לפי סוג העסקה (מכירה או שכירות). כל שינוי מעדכן את הרשת מיד.
     [data-re-count]           "נמצאו 7 נכסים" · "נמצא נכס אחד" · "לא נמצאו נכסים" (data-form לבחירת טופס)
     [data-re-show-btn]        כפתור "להציג 7 נכסים" (למשל בתחתית מגירת הסינון בטלפון)
     [data-re-reset]           מנקה את הסינון
     form[data-re-search]      חיפוש מהפתיחה: בשליחה הערכים עוברים לטופס הסינון, והעמוד גולל ל־data-scroll (ברירת מחדל #properties)
     [data-re-quick="area=illit&deal=sale"]   כפתור שמסנן וגולל (למשל בכרטיסי השכונות)
     [data-re-area-count="illit"] "4 נכסים" · [data-re-stat="open|sale|rent|closed|areas"] מספרים
   ---------- חלון הנכס ----------
     dialog[data-re-panel]     נפתח מ־[data-re-open="id"] או מכתובת #p-101. שדות data-p כמו בכרטיס, ועוד:
       [data-p-gallery]        התמונה הגדולה (<img>), [data-p-thumbs] רשימת תמונות קטנות (כפתורים), [data-p-prev] [data-p-next], [data-p-pos] ("2 / 5")
       [data-p-facts]          <dl>: כל הפרטים בשורות (חדרים, שטח, קומה, חניה, מרפסת, ממ״ד, מעלית, כניסה...)
       form[data-re-request]   פנייה על הנכס: name, phone, time (בוקר/צהריים/ערב/לא משנה), note. נשמרת לדוגמה ומופיעה במסך הניהול.
       [data-re-request-result] ההודעה אחרי השליחה (role="status")
       [data-re-mortgage]      הערכה גסה להחזר חודשי (רק בנכס למכירה): input[name=equity] (הון עצמי), select[name=years], input[name=rate] (ריבית שנתית %),
                               [data-m-out] ההחזר, [data-m-loan] סכום ההלוואה. מוסתר בשכירות.
       a[data-p-wa]            קישור לוואטסאפ עם הודעה מוכנה על הנכס (מוסתר כשהנכס כבר נמכר או הושכר)
       [data-re-close]         סגירה. Esc ולחיצה על הרקע סוגרים, והפוקוס חוזר לכפתור שפתח.
   ---------- עוד ----------
     [data-re-notice]          הודעה מהמשרד (מוסתרת כשאין). [data-re-notice-text] רק הטקסט
     [data-re-guide-open="first"] + dialog[data-re-guide]: מדריך מלא. בתוכו [data-g="title|lead|time"], [data-g-body] (נבנה), [data-g-note]
     form[data-re-contact]     טופס פנייה כללי (name, phone, need, message) + [data-re-contact-result]
     form[data-re-alerts]      הרשמה להתראות על נכסים חדשים (email, deal, area) + [data-re-alerts-result]
     [data-re-demo-reset]      מחזיר את הדוגמה למצב ההתחלה
   אירועים על document: 're:change' (detail.action), 're:open' (detail.id), 're:request' (detail.request)
   window.Ktovet: load, save, reset, DEFAULT, AREAS, TYPES, IMAGES, list, prop, add, update, remove, setStatus, toggle, requests, setRequest, alerts,
                  setNotice, format, priceText, filterState, applyFilter, openProp, closeProp, render, guides, mortgage */
(() => {
  'use strict';
  const KEY = 'ktovet-realestate-v1';
  const IMG = '/demo/realestate/img/';
  const AREAS = [
    { id: 'center', name: 'מרכז העיר' },
    { id: 'illit', name: 'עפולה עילית' },
    { id: 'moreh', name: 'גבעת המורה' },
    { id: 'valley', name: 'יישובי העמק' },
  ];
  const TYPES = [
    { id: 'apartment', name: 'דירה' },
    { id: 'house', name: 'בית פרטי' },
    { id: 'commercial', name: 'נכס מסחרי' },
  ];
  /* ההדמיות שאפשר לבחור לנכס (במסך הניהול) */
  const IMAGES = {
    living: 'סלון בהיר עם ספה בהירה, שולחן קפה עגול ודלת הזזה גדולה למרפסת, ובחוץ נוף פתוח לשדות העמק',
    kitchen: 'מטבח פתוח עם אי מעץ אלון, שלושה כיסאות בר ומנורות תלייה שחורות, ודלת הזזה לחצר',
    bedroom: 'חדר שינה עם מיטה זוגית מרופדת, שתי שידות עם מנורות, וחלון גדול עם וילונות פשתן',
    balcony: 'מרפסת שמש עם פרגולת עץ, ספת חוץ ומעקה זכוכית, ונוף לשדות ולגבעות',
    house: 'בית פרטי בן שתי קומות בטיח לבן וחיפוי אבן, עם פרגולה, דשא, עץ זית וגדר אבן נמוכה',
    building: 'בניין מגורים בן תשע קומות בחיפוי אבן בהירה, עם מרפסות וזכוכית, ועצים ברחוב',
    shop: 'חנות ריקה ומוארת להשכרה, עם חזית זכוכית לרחוב, רצפה בהירה ומסילות תאורה',
    office: 'משרד עם שולחן עבודה מעץ, שני כיסאות מולו, מדפים על קיר ירוק זית וחלון',
    bath: 'חדר רחצה עם ארון כיור צף מעץ, מראה עגולה ומקלחון זכוכית',
    kids: 'חדר ילדים עם מיטת יחיד, שולחן כתיבה, מדפים ושטיח רך',
  };
  const p = (o) => Object.assign({ status: 'open', featured: false, hidden: false, parking: 0, balcony: 0, garden: 0, plot: 0, mamad: false, elevator: false, entry: 'גמיש', floors: 0, imgs: [] }, o);
  const DEFAULT = {
    v: 1,
    notice: '',
    next: 114,
    props: [
      p({ id: '101', title: 'דירת 4 חדרים עם מרפסת שמש', deal: 'sale', type: 'apartment', area: 'illit', price: 1690000, rooms: 4, sqm: 104, floor: 5, floors: 8, parking: 1, balcony: 12, mamad: true, elevator: true, entry: 'גמיש', featured: true, added: '2026-11-24',
        desc: 'דירה מוארת בבניין עם מעלית. הסלון יוצא למרפסת שמש עם נוף פתוח לשדות. מטבח עם אי, שלושה חדרי שינה (אחד מהם ממ״ד) ושני חדרי רחצה. חניה בטאבו ומחסן.', imgs: ['living', 'kitchen', 'bedroom', 'balcony', 'building'] }),
      p({ id: '102', title: 'פנטהאוז 5 חדרים עם מרפסת גג', deal: 'sale', type: 'apartment', area: 'moreh', price: 2590000, rooms: 5, sqm: 142, floor: 9, floors: 9, parking: 2, balcony: 60, mamad: true, elevator: true, entry: 'מיידית', featured: true, added: '2026-11-18',
        desc: 'קומה אחרונה עם מרפסת גג גדולה ופרגולה. סלון ומטבח פתוחים, ארבעה חדרי שינה, יחידת הורים וחדר כביסה. שתי חניות צמודות.', imgs: ['balcony', 'living', 'kitchen', 'bedroom', 'bath'] }),
      p({ id: '103', title: 'בית פרטי עם גינה', deal: 'sale', type: 'house', area: 'valley', price: 3350000, rooms: 6, sqm: 195, floor: 0, floors: 2, plot: 500, parking: 2, balcony: 24, mamad: true, entry: 'גמיש', featured: true, added: '2026-11-10',
        desc: 'בית בן שתי קומות על מגרש של חצי דונם, במושב חמש דקות נסיעה מעפולה. סלון גדול שיוצא לפרגולה ולדשא, מטבח עם אי, חמישה חדרי שינה ומרפסת גג.', imgs: ['house', 'living', 'kitchen', 'kids', 'bedroom'] }),
      p({ id: '104', title: 'דירת 3 חדרים משופצת', deal: 'sale', type: 'apartment', area: 'center', price: 1080000, rooms: 3, sqm: 74, floor: 2, floors: 4, parking: 0, balcony: 6, entry: 'מיידית', added: '2026-11-21',
        desc: 'דירה ששופצה מהיסוד, הליכה קצרה מכל מה שצריך. מטבח חדש, שני חדרי שינה, מרפסת שירות ומזגנים בכל החדרים. קומה שנייה בלי מעלית.', imgs: ['kitchen', 'bedroom', 'bath'] }),
      p({ id: '105', title: 'דירת 4 חדרים להשכרה', deal: 'rent', type: 'apartment', area: 'illit', price: 4900, rooms: 4, sqm: 98, floor: 3, floors: 6, parking: 1, balcony: 10, mamad: true, elevator: true, entry: '1.2.2027', added: '2026-11-26',
        desc: 'דירה שמורה ומאווררת, מתאימה למשפחה. שלושה חדרי שינה, ממ״ד, שני חדרי רחצה ומרפסת שמש. חניה ומעלית. אפשר לחוזה לשנה עם אופציה.', imgs: ['living', 'bedroom', 'kids', 'bath', 'building'] }),
      p({ id: '106', title: 'דירת גן 5 חדרים', deal: 'sale', type: 'apartment', area: 'moreh', price: 2190000, rooms: 5, sqm: 128, floor: 0, floors: 6, garden: 80, parking: 2, mamad: true, elevator: true, entry: 'גמיש', added: '2026-11-05',
        desc: 'דירת גן עם גינה פרטית של 80 מ״ר שיוצאים אליה מהסלון. מטבח גדול, ארבעה חדרי שינה ויחידת הורים. כניסה נפרדת מהגינה.', imgs: ['kitchen', 'living', 'kids', 'bedroom', 'bath'] }),
      p({ id: '107', title: 'דירת 2.5 חדרים לזוג', deal: 'rent', type: 'apartment', area: 'center', price: 3200, rooms: 2.5, sqm: 58, floor: 1, floors: 3, balcony: 4, entry: 'מיידית', added: '2026-11-25',
        desc: 'דירה קטנה ונוחה במרכז, קרובה לתחבורה ציבורית. חדר שינה, חדר עבודה קטן, מטבח פתוח ומרפסת קטנה. מתאימה לזוג או לסטודנט.', imgs: ['bedroom', 'kitchen', 'bath'] }),
      p({ id: '108', title: 'חנות עם חזית לרחוב', deal: 'rent', type: 'commercial', area: 'center', price: 7500, rooms: 0, sqm: 85, floor: 0, floors: 4, entry: 'מיידית', added: '2026-11-15',
        desc: 'חנות בקומת הקרקע עם חזית זכוכית לרחוב ראשי. חלל פתוח וגבוה, שירותים ומטבחון. מתאימה לחנות, לקליניקה או למשרד שירות.', imgs: ['shop'] }),
      p({ id: '109', title: 'משרד 4 חדרים עם חניה', deal: 'rent', type: 'commercial', area: 'center', price: 5200, rooms: 4, sqm: 95, floor: 2, floors: 4, parking: 2, elevator: true, entry: 'גמיש', added: '2026-11-12',
        desc: 'משרד מחולק בבניין משרדים: שלושה חדרים, חדר ישיבות, מטבחון ושירותים. שתי חניות בבניין. מתאים לרואה חשבון, לעורך דין או לחברה קטנה.', imgs: ['office'] }),
      p({ id: '110', title: 'בית חד־קומתי עם חצר', deal: 'sale', type: 'house', area: 'illit', price: 2650000, rooms: 5, sqm: 160, floor: 0, floors: 1, plot: 380, parking: 2, mamad: true, status: 'sold', added: '2026-10-08',
        desc: 'בית בקומה אחת עם חצר מסביב, ממ״ד וחניה לשני רכבים.', imgs: ['house', 'living'] }),
      p({ id: '111', title: 'דירת 5 חדרים עם נוף', deal: 'sale', type: 'apartment', area: 'illit', price: 1950000, rooms: 5, sqm: 125, floor: 7, floors: 9, parking: 2, balcony: 14, mamad: true, elevator: true, status: 'sold', added: '2026-09-22',
        desc: 'דירה גבוהה עם מרפסת לנוף, ממ״ד ושתי חניות.', imgs: ['building', 'living'] }),
      p({ id: '112', title: 'קוטג׳ 5 חדרים להשכרה', deal: 'rent', type: 'house', area: 'valley', price: 6800, rooms: 5, sqm: 150, floor: 0, floors: 2, plot: 300, parking: 2, mamad: true, status: 'rented', added: '2026-10-19',
        desc: 'קוטג׳ בשתי קומות עם חצר, במושב בעמק.', imgs: ['house', 'kitchen', 'kids'] }),
      p({ id: '113', title: 'דירת 3 חדרים, בקרוב', deal: 'sale', type: 'apartment', area: 'moreh', price: 1390000, rooms: 3, sqm: 82, floor: 4, floors: 8, parking: 1, balcony: 8, mamad: true, elevator: true, hidden: true, added: '2026-11-28',
        desc: 'דירה חדשה שתיכנס לאתר אחרי הצילומים.', imgs: ['bedroom', 'bath'] }),
    ],
    requests: [
      { id: 'q3', prop: '101', name: 'משפחת ביטון', phone: '050-0000000', time: 'ערב', note: 'אפשר לראות ביום חמישי?', date: '2026-11-30T18:40', state: 'new', source: 'site' },
      { id: 'q2', prop: '105', name: 'רון ומיכל', phone: '050-0000000', time: 'בוקר', note: '', date: '2026-11-29T09:15', state: 'new', source: 'site' },
      { id: 'q1', prop: '', need: 'למכור', name: 'א. לוי', phone: '050-0000000', time: 'לא משנה', note: 'רוצים להעריך דירת 4 חדרים בעפולה עילית', date: '2026-11-27T12:05', state: 'done', source: 'contact' },
    ],
    alerts: [],
  };
  /* המדריכים במדור התוכן: כללי בלבד, בלי ייעוץ משפטי או מיסוי */
  const GUIDES = {
    first: {
      title: 'קונים דירה ראשונה: 6 דברים לבדוק לפני שמתחילים', time: '3 דקות קריאה',
      lead: 'דירה ראשונה היא החלטה גדולה. הרשימה הזו עוזרת לעשות סדר עוד לפני הסיור הראשון.',
      points: [
        ['מתחילים מהתקציב', 'כמה הון עצמי יש לכם, וכמה החזר חודשי נוח לכם. כדאי לשבת עם יועץ משכנתאות או עם הבנק עוד לפני שמחפשים, כדי לדעת על איזה מחיר מסתכלים.'],
        ['מבקרים בשעות שונות', 'בבוקר, בערב ובסוף השבוע. כך שומעים את הרחוב, רואים איך האור נכנס לדירה, ומבינים אם יש מקום לחנות.'],
        ['שואלים על הבניין', 'ועד בית, תיקונים שמתוכננים, מעלית, חניה ומחסן. דירה טובה בבניין מוזנח יכולה לעלות יותר בהמשך.'],
        ['בודקים את מצב הדירה', 'רטיבות, סדקים, חשמל ואינסטלציה. אם משהו לא ברור, אפשר להזמין בדק בית לפני שמחליטים.'],
        ['בודקים את הנכס ברישום', 'עורך דין בודק מי הבעלים של הנכס, ואם רשומים עליו משכנתא, עיקול או הערה אחרת.'],
        ['לא חותמים לפני עורך דין', 'גם לא על זיכרון דברים. כל מסמך עובר קודם אצל עורך הדין שלכם.'],
      ],
    },
    rent: {
      title: 'לפני שחותמים על שכירות: מה לבדוק בדירה ובחוזה', time: '2 דקות קריאה',
      lead: 'כמה דקות של בדיקה לפני החתימה חוסכות הרבה אי נעימויות בהמשך.',
      points: [
        ['עוברים על הדירה יחד עם הבעלים', 'מזגנים, דוד, ברזים, תריסים וחלונות. מצלמים את המצב לפני הכניסה, ושומרים את התמונות.'],
        ['קוראים את החוזה עד הסוף', 'תקופת השכירות, אופציה להארכה, מי מתקן מה, ומה קורה אם צריך לצאת מוקדם.'],
        ['שואלים על כל התשלומים', 'ועד בית, ארנונה, מים וחשמל, כדי לדעת כמה הדירה עולה באמת בכל חודש.'],
        ['מבררים אילו ביטחונות מבקשים', 'ערבות, צ׳ק ביטחון או ערבים, ומתי ואיך מחזירים אותם בסוף השכירות.'],
        ['בודקים מה כלול', 'חניה, מחסן, מעלית ומכשירי חשמל. ואם יש לכם חיית מחמד, שואלים מראש.'],
      ],
    },
    sell: {
      title: 'מוכרים דירה? איך להכין אותה לסיורים', time: '2 דקות קריאה',
      lead: 'הרושם הראשון נוצר בתמונות ובסיור. כמה צעדים פשוטים עוזרים לדירה להיראות במיטבה.',
      points: [
        ['מפנים ומסדרים', 'פחות חפצים ויותר אור. דירה מסודרת נראית גדולה יותר, גם בתמונות וגם בסיור.'],
        ['מתקנים את הדברים הקטנים', 'ברז מטפטף, ידית רופפת או צבע מתקלף. תיקון קטן חוסך שאלות מיותרות.'],
        ['מכינים את המסמכים מראש', 'מסמכי הבעלות והתוכנית של הדירה, כדי שעורך הדין יוכל להתחיל מהר כשיש קונה.'],
        ['קובעים מחיר נכון מההתחלה', 'לפי עסקאות דומות שנסגרו לאחרונה באזור, ולא לפי מחירי הפרסום של דירות אחרות.'],
        ['גמישים בשעות הסיורים', 'ככל שיש יותר שעות פנויות, יותר קונים מגיעים לראות.'],
      ],
    },
  };
  const GUIDE_NOTE = 'המידע כאן כללי בלבד, ולא מחליף ייעוץ של עורך דין, יועץ משכנתאות או רואה חשבון.';

  /* ---------- שמירה ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } };
  function load() {
    const d = read();
    if (d && d.v === 1 && Array.isArray(d.props)) {
      if (!Array.isArray(d.requests)) d.requests = [];
      if (!Array.isArray(d.alerts)) d.alerts = [];
      if (typeof d.notice !== 'string') d.notice = '';
      if (!Number.isFinite(d.next)) d.next = DEFAULT.next;
      d.props = d.props.map((x) => p(x));
      return d;
    }
    return clone(DEFAULT);
  }
  const save = (d, action = 'save') => { const ok = write(Object.assign({}, d, { v: 1, updated: Date.now() })); render(); emit('re:change', { action }); return ok; };
  const reset = () => { try { localStorage.removeItem(KEY); } catch (e) { /* */ } render(); emit('re:change', { action: 'reset' }); };
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));

  /* ---------- עזרים ---------- */
  const NF = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 });
  const format = (n) => `${NF.format(Math.round(Number(n) || 0))} ₪`;
  const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const all = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const areaName = (id) => (AREAS.find((a) => a.id === id) || { name: '' }).name;
  const typeName = (id) => (TYPES.find((t) => t.id === id) || { name: '' }).name;
  const isUrl = (s) => /^(data:|blob:|https?:|\/)/.test(String(s || ''));
  const imgSrc = (k, w = 960) => (isUrl(k) ? k : `${IMG}${k}-${w}.webp`);
  const imgSet = (k) => (isUrl(k) ? '' : `${IMG}${k}-560.webp 560w, ${IMG}${k}-960.webp 960w`);
  const imgAlt = (k) => IMAGES[k] || '';
  const roomsText = (r) => (r === 1 ? 'חדר אחד' : `${String(r).replace('.5', '.5')} חדרים`);
  function priceText(x) { return format(x.price); }
  function perText(x) { return x.deal === 'rent' ? 'לחודש' : ''; }
  function kindText(x) {
    if (x.type === 'commercial') return x.rooms ? `נכס מסחרי, ${roomsText(x.rooms)}` : 'נכס מסחרי, חלל פתוח';
    if (x.type === 'house') return `בית פרטי, ${roomsText(x.rooms)}`;
    return `דירת ${roomsText(x.rooms)}`;
  }
  function floorText(x) {
    if (x.type === 'house') return x.floors > 1 ? `${x.floors} קומות` : 'קומה אחת';
    if (!x.floor) return x.floors ? `קרקע, מתוך ${x.floors}` : 'קומת קרקע';
    return x.floors ? `קומה ${x.floor} מתוך ${x.floors}` : `קומה ${x.floor}`;
  }
  const floorN = (x) => (x.type === 'house' ? String(x.floors || 1) : (x.floor ? String(x.floor) : 'קרקע'));
  const floorOf = (x) => (x.type === 'house' ? (x.floors > 1 ? 'קומות' : 'קומה') : (x.floors ? `מתוך ${x.floors}` : ''));
  const floorLabel = (x) => (x.type === 'house' ? 'קומות' : 'קומה');
  const parkingText = (x) => (x.parking >= 2 ? `${x.parking} חניות` : x.parking === 1 ? 'חניה' : 'בלי חניה');
  const balconyText = (x) => (x.garden ? `גינה ${x.garden} מ״ר` : x.balcony >= 30 ? `מרפסת גג ${x.balcony} מ״ר` : x.balcony ? `מרפסת ${x.balcony} מ״ר` : 'בלי מרפסת');
  const statusText = (x) => (x.status === 'sold' ? 'נמכר' : x.status === 'rented' ? 'הושכר' : '');
  const fresh = (x) => { const d = Date.parse(x.added || ''); return Number.isFinite(d) && Date.now() - d < 9 * 864e5; };
  const badgeText = (x) => (x.status !== 'open' ? '' : x.featured ? 'מומלץ' : fresh(x) ? 'חדש באתר' : '');
  function chips(x) {
    const c = [];
    if (x.parking) c.push(parkingText(x));
    if (x.garden || x.balcony) c.push(balconyText(x));
    if (x.plot) c.push(`מגרש ${NF.format(x.plot)} מ״ר`);
    if (x.mamad) c.push('ממ״ד');
    if (x.elevator) c.push('מעלית');
    return c;
  }
  function facts(x) {
    const f = [];
    if (x.rooms) f.push(['חדרים', String(x.rooms)]);
    f.push(['שטח', `${NF.format(x.sqm)} מ״ר`]);
    f.push([floorLabel(x), floorText(x)]);
    if (x.plot) f.push(['מגרש', `${NF.format(x.plot)} מ״ר`]);
    if (x.garden) f.push(['גינה', `${x.garden} מ״ר`]);
    else if (x.type !== 'commercial' || x.balcony) f.push(['מרפסת', x.balcony ? `${x.balcony} מ״ר` : 'אין']);
    f.push(['חניה', x.parking ? (x.parking > 1 ? `${x.parking} חניות` : 'חניה אחת') : 'אין']);
    if (x.type !== 'commercial') f.push(['ממ״ד', x.mamad ? 'יש' : 'אין']);
    if (x.type !== 'house') f.push(['מעלית', x.elevator ? 'יש' : 'אין']);
    f.push(['כניסה', x.entry || 'גמיש']);
    f.push(['אזור', areaName(x.area)]);
    return f;
  }
  const FIELDS = {
    id: (x) => `נכס ${x.id}`, title: (x) => x.title, price: priceText, per: perText, deal: (x) => (x.deal === 'rent' ? 'להשכרה' : 'למכירה'),
    type: (x) => typeName(x.type), kind: kindText, area: (x) => areaName(x.area), rooms: (x) => (x.rooms ? roomsText(x.rooms) : 'חלל פתוח'), roomsN: (x) => (x.rooms ? String(x.rooms) : 'פתוח'), roomsLabel: (x) => (x.rooms ? 'חדרים' : 'חלל'),
    sqm: (x) => `${NF.format(x.sqm)} מ״ר`, sqmN: (x) => NF.format(x.sqm), floor: floorText, floorN, floorOf, floorLabel,
    parking: parkingText, balcony: balconyText, mamad: (x) => (x.mamad ? 'ממ״ד' : 'בלי ממ״ד'), elevator: (x) => (x.elevator ? 'מעלית' : 'בלי מעלית'),
    entry: (x) => `כניסה: ${x.entry || 'גמיש'}`, entryV: (x) => x.entry || 'גמיש', desc: (x) => x.desc, badge: badgeText, status: statusText,
    imgs: (x) => (x.imgs.length > 1 ? `${x.imgs.length} תמונות` : ''),
  };
  function fill(root, x, attr, sizes) {
    all(`[${attr}]`, root).concat(root.hasAttribute && root.hasAttribute(attr) ? [root] : []).forEach((n) => {
      const k = n.getAttribute(attr);
      if (k === 'img') { setImg(n, x.imgs[0], sizes); return; }
      if (k === 'chips') { n.replaceChildren(...chips(x).map((c) => el('li', null, c))); n.hidden = !chips(x).length; return; }
      const f = FIELDS[k]; if (!f) return;
      const v = f(x); n.textContent = v;
      if (k === 'badge' || k === 'status' || k === 'per' || k === 'imgs') n.hidden = !v;
    });
  }
  function setImg(n, k, sizes, eager) {
    if (!k) { n.removeAttribute('src'); n.alt = ''; return; }
    n.src = imgSrc(k, 560); const ss = imgSet(k); if (ss) { n.srcset = ss; n.sizes = sizes || '(max-width: 700px) 100vw, 420px'; } else n.removeAttribute('srcset');
    n.alt = imgAlt(k); n.width = 960; n.height = 640; if (!eager && !n.hasAttribute('loading')) n.loading = 'lazy'; n.decoding = 'async';
  }

  /* ---------- סינון ---------- */
  const PRICES = {
    sale: [[0, 'כל המחירים'], [1200000, 'עד 1,200,000 ₪'], [1700000, 'עד 1,700,000 ₪'], [2200000, 'עד 2,200,000 ₪'], [3000000, 'עד 3,000,000 ₪']],
    rent: [[0, 'כל המחירים'], [3500, 'עד 3,500 ₪ לחודש'], [5000, 'עד 5,000 ₪ לחודש'], [7000, 'עד 7,000 ₪ לחודש']],
    all: [[0, 'כל המחירים']],
  };
  const MINS = {
    sale: [[0, 'מכל מחיר'], [1000000, 'מ־1,000,000 ₪'], [1500000, 'מ־1,500,000 ₪'], [2000000, 'מ־2,000,000 ₪'], [2500000, 'מ־2,500,000 ₪']],
    rent: [[0, 'מכל מחיר'], [3000, 'מ־3,000 ₪ לחודש'], [4000, 'מ־4,000 ₪ לחודש'], [5000, 'מ־5,000 ₪ לחודש']],
    all: [[0, 'מכל מחיר']],
  };
  const EMPTY = { deal: 'all', type: 'all', area: 'all', rooms: 0, min: 0, max: 0, sort: 'new' };
  const formOf = (n) => (n && n.dataset.form ? document.querySelector(n.dataset.form) : document.querySelector('form[data-re-filter]'));
  function readForm(f) {
    if (!f) return Object.assign({}, EMPTY);
    const fd = new FormData(f), g = (k, d) => (fd.has(k) ? fd.get(k) : d);
    return { deal: g('deal', 'all') || 'all', type: g('type', 'all') || 'all', area: g('area', 'all') || 'all', rooms: num(g('rooms', 0)), min: num(g('min', 0)), max: num(g('max', 0)), sort: g('sort', 'new') || 'new' };
  }
  function writeForm(f, st) {
    if (!f) return;
    for (const [k, v] of Object.entries(st)) {
      const inputs = all(`[name="${k}"]`, f);
      for (const i of inputs) { if (i.type === 'radio' || i.type === 'checkbox') i.checked = String(i.value) === String(v); else i.value = String(v); }
    }
    syncPrice(f, st);
  }
  function syncPrice(f, st = readForm(f)) {
    all('select[name="max"], select[name="min"]', f).forEach((s) => {
      const isMin = s.name === 'min', list = (isMin ? MINS : PRICES)[st.deal] || (isMin ? MINS : PRICES).all, cur = String(isMin ? st.min : st.max);
      if (s.dataset.deal !== st.deal) {
        s.replaceChildren(...list.map(([v, t]) => { const o = el('option', null, t); o.value = String(v); return o; }));
        s.dataset.deal = st.deal;
      }
      s.value = list.some(([v]) => String(v) === cur) ? cur : '0';
      s.disabled = st.deal === 'all';
      s.title = st.deal === 'all' ? 'בחרו קודם קנייה או שכירות' : '';
    });
  }
  function match(x, st) {
    if (st.deal !== 'all' && x.deal !== st.deal) return false;
    if (st.type !== 'all' && x.type !== st.type) return false;
    if (st.area !== 'all' && x.area !== st.area) return false;
    if (st.rooms && num(x.rooms) < st.rooms) return false;
    if (st.max && st.deal !== 'all' && x.price > st.max) return false;
    if (st.min && st.deal !== 'all' && x.price < st.min) return false;
    return true;
  }
  const SORTS = {
    new: (a, b) => String(b.added || '').localeCompare(String(a.added || '')),
    'price-asc': (a, b) => (a.deal === b.deal ? a.price - b.price : a.deal === 'rent' ? -1 : 1),
    'price-desc': (a, b) => (a.deal === b.deal ? b.price - a.price : a.deal === 'sale' ? -1 : 1),
    rooms: (a, b) => num(b.rooms) - num(a.rooms),
    sqm: (a, b) => b.sqm - a.sqm,
  };
  function list(opt = {}, d = load()) {
    let xs = d.props.filter((x) => !x.hidden);
    const status = opt.status || 'open';
    if (status === 'open') xs = xs.filter((x) => x.status === 'open');
    if (status === 'closed') xs = xs.filter((x) => x.status !== 'open');
    if (opt.featured) xs = xs.filter((x) => x.featured);
    if (opt.deal) xs = xs.filter((x) => x.deal === opt.deal);
    if (opt.ids) { const ids = String(opt.ids).split(',').map((s) => s.trim()); xs = ids.map((i) => xs.find((x) => x.id === i)).filter(Boolean); }
    if (opt.filter) xs = xs.filter((x) => match(x, opt.filter));
    const sort = (opt.filter && opt.filter.sort) || opt.sort || 'new';
    if (!opt.ids) xs.sort((a, b) => (SORTS[sort] || SORTS.new)(a, b) || Number(b.featured) - Number(a.featured));
    if (opt.limit) xs = xs.slice(0, num(opt.limit));
    return xs;
  }
  const prop = (id, d = load()) => d.props.find((x) => x.id === String(id)) || null;

  /* ---------- ציור ---------- */
  function card(tpl, x, sizes) {
    let root;
    if (tpl) root = tpl.content.firstElementChild.cloneNode(true);
    else {
      root = el('article', 're-card');
      const im = el('img'); im.setAttribute('data-f', 'img'); root.append(im);
      const h = el('h3'); h.setAttribute('data-f', 'title'); root.append(h);
      const pr = el('p'); pr.setAttribute('data-f', 'price'); root.append(pr);
      const b = el('button', null, 'לפרטים'); b.type = 'button'; b.setAttribute('data-re-open', ''); root.append(b);
    }
    fill(root, x, 'data-f', sizes);
    root.dataset.prop = x.id; root.dataset.deal = x.deal; root.dataset.type = x.type;
    root.classList.toggle('is-sale', x.deal === 'sale'); root.classList.toggle('is-rent', x.deal === 'rent');
    root.classList.toggle('is-closed', x.status !== 'open'); root.classList.toggle('is-featured', !!x.featured);
    all('[data-re-open]', root).concat(root.hasAttribute('data-re-open') ? [root] : []).forEach((b) => {
      b.setAttribute('data-re-open', x.id);
      if (b.tagName === 'A') b.href = `#p-${x.id}`;
      if (!b.getAttribute('aria-label') || b.dataset.reLabel !== undefined) { b.dataset.reLabel = ''; b.setAttribute('aria-label', `${b.textContent.trim() || 'לפרטים'}: ${x.title}, ${areaName(x.area)}`); }
    });
    return root;
  }
  const lastSig = new WeakMap();
  function renderGrid(g, d) {
    const tpl = g.querySelector('template[data-re-card]');
    const opt = { status: g.dataset.status, featured: g.hasAttribute('data-featured'), deal: g.dataset.deal, ids: g.dataset.ids, limit: g.dataset.limit };
    if (g.hasAttribute('data-filtered')) opt.filter = readForm(formOf(g));
    const xs = list(opt, d);
    const sig = JSON.stringify([xs, opt.filter]);
    const empty = g.dataset.empty ? document.querySelector(g.dataset.empty) : g.querySelector('[data-re-empty]');
    if (empty) empty.hidden = xs.length > 0;
    g.dataset.count = String(xs.length);
    if (lastSig.get(g) === sig) return xs.length;
    lastSig.set(g, sig);
    all(':scope > [data-prop]', g).forEach((n) => n.remove());
    all(':scope > li.re-li', g).forEach((n) => n.remove());
    const isList = g.tagName === 'UL' || g.tagName === 'OL';
    const frag = document.createDocumentFragment();
    xs.forEach((x, i) => {
      const c = card(tpl, x, g.dataset.sizes);
      c.style.setProperty('--i', i);
      if (isList && c.tagName !== 'LI') { const li = el('li', 're-li'); li.dataset.prop = x.id; li.append(c); frag.append(li); } else frag.append(c);
    });
    const anchor = empty && empty.parentNode === g ? empty : null;
    g.insertBefore(frag, anchor);
    return xs.length;
  }
  function countText(n) { return n === 0 ? 'לא נמצאו נכסים' : n === 1 ? 'נמצא נכס אחד' : `נמצאו ${n} נכסים`; }
  function render() {
    const d = load();
    all('form[data-re-filter]').forEach((f) => syncPrice(f));
    all('[data-re-grid]').forEach((g) => renderGrid(g, d));
    all('[data-re-count]').forEach((c) => { const f = formOf(c); const n = list({ filter: readForm(f) }, d).length; c.textContent = countText(n); c.dataset.n = String(n); });
    all('[data-re-show-btn]').forEach((c) => { const n = list({ filter: readForm(formOf(c)) }, d).length; c.textContent = n === 0 ? 'אין נכסים כאלה, נסו לשנות' : n === 1 ? 'להציג נכס אחד' : `להציג ${n} נכסים`; });
    const open = list({}, d);
    all('[data-re-area-count]').forEach((n) => { const k = n.getAttribute('data-re-area-count'); const c = open.filter((x) => x.area === k).length; n.textContent = c === 1 ? 'נכס אחד' : c ? `${c} נכסים` : 'עוד אין נכסים'; n.dataset.n = String(c); });
    all('[data-re-stat]').forEach((n) => {
      const k = n.getAttribute('data-re-stat');
      const v = k === 'open' ? open.length : k === 'sale' ? open.filter((x) => x.deal === 'sale').length : k === 'rent' ? open.filter((x) => x.deal === 'rent').length : k === 'closed' ? list({ status: 'closed' }, d).length : k === 'areas' ? AREAS.length : 0;
      n.textContent = String(v);
    });
    all('[data-re-notice]').forEach((n) => { n.hidden = !d.notice.trim(); const t = n.querySelector('[data-re-notice-text]') || n; t.textContent = d.notice.trim(); });
    if (current) { const x = prop(current, d); if (x) fillPanel(x, true); }
  }

  /* ---------- חלון הנכס ---------- */
  let current = null, gi = 0, opener = null;
  const panel = () => document.querySelector('dialog[data-re-panel], [data-re-panel]');
  function gallery(x) {
    const pn = panel(); if (!pn) return;
    const k = x.imgs[gi] || x.imgs[0];
    all('[data-p-gallery]', pn).forEach((im) => { if (im.tagName === 'IMG') setImg(im, k, im.dataset.sizes || '(max-width: 900px) 100vw, 900px', true); });
    all('[data-p-pos]', pn).forEach((n) => { n.textContent = `${gi + 1} / ${x.imgs.length}`; n.hidden = x.imgs.length < 2; });
    all('[data-p-prev], [data-p-next]', pn).forEach((b) => { b.hidden = x.imgs.length < 2; });
    all('[data-p-thumbs]', pn).forEach((ul) => {
      if (ul.dataset.for !== x.id + x.imgs.join()) {
        ul.dataset.for = x.id + x.imgs.join();
        ul.replaceChildren(...x.imgs.map((m, i) => { const li = el('li'), b = el('button'); b.type = 'button'; b.dataset.pThumb = String(i); b.setAttribute('aria-label', `תמונה ${i + 1} מתוך ${x.imgs.length}`); const im = el('img'); setImg(im, m, '120px'); im.alt = ''; b.append(im); li.append(b); return li; }));
      }
      all('[data-p-thumb]', ul).forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.pThumb) === gi)));
      ul.hidden = x.imgs.length < 2;
    });
  }
  function fillPanel(x, keep) {
    const pn = panel(); if (!pn) return;
    if (!keep) gi = 0;
    gi = Math.min(gi, Math.max(0, x.imgs.length - 1));
    fill(pn, x, 'data-p');
    pn.dataset.prop = x.id; pn.dataset.deal = x.deal; pn.dataset.type = x.type;
    pn.classList.toggle('is-closed', x.status !== 'open');
    all('[data-p-facts]', pn).forEach((dl) => { dl.replaceChildren(...facts(x).flatMap(([a, b]) => { const w = el('div'); w.append(el('dt', null, a), el('dd', null, b)); return [w]; })); });
    gallery(x);
    all('a[data-p-wa]', pn).forEach((a) => { a.href = 'https://wa.me/972500000000?text=' + encodeURIComponent(`שלום, אני מתעניין בנכס ${x.id}: ${x.title}, ${areaName(x.area)}`); a.hidden = x.status !== 'open'; });
    all('form[data-re-request]', pn).forEach((f) => { f.hidden = x.status !== 'open'; const t = f.querySelector('[data-p-req-title]'); if (t) t.textContent = `פנייה על ${x.title}`; });
    all('[data-p-closed]', pn).forEach((n) => { n.hidden = x.status === 'open'; n.textContent = x.status === 'sold' ? 'הנכס הזה כבר נמכר. רוצים שנודיע לכם כשיגיע נכס דומה? השאירו פרטים בטופס הפנייה.' : 'הנכס הזה כבר הושכר. רוצים שנודיע לכם כשיגיע נכס דומה? השאירו פרטים בטופס הפנייה.'; });
    all('[data-re-mortgage]', pn).forEach((m) => { m.hidden = x.deal !== 'sale' || x.status !== 'open'; if (!m.hidden) { const eq = m.querySelector('[name="equity"]'); if (eq && (!keep || !eq.value)) eq.value = String(Math.round(x.price * 0.3 / 10000) * 10000); mortgageUpdate(m, x); } });
  }
  function openProp(id, from) {
    const x = prop(id); const pn = panel();
    if (!x || x.hidden || !pn) return false;
    current = x.id; opener = from || document.activeElement;
    const res = pn.querySelector('[data-re-request-result]'); if (res) res.hidden = true;
    fillPanel(x);
    if (pn.tagName === 'DIALOG') { if (!pn.open) pn.showModal(); } else { pn.hidden = false; }
    document.documentElement.classList.add('re-panel-open');
    if (location.hash !== `#p-${x.id}`) history.replaceState(null, '', `#p-${x.id}`);
    const sc = pn.querySelector('[data-p-scroll]') || pn; sc.scrollTop = 0;
    emit('re:open', { id: x.id });
    return true;
  }
  function closeProp() {
    const pn = panel(); if (!pn) return;
    if (pn.tagName === 'DIALOG') { if (pn.open) pn.close(); } else pn.hidden = true;
  }
  function onPanelClosed() {
    current = null; document.documentElement.classList.remove('re-panel-open');
    if (/^#p-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }

  /* ---------- הערכת משכנתא גסה ---------- */
  function mortgage(loan, years, rate) {
    const n = Math.round(years * 12), r = rate / 100 / 12;
    if (loan <= 0 || n <= 0) return 0;
    return r ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
  }
  function mortgageUpdate(m, x = prop(current)) {
    if (!x) return;
    const eq = num(m.querySelector('[name="equity"]')?.value, 0), yrs = num(m.querySelector('[name="years"]')?.value, 25), rate = num(m.querySelector('[name="rate"]')?.value, 4.5);
    const loan = Math.max(0, x.price - eq), pay = mortgage(loan, yrs, rate);
    all('[data-m-out]', m).forEach((n) => { n.textContent = loan > 0 ? `כ־${format(Math.round(pay / 10) * 10)}` : 'אין צורך בהלוואה'; });
    all('[data-m-loan]', m).forEach((n) => { n.textContent = format(loan); });
  }

  /* ---------- פעולות (גם למסך הניהול) ---------- */
  function add(o) { const d = load(); const id = String(d.next++); const x = p(Object.assign({ added: new Date().toISOString().slice(0, 10) }, o, { id })); d.props.unshift(x); save(d, 'add'); return x; }
  function update(id, patch) { const d = load(); const x = prop(id, d); if (!x) return null; Object.assign(x, patch); save(d, 'update'); return x; }
  function remove(id) { const d = load(); d.props = d.props.filter((x) => x.id !== String(id)); save(d, 'remove'); }
  const setStatus = (id, s) => update(id, { status: s });
  const toggle = (id, k) => { const x = prop(id); return x ? update(id, { [k]: !x[k] }) : null; };
  const requests = () => load().requests;
  function setRequest(id, patch) { const d = load(); const r = d.requests.find((q) => q.id === id); if (r) { Object.assign(r, patch); save(d, 'request'); } }
  function setNotice(t) { const d = load(); d.notice = String(t || '').slice(0, 160); save(d, 'notice'); }
  const nowIso = () => { const pp = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map((q) => [q.type, q.value])); return `${pp.year}-${pp.month}-${pp.day}T${pp.hour}:${pp.minute}`; };
  function addRequest(o) { const d = load(); const r = Object.assign({ id: 'q' + Date.now().toString(36), date: nowIso(), state: 'new' }, o); d.requests.unshift(r); save(d, 'request'); emit('re:request', { request: r }); return r; }

  /* ---------- טפסים ---------- */
  const PHONE = /^0\d([-\s]?\d){7,8}$/;
  function check(f, names) {
    let first = null;
    for (const nm of names) {
      const i = f.querySelector(`[name="${nm}"]`); if (!i) continue;
      const v = i.value.trim();
      const bad = !v || (nm === 'phone' && !PHONE.test(v)) || (nm === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
      i.setAttribute('aria-invalid', String(bad));
      if (bad && !first) first = i;
    }
    if (first) first.focus();
    return !first;
  }
  function result(n, text) { if (!n) return; n.hidden = false; n.textContent = ''; setTimeout(() => { n.textContent = text; }, 40); }
  function onSubmit(e) {
    const f = e.target;
    if (f.matches('form[data-re-filter]')) { e.preventDefault(); render(); return; }
    if (f.matches('form[data-re-search]')) {
      e.preventDefault();
      const st = Object.assign({}, EMPTY, readForm(f));
      const target = document.querySelector('form[data-re-filter]');
      if (target) { writeForm(target, Object.assign(readForm(target), st)); }
      render();
      const to = document.querySelector(f.dataset.scroll || '#properties');
      if (to) to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      const c = document.querySelector('[data-re-count]'); if (c) announce(c.textContent);
      return;
    }
    if (f.matches('form[data-re-request]')) {
      e.preventDefault();
      if (!check(f, ['name', 'phone'])) return;
      const x = prop(current); const fd = new FormData(f);
      addRequest({ prop: x ? x.id : '', name: String(fd.get('name') || '').trim(), phone: String(fd.get('phone') || '').trim(), time: String(fd.get('time') || 'לא משנה'), note: String(fd.get('note') || '').trim(), source: 'site' });
      f.reset();
      result(f.parentNode.querySelector('[data-re-request-result]') || document.querySelector('[data-re-request-result]'), `תודה! הפנייה על "${x ? x.title : 'הנכס'}" נשמרה. זה אתר לדוגמה, ולכן שום דבר לא נשלח באמת, אבל אפשר לראות את הפנייה במסך הניהול לדוגמה.`);
      return;
    }
    if (f.matches('form[data-re-contact]')) {
      e.preventDefault();
      if (!check(f, ['name', 'phone'])) return;
      const fd = new FormData(f);
      addRequest({ prop: '', need: String(fd.get('need') || ''), name: String(fd.get('name') || '').trim(), phone: String(fd.get('phone') || '').trim(), time: String(fd.get('time') || 'לא משנה'), note: String(fd.get('message') || '').trim(), source: 'contact' });
      f.reset();
      result(f.querySelector('[data-re-contact-result]') || document.querySelector('[data-re-contact-result]'), 'תודה! זה אתר לדוגמה, ולכן ההודעה לא נשלחה. באתר אמיתי היא מגיעה למשרד מיד.');
      return;
    }
    if (f.matches('form[data-re-alerts]')) {
      e.preventDefault();
      if (!check(f, ['email'])) return;
      const fd = new FormData(f), d = load();
      d.alerts.unshift({ email: String(fd.get('email') || '').trim(), deal: String(fd.get('deal') || 'all'), area: String(fd.get('area') || 'all'), date: nowIso() });
      d.alerts = d.alerts.slice(0, 50); save(d, 'alert');
      f.reset();
      result(f.querySelector('[data-re-alerts-result]') || document.querySelector('[data-re-alerts-result]'), 'נרשמתם! כשיגיע נכס שמתאים לכם, נשלח מייל. זה אתר לדוגמה, ולכן שום מייל לא יישלח.');
    }
  }
  const SR = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0';
  let live = null, liveT = 0;
  function announce(msg) {
    if (!live) { live = el('div'); live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true'); live.style.cssText = SR; document.body.append(live); }
    clearTimeout(liveT); live.textContent = ''; liveT = setTimeout(() => { live.textContent = msg; }, 120);
  }

  /* ---------- מדריכים ---------- */
  let guideOpener = null;
  function openGuide(id, from) {
    const g = GUIDES[id], dl = document.querySelector('dialog[data-re-guide]');
    if (!g || !dl) return;
    guideOpener = from || document.activeElement;
    all('[data-g]', dl).forEach((n) => { n.textContent = g[n.getAttribute('data-g')] || ''; });
    all('[data-g-body]', dl).forEach((b) => {
      const ol = el('ol', 'g-points');
      g.points.forEach(([h, t]) => { const li = el('li'); li.append(el('h3', null, h), el('p', null, t)); ol.append(li); });
      b.replaceChildren(ol);
    });
    all('[data-g-note]', dl).forEach((n) => { n.textContent = GUIDE_NOTE; });
    dl.showModal(); const sc = dl.querySelector('[data-p-scroll]') || dl; sc.scrollTop = 0;
  }
  function renderGuideCards() {
    all('[data-re-guide-card]').forEach((c) => {
      const g = GUIDES[c.getAttribute('data-re-guide-card')]; if (!g) return;
      all('[data-gc]', c).forEach((n) => { const k = n.getAttribute('data-gc'); n.textContent = k === 'count' ? `${g.points.length} נקודות` : (g[k] || ''); });
    });
  }

  /* ---------- אירועים ---------- */
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-re-open]');
    if (o && o.getAttribute('data-re-open')) { e.preventDefault(); openProp(o.getAttribute('data-re-open'), o); return; }
    if (e.target.closest('[data-re-close]')) { e.preventDefault(); closeProp(); return; }
    const pn = panel();
    if (pn && current) {
      const th = e.target.closest('[data-p-thumb]'); const x = prop(current);
      if (th && x) { gi = Number(th.dataset.pThumb); gallery(x); return; }
      if (e.target.closest('[data-p-prev]') && x) { gi = (gi - 1 + x.imgs.length) % x.imgs.length; gallery(x); return; }
      if (e.target.closest('[data-p-next]') && x) { gi = (gi + 1) % x.imgs.length; gallery(x); return; }
    }
    const q = e.target.closest('[data-re-quick]');
    if (q) {
      e.preventDefault();
      const f = document.querySelector('form[data-re-filter]'); const st = Object.assign({}, EMPTY);
      new URLSearchParams(q.getAttribute('data-re-quick')).forEach((v, k) => { st[k] = k === 'rooms' || k === 'max' || k === 'min' ? num(v) : v; });
      writeForm(f, st); render();
      const to = document.querySelector(q.dataset.scroll || '#properties'); if (to) to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      const c = document.querySelector('[data-re-count]'); if (c) announce(c.textContent);
      return;
    }
    if (e.target.closest('[data-re-reset]')) { e.preventDefault(); const f = formOf(e.target.closest('[data-re-reset]')); writeForm(f, EMPTY); all('[data-sort-proxy]').forEach((x) => { x.value = 'new'; }); render(); const c = document.querySelector('[data-re-count]'); if (c) announce(c.textContent); return; }
    const go = e.target.closest('[data-re-guide-open]');
    if (go) { e.preventDefault(); openGuide(go.getAttribute('data-re-guide-open'), go); return; }
    const gc = e.target.closest('dialog[data-re-guide] [data-g-close]');
    if (gc) { gc.closest('dialog').close(); return; }
    if (e.target.closest('[data-re-demo-reset]')) { e.preventDefault(); reset(); }
    /* לחיצה על הרקע של חלון (מחוץ למלבן) סוגרת אותו */
    const dl = e.target.tagName === 'DIALOG' ? e.target : null;
    if (dl && (dl.matches('[data-re-panel]') || dl.matches('[data-re-guide]'))) { const r = dl.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dl.close(); }
  });
  document.addEventListener('input', (e) => {
    const f = e.target.form;
    if (f && f.matches('form[data-re-filter]')) { if (e.target.name === 'deal') syncPrice(f); render(); }
    const m = e.target.closest('[data-re-mortgage]'); if (m) mortgageUpdate(m);
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false');
  });
  document.addEventListener('change', (e) => {
    const f = e.target.form;
    if (f && f.matches('form[data-re-filter]')) { if (e.target.name === 'deal') syncPrice(f); render(); const c = document.querySelector('[data-re-count]'); if (c) announce(c.textContent); }
    if (f && f.matches('form[data-re-search]') && e.target.name === 'deal') syncPrice(f);
    /* שדה מיון שנמצא מחוץ לטופס הסינון (data-sort-proxy): מעביר את הערך לשדה sort שבטופס */
    if (e.target.matches('[data-sort-proxy]')) { const t = document.querySelector('form[data-re-filter]'); if (t && t.elements.sort) { t.elements.sort.value = e.target.value; render(); } }
  });
  document.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', (e) => {
    if (!current) return;
    const pn = panel(); if (!pn || !pn.contains(document.activeElement)) return;
    if (e.target.matches('input, textarea, select')) return;
    const x = prop(current); if (!x || x.imgs.length < 2) return;
    if (e.key === 'ArrowLeft') { gi = (gi + 1) % x.imgs.length; gallery(x); }
    if (e.key === 'ArrowRight') { gi = (gi - 1 + x.imgs.length) % x.imgs.length; gallery(x); }
  });
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) render(); });
  window.addEventListener('hashchange', () => { const m = location.hash.match(/^#p-(\w+)$/); if (m && m[1] !== current) openProp(m[1]); });

  function init() {
    all('form[data-re-search]').forEach((f) => syncPrice(f));
    renderGuideCards();
    render();
    const pn = panel();
    if (pn && pn.tagName === 'DIALOG') pn.addEventListener('close', onPanelClosed);
    const gd = document.querySelector('dialog[data-re-guide]');
    if (gd) gd.addEventListener('close', () => { if (guideOpener && document.contains(guideOpener)) guideOpener.focus({ preventScroll: true }); guideOpener = null; });
    const m = location.hash.match(/^#p-(\w+)$/); if (m) openProp(m[1]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.Ktovet = { load, save, reset, DEFAULT, AREAS, TYPES, IMAGES, GUIDES, list, prop, add, update, remove, setStatus, toggle, requests, setRequest, addRequest, alerts: () => load().alerts,
    setNotice, format, priceText, perText, kindText, floorText, chips, facts, areaName, typeName, imgSrc, imgSet, imgAlt, filterState: () => readForm(document.querySelector('form[data-re-filter]')),
    applyFilter: (st) => { writeForm(document.querySelector('form[data-re-filter]'), Object.assign({}, EMPTY, st)); render(); }, openProp, closeProp, render, mortgage, countText, KEY };
})();
