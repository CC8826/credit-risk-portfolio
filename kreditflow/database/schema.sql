-- KreditFlow database. setup.php runs this file for you and then adds sample data.
-- 13 tables, 2 views, 1 stored procedure, 3 triggers.

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('borrower','analyst','admin') NOT NULL DEFAULT 'borrower',
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role, is_active)
) ENGINE=InnoDB;

CREATE TABLE login_attempts (
  attempt_id   INT AUTO_INCREMENT PRIMARY KEY,
  email        VARCHAR(150) NOT NULL,
  ip_address   VARCHAR(45) NOT NULL,
  attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_attempts (email, attempted_at)
) ENGINE=InnoDB;

CREATE TABLE loan_products (
  product_id  INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL,
  min_amount  DECIMAL(12,2) NOT NULL,
  max_amount  DECIMAL(12,2) NOT NULL,
  annual_rate DECIMAL(5,2) NOT NULL,
  min_term    SMALLINT NOT NULL,
  max_term    SMALLINT NOT NULL,
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  CHECK (min_amount > 0 AND max_amount >= min_amount),
  CHECK (min_term > 0 AND max_term >= min_term)
) ENGINE=InnoDB;

CREATE TABLE policy_settings (
  setting_key   VARCHAR(30) PRIMARY KEY,
  setting_value DECIMAL(14,6) NOT NULL,
  label         VARCHAR(120) NOT NULL,
  help          VARCHAR(200) NOT NULL DEFAULT '',
  sort_order    SMALLINT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE scorecard_bands (
  band_id     INT AUTO_INCREMENT PRIMARY KEY,
  item_key    VARCHAR(30) NOT NULL,
  item_name   VARCHAR(80) NOT NULL,
  sort_order  SMALLINT NOT NULL,
  label       VARCHAR(60) NOT NULL,
  lower_bound DECIMAL(10,4) NULL,
  points      SMALLINT NOT NULL,
  UNIQUE KEY uq_band (item_key, sort_order)
) ENGINE=InnoDB;

CREATE TABLE applications (
  application_id  INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  product_id      INT NOT NULL,
  amount          DECIMAL(12,2) NOT NULL,
  term_months     SMALLINT NOT NULL,
  annual_rate     DECIMAL(5,2) NOT NULL,
  purpose         VARCHAR(60) NOT NULL,
  monthly_income  DECIMAL(12,2) NOT NULL,
  monthly_debt    DECIMAL(12,2) NOT NULL DEFAULT 0,
  housing_cost    DECIMAL(12,2) NOT NULL DEFAULT 0,
  card_balance    DECIMAL(12,2) NOT NULL DEFAULT 0,
  card_limit      DECIMAL(12,2) NOT NULL DEFAULT 0,
  credit_years    SMALLINT NOT NULL DEFAULT 0,
  late_payments   SMALLINT NOT NULL DEFAULT 0,
  employment      VARCHAR(60) NOT NULL,
  home_status     VARCHAR(60) NOT NULL,
  score           SMALLINT NOT NULL,
  grade           CHAR(1) NOT NULL,
  default_chance  DECIMAL(6,4) NOT NULL,
  instalment      DECIMAL(12,2) NOT NULL,
  debt_ratio      DECIMAL(8,4) NOT NULL,
  system_decision ENUM('approve','refer','decline') NOT NULL,
  status          ENUM('submitted','approved','declined','accepted','withdrawn') NOT NULL DEFAULT 'submitted',
  decided_by      INT NULL,
  decided_at      DATETIME NULL,
  decision_reason VARCHAR(500) NOT NULL DEFAULT '',
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)    REFERENCES users(user_id) ON DELETE RESTRICT,
  FOREIGN KEY (product_id) REFERENCES loan_products(product_id) ON DELETE RESTRICT,
  FOREIGN KEY (decided_by) REFERENCES users(user_id) ON DELETE SET NULL,
  -- Deciding against the system, or on a referred case, needs a written reason. The database refuses it otherwise.
  CONSTRAINT chk_decision_reason CHECK (status IN ('submitted','withdrawn') OR CHAR_LENGTH(TRIM(decision_reason)) >= 10
    OR (system_decision = 'approve' AND status IN ('approved','accepted')) OR (system_decision = 'decline' AND status = 'declined')),
  INDEX idx_app_status (status, created_at),
  INDEX idx_app_user (user_id)
) ENGINE=InnoDB;

-- How the score was reached, kept as it was on the day, so later policy changes don't rewrite history.
CREATE TABLE application_results (
  result_id      INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL,
  kind           ENUM('points','check') NOT NULL,
  item           VARCHAR(120) NOT NULL,
  detail         VARCHAR(80) NOT NULL,
  points         SMALLINT NULL,
  best_points    SMALLINT NULL,
  passed         TINYINT(1) NULL,
  FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE loans (
  loan_id        INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL UNIQUE,
  user_id        INT NOT NULL,
  amount         DECIMAL(12,2) NOT NULL,
  annual_rate    DECIMAL(5,2) NOT NULL,
  term_months    SMALLINT NOT NULL,
  instalment     DECIMAL(12,2) NOT NULL,
  default_chance DECIMAL(6,4) NOT NULL,
  disbursed_on   DATE NOT NULL,
  status         ENUM('active','closed','written_off') NOT NULL DEFAULT 'active',
  written_off_on DATE NULL,
  FOREIGN KEY (application_id) REFERENCES applications(application_id) ON DELETE RESTRICT,
  FOREIGN KEY (user_id)        REFERENCES users(user_id) ON DELETE RESTRICT,
  INDEX idx_loans_status (status),
  INDEX idx_loans_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE instalments (
  loan_id     INT NOT NULL,
  seq         SMALLINT NOT NULL,
  due_date    DATE NOT NULL,
  amount_due  DECIMAL(12,2) NOT NULL,
  principal   DECIMAL(12,2) NOT NULL,
  interest    DECIMAL(12,2) NOT NULL,
  amount_paid DECIMAL(12,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (loan_id, seq),
  FOREIGN KEY (loan_id) REFERENCES loans(loan_id) ON DELETE CASCADE,
  INDEX idx_inst_due (due_date)
) ENGINE=InnoDB;

-- Payments are never deleted. A mistake is voided with a reason, so the money trail stays complete.
CREATE TABLE payments (
  payment_id  INT AUTO_INCREMENT PRIMARY KEY,
  loan_id     INT NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  method      VARCHAR(40) NOT NULL,
  paid_on     DATE NOT NULL,
  recorded_by INT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  voided_at   DATETIME NULL,
  voided_by   INT NULL,
  void_reason VARCHAR(200) NOT NULL DEFAULT '',
  CHECK (amount > 0),
  FOREIGN KEY (loan_id)     REFERENCES loans(loan_id) ON DELETE RESTRICT,
  FOREIGN KEY (recorded_by) REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (voided_by)   REFERENCES users(user_id) ON DELETE SET NULL,
  INDEX idx_pay_loan (loan_id, paid_on)
) ENGINE=InnoDB;

CREATE TABLE customer_notes (
  note_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  author_id  INT NULL,
  body       VARCHAR(1000) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  title      VARCHAR(120) NOT NULL,
  body       VARCHAR(255) NOT NULL,
  link       VARCHAR(120) NOT NULL DEFAULT '',
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_notif (user_id, is_read)
) ENGINE=InnoDB;

CREATE TABLE audit_log (
  audit_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NULL,
  action     VARCHAR(40) NOT NULL,
  entity     VARCHAR(30) NOT NULL,
  entity_id  INT NULL,
  details    VARCHAR(255) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  INDEX idx_audit_time (created_at),
  INDEX idx_audit_entity (entity, entity_id)
) ENGINE=InnoDB;

-- Where every loan stands today
CREATE VIEW v_loan_position AS
SELECT l.loan_id, l.application_id, l.user_id, u.full_name, l.amount, l.annual_rate, l.term_months, l.instalment, l.default_chance,
       l.disbursed_on, l.status, l.written_off_on,
       SUM(LEAST(i.principal, i.amount_due - i.amount_paid)) AS balance,
       SUM(i.amount_due - i.amount_paid) AS left_to_pay,
       SUM(i.amount_paid) AS paid,
       SUM(IF(i.due_date < CURDATE(), i.amount_due - i.amount_paid, 0)) AS overdue,
       IF(l.status = 'active', COALESCE(DATEDIFF(CURDATE(), MIN(IF(i.due_date < CURDATE() AND i.amount_paid < i.amount_due, i.due_date, NULL))), 0), 0) AS days_late,
       MIN(IF(i.amount_paid < i.amount_due, i.due_date, NULL)) AS next_due
FROM loans l
JOIN users u ON u.user_id = l.user_id
JOIN instalments i ON i.loan_id = l.loan_id
GROUP BY l.loan_id;

-- Results by risk grade: is the scorecard sorting people properly?
CREATE VIEW v_grade_results AS
SELECT a.grade, COUNT(*) AS applications,
       SUM(a.status IN ('approved','accepted')) AS approved,
       SUM(a.status IN ('approved','accepted','declined')) AS decided,
       COUNT(p.loan_id) AS loans,
       SUM(COALESCE(p.days_late, 0) > 30 OR COALESCE(p.status, '') = 'written_off') AS bad_loans
FROM applications a
LEFT JOIN v_loan_position p ON p.application_id = a.application_id
GROUP BY a.grade;

DELIMITER $$

-- Spreads all valid payments over the schedule, oldest instalment first, then opens or closes the loan to match.
CREATE PROCEDURE sp_apply_payments(IN p_loan INT)
BEGIN
  DECLARE v_total DECIMAL(12,2);
  SELECT COALESCE(SUM(amount), 0) INTO v_total FROM payments WHERE loan_id = p_loan AND voided_at IS NULL;
  UPDATE instalments i
  JOIN (SELECT seq, SUM(amount_due) OVER (ORDER BY seq) - amount_due AS due_before FROM instalments WHERE loan_id = p_loan) c ON c.seq = i.seq
  SET i.amount_paid = LEAST(i.amount_due, GREATEST(0, v_total - c.due_before))
  WHERE i.loan_id = p_loan;
  UPDATE loans
  SET status = IF((SELECT SUM(amount_due - amount_paid) FROM instalments WHERE loan_id = p_loan) <= 0, 'closed', 'active')
  WHERE loan_id = p_loan AND status <> 'written_off';
END$$

-- These record every status change, even one made directly in phpMyAdmin.
CREATE TRIGGER trg_app_status AFTER UPDATE ON applications FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (@app_user, 'status', 'application', NEW.application_id, CONCAT(OLD.status, ' to ', NEW.status));
  END IF;
END$$

CREATE TRIGGER trg_loan_status AFTER UPDATE ON loans FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (@app_user, 'status', 'loan', NEW.loan_id, CONCAT(OLD.status, ' to ', NEW.status));
  END IF;
END$$

CREATE TRIGGER trg_policy_change AFTER UPDATE ON policy_settings FOR EACH ROW
BEGIN
  IF OLD.setting_value <> NEW.setting_value THEN
    INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (@app_user, 'policy', 'setting', NULL, CONCAT(NEW.label, ': ', TRIM(TRAILING '.' FROM TRIM(TRAILING '0' FROM OLD.setting_value)), ' to ', TRIM(TRAILING '.' FROM TRIM(TRAILING '0' FROM NEW.setting_value))));
  END IF;
END$$

DELIMITER ;
