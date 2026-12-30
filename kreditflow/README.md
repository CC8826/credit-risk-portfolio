# KreditFlow

A loan management system in PHP and MySQL. Borrowers apply and pay, credit analysts decide, and admins run the rules.

![Analyst dashboard](../images/kf-analyst.jpg)

## Run it in XAMPP

1. Copy the `kreditflow` folder into `C:\xampp\htdocs\`.
2. In the XAMPP Control Panel, start **Apache** and **MySQL**.
3. Open `http://localhost/kreditflow/` and press **Create the database**. You don't need phpMyAdmin.
4. Press **Sign in**, then choose a demo account: **Borrower**, **Credit analyst** or **Admin**. You can also type the email yourself. The password for all three is `Demo@1234`.

| Role | Email |
|---|---|
| Admin | admin@example.com |
| Credit analyst | analyst@example.com |
| Borrower | borrower@example.com |

Needs PHP 8.1 or later. If your MySQL has a password, put it in `includes/config.php`. To start again with fresh data, open `http://localhost/kreditflow/setup.php`.

## Try one loan from start to finish

1. Sign in as the **Borrower**, press **Apply for a loan**, fill in the form and watch the score change. Send it.
2. Press the sign-out icon at the top right, then sign in as the **Credit analyst**. Open **Applications**, choose the new one, and approve it.
3. Sign out and go back in as the **Borrower**. Open the offer, accept it, make a payment and get a receipt.
4. Sign in as the **Admin** and open **Audit log** to see every step recorded.

To see two users side by side, open a second window in Incognito mode and sign in there as someone else.

## If something goes wrong

| Problem | Fix |
|---|---|
| "Not Found" | Check that `C:\xampp\htdocs\kreditflow\index.php` exists. If the folder was extracted into itself (`kreditflow\kreditflow`), move the inner one up |
| "MySQL is not running" | Press **Start** next to MySQL in the XAMPP Control Panel |
| "MySQL refused the user name or password" | Put your MySQL password in `includes/config.php` |
| The page looks old after an update | Press Ctrl+F5 |

## What each role can do

**Borrower:** register, apply with a live credit score, change or withdraw an application, see every reason behind a decision, accept an offer, pay, and print receipts.

**Credit analyst:** see the portfolio dashboard, review scored applications, approve or decline (with a written reason when going against the system), record and void payments, send reminders, keep customer notes, and export CSV files.

**Admin:** everything an analyst can do, plus users and roles, loan products, credit policy, scorecard points, write-offs and the audit log.

## Database

13 tables, 2 views, 1 stored procedure and 3 triggers. See [`database/schema.sql`](database/schema.sql).

**Going against the system needs a written reason.** An analyst who overrules an approve or decline, or decides a case the system refers to a person, must give at least 10 characters. The page checks it, a rule on the `applications` table checks it again, and each overrule is saved in the audit log. Updating from an older version adds the rule automatically and keeps your data.

```mermaid
erDiagram
  users ||--o{ applications : sends
  loan_products ||--o{ applications : "is for"
  applications ||--o{ application_results : "is explained by"
  applications ||--o| loans : becomes
  users ||--o{ loans : owes
  loans ||--|{ instalments : "is repaid in"
  loans ||--o{ payments : receives
  users ||--o{ customer_notes : "is described in"
  users ||--o{ notifications : gets
  users ||--o{ audit_log : causes
```

`policy_settings`, `scorecard_bands` and `login_attempts` stand alone.

- **`v_loan_position`** works out each loan's balance, overdue amount and days late, so those figures are never stored and can't go stale.
- **`sp_apply_payments`** spreads payments over the schedule, oldest instalment first, using a window function. Recording and voiding both use it.
- **Triggers** write every status change to the audit log, even one made by hand in phpMyAdmin.
- **Transactions with `SELECT ... FOR UPDATE`** stop two payments overpaying a loan, and two analysts deciding the same application.
- **Payments are voided, not deleted,** so the money trail stays complete.

## Security

Prepared statements for every query, `password_hash`, CSRF tokens on every form, role and ownership checks on every page, a lock after five wrong passwords, new session IDs at sign-in, escaped output, a content security policy, and setup that only runs from the host computer.

## Test it

`C:\xampp\php\php.exe tests\run.php` checks the scoring, schedules and payments against known answers. It undoes everything it changes.

## Limits

- A student portfolio project, not a real lender. Payments are pretend and every sample person is made up.
- The scorecard was trained on US loans (see the main [README](../README.md)), so it would need local data before real use.
- No email or SMS. Messages appear inside the system.
- Before putting it online, use HTTPS, give MySQL a password, remove the demo accounts and delete `setup.php`.

Fonts: Plus Jakarta Sans and Unbounded, SIL Open Font License.
