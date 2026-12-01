<?php
/*
 * YYG Web Design: פונקציות משותפות לדף הניהול, לבונה הצעות המחיר ולדף ההצעה שהלקוח רואה.
 * הנתונים נשמרים מחוץ לתיקיית האתר (yyg-data), כך שעדכון של האתר לא מוחק אותם.
 */
declare(strict_types=1);
if (realpath((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }

function data_dir(): string {
    $d = dirname(__DIR__, 2) . '/yyg-data';
    if (!is_dir($d)) @mkdir($d, 0700, true);
    return is_dir($d) && is_writable($d) ? $d : dirname(__DIR__) . '/_private';
}
function private_config(): array {
    static $cfg = null;
    if ($cfg !== null) return $cfg;
    $safe = data_dir() . '/mail-config.php';
    $fresh = dirname(__DIR__) . '/_private/mail-config.php';
    if (is_file($fresh) && (!is_file($safe) || filemtime($fresh) > filemtime($safe))) @copy($fresh, $safe);
    $f = is_file($safe) ? $safe : $fresh;
    return $cfg = is_file($f) ? (array) require $f : [];
}
function h($s): string { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); }
function nis($n): string { return number_format((float) $n, 0, '.', ',') . ' ₪'; }
/* באנגלית ₪ לפני המספר, כמו באתר באנגלית */
function nis_lang($n, bool $en): string { return $en ? '₪' . number_format((float) $n, 0, '.', ',') : nis($n); }
function tz(): DateTimeZone { return new DateTimeZone('Asia/Jerusalem'); }
function fmt_time(int $t, string $f = 'd/m/Y H:i'): string { return (new DateTime('@' . $t))->setTimezone(tz())->format($f); }

/* ---------- כניסה: עוגייה חתומה ל־30 יום ---------- */
const ADM_COOKIE = 'yyg_admin';
function adm_key(): string { return (string) (private_config()['stats_key'] ?? ''); }
/* העוגייה נחתמת בסוד נפרד שנשמר בשרת (ולא במפתח הכניסה עצמו), יחד עם "גרסת כניסה":
 * "יציאה מכל המכשירים" מעלה את הגרסה, וכך מנתקת כל מכשיר, גם עוגייה שנגנבה */
function adm_gen(): int { return max(1, (int) @file_get_contents(data_dir() . '/admin-gen.txt')); }
function adm_sign(string $v): string { return hash_hmac('sha256', 'adm|' . adm_gen() . '|' . $v, site_secret()); }
function adm_authed(): bool {
    if (adm_key() === '' || !empty($GLOBALS['ADM_OUT'])) return false;
    if (!empty($GLOBALS['ADM_JUST_IN'])) return true;   // נכנס בבקשה הזו, והעוגייה עוד לא חזרה מהדפדפן
    $c = (string) ($_COOKIE[ADM_COOKIE] ?? '');
    if (!preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $c, $m)) return false;
    return (int) $m[1] > time() && hash_equals(adm_sign($m[1]), $m[2]);
}
function adm_login(): void {
    $exp = (string) (time() + 30 * 86400);
    /* Lax ולא Strict: אחרת הדפדפן לא שולח את העוגייה כשנכנסים מקישור במייל, ודף הניהול חושב שלא מחוברים */
    setcookie(ADM_COOKIE, $exp . '.' . adm_sign($exp), ['expires' => (int) $exp, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
    /* רמז לדפי האתר (בלי שום הרשאה): קישור "ניהול" בכותרת. ההרשאה עצמה רק בעוגייה החתומה */
    setcookie('yyg_adm', '1', ['expires' => (int) $exp, 'path' => '/', 'secure' => true, 'samesite' => 'Lax']);
    $GLOBALS['ADM_JUST_IN'] = true; $GLOBALS['ADM_OUT'] = false;
}
/* $everywhere: מעלה את גרסת הכניסה, וכך מנתק את הניהול בכל המכשירים (למשל אחרי שטלפון אבד) */
function adm_logout(bool $everywhere = false): void {
    if ($everywhere) @file_put_contents(data_dir() . '/admin-gen.txt', (string) (adm_gen() + 1), LOCK_EX);
    foreach (['/', '/admin/'] as $p) setcookie(ADM_COOKIE, '', ['expires' => 1, 'path' => $p, 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
    setcookie('yyg_adm', '', ['expires' => 1, 'path' => '/', 'secure' => true, 'samesite' => 'Lax']);
    $GLOBALS['ADM_OUT'] = true; $GLOBALS['ADM_JUST_IN'] = false;
}
function adm_csrf(): string { return adm_sign('csrf' . substr((string) ($_COOKIE[ADM_COOKIE] ?? ''), 0, 10)); }
function adm_headers(): void {
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');
}
/* מי שלא מחובר מועבר לדף הכניסה */
function adm_require(): void {
    adm_headers();
    if (!adm_authed()) {
        /* זוכרים לאן רצו להגיע (למשל שאלון מקישור במייל), וחוזרים לשם אחרי הכניסה */
        $to = (string) ($_SERVER['REQUEST_URI'] ?? '');
        if (str_starts_with($to, '/admin/') && strlen($to) < 300) setcookie('yyg_next', $to, ['expires' => time() + 1800, 'path' => '/admin/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
        header('Location: /admin/', true, 303); exit;
    }
    /* עוגייה ישנה מסוג Strict מוחלפת ב־Lax, באותו תוקף */
    $c = (string) ($_COOKIE[ADM_COOKIE] ?? '');
    if (preg_match('/^(\d{10})\./', $c, $m)) {
        setcookie(ADM_COOKIE, $c, ['expires' => (int) $m[1], 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
    }
    adm_hint();
}
/* מי שכבר מחובר (גם מלפני שהיה רמז): מוסיפים את הרמז לקישור "ניהול" בכותרת האתר */
function adm_hint(): void {
    if (!empty($GLOBALS['ADM_JUST_IN']) || !empty($GLOBALS['ADM_OUT'])) return;   // כניסה או יציאה בבקשה הזו כבר קבעו את הרמז
    $c = (string) ($_COOKIE[ADM_COOKIE] ?? '');
    if (adm_authed()) {
        if (($_COOKIE['yyg_adm'] ?? '') !== '1' && preg_match('/^(\d{10})\./', $c, $m)) setcookie('yyg_adm', '1', ['expires' => (int) $m[1], 'path' => '/', 'secure' => true, 'samesite' => 'Lax']);
    } elseif (isset($_COOKIE['yyg_adm'])) {
        setcookie('yyg_adm', '', ['expires' => 1, 'path' => '/', 'secure' => true, 'samesite' => 'Lax']);   // רמז ישן, בלי כניסה אמיתית
    }
}
/* אחרי כניסה: חזרה לדף שרצו להגיע אליו, אם יש */
function adm_after_login(): string {
    $to = (string) ($_COOKIE['yyg_next'] ?? '');
    setcookie('yyg_next', '', ['expires' => 1, 'path' => '/admin/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
    return (str_starts_with($to, '/admin/') && !str_contains($to, '//') && preg_match('#^/admin/[\w./?=&%-]*$#', $to)) ? $to : '/admin/';
}

/* ---------- קבצי נתונים ---------- */
function json_load(string $name): array { return json_decode((string) @file_get_contents(data_dir() . '/' . $name), true) ?: []; }
function json_save(string $name, array $data): bool {
    $f = data_dir() . '/' . $name;
    $tmp = $f . '.tmp-' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX) === false) return false;
    return @rename($tmp, $f);
}
/* מוחק רשומה אחת מקובץ שורות JSON (פניות או שאלונים), תחת נעילה */
function jsonl_remove(string $name, string $id): bool {
    $f = data_dir() . '/' . $name;
    $lock = fopen($f . '.lock', 'c');
    if ($lock) flock($lock, LOCK_EX);
    $keep = []; $found = false;
    foreach ((@file($f, FILE_IGNORE_NEW_LINES) ?: []) as $l) { $r = json_decode($l, true); if (is_array($r) && (string) ($r['id'] ?? '') === $id) { $found = true; continue; } if (trim($l) !== '') $keep[] = $l; }
    if ($found) @file_put_contents($f, $keep ? implode("\n", $keep) . "\n" : '', LOCK_EX);
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
    return $found;
}
/* מוחק את הקבצים שצורפו לשאלון */
/* קבצים של שאלון: מה שהגיע יחד עם השאלון (שאלונים ישנים), ועוד מה שהועלה אחריו קובץ־קובץ (forms/upload.php → uploads/<id>/manifest.jsonl) */
/* לכל שאלת קובץ ב־assets/q-defs.js (לפי המזהה שלה, בכל השאלונים): הסיומות המותרות. חייב להתאים ל־accept שם */
const FORM_FILE_TYPES = [
    'logo_file'     => ['svg', 'ai', 'eps', 'pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif'],
    'photo_files'   => ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif'],
    'docs'          => ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx'],
    'reviews_files' => ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'pdf'],
    'shots'         => ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'gif', 'pdf'],
    'more_files'    => ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'webp', 'svg', 'ai', 'eps'],
];
/* שם קצר לכל שאלת קובץ, למיילים ולדף הניהול */
const FORM_FILE_NAMES = ['logo_file' => 'לוגו', 'photo_files' => 'תמונות', 'docs' => 'מסמכים', 'reviews_files' => 'המלצות', 'shots' => 'צילומי מסך', 'more_files' => 'קבצים'];
/* שם השאלון בעברית, לפי הסוג (ובמשוב: לפי השלב שהלקוח סימן). short: לרשימה בדף הניהול */
function form_title(array $rec, bool $short = false): string {
    $form = (string) ($rec['form'] ?? '');
    if ($form === 'intake') return $short ? 'אפיון' : 'שאלון אפיון';
    if ($form === 'request') return 'בקשה מלקוח';
    $stage = (string) ($rec['raw']['stage'] ?? '');
    if (preg_match('/לפני העלייה|before launch/u', $stage)) return $short ? 'בדיקה לפני עלייה' : 'משוב: בדיקה לפני העלייה לאוויר';
    if (preg_match('/סבב תיקונים|revision round/u', $stage)) return 'משוב על סבב תיקונים';
    return $short ? 'משוב על עיצובים' : 'משוב על העיצובים';
}
const FORM_FILE_MAX_MB = 60;      // לקובץ אחד (השרת מקבל עד 256MB, אבל טלפון בסלולרי נתקע בקבצים ענקיים)
const FORM_FILES_TOTAL_MB = 400;  // לכל השאלון
const FORM_FILES_MAX = 80;        // מספר קבצים לשאלון
function form_files(array $rec): array {
    $files = (array) ($rec['files'] ?? []);
    $id = (string) ($rec['id'] ?? '');
    if (!preg_match('/^[a-f0-9]{12}$/', $id)) return $files;
    foreach ((@file(data_dir() . '/uploads/' . $id . '/manifest.jsonl', FILE_IGNORE_NEW_LINES) ?: []) as $l) { $f = json_decode($l, true); if (is_array($f) && isset($f['path'], $f['name'], $f['q'])) $files[] = $f; }
    return $files;
}
function form_files_remove(string $id): void {
    if (!preg_match('/^[a-f0-9]{12}$/', $id)) return;
    $dir = data_dir() . '/uploads/' . $id;
    foreach (glob($dir . '/*') ?: [] as $f) @unlink($f);
    @rmdir($dir);
}
function leads_load(): array {
    $leads = [];
    foreach ((@file(data_dir() . '/leads.jsonl', FILE_IGNORE_NEW_LINES) ?: []) as $l) { $r = json_decode($l, true); if (is_array($r) && !empty($r['id'])) $leads[(string) $r['id']] = $r; }
    /* מי אישר את המייל שלו (מהקישור במייל ששלחנו לו) */
    foreach (json_load('lead-confirm.json') as $id => $c) if (isset($leads[(string) $id])) { $leads[(string) $id]['email_ok'] = (int) ($c['t'] ?? 0); $leads[(string) $id]['q_opened'] = (int) ($c['q'] ?? 0); }
    return $leads;
}

/* ---------- הצעות מחיר ---------- */
const Q_STATUSES = ['draft' => 'טיוטה', 'sent' => 'נשלחה', 'approved' => 'אושרה', 'declined' => 'לא רלוונטית'];
function quotes_load(): array { return json_load('quotes.json'); }
/* שמירה תחת אותה נעילה של data_update, כדי שצפייה או אישור של לקוח באותו רגע לא ימחקו שינוי בניהול (ולהפך) */
function quotes_save(array $q): bool {
    $lock = fopen(data_dir() . '/quotes.json.lock', 'c');
    if ($lock) flock($lock, LOCK_EX);
    $ok = json_save('quotes.json', $q);
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
    return $ok;
}
function quote_find_by_token(array $quotes, string $token): ?string {
    if (!preg_match('/^[a-f0-9]{24}$/', $token)) return null;
    foreach ($quotes as $num => $q) if (hash_equals((string) ($q['token'] ?? ''), $token)) return (string) $num;
    return null;
}
function quote_next_number(array $quotes): string {
    $y = (new DateTime('now', tz()))->format('Y');
    $n = 0;
    foreach (array_keys($quotes) as $k) if (preg_match('/^YYG-' . $y . '-(\d+)$/', (string) $k, $m)) $n = max($n, (int) $m[1]);
    return sprintf('YYG-%s-%03d', $y, $n + 1);
}
function quote_totals(array $q): array {
    $sub = 0.0;
    foreach ((array) ($q['items'] ?? []) as $it) $sub += (float) ($it['price'] ?? 0) * max(1, (int) ($it['qty'] ?? 1));
    $disc = min($sub, max(0.0, (float) ($q['discount']['amount'] ?? 0)));
    return ['sub' => $sub, 'discount' => $disc, 'total' => $sub - $disc];
}
function quote_url(array $q): string { return 'https://yygweb.com/q/?t=' . ($q['token'] ?? ''); }

/* ---------- שליחת מייל דרך תיבת המייל של האתר (Hostinger Mail API) ---------- */
function mail_send(string $to, string $subject, string $html, string $text, string $from = 'YYG Web Design · יהודה גורדון'): bool {
    /* ירידות שורה ותווי בקרה בנושא, בשם השולח ובכתובת יכולים להוסיף כותרות למייל. מחליפים אותם ברווח */
    $subject = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $subject));
    $from = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $from));
    if (preg_match('/[\x00-\x1F\x7F]/', $to)) return false;
    $cfg = private_config();
    /* בסביבת בדיקה בלבד (מפתח שלא קיים בשרת): המייל נכתב לקובץ במקום להישלח */
    if (!empty($cfg['mail_outbox']) && is_dir((string) $cfg['mail_outbox'])) {
        return (bool) file_put_contents($cfg['mail_outbox'] . '/' . microtime(true) . '-' . bin2hex(random_bytes(3)) . '.txt', "To: $to\nSubject: $subject\n\n$text\n");
    }
    $api = $cfg['mail_api'] ?? null;
    if (!$api || empty($api['token']) || empty($api['mailbox']) || !filter_var($to, FILTER_VALIDATE_EMAIL) || !function_exists('curl_init')) return false;
    $url = 'https://api.mail.hostinger.com/api/v1/mailboxes/' . rawurlencode((string) $api['mailbox']) . '/send';
    $payload = json_encode(['to' => [$to], 'subject' => $subject, 'html' => $html, 'text' => $text, 'displayName' => $from], JSON_UNESCAPED_UNICODE);
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $api['token'], 'Content-Type: application/json', 'Accept: application/json']]);
    curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return $code >= 200 && $code < 300;
}
/* מייל אליי */
function notify_me(string $subject, string $html, string $text): bool {
    return mail_send((string) (private_config()['to'] ?? ''), $subject, $html, $text, 'האתר של YYG Web Design');
}
/* שם השולח במיילים ללקוחות, בשפה של הלקוח */
function mail_from(bool $en): string { return $en ? 'YYG Web Design · Yehuda Gordon' : 'YYG Web Design · יהודה גורדון'; }
/* מסגרת אחידה למיילים שיוצאים ללקוחות ולמנויים */
function mail_wrap(string $title, string $body, string $footer = '', bool $en = false, bool $phone = true): string {
    // הכיוון והיישור כתובים על כל חלק במייל עצמו: ג'ימייל ותוכנות מייל אחרות זורקות את ה־dir של <html>
    $d = $en ? 'ltr' : 'rtl';
    $al = $en ? 'left' : 'right';
    $dir = ' dir="' . $d . '"';
    $ds = 'direction:' . $d . ';text-align:' . $al . ';';
    return '<!doctype html><html lang="' . ($en ? 'en' : 'he') . '" dir="' . ($en ? 'ltr' : 'rtl') . '"><body' . $dir . ' style="margin:0;padding:24px 12px;background:#F4F5F7;font-family:Arial,sans-serif;color:#151920;' . $ds . '">'
        . '<div' . $dir . ' style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #DCE0E6;' . $ds . '">'
        . '<div' . $dir . ' style="padding:12px 22px;background:#151920;color:#fff;font-size:17px;font-weight:700;' . $ds . '">' . ($en ? '<img src="https://yygweb.com/assets/img/yyg-logo-mail.png" width="62" height="48" alt="YYG Web Design" style="display:inline-block;vertical-align:middle;border:0;margin:0 12px 0 0">' : '<img src="https://yygweb.com/assets/img/yyg-logo-mail.png" width="62" height="48" alt="YYG Web Design" style="display:inline-block;vertical-align:middle;border:0;margin:0 0 0 12px">') . '<span style="vertical-align:middle">YYG Web Design · ' . ($en ? 'Web design &amp; development' : 'עיצוב ובניית אתרים') . '</span></div>'
        . '<div' . $dir . ' style="padding:22px;font-size:16px;line-height:1.65;' . $ds . '"><h1' . $dir . ' style="font-size:21px;margin:0 0 12px;' . $ds . '">' . h($title) . '</h1>' . $body . '</div>'
        . '<div' . $dir . ' style="padding:14px 22px;background:#F4F5F7;color:#5A6472;font-size:13px;line-height:1.6;' . $ds . '">' . ($footer !== '' ? $footer . '<br>' : '')
        . ($en ? 'YYG Web Design, Yehuda Gordon · ' : 'YYG Web Design, יהודה גורדון · ') . ($phone ? '054-854-0700 · ' : '') . 'yehuda@yygweb.com · yygweb.com</div></div></body></html>';
}
function mail_button(string $url, string $label): string {
    return '<p style="margin:20px 0"><a href="' . h($url) . '" style="display:inline-block;background:#E3B341;color:#1A1404;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:10px">' . h($label) . '</a></p>';
}

/* ---------- סוד לחתימות, הגבלת קצב, ועדכון בטוח של קבצי נתונים ---------- */
function site_secret(): string {
    $f = data_dir() . '/secret-acc.txt';
    $k = is_file($f) ? trim((string) @file_get_contents($f)) : '';
    if (strlen($k) < 32) { $k = bin2hex(random_bytes(32)); @file_put_contents($f, $k, LOCK_EX); @chmod($f, 0600); }
    return $k;
}
function sign(string $v): string { return hash_hmac('sha256', $v, site_secret()); }
/* אסימון לטופס פתוח (הרשמה, כניסה): חותמת זמן חתומה. מגן מרובוטים ששולחים בלי לטעון את הדף */
function form_token(): string { $t = (string) time(); return $t . '.' . sign('form' . $t); }
function form_token_age(string $tok): int {
    if (!preg_match('/^(\d{9,11})\.([0-9a-f]{64})$/', $tok, $m) || !hash_equals(sign('form' . $m[1]), $m[2])) return -1;
    $age = time() - (int) $m[1];
    return ($age < 0 || $age > 12 * 3600) ? -1 : $age;
}
/* מחזיר false אם עברו את המכסה בחלון הזמן */
function rate_ok(string $bucket, int $max, int $window): bool {
    $d = data_dir() . '/rl';
    if (!is_dir($d)) @mkdir($d, 0700, true);
    $f = $d . '/' . substr(hash('sha256', $bucket), 0, 24);
    $now = time();
    $hits = array_filter(array_map('intval', @file($f, FILE_IGNORE_NEW_LINES) ?: []), static fn($t) => $t > $now - $window);
    if (count($hits) >= $max) return false;
    $hits[] = $now;
    @file_put_contents($f, implode("\n", $hits), LOCK_EX);
    return true;
}
/* כתובת הגולש, למגבלות קצב. ה־CDN של Hostinger מוסיף את הכתובת האמיתית בסוף X-Forwarded-For.
 * מה שבתחילת הכותרת הגולש יכול לכתוב בעצמו, ולכן לוקחים את הכתובת התקינה האחרונה, ולא את הראשונה */
function client_ip(): string {
    $xff = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    foreach (array_reverse(explode(',', $xff)) as $p) { $p = trim($p); if (filter_var($p, FILTER_VALIDATE_IP)) return $p; }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '');
}
/* קריאה, שינוי ושמירה של קובץ נתונים תחת נעילה, כדי ששתי בקשות במקביל לא ימחקו זו לזו */
function data_update(string $name, callable $fn) {
    $lock = fopen(data_dir() . '/' . $name . '.lock', 'c');
    if ($lock) flock($lock, LOCK_EX);
    $data = json_load($name);
    $result = $fn($data);
    json_save($name, $data);
    if ($lock) { flock($lock, LOCK_UN); fclose($lock); }
    return $result;
}

/* ---------- תיבת המייל העסקית דרך Hostinger Mail API (קריאה, סימון ותשובה מדף הניהול) ---------- */
function mail_api(string $method, string $path, ?array $body = null, bool $raw = false) {
    $api = private_config()['mail_api'] ?? null;
    if (!$api || empty($api['token']) || empty($api['mailbox']) || !function_exists('curl_init')) return null;
    $base = (string) ($api['base'] ?? 'https://api.mail.hostinger.com/api/v1');   // base: רק לסביבת בדיקה מקומית
    $ch = curl_init($base . '/mailboxes/' . rawurlencode((string) $api['mailbox']) . $path);
    $hdr = ['Authorization: Bearer ' . $api['token'], 'Accept: ' . ($raw ? '*/*' : 'application/json')];
    $opt = [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_CONNECTTIMEOUT => 6];
    if ($body !== null) { $opt[CURLOPT_POSTFIELDS] = json_encode($body, JSON_UNESCAPED_UNICODE); $hdr[] = 'Content-Type: application/json'; }
    $opt[CURLOPT_HTTPHEADER] = $hdr;
    curl_setopt_array($ch, $opt);
    $out = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($out === false || $code < 200 || $code >= 300) { $GLOBALS['MAIL_API_ERR'] = $code; return null; }
    return $raw ? $out : (json_decode((string) $out, true) ?: []);
}
/* כמה מיילים לא נקראו בתיבת הדואר הנכנס. נשמר לשתי דקות, כדי שכל דף בניהול לא יחכה לשרת המייל */
function inbox_unread(bool $fresh = false): ?int {
    $b = adm_badges();
    if (!$fresh && isset($b['mail'], $b['mail_t']) && time() - (int) $b['mail_t'] < 120) return (int) $b['mail'];
    $r = mail_api('GET', '/folders?perPage=50');
    if (!is_array($r)) return isset($b['mail']) ? (int) $b['mail'] : null;
    $n = 0;
    foreach ($r['data'] ?? [] as $fo) if (strtoupper((string) ($fo['path'] ?? '')) === 'INBOX') $n = (int) ($fo['unreadCount'] ?? 0);
    adm_badges(['mail' => $n, 'mail_t' => time()]);
    return $n;
}

/* ---------- עיצוב משותף לדפי הניהול ---------- */
const ADMIN_CSS = ':root{--bg:#151920;--bg2:#1B212B;--panel:#262D3A;--line:#343C4B;--text:#E9EDF3;--muted:#A3ADBD;--gold:#E3B341;--cyan:#3FD8E6;--ok:#7BD88F;--warn:#F2C95A;--bad:#F08A8A}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:70px}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 system-ui,"Segoe UI",Arial,sans-serif}
a{color:#fff}.wrap{max-width:1040px;margin:0 auto;padding:20px 16px 64px}
.top{position:sticky;top:0;z-index:5;background:rgba(21,25,32,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;align-items:center;gap:6px 13px;flex-wrap:wrap;padding-block:12px}
.top b{font-size:1.05rem;margin-inline-end:auto}.top a.site-back{color:#fff;border:1.5px solid var(--gold);border-radius:999px;padding:5px 14px}.top a.site-back:hover{background:rgba(227,179,65,.12)}
.login-back{text-align:center;margin:-8vh 0 0}.login-back a{color:#fff;border:1.5px solid var(--gold);border-radius:999px;padding:7px 16px;text-decoration:none;font-weight:600}.top a{color:var(--muted);text-decoration:none;font-weight:600;font-size:.95rem;padding:6px 2px}.top a:hover{color:#fff}
h1{font-size:1.5rem;margin:8px 0 2px}h2{font-size:1.2rem;margin:36px 0 12px}.muted{color:var(--muted)}small{color:var(--muted)}
.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.kpis{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-top:16px}.kpis .card{text-decoration:none;padding:12px 14px}.kpis .big{font-size:1.8rem}
@media (max-width:700px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px}.card h3{font-size:.95rem;margin:0 0 8px;color:var(--muted)}
.big{font-size:2.1rem;font-weight:800;line-height:1.1}.row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--line)}.row:first-of-type{border-top:0}
.bars{display:grid;gap:6px}.bar{display:grid;grid-template-columns:64px 1fr 40px;align-items:center;gap:8px;font-size:.9rem}
.bar i{display:block;height:12px;border-radius:99px;background:linear-gradient(270deg,#fff,var(--cyan))}
.pages .bar{grid-template-columns:minmax(0,1fr) 120px 40px}.pages .bar span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.chips a{display:inline-flex;gap:6px;align-items:center;padding:6px 12px;border:1px solid var(--line);border-radius:99px;text-decoration:none;color:var(--text);font-size:.92rem}
.chips a.on{background:var(--text);color:var(--bg);border-color:var(--text)}
.lead{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:10px}
.lead.st-new{border-color:#5b6578;box-shadow:inset -3px 0 0 var(--cyan)}
.lead-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px}.lead-h b{font-size:1.1rem}
.tag{display:inline-block;padding:1px 9px;border-radius:99px;font-size:.8rem;font-weight:700;background:var(--bg2);border:1px solid var(--line)}
.tag.warn{color:var(--warn);border-color:#6b5a26}.tag.bad{color:var(--bad);border-color:#6b3434}.tag.ok{color:var(--ok);border-color:#2f6b45}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:10px;border:1px solid var(--line);background:var(--bg2);color:var(--text);text-decoration:none;font:600 .95rem system-ui,Arial,sans-serif;cursor:pointer}
.btn.gold{background:var(--gold);border-color:var(--gold);color:#1A1404}
.kv{display:grid;grid-template-columns:max-content 1fr;gap:4px 14px;margin:10px 0 0;font-size:.95rem}.kv dt{color:var(--muted)}.kv dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
details{margin-top:8px}summary{cursor:pointer;color:var(--muted);font-weight:600}
form.st{display:grid;grid-template-columns:180px 1fr auto;gap:8px;margin-top:10px;align-items:start}
select,textarea,input[type=password],input[type=text],input[type=tel],input[type=email],input[type=number],input[type=date]{width:100%;min-height:40px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:400 .95rem system-ui,Arial,sans-serif}
textarea{min-height:40px;resize:vertical}
.links{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}.links a{display:block;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);text-decoration:none}.links a small{display:block}
.spam{font-size:.88rem}.spam div{padding:8px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}
.g-wrap{display:grid;justify-items:center;gap:6px;min-height:44px;margin-top:16px}.g_id_signin{color-scheme:light}.or{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:.9rem;margin:16px 0 0}.or::before,.or::after{content:"";flex:1;border-top:1px solid var(--line)}
.login{max-width:380px;margin:12vh auto;padding:24px;background:var(--panel);border:1px solid var(--line);border-radius:16px}.login form{display:grid;gap:10px;margin-top:14px}
.del{display:inline}.del .btn{color:var(--bad)}
.flash{padding:10px 14px;border-radius:10px;background:#1f3a2a;border:1px solid #2f6b45;margin:12px 0}
table.list{width:100%;border-collapse:collapse;font-size:.95rem}table.list th,table.list td{padding:10px 8px;border-bottom:1px solid var(--line);text-align:right;vertical-align:middle}table.list th{color:var(--muted);font-weight:600;font-size:.85rem}
.tscroll{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:4px 10px}
@media (max-width:640px){form.st{grid-template-columns:1fr}.pages .bar{grid-template-columns:minmax(0,1fr) 70px 34px}}
body:has(.side){padding-right:248px}
.side{position:fixed;top:0;right:0;bottom:0;width:248px;z-index:30;display:flex;flex-direction:column;gap:2px;padding:16px 12px;background:#10141A;border-left:1px solid var(--line);overflow-y:auto}
.side .brand{display:flex;align-items:center;gap:10px;padding:2px 8px 14px;margin-bottom:6px;border-bottom:1px solid var(--line);color:#fff;text-decoration:none;font-weight:800;line-height:1.2}.side .brand small{font-weight:600}
.side .brand img{border-radius:10px}
.side .grp{padding:14px 12px 4px;font-size:.76rem;font-weight:700;color:var(--muted)}
.side a.nav{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:10px;color:var(--text);text-decoration:none;font-weight:600;font-size:.95rem}
.side a.nav:hover{background:var(--bg2)}.side a.nav.on{background:var(--panel);box-shadow:inset -3px 0 0 var(--gold)}
.side .badge{min-width:22px;padding:1px 7px;border-radius:99px;background:var(--cyan);color:#06222A;font-size:.78rem;font-weight:800;text-align:center}
.side-foot{margin-top:auto;display:grid;gap:6px;padding-top:12px;border-top:1px solid var(--line)}
.side-foot .site-back{color:#fff;text-align:center;border:1.5px solid var(--gold);border-radius:999px;padding:7px 14px;text-decoration:none;font-weight:700}.side-foot .site-back:hover{background:rgba(227,179,65,.12)}
.mbar{display:none}.side-dim{position:fixed;inset:0;z-index:25;background:rgba(0,0,0,.55)}
.view h2:first-child{margin-top:8px}
.recent{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-top:16px}
.recent .ritem{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:9px 10px;margin:0 -6px;border-radius:10px;color:var(--text);text-decoration:none}
.recent .ritem:hover{background:var(--bg2)}.recent .ritem b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.recent .ritem .sub{grid-column:1/-1;color:var(--muted);font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.recent .ritem small{grid-column:1/-1}.recent .ritem .tag{justify-self:end}
.recent .ritem.is-new{box-shadow:inset -3px 0 0 var(--cyan)}.recent .ritem.is-new b{color:#fff}
.recent .more{display:inline-block;margin-top:8px;color:var(--muted);text-decoration:none;font-weight:600}.recent .more:hover{color:#fff}
@media (max-width:900px){body:has(.side){padding-right:0;padding-top:58px}
 .mbar{display:flex;align-items:center;gap:12px;position:fixed;top:0;left:0;right:0;z-index:20;height:58px;padding:0 14px;background:rgba(16,20,26,.96);border-bottom:1px solid var(--line)}
 .side-open{min-height:40px;padding:6px 14px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:#fff;font:700 .95rem system-ui,Arial,sans-serif;cursor:pointer}
 .side{transform:translateX(100%);transition:transform .25s ease;box-shadow:-12px 0 40px rgba(0,0,0,.45)}.side.open{transform:none}}
@media (prefers-reduced-motion:reduce){.side{transition:none}}';

function adm_page(string $title, string $body, string $extraCss = ''): void {
    header('Content-Type: text/html; charset=utf-8');
    /* גם בדפי הכניסה לניהול: דרך ברורה חזרה לאתר */
    if (str_starts_with($body, '<div class="login">')) $body .= '<p class="login-back"><a href="/">חזרה לאתר</a></p>';
    echo '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/assets/img/yyg-icon-96.png" type="image/png"><title>' . h($title) . '</title><style>' . ADMIN_CSS . $extraCss . '</style></head><body>' . $body . '</body></html>';
    exit;
}
/* ---------- תפריט הניהול: עמודה קבועה בצד ימין (בטלפון: מגירה שנפתחת מכפתור "תפריט") ----------
 * $cur: הדף הנוכחי (inbox, mail, quotes, forms). בדף הראשי הסקריפט מסמן לפי האזור שבכתובת (#leads וכו') */
function adm_badges(array $set = []): array {
    $f = data_dir() . '/admin-badges.json';
    $b = is_file($f) ? (json_decode((string) @file_get_contents($f), true) ?: []) : [];
    if ($set) { $b = $set + $b; @file_put_contents($f, json_encode($b), LOCK_EX); }
    return $b;
}
function adm_nav(int $newLeads = -1, string $cur = ''): string {
    $b = adm_badges();
    if ($newLeads >= 0) adm_badges(['leads' => $newLeads]); else $newLeads = (int) ($b['leads'] ?? 0);
    $unread = inbox_unread();
    $badge = static fn(int $n): string => $n > 0 ? '<span class="badge">' . $n . '</span>' : '';
    $item = static fn(string $k, string $href, string $label, string $extra = '') => '<a class="nav' . ($k === $cur ? ' on' : '') . '" data-k="' . $k . '" href="' . $href . '"><span>' . $label . '</span>' . $extra . '</a>';
    return '<div class="mbar"><button class="side-open" type="button" aria-controls="side" aria-expanded="false">☰ תפריט</button><b>ניהול YYG Web Design</b></div>'
        . '<div class="side-dim" hidden></div>'
        . '<aside class="side" id="side" aria-label="תפריט הניהול">'
        . '<a class="brand" href="/admin/#home"><img src="/assets/img/yyg-icon-96.png" width="36" height="36" alt=""><span>ניהול<br><small>YYG Web Design</small></span></a>'
        . '<nav>'
        . $item('home', '/admin/#home', 'סקירה')
        . '<div class="grp">לקוחות</div>'
        . $item('leads', '/admin/#leads', 'פניות', $badge($newLeads))
        . $item('inbox', '/admin/inbox.php', 'מיילים שהתקבלו', $badge((int) $unread))
        . $item('forms', '/admin/#forms', 'שאלונים')
        . $item('quotes', '/admin/#quotes', 'הצעות מחיר')
        . '<div class="grp">קהל</div>'
        . $item('users', '/admin/#users', 'משתמשים ורשימת תפוצה')
        . $item('mail', '/admin/mail.php', 'שליחה לרשימת התפוצה')
        . $item('stats', '/admin/#stats', 'כניסות לאתר')
        . '<div class="grp">הגדרות</div>'
        . $item('google', '/admin/#google', 'כניסה לניהול ו־Google')
        . $item('spam', '/admin/#spam', 'ספאם שנחסם')
        . $item('links', '/admin/#links', 'קישורים מהירים')
        . '</nav>'
        . '<div class="side-foot"><a class="site-back" href="/">חזרה לאתר</a><a class="nav" href="/admin/?logout=1"><span>יציאה</span></a></div>'
        . '</aside>'
        . '<script>(() => {
  const side = document.getElementById("side"), dim = document.querySelector(".side-dim"), btn = document.querySelector(".side-open");
  const open = (on) => { side.classList.toggle("open", on); dim.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); };
  btn.addEventListener("click", () => open(!side.classList.contains("open")));
  dim.addEventListener("click", () => open(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  side.addEventListener("click", (e) => { if (e.target.closest("a")) open(false); });
  /* בדף הראשי: כל אזור מוצג לבד, לפי מה שבחרו בתפריט (אחרי שכל הדף נטען, כי התפריט נמצא בראש הדף) */
  const init = () => {
  const views = [...document.querySelectorAll(".view")];
  if (!views.length) return;
  const mark = (k) => side.querySelectorAll("a.nav[data-k]").forEach((a) => a.classList.toggle("on", a.dataset.k === k));
  const pick = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const el = h ? document.getElementById(h) : null;
    const sec = el ? el.closest(".view") : null;
    const v = sec ? sec.dataset.view : "home";
    views.forEach((s) => { s.hidden = s.dataset.view !== v; });
    mark(v);
    if (el && el !== sec.querySelector("h2") && el.id !== v) el.scrollIntoView(); else scrollTo(0, 0);
  };
  addEventListener("hashchange", pick);
  pick();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();</script>';
}
