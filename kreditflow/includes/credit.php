<?php
// The credit engine: scoring, repayment schedules, payments. No HTML in here.
declare(strict_types=1);

function policy(bool $fresh = false): array { static $p; if ($fresh) $p = null; return $p ??= array_map('floatval', array_column(rows('SELECT setting_key, setting_value FROM policy_settings'), 'setting_value', 'setting_key')); }
function bands(bool $fresh = false): array { static $b; if ($fresh) $b = null; if ($b === null) { $b = []; foreach (rows('SELECT * FROM scorecard_bands ORDER BY band_id') as $r) $b[$r['item_key']][] = $r; } return $b; }
function labels(string $item): array { return array_column(bands()[$item], 'label'); }
function instalment(float $amount, float $rate, int $months): float { $r = $rate / 1200; return round($r > 0 ? $amount * $r / (1 - (1 + $r) ** -$months) : $amount / $months, 2); }
function grade_of(int $score, array $p): string { return $score >= $p['grade_a'] ? 'A' : ($score >= $p['grade_b'] ? 'B' : ($score >= $p['grade_c'] ? 'C' : ($score >= $p['grade_d'] ? 'D' : 'E'))); }

/** Scores one application and checks it against policy. */
function assess(array $a): array {
    $p = policy(); $income = (float) $a['monthly_income']; $pay = instalment((float) $a['amount'], (float) $a['annual_rate'], (int) $a['term_months']);
    $used = $a['card_limit'] > 0 ? $a['card_balance'] / $a['card_limit'] : ($a['card_balance'] > 0 ? 9 : 0);
    $ratio = ($a['monthly_debt'] + $a['housing_cost'] + $pay) / $income;
    $x = ['lti' => $a['amount'] / ($income * 12), 'dti' => $a['monthly_debt'] / $income * 100, 'revol_util' => $used * 100, 'history' => (float) $a['credit_years'],
        'employment' => $a['employment'], 'purpose' => $a['purpose'], 'home' => $a['home_status'], 'term' => $a['term_months'] <= 36 ? 'Up to 36 months' : 'Over 36 months'];
    $items = []; $score = 0;
    foreach (bands() as $key => $list) {
        $hit = $list[0];
        foreach ($list as $b) if ($b['lower_bound'] !== null ? $x[$key] >= (float) $b['lower_bound'] : $x[$key] === $b['label']) $hit = $b;
        $items[] = ['item' => $hit['item_name'], 'detail' => $hit['label'], 'points' => (int) $hit['points'], 'best' => (int) max(array_column($list, 'points'))]; $score += (int) $hit['points'];
    }
    $checks = [
        ['Debt payments within ' . (0 + $p['max_debt_ratio']) . '% of income', pct($ratio), $ratio * 100 <= $p['max_debt_ratio']],
        ['No more than ' . (0 + $p['max_late']) . ' late payments in 2 years', (string) $a['late_payments'], $a['late_payments'] <= $p['max_late']],
        ['Income of at least ' . rm($p['min_income']), rm($income), $income >= $p['min_income']],
        ['Card balance within its limit', $a['card_limit'] > 0 ? pct($used, 0) : ($a['card_balance'] > 0 ? 'No limit given' : 'No card'), $used <= 1],
    ];
    $failed = count(array_filter($checks, fn($c) => !$c[2]));
    return ['score' => $score, 'grade' => grade_of($score, $p), 'chance' => 1 / (1 + exp(($score - $p['score_offset']) / $p['score_factor'])), 'instalment' => $pay, 'ratio' => $ratio, 'items' => $items, 'checks' => $checks, 'failed' => $failed,
        'decision' => $score < $p['decline_below'] || $failed ? 'decline' : ($score < $p['approve_at'] ? 'refer' : 'approve')];
}

const APP_FIELDS = ['product_id', 'amount', 'term_months', 'annual_rate', 'purpose', 'monthly_income', 'monthly_debt', 'housing_cost', 'card_balance', 'card_limit', 'credit_years', 'late_payments', 'employment', 'home_status'];
/** Reads and checks the application form. Returns [values, errors by field]. */
function read_application(): array {
    $e = []; $a = ['product_id' => (int) in('product_id'), 'purpose' => in('purpose'), 'employment' => in('employment'), 'home_status' => in('home_status')];
    foreach (['amount', 'monthly_income', 'monthly_debt', 'housing_cost', 'card_balance', 'card_limit', 'credit_years', 'late_payments', 'term_months'] as $k) { $a[$k] = num($k); if (is_nan($a[$k])) { $e[$k] = 'Enter a number.'; $a[$k] = 0; } elseif ($a[$k] < 0) $e[$k] = 'Must be zero or more.'; elseif ($a[$k] > 9999999) $e[$k] = 'That number is too large.'; }
    foreach (['credit_years' => 80, 'late_payments' => 99, 'term_months' => 480] as $k => $max) { if ($a[$k] != floor($a[$k])) $e[$k] = 'Use a whole number.'; elseif ($a[$k] > $max) $e[$k] = "Must be $max or less."; $a[$k] = (int) $a[$k]; }
    $p = row('SELECT * FROM loan_products WHERE product_id = ? AND is_active = 1', [$a['product_id']]);
    if (!$p) $e['product_id'] = 'Choose a loan.';
    else {
        $a['annual_rate'] = (float) $p['annual_rate'];
        if ($a['amount'] < $p['min_amount'] || $a['amount'] > $p['max_amount']) $e['amount'] ??= 'This loan is from ' . rm($p['min_amount']) . ' to ' . rm($p['max_amount']) . '.';
        if ($a['term_months'] < $p['min_term'] || $a['term_months'] > $p['max_term']) $e['term_months'] ??= "Choose {$p['min_term']} to {$p['max_term']} months.";
    }
    if ($a['monthly_income'] <= 0) $e['monthly_income'] ??= 'Enter your income.';
    foreach (['purpose' => 'purpose', 'employment' => 'employment', 'home_status' => 'home'] as $k => $item) if (!in_array($a[$k], labels($item), true)) $e[$k] = 'Choose one from the list.';
    return [$a, $e];
}
/** Creates an application, or re-scores one that is still waiting. */
function save_application(int $user, array $a, ?int $id = null, ?string $created = null): int {
    $r = assess($a); $f = array_intersect_key($a, array_flip(APP_FIELDS)) + ['score' => $r['score'], 'grade' => $r['grade'], 'default_chance' => round($r['chance'], 4), 'instalment' => $r['instalment'], 'debt_ratio' => round(min($r['ratio'], 9999), 4), 'system_decision' => $r['decision']];
    if ($id) { q('UPDATE applications SET ' . implode(', ', array_map(fn($k) => "$k = ?", array_keys($f))) . ' WHERE application_id = ?', [...array_values($f), $id]); q('DELETE FROM application_results WHERE application_id = ?', [$id]); }
    else { $f += ['user_id' => $user, 'created_at' => $created ?? date('Y-m-d H:i:s')]; q('INSERT INTO applications (' . implode(', ', array_keys($f)) . ') VALUES (' . implode(',', array_fill(0, count($f), '?')) . ')', array_values($f)); $id = (int) db()->lastInsertId(); }
    foreach ($r['items'] as $i) q("INSERT INTO application_results (application_id, kind, item, detail, points, best_points) VALUES (?, 'points', ?, ?, ?, ?)", [$id, $i['item'], $i['detail'], $i['points'], $i['best']]);
    foreach ($r['checks'] as $c) q("INSERT INTO application_results (application_id, kind, item, detail, passed) VALUES (?, 'check', ?, ?, ?)", [$id, $c[0], $c[1], (int) $c[2]]);
    return $id;
}
/** Same day each month, but the last day when a month is shorter. */
function add_months(string $date, int $n): string { [$y, $m, $d] = array_map('intval', explode('-', $date)); $t = $y * 12 + $m - 1 + $n; $y = intdiv($t, 12); $m = $t % 12 + 1; return sprintf('%04d-%02d-%02d', $y, $m, min($d, (int) date('t', mktime(0, 0, 0, $m, 1, $y)))); }
/** Pays out an approved application: one loan and its full repayment schedule. Call inside tx(). */
function open_loan(int $appId, ?string $on = null): int {
    $a = row("SELECT * FROM applications WHERE application_id = ? AND status = 'approved' FOR UPDATE", [$appId]);
    if (!$a) throw new DomainException('This offer is no longer open.');
    $on ??= date('Y-m-d'); $n = (int) $a['term_months']; $pay = (float) $a['instalment']; $left = (float) $a['amount']; $r = $a['annual_rate'] / 1200;
    q('INSERT INTO loans (application_id, user_id, amount, annual_rate, term_months, instalment, default_chance, disbursed_on) VALUES (?,?,?,?,?,?,?,?)', [$appId, $a['user_id'], $a['amount'], $a['annual_rate'], $n, $pay, $a['default_chance'], $on]);
    $loan = (int) db()->lastInsertId();
    for ($i = 1; $i <= $n; $i++) {
        $int = round($left * $r, 2); $prin = $i === $n ? round($left, 2) : round($pay - $int, 2); $left = round($left - $prin, 2);   // the last instalment clears the rounding
        q('INSERT INTO instalments (loan_id, seq, due_date, amount_due, principal, interest) VALUES (?,?,?,?,?,?)', [$loan, $i, add_months($on, $i), round($prin + $int, 2), $prin, $int]);
    }
    q("UPDATE applications SET status = 'accepted' WHERE application_id = ?", [$appId]);
    return $loan;
}
/** Records a payment. The loan row is locked first, so two payments at once can't overpay it. Call inside tx(). */
function record_payment(int $loan, float $amount, string $method, string $on, ?int $by): int {
    $l = row('SELECT * FROM loans WHERE loan_id = ? FOR UPDATE', [$loan]); $left = (float) val('SELECT SUM(amount_due - amount_paid) FROM instalments WHERE loan_id = ?', [$loan]); $amount = round($amount, 2);
    if (!$l || $l['status'] !== 'active') throw new DomainException('This loan is not open for payments.');
    if (is_nan($amount) || $amount < 0.01) throw new DomainException('Enter an amount above zero.');
    if ($amount > $left + 0.001) throw new DomainException('That is more than the ' . rm($left, 2) . ' left to pay.');
    $d = DateTime::createFromFormat('!Y-m-d', $on);
    if (!$d || $d->format('Y-m-d') !== $on || $on > date('Y-m-d') || $on < $l['disbursed_on']) throw new DomainException('Choose a date between ' . day($l['disbursed_on']) . ' and today.');
    if (!in_array($method, METHODS, true)) throw new DomainException('Choose a payment method.');
    q('INSERT INTO payments (loan_id, amount, method, paid_on, recorded_by) VALUES (?,?,?,?,?)', [$loan, $amount, $method, $on, $by]);
    $id = (int) db()->lastInsertId(); q('CALL sp_apply_payments(?)', [$loan])->closeCursor(); return $id;
}
const METHODS = ['FPX online banking', 'Debit card', 'E-wallet', 'Cash at counter'];
function void_payment(int $id, string $why, int $by): array {
    $p = row('SELECT p.*, l.status, l.user_id FROM payments p JOIN loans l ON l.loan_id = p.loan_id WHERE payment_id = ? FOR UPDATE', [$id]);
    if (!$p || $p['voided_at']) throw new DomainException('That payment was already voided.');
    if (mb_strlen($why) < 4) throw new DomainException('Give a reason for the void.');
    q('UPDATE payments SET voided_at = NOW(), voided_by = ?, void_reason = ? WHERE payment_id = ?', [$by, mb_substr($why, 0, 200), $id]);
    q('CALL sp_apply_payments(?)', [$p['loan_id']])->closeCursor(); return $p;
}
