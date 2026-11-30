<?php
/*
 * YYG Web Design: מיילים שהתקבלו. https://yygweb.com/admin/inbox.php
 * התיבה yehuda@yygweb.com דרך Hostinger Mail API: רשימה, קריאה, תשובה והורדת קבצים מצורפים.
 * המייל מוצג כטקסט בלבד (בלי HTML, תמונות או סקריפטים מהשולח), כדי שמייל זדוני לא יוכל להריץ שום דבר בדף הניהול.
 */
declare(strict_types=1);
require __DIR__ . '/_lib.php';
adm_headers();
if (!adm_authed()) { header('Location: /admin/', true, 303); exit; }

const FOLDERS = ['INBOX' => 'דואר נכנס', 'INBOX.Sent' => 'נשלח', 'INBOX.Junk' => 'ספאם'];
$f = (string) ($_GET['f'] ?? $_POST['f'] ?? 'INBOX');
if (!isset(FOLDERS[$f])) $f = 'INBOX';
$fp = '/folders/' . rawurlencode($f) . '/messages';
$uid = (int) ($_GET['uid'] ?? $_POST['uid'] ?? 0);
$csrf = adm_csrf();
$self = static fn(array $q = []): string => '/admin/inbox.php?' . http_build_query(['f' => $GLOBALS['f']] + $q);

/* שם וכתובת מהשדה from/to, בכל אחת מהצורות שהשירות מחזיר */
function who($x): array {
    if (is_array($x) && isset($x['address'])) return [(string) ($x['name'] ?? ''), (string) $x['address']];
    if (is_array($x) && isset($x[0])) return who($x[0]);
    if (is_string($x)) return ['', $x];
    return ['', ''];
}
function who_txt($x): string { [$n, $a] = who($x); return $n !== '' ? "$n <$a>" : $a; }
function when(string $iso): string {
    try { $d = (new DateTime($iso))->setTimezone(tz()); } catch (Throwable $e) { return ''; }
    $today = (new DateTime('now', tz()))->format('Y-m-d');
    return $d->format('Y-m-d') === $today ? $d->format('H:i') : $d->format('d/m H:i');
}
/* טקסט קריא מתוכן המייל. אם יש רק HTML, מורידים את התגיות */
function plain(array $t): string {
    $txt = trim((string) ($t['text'] ?? ''));
    if ($txt !== '') return $txt;
    $html = (string) ($t['html'] ?? '');
    $html = preg_replace('~<(script|style|head)[^>]*>.*?</\1>~is', '', $html);
    $html = preg_replace('~<br\s*/?>|</(p|div|tr|li|h[1-6])>~i', "\n", $html);
    return trim(preg_replace("/\n{3,}/", "\n\n", html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
}

/* ---------- הורדת קובץ מצורף ---------- */
if (isset($_GET['att']) && $uid > 0) {
    $att = (string) $_GET['att'];
    $msg = mail_api('GET', "$fp/$uid")['data'] ?? null;
    $meta = null;
    foreach (($msg['attachments'] ?? []) as $a) if ((string) ($a['id'] ?? '') === $att) $meta = $a;
    $bin = $meta ? mail_api('GET', "$fp/$uid/attachments/" . rawurlencode($att), null, true) : null;
    if (!is_string($bin)) { http_response_code(404); exit('הקובץ לא נמצא'); }
    $name = preg_replace('/[^\p{L}\p{N}._ -]+/u', '_', (string) ($meta['filename'] ?? 'attachment')) ?: 'attachment';
    header('Content-Type: application/octet-stream');
    header("Content-Disposition: attachment; filename=\"file\"; filename*=UTF-8''" . rawurlencode($name));
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    echo $bin; exit;
}

/* ---------- תשובה מהניהול ---------- */
$err = '';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && ($_POST['do'] ?? '') === 'reply') {
    if (!hash_equals($csrf, (string) ($_POST['csrf'] ?? ''))) { header('Location: ' . $self(['uid' => $uid]), true, 303); exit; }
    $body = trim(str_replace("\r\n", "\n", (string) ($_POST['body'] ?? '')));
    $orig = mail_api('GET', "$fp/$uid")['data'] ?? null;
    [, $to] = who($orig['from'] ?? null);
    if ($body === '') $err = 'כתבו תשובה לפני השליחה.';
    elseif (!$orig || !filter_var($to, FILTER_VALIDATE_EMAIL)) $err = 'לא מצאתי לאן לענות. אפשר לענות מתיבת המייל.';
    else {
        $subject = (string) ($orig['subject'] ?? '');
        if (!preg_match('/^\s*(re|תשובה)\s*:/iu', $subject)) $subject = 'Re: ' . $subject;
        $html = '<div dir="auto" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6">' . nl2br(h($body)) . '</div>';
        $ok = mail_api('POST', '/send', ['to' => [$to], 'subject' => trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $subject)), 'text' => $body, 'html' => $html,
            'displayName' => mail_from(false), 'inReplyTo' => ['uid' => $uid, 'folder' => $f]]);
        if ($ok !== null) { header('Location: ' . $self(['uid' => $uid, 'sent' => 1]), true, 303); exit; }
        $err = 'השליחה לא הצליחה (' . (int) ($GLOBALS['MAIL_API_ERR'] ?? 0) . '). אפשר לנסות שוב, או לענות מתיבת המייל.';
    }
}

$extraCss = '.box{background:var(--panel);border:1px solid var(--line);border-radius:14px}
.mlist a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;padding:12px 14px;border-top:1px solid var(--line);color:var(--text);text-decoration:none}
.mlist a:first-child{border-top:0}.mlist a:hover{background:var(--bg2)}
.mlist .from{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mlist .sub{grid-column:1/-1;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mlist .t{color:var(--muted);font-size:.88rem}
.mlist a.unseen .from,.mlist a.unseen .sub{color:#fff;font-weight:800}.mlist a.unseen{box-shadow:inset -3px 0 0 var(--cyan)}
.msg-h{padding:16px 18px;border-bottom:1px solid var(--line)}.msg-h h1{font-size:1.25rem;margin:0 0 8px;overflow-wrap:anywhere}
.msg-b{padding:18px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7;max-height:70vh;overflow:auto}
.atts{display:flex;flex-wrap:wrap;gap:8px;padding:0 18px 16px}
.reply{margin-top:14px;padding:16px 18px}.reply textarea{min-height:160px}
.pager{display:flex;gap:10px;justify-content:center;margin-top:12px}';

ob_start();
echo adm_nav(-1, 'inbox');
echo '<main class="wrap">';
echo '<div class="chips">';
foreach (FOLDERS as $k => $label) echo '<a href="/admin/inbox.php?f=' . h(rawurlencode($k)) . '" class="' . ($k === $f && !$uid ? 'on' : '') . '">' . h($label) . '</a>';
echo '<a href="https://mail.hostinger.com/" target="_blank" rel="noopener">לתיבה המלאה ↗</a></div>';

if ($uid > 0) {
    /* ---------- מייל אחד ---------- */
    $m = mail_api('GET', "$fp/$uid")['data'] ?? null;
    $t = $m ? (mail_api('GET', "$fp/$uid/text")['data'] ?? []) : [];
    if (!$m) {
        echo '<h1>המייל לא נמצא</h1><p class="muted">ייתכן שהוא נמחק או הועבר. <a href="' . h($self()) . '">חזרה לרשימה</a></p>';
    } else {
        if (!empty($m['unseen'])) { mail_api('PATCH', "$fp/$uid", ['addFlags' => ['\\Seen']]); inbox_unread(true); }
        [$fn, $fa] = who($m['from'] ?? null);
        if (isset($_GET['sent'])) echo '<p class="flash">התשובה נשלחה.</p>';
        echo '<p><a href="' . h($self()) . '">→ חזרה ל' . h(FOLDERS[$f]) . '</a></p>';
        echo '<article class="box"><div class="msg-h"><h1>' . h(($m['subject'] ?? '') !== '' ? $m['subject'] : '(בלי נושא)') . '</h1>'
            . '<dl class="kv"><dt>מאת</dt><dd><bdi>' . h($fn !== '' ? "$fn · $fa" : $fa) . '</bdi></dd>'
            . '<dt>אל</dt><dd><bdi>' . h(implode(', ', array_map('who_txt', (array) ($m['to'] ?? [])))) . '</bdi></dd>'
            . '<dt>מתי</dt><dd>' . h(fmt_time(strtotime((string) ($m['date'] ?? 'now')) ?: time())) . '</dd></dl></div>'
            . '<div class="msg-b" dir="auto">' . h(plain($t)) . '</div>';
        $atts = array_filter((array) ($m['attachments'] ?? []), static fn($a) => empty($a['inline']));
        if ($atts) {
            echo '<div class="atts">';
            foreach ($atts as $a) echo '<a class="btn" href="' . h($self(['uid' => $uid, 'att' => (string) ($a['id'] ?? '')])) . '">⬇ ' . h((string) ($a['filename'] ?? 'קובץ')) . ' <small>' . h(number_format(((int) ($a['sizeBytes'] ?? 0)) / 1024, 0)) . 'KB</small></a>';
            echo '</div>';
        }
        echo '</article>';
        if ($f !== 'INBOX.Sent' && filter_var($fa, FILTER_VALIDATE_EMAIL)) {
            echo '<form class="box reply" method="post" action="/admin/inbox.php"><input type="hidden" name="do" value="reply"><input type="hidden" name="csrf" value="' . h($csrf) . '">'
                . '<input type="hidden" name="f" value="' . h($f) . '"><input type="hidden" name="uid" value="' . $uid . '">'
                . '<label for="rb"><b>תשובה ל־<bdi>' . h($fa) . '</bdi></b></label>'
                . ($err ? '<p style="color:var(--bad)" role="alert">' . h($err) . '</p>' : '')
                . '<textarea id="rb" name="body" dir="auto" required>' . h((string) ($_POST['body'] ?? '')) . '</textarea>'
                . '<div class="acts"><button class="btn gold" type="submit">שליחת התשובה</button><small class="muted">נשלח מ־yehuda@yygweb.com, ויופיע ב"נשלח".</small></div></form>';
        }
    }
} else {
    /* ---------- רשימה ---------- */
    $page = max(1, (int) ($_GET['p'] ?? 1));
    $r = mail_api('GET', "$fp?perPage=30&page=$page&sort=-uid");
    echo '<h1>' . h(FOLDERS[$f]) . '</h1>';
    if ($r === null) {
        echo '<p class="muted">לא הצלחתי להתחבר לתיבת המייל כרגע (' . (int) ($GLOBALS['MAIL_API_ERR'] ?? 0) . '). אפשר לנסות שוב בעוד רגע, או לפתוח את <a href="https://mail.hostinger.com/" target="_blank" rel="noopener">התיבה המלאה</a>.</p>';
    } else {
        $list = $r['data'] ?? [];
        $pg = $r['pagination'] ?? [];
        if ($f === 'INBOX') inbox_unread(true);
        echo '<p class="muted">' . (int) ($pg['total'] ?? count($list)) . ' מיילים. מייל שלא נקרא מסומן בפס בצד. מיילים לתיבה מגיעים גם לג׳ימייל שלך.</p>';
        if (!$list) echo '<div class="box" style="padding:18px">אין כאן מיילים עדיין.</div>';
        else {
            echo '<div class="box mlist">';
            foreach ($list as $m) {
                $peer = $f === 'INBOX.Sent' ? 'אל: ' . implode(', ', array_map(static fn($x) => who($x)[1], (array) ($m['to'] ?? []))) : (function ($x) { [$n, $a] = who($x); return $n !== '' ? $n : $a; })($m['from'] ?? null);
                echo '<a class="' . (!empty($m['unseen']) ? 'unseen' : '') . '" href="' . h($self(['uid' => (int) $m['uid']])) . '">'
                    . '<span class="from"><bdi>' . h($peer) . '</bdi>' . (!empty($m['attachments']) ? ' 📎' : '') . '</span><span class="t">' . h(when((string) ($m['date'] ?? ''))) . '</span>'
                    . '<span class="sub">' . h(($m['subject'] ?? '') !== '' ? $m['subject'] : '(בלי נושא)') . '</span></a>';
            }
            echo '</div>';
            $pages = (int) ($pg['totalPages'] ?? 1);
            if ($pages > 1) {
                echo '<div class="pager">';
                if ($page > 1) echo '<a class="btn" href="' . h($self(['p' => $page - 1])) . '">→ חדשים יותר</a>';
                if ($page < $pages) echo '<a class="btn" href="' . h($self(['p' => $page + 1])) . '">ישנים יותר ←</a>';
                echo '</div>';
            }
        }
    }
}
echo '</main>';
adm_page('מיילים שהתקבלו | YYG Web Design', (string) ob_get_clean(), $extraCss);
