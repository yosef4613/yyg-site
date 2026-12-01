#!/usr/bin/env python3
"""YYG Web Design: בונה את דפי השאלונים (אפיון, משוב על העיצוב והאתר, ובקשה מלקוח קיים), בעברית ובאנגלית.
התוכן של השאלות נמצא ב־assets/q-defs.js, והמנוע ב־assets/forms.js. הרצה: python3 tools/questionnaires.py
אחרי שינוי ב־q-defs.js או ב־forms.js מעלים את JS_V (כדי שהדפדפן לא ישתמש בגרסה ישנה), ואחרי שינוי בסקריפט פנימי מריצים python3 tools/csp.py"""
import pathlib
import re
ROOT = pathlib.Path(__file__).resolve().parent.parent
# גרסת ה־CSS כמו בעמוד הבית, כדי שהשאלונים יקבלו תמיד את אותו קובץ עיצוב
CSS_V = re.search(r'site\.css\?v=(\d+)', (ROOT / 'index.html').read_text(encoding='utf-8')).group(1)
JS_V = "14"
PAGES = {
 ('intake', 'he'): dict(path='questionnaire/index.html', alt='en/questionnaire/', title='שאלון אפיון לבניית אתר: מה חשוב לדעת לפני שמתחילים | YYG Web Design',
   desc='שאלון אפיון מלא לבניית אתר לעסק: העסק, הלקוחות, מטרת האתר, עמודים ויכולות, תוכן, עיצוב, זמנים ותקציב. כ־10 דקות, והתשובות נשמרות תוך כדי.',
   h1='שאלון אפיון לאתר', lead='כל מה שחשוב לי לדעת כדי לבנות לכם אתר שמביא לקוחות: על העסק, על הלקוחות, ועל מה שצריך לקרות באתר. ממלאים בכ־10 דקות, ובסוף רואים מיד הערכת מחיר לפי התשובות. ההצעה המסודרת מגיעה במייל תוך יום עבודה.'),
 ('intake', 'en'): dict(path='en/questionnaire/index.html', alt='questionnaire/', title='Website discovery questionnaire: what to know first | YYG Web Design',
   desc='A complete discovery questionnaire for a business website: the business, customers, goals, pages and features, content, design, timing and budget. About 10 minutes.',
   h1='Website discovery questionnaire', lead='Everything I need to know to build you a website that brings in customers: your business, your customers, and what should happen on the site. About 10 minutes, and at the end you see a price estimate from your answers right away. The formal quote arrives by email within one business day.'),
 ('feedback', 'he'): dict(path='feedback/index.html', alt='en/feedback/', title='שאלון משוב על העיצוב והאתר | YYG Web Design',
   desc='משוב על העיצובים ועל האתר: בחירת כיוון מתוך 3 העיצובים, סבב תיקונים, או בדיקה אחרונה לפני העלייה לאוויר. עם צילומי מסך וקבצים. כ־5 דקות.',
   h1='משוב על העיצוב והאתר', lead='לכל שלב בדרך: בוחרים כיוון מתוך 3 העיצובים, מסכמים סבב תיקונים, או עוברים על האתר לפני שהוא עולה לאוויר. אפשר לצרף צילומי מסך עם סימון, תמונות וקבצים. ככל שהמשוב מדויק יותר, הסבב הבא קרוב יותר למה שאתם רוצים.'),
 ('feedback', 'en'): dict(path='en/feedback/index.html', alt='feedback/', title='Website design and site feedback form | YYG Web Design',
   desc='Feedback on the designs and the site: choose a direction from the 3 designs, sum up a revision round, or do a final check before launch. With screenshots and files. About 5 minutes.',
   h1='Design and site feedback', lead='For every stage along the way: choose a direction from the 3 designs, sum up a revision round, or go over the site before it goes live. You can attach marked-up screenshots, photos and files. The more precise your feedback, the closer the next round gets.'),
 ('request', 'he'): dict(path='request/index.html', alt='en/request/', title='שליחת חומרים ובקשות שינוי ללקוחות | YYG Web Design',
   desc='ללקוחות של YYG Web Design: שליחת חומרים לאתר שבבנייה, בקשת שינוי או עמוד חדש, ודיווח על תקלה, עם צילומי מסך וקבצים. כ־3 דקות.',
   h1='שליחת חומרים ובקשות שינוי', lead='ללקוחות שכבר עובדים איתי: שולחים חומרים לאתר שבבנייה, מבקשים שינוי, עמוד או יכולת חדשה, או מדווחים על תקלה. הכול מגיע אליי מסודר, עם הקבצים, ואני חוזר אליכם תוך יום עבודה.'),
 ('request', 'en'): dict(path='en/request/index.html', alt='request/', title='Send materials or request a change, for clients | YYG Web Design',
   desc='For YYG Web Design clients: send materials for a site in progress, request a change or a new page, or report a problem, with screenshots and files. About 3 minutes.',
   h1='Send materials or request a change', lead='For clients I already work with: send materials for a site in progress, ask for a change, a new page or feature, or report a problem. It all reaches me organized, with the files, and I get back to you within one business day.'),
}
for (form, lang), p in PAGES.items():
    he = lang == 'he'
    url = 'https://yygweb.com/' + p['path'].replace('index.html', '')
    alt = 'https://yygweb.com/' + p['alt']
    he_url, en_url = (url, alt) if he else (alt, url)
    other = ('<a class="text-link" href="/' + p['alt'] + '" hreflang="en" lang="en">English</a>') if he else ('<a class="text-link" href="/' + p['alt'] + '" hreflang="he" lang="he">עברית</a>')
    foot = ('<a class="foot-link" href="/">עמוד הבית</a> · <a class="foot-link" href="/services/">שירותים</a> · <a class="foot-link" href="/guides/">מדריכים</a> · <a class="foot-link" href="/questionnaire/">שאלון אפיון</a> · <a class="foot-link" href="/feedback/">משוב על העיצוב והאתר</a> · <a class="foot-link" href="/request/">חומרים ובקשות שינוי</a> · <a class="foot-link" href="/privacy.html">מדיניות פרטיות</a> · <a class="foot-link" href="/terms.html">תקנון</a> · <a class="foot-link" href="/accessibility.html">הצהרת נגישות</a>') if he else \
           ('<a class="foot-link" href="/en/">Home</a> · <a class="foot-link" href="/en/services/">Services</a> · <a class="foot-link" href="/en/guides/">Guides</a> · <a class="foot-link" href="/en/questionnaire/">Discovery questionnaire</a> · <a class="foot-link" href="/en/feedback/">Design and site feedback</a> · <a class="foot-link" href="/en/request/">Materials and change requests</a> · <a class="foot-link" href="/en/privacy.html">Privacy policy</a> · <a class="foot-link" href="/en/terms.html">Terms</a> · <a class="foot-link" href="/en/accessibility.html">Accessibility statement</a>')
    noscript = 'כדי למלא את השאלון צריך לאפשר JavaScript בדפדפן. אפשר גם להתקשר ל־<a class="text-link" href="tel:0548540700">054-854-0700</a>, ונעבור על השאלות יחד.' if he else \
               'This questionnaire needs JavaScript. You can also call <a class="text-link" href="tel:0548540700">054-854-0700</a>, and we\'ll go over the questions together.'
    talk = 'מעדיפים לדבר? <a class="text-link" href="tel:0548540700">054-854-0700</a> (שיחות בלבד)' if he else 'Prefer to talk? Call <a class="text-link" href="tel:0548540700">054-854-0700</a> (calls only)'
    html = f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if he else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>if(location.protocol==="http:"&&location.hostname==="yygweb.com")location.replace("https://yygweb.com"+location.pathname+location.search+location.hash)</script>
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="he" href="{he_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="x-default" href="{he_url}">
<meta name="description" content="{p['desc']}">
<title>{p['title']}</title>
<link rel="icon" href="/assets/img/yyg-icon-96.png" type="image/png">
<link rel="stylesheet" href="/assets/site.css?v={CSS_V}">
</head>
<body>
<main class="qf-page">
 <div class="wrap">
  <div class="qf-top"><a href="{'/' if he else '/en/'}"><img class="qf-logo" src="/assets/img/yyg-logo-160.webp" width="160" height="122" alt="{'YYG Web Design, חזרה לעמוד הבית' if he else 'YYG Web Design, back to the home page'}"></a>{other}</div>
  <h1 class="qf-h1">{p['h1']}</h1>
  <p class="qf-lead">{p['lead']}</p>
  <div id="qf" data-form="{form}"><noscript><p class="qf-intro">{noscript}</p></noscript></div>
  <p class="qf-talk">{talk}</p>
 </div>
</main>
<footer class="foot">
 <div class="wrap foot-in">
  <p class="foot-brand"><img src="/assets/img/yyg-logo-160.webp" width="160" height="122" alt="" loading="lazy"> {'YYG Web Design, יהודה גורדון. עיצוב ובניית אתרים' if he else 'YYG Web Design, Yehuda Gordon. Web design and development'}</p>
  <p>{foot}</p>
 </div>
</footer>
<script src="/assets/q-defs.js?v={JS_V}"></script>
<script src="/assets/forms.js?v={JS_V}"></script>
<script>if(location.hostname==="yygweb.com"&&navigator.sendBeacon){{try{{navigator.sendBeacon("/hit.php",new Blob([JSON.stringify({{e:"view",p:location.pathname,r:document.referrer,s:new URLSearchParams(location.search).get("src")||""}})],{{type:"application/json"}}))}}catch(e){{}}}}</script>
</body>
</html>
'''
    out = ROOT / p['path']
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding='utf-8')
    print('wrote', p['path'])
