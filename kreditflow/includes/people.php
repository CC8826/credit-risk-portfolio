<?php
declare(strict_types=1);
function check_person(string $name, string $email, int $except = 0): array {
    $e = []; if (mb_strlen($name) < 2 || mb_strlen($name) > 100) $e['full_name'] = 'Enter a name.'; if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) $e['email'] = 'Enter a valid email address.';
    elseif (val('SELECT 1 FROM users WHERE email = ? AND user_id <> ?', [$email, $except])) $e['email'] = 'That email already has an account.'; return $e;
}
function check_password(string $p): ?string { return strlen($p) < 8 || strlen($p) > 72 || !preg_match('/[A-Za-z]/', $p) || !preg_match('/\d/', $p) ? 'Use 8 to 72 characters, with a letter and a number.' : null; }
function raw(string $k): string { return is_string($_POST[$k] ?? null) ? $_POST[$k] : ''; }
