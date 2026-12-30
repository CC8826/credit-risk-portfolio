<?php
require 'includes/core.php'; require 'includes/layout.php'; if (me()) go(home()); $err = ''; $email = '';
if (posted()) {
    $email = mb_strtolower(in('email')); $ip = $_SERVER['REMOTE_ADDR'] ?? ''; $pw = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
    q('DELETE FROM login_attempts WHERE attempted_at < DATE_SUB(NOW(), INTERVAL 1 DAY)');
    if ((int) val('SELECT COUNT(*) FROM login_attempts WHERE email = ? AND attempted_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)', [$email]) >= 5) $err = 'Too many wrong passwords. Wait 10 minutes, then try again.';
    else {
        $u = row('SELECT * FROM users WHERE email = ?', [$email]); $ok = password_verify($pw, $u['password_hash'] ?? '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');      // same work either way, so timing doesn't reveal who has an account
        if ($u && $ok && $u['is_active']) { session_regenerate_id(true); $_SESSION['uid'] = (int) $u['user_id']; unset($_SESSION['csrf']); q('DELETE FROM login_attempts WHERE email = ?', [$email]); q('UPDATE users SET last_login_at = NOW() WHERE user_id = ?', [$u['user_id']]); go(match ($u['role']) { 'borrower' => 'my/index.php', default => 'staff/index.php' }); }
        q('INSERT INTO login_attempts (email, ip_address) VALUES (?,?)', [mb_substr($email, 0, 150), $ip]); $err = 'That email and password don’t match an active account.';
    }
}
$demo = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true) && val("SELECT 1 FROM users WHERE email = 'borrower@example.com'");
top('Sign in'); ?><div class="pan auth"><h2>Welcome back</h2><?php if ($err): ?><p class="flash bad" role="alert"><?= e($err) ?></p><?php endif ?>
<form method="post" id="login" style="margin-top:18px"><?= csrf() . input('email', 'Email', $email, [], 'required autocomplete="username"', '', 'email') . input('password', 'Password', '', [], 'required autocomplete="current-password"', '', 'password') ?><button class="btn pri">Sign in</button></form><p class="sm mut" style="margin:16px 0 0">New here? <a href="<?= url('register.php') ?>">Create an account</a></p>
<?php if ($demo): ?><div class="demo"><p class="sm mut" style="margin:10px 0 0">Demo accounts, shown only on this computer</p><?php foreach (['borrower' => 'Borrower', 'analyst' => 'Credit analyst', 'admin' => 'Admin'] as $k => $t): ?><button type="button" class="btn" data-login="<?= $k ?>@example.com" data-pass="Demo@1234"><?= $t ?><span class="mut sm">Sign in</span></button><?php endforeach ?></div><?php endif ?></div><?php foot();
