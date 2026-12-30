<?php
// Creates the database and sample data. Works only from this computer.
require 'includes/core.php'; require 'includes/credit.php'; require 'includes/layout.php'; require 'database/seed.php';
$local = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true); $err = ''; $done = false; $has = false;
if (!$local) { http_response_code(403); exit('Setup only runs on the computer that hosts the system.'); }
try { connect()->query('SELECT 1 FROM audit_log LIMIT 1'); $has = true; } catch (PDOException) {}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    if (!hash_equals($_SESSION['csrf'] ?? '', (string) ($_POST['csrf'] ?? ''))) $err = 'That form had expired. Please try again.';
    elseif ($has && in('sure') !== 'RESET') $err = 'Type RESET to replace the data you have now.';
    else try {
        set_time_limit(120); $p = connect(false); $n = '`' . DB_NAME . '`'; $p->exec("DROP DATABASE IF EXISTS $n"); $p->exec("CREATE DATABASE $n CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"); $p->exec("USE $n");
        $end = ';'; $sql = ''; foreach (file('database/schema.sql') as $line) { if (preg_match('/^\s*(--.*)?$/', $line)) continue; if (preg_match('/^DELIMITER (\S+)/', $line, $m)) { $end = $m[1]; continue; } $sql .= $line; if (str_ends_with(rtrim($line), $end)) { $p->exec(substr(rtrim($sql), 0, -strlen($end))); $sql = ''; } }
        tx('seed'); $_SESSION = ['csrf' => bin2hex(random_bytes(32))]; $done = true;
    } catch (Throwable $x) { error_log((string) $x); $err = $x instanceof PDOException && in_array($x->getCode(), [2002, 1045], true) ? ($x->getCode() === 1045 ? 'MySQL refused the user name or password. Check includes/config.php.' : 'MySQL is not running. Open the XAMPP Control Panel and start MySQL, then try again.') : 'Setup stopped: ' . $x->getMessage(); }
}
?><!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Set up <?= APP_NAME ?></title><link rel="stylesheet" href="<?= asset('app.css') ?>"></head><body class="open">
<header id="pub"><span class="logo"><?= logo() ?></span></header><main><div class="pan auth">
<?php if ($done): ?><h2>It’s ready</h2><p class="mut">Sign in with one of these. The password for all three is <strong><?= DEMO_PASS ?></strong></p><table><tr><td>Admin</td><td>admin@example.com</td></tr><tr><td>Credit analyst</td><td>analyst@example.com</td></tr><tr><td>Borrower</td><td>borrower@example.com</td></tr></table><p style="margin-top:20px"><a class="btn pri" href="<?= url() ?>">Open <?= APP_NAME ?></a></p>
<?php else: ?><h2><?= $has ? 'Start again with fresh data' : 'Set up ' . APP_NAME ?></h2><p class="mut"><?= $has ? 'This deletes everything in the system and puts the sample data back.' : 'This creates the database and fills it with made-up customers and loans. Start Apache and MySQL in XAMPP first.' ?></p><?php if ($err): ?><p class="flash bad"><?= e($err) ?></p><?php endif ?>
<form method="post"><?= csrf() ?><?php if ($has) echo input('sure', 'Type RESET to confirm', '', [], 'autocomplete="off" required') ?><button class="btn pri"><?= $has ? 'Delete everything and reset' : 'Create the database' ?></button></form><?php if ($has): ?><p style="margin-top:14px"><a href="<?= url() ?>">Go back without changing anything</a></p><?php endif ?><?php endif ?></div></main></body></html>
