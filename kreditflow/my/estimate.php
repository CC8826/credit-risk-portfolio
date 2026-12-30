<?php
// Live estimate for the application form. Saves nothing.
require '../includes/core.php'; require '../includes/credit.php'; require '../includes/layout.php'; need('borrower'); posted(); [$a, $e] = read_application();
header('Content-Type: application/json'); if ($e) { echo json_encode(['html' => '<p class="mut">' . e(in('amount') === '' || in('monthly_income') === '' ? 'Fill in the form to see your score.' : 'Check this: ' . reset($e)) . '</p>']); exit; }
$r = assess($a); $say = ['approve' => 'Looking good', 'refer' => 'A person will decide', 'decline' => 'Unlikely as it stands'][$r['decision']]; $lost = $r['items']; usort($lost, fn($x, $y) => $y['best'] - $y['points'] <=> $x['best'] - $x['points']);
$h = '<div class="verdict ' . $r['decision'] . '" style="justify-content:center">' . dial($r['score'], policy()) . '<div><h2 style="font-size:26px">' . $say . '</h2><p>Grade ' . $r['grade'] . '</p></div></div><div class="kpis">' . kpi('Each month', rm($r['instalment'], 2)) . kpi('Debt, share of income', pct($r['ratio'])) . '</div>';
foreach ($r['checks'] as $c) if (!$c[2]) $h .= '<p class="err">' . e($c[0]) . '. Yours: ' . e($c[1]) . '</p>';
echo json_encode(['html' => $h . '<h3>What is holding your score back</h3>' . hbars(array_map(fn($i) => [$i['item'], $i['best'] - $i['points'], '−' . ($i['best'] - $i['points']), $i['detail'], 'var(--coral)'], array_slice(array_filter($lost, fn($i) => $i['best'] > $i['points']), 0, 4)), 60) . '<p class="mut sm" style="margin-top:12px">An estimate, not a decision.</p>']);
