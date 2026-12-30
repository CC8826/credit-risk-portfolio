<?php
// Database connection, sessions, security and small helpers used on every page.
declare(strict_types=1);
require_once __DIR__ . '/config.php'; require_once __DIR__ . '/upgrade.php';
date_default_timezone_set('Asia/Kuala_Lumpur');

// Works in any folder name under htdocs, so nothing is hard-coded.
define('BASE', (function () {
    $root = str_replace('\\', '/', (string) realpath($_SERVER['DOCUMENT_ROOT'] ?? ''));
    $here = str_replace('\\', '/', (string) realpath(dirname(__DIR__)));
    return $root !== '' && stripos($here, $root) === 0 ? rtrim(substr($here, strlen($root)), '/') : '';
})());

function connect(bool $withDb = true): PDO {
    return new PDO('mysql:host=' . DB_HOST . ($withDb ? ';dbname=' . DB_NAME : '') . ';charset=utf8mb4', DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+08:00'",
    ]);
}
function db(): PDO { static $pdo; if (!$pdo) { $pdo = connect(); upgrade($pdo); } return $pdo; }
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }   // every query goes through a prepared statement
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []): ?array { return q($sql, $p)->fetch() ?: null; }
function val(string $sql, array $p = []): mixed { return q($sql, $p)->fetchColumn(); }
function tx(callable $f): mixed {                                                   // all or nothing
    db()->beginTransaction();
    try { $r = $f(); db()->commit(); return $r; } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
}

// Output
function e(mixed $v): string { return htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8'); }
function rm(mixed $v, int $d = 0): string { return 'RM' . number_format((float) $v, $d); }
function pct(mixed $v, int $d = 1): string { return number_format((float) $v * 100, $d) . '%'; }
function day(?string $d): string { return $d ? date('j M Y', strtotime($d)) : ''; }
function when(?string $d): string { return $d ? date('j M Y, g:i a', strtotime($d)) : 'Never'; }
function url(string $path = ''): string { return BASE . '/' . ltrim($path, '/'); }
function go(string $path): never { header('Location: ' . url($path)); exit; }
function plural(int $n, string $one, ?string $many = null): string { return number_format($n) . ' ' . ($n === 1 ? $one : ($many ?? $one . 's')); }

// Session and who is signed in
if (PHP_SAPI !== 'cli') {
    session_name('kreditflow');
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS']), 'path' => BASE . '/']);
    session_start();
    header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; form-action 'self'; base-uri 'self'");
    header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: same-origin'); header('Cache-Control: no-store');
    if (basename($_SERVER['SCRIPT_NAME']) !== 'setup.php') {
        try { db(); val('SELECT 1 FROM audit_log LIMIT 1'); } catch (PDOException) { go('setup.php'); }
        set_exception_handler(function (Throwable $x) {                              // never show SQL or file paths to a visitor
            error_log((string) $x); http_response_code(500);
            echo '<!DOCTYPE html><meta charset="utf-8"><title>Something went wrong</title><p style="font:18px system-ui;padding:40px">Something went wrong and nothing was saved. <a href="' . e(url()) . '">Go back to the start</a>.</p>';
        });
    }
}
function me(): ?array {
    static $u = false;
    if ($u === false) {
        $u = empty($_SESSION['uid']) ? null : row('SELECT * FROM users WHERE user_id = ? AND is_active = 1', [$_SESSION['uid']]);
        if (!$u && !empty($_SESSION['uid'])) { $_SESSION = []; }
        if ($u) q('SET @app_user = ' . (int) $u['user_id']);                          // the database triggers record this user
    }
    return $u;
}
function uid(): int { return (int) (me()['user_id'] ?? 0); }
function home(): string { return match (me()['role'] ?? '') { 'borrower' => 'my/index.php', 'analyst', 'admin' => 'staff/index.php', default => 'index.php' }; }
function need(string ...$roles): array {
    $u = me();
    if (!$u) { flash('Please sign in first.', 'bad'); go('login.php'); }
    if ($roles && !in_array($u['role'], $roles, true)) { http_response_code(403); flash('You don’t have access to that page.', 'bad'); go(home()); }
    return $u;
}
function flash(string $m, string $kind = 'ok'): void { $_SESSION['flash'][] = [$m, $kind]; }
function csrf(): string { return '<input type="hidden" name="csrf" value="' . e($_SESSION['csrf'] ??= bin2hex(random_bytes(32))) . '">'; }
function posted(): bool {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') return false;
    if (!hash_equals($_SESSION['csrf'] ?? '', (string) ($_POST['csrf'] ?? ''))) { flash('That form had expired. Please try again.', 'bad'); go(me() ? home() : 'login.php'); }
    return true;
}
function in(string $k, string $or = ''): string { $v = $_POST[$k] ?? $_GET[$k] ?? $or; return is_string($v) ? trim($v) : $or; }
function num(string $k): float { $v = str_replace(',', '', in($k, '0')); return is_numeric($v) ? (float) $v : NAN; }
function audit(string $action, string $entity, ?int $id, string $details = ''): void { q('INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?,?,?,?,?)', [uid() ?: null, $action, $entity, $id, mb_substr($details, 0, 255)]); }
function notify(int $user, string $title, string $body, string $link = ''): void { q('INSERT INTO notifications (user_id, title, body, link) VALUES (?,?,?,?)', [$user, $title, $body, $link]); }

// Lists: one page at a time, with the search and filters kept in the links
function paged(string $select, string $from, array $p, string $order, int $size = 12): array {
    $n = (int) val("SELECT COUNT(*) $from", $p); $pages = max(1, (int) ceil($n / $size)); $at = min(max(1, (int) in('page', '1')), $pages);
    return ['rows' => rows("SELECT $select $from ORDER BY $order LIMIT $size OFFSET " . ($at - 1) * $size, $p), 'n' => $n, 'pages' => $pages, 'at' => $at];
}
function pager(array $l): string {
    if ($l['pages'] < 2) return '';
    $to = fn($p) => '?' . e(http_build_query(['page' => $p] + $_GET));
    return '<nav class="pager" aria-label="Pages">' . ($l['at'] > 1 ? '<a class="btn" href="' . $to($l['at'] - 1) . '">Previous</a>' : '') . '<span>Page ' . $l['at'] . ' of ' . $l['pages'] . '</span>' . ($l['at'] < $l['pages'] ? '<a class="btn" href="' . $to($l['at'] + 1) . '">Next</a>' : '') . '</nav>';
}
function csv(string $name, array $head, array $rows): never {
    header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="' . $name . '"');
    $safe = fn($v) => is_string($v) && !is_numeric($v) && preg_match('/^[=+\-@\t]/', $v) ? "'" . $v : $v;     // stops a name such as =1+1 running in Excel
    $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF"); fputcsv($o, $head, ',', '"', '');
    foreach ($rows as $r) fputcsv($o, array_map($safe, array_values($r)), ',', '"', '');
    exit;
}
