<?php
require '../includes/core.php'; require '../includes/credit.php'; require '../includes/layout.php'; need('borrower'); $err = []; $id = (int) in('id'); $old = null;
if ($id) { $old = row("SELECT * FROM applications WHERE application_id = ? AND user_id = ? AND status = 'submitted'", [$id, uid()]); if (!$old) { flash('That application can’t be changed any more.', 'bad'); go('my/index.php'); } }
$last = $old ?? row('SELECT * FROM applications WHERE user_id = ? ORDER BY application_id DESC LIMIT 1', [uid()]);      // saves typing the same details twice
$f = ['product_id' => (int) in('product') ?: ($old['product_id'] ?? 0), 'amount' => $old ? 0 + $old['amount'] : '', 'term_months' => $old['term_months'] ?? 24, 'purpose' => $old['purpose'] ?? 'Other (medical, moving, etc.)'] + array_map(fn($v) => is_numeric($v) ? 0 + $v : $v, array_intersect_key($last ?? ['monthly_income' => '', 'monthly_debt' => 0, 'housing_cost' => 0, 'card_balance' => 0, 'card_limit' => 0, 'credit_years' => 0, 'late_payments' => 0, 'employment' => '1 year or more', 'home_status' => 'Rent / other'], array_flip(APP_FIELDS)));
if (posted()) {
    [$f, $err] = read_application();
    if (!$err) {
        try { $id = tx(function () use ($f, $old) {
            row('SELECT user_id FROM users WHERE user_id = ? FOR UPDATE', [uid()]);
            if ($old && !row("SELECT 1 FROM applications WHERE application_id = ? AND status = 'submitted' FOR UPDATE", [$old['application_id']])) throw new DomainException('An analyst has just decided this application, so it can’t be changed.');
            if (!$old && (int) val("SELECT COUNT(*) FROM applications WHERE user_id = ? AND status = 'submitted'", [uid()]) >= 3) throw new DomainException('You already have three applications waiting. Please wait for an answer first.');
            $id = save_application(uid(), $f, $old['application_id'] ?? null); audit($old ? 'edit' : 'create', 'application', $id, rm($f['amount']));
            if (!$old) foreach (rows("SELECT user_id FROM users WHERE role = 'analyst' AND is_active = 1") as $s) notify((int) $s['user_id'], 'New application', me()['full_name'] . ' asked for ' . rm($f['amount']) . '.', "staff/application.php?id=$id");
            return $id; });
            flash($old ? 'Your changes are saved.' : 'Sent. An analyst will look at it soon.'); go("my/application.php?id=$id");
        } catch (DomainException $x) { flash($x->getMessage(), 'bad'); go('my/index.php'); }
    }
}
$ps = rows('SELECT * FROM loan_products WHERE is_active = 1 ORDER BY product_id'); $js = []; foreach ($ps as $p) $js[$p['product_id']] = ['rate' => (float) $p['annual_rate'], 'min' => (float) $p['min_amount'], 'max' => (float) $p['max_amount'], 'tmin' => (int) $p['min_term'], 'tmax' => (int) $p['max_term']]; $sel = fn($n, $l, $k) => select($n, $l, same(labels($k)), $f[$n], $err);
top($old ? 'Change your application' : 'Apply for a loan', 'apply'); if ($err) echo '<div class="flash bad" role="alert">Please fix the fields marked below.</div>'; ?>
<form method="post" id="apply" data-estimate="<?= url('my/estimate.php') ?>" data-products="<?= e(json_encode($js)) ?>"><?= csrf() ?><input type="hidden" name="id" value="<?= $id ?>"><div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr))"><div class="pan">
<h3>The loan</h3><div class="fields"><div class="w"><?= select('product_id', 'Which loan?', array_column($ps, 'name', 'product_id'), $f['product_id'], $err) ?><small class="mut" id="plim"></small></div><?= money('amount', 'How much? (RM)', $f['amount'], $err) . input('term_months', 'Over how many months?', $f['term_months'], $err, 'min="1" step="1" required', '', 'number') . $sel('purpose', 'What is it for?', 'purpose') ?></div>
<h3>Your money each month</h3><div class="fields"><?= money('monthly_income', 'Income before tax (RM)', $f['monthly_income'], $err) . money('housing_cost', 'Rent or mortgage (RM)', $f['housing_cost'], $err) . money('monthly_debt', 'Other loan and card payments (RM)', $f['monthly_debt'], $err) ?></div>
<h3>Your credit</h3><div class="fields"><?= money('card_balance', 'Owed on credit cards (RM)', $f['card_balance'], $err) . money('card_limit', 'Total card limit (RM)', $f['card_limit'], $err, 'Enter 0 if you have no card.') . input('credit_years', 'Years since your first loan or card', $f['credit_years'], $err, 'min="0" step="1" required', '', 'number') . input('late_payments', 'Late payments in the last 2 years', $f['late_payments'], $err, 'min="0" step="1" required', '', 'number') . $sel('employment', 'Time in your current job', 'employment') . $sel('home_status', 'Your home', 'home') ?></div>
<button class="btn pri"><?= $old ? 'Save changes' : 'Send application' ?></button></div>
<div><div class="pan" style="position:sticky;top:92px"><h3>Your live estimate</h3><div id="est" aria-live="polite"><p class="mut">Fill in the form to see your score.</p></div></div></div></div></form><?php foot();
