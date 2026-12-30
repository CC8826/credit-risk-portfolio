<?php
// Adds the decision-reason rule to a database made by an older version. Nothing is deleted. Checked once per sign-in session.
declare(strict_types=1);
function upgrade(PDO $p): void {
    if (!empty($_SESSION['db_checked'])) return;
    try {
        if (!$p->query("SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'applications'")->fetchColumn()) return;      // not set up yet
        if (!$p->query("SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'applications' AND CONSTRAINT_NAME = 'chk_decision_reason'")->fetchColumn())
            $p->exec("ALTER TABLE applications ADD CONSTRAINT chk_decision_reason CHECK (status IN ('submitted','withdrawn') OR CHAR_LENGTH(TRIM(decision_reason)) >= 10 OR (system_decision = 'approve' AND status IN ('approved','accepted')) OR (system_decision = 'decline' AND status = 'declined'))");
        $_SESSION['db_checked'] = 1;
    } catch (PDOException $x) { error_log('Upgrade: ' . $x->getMessage()); }                    // the pages still enforce the rule
}
