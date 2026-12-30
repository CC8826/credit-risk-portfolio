# Credit risk portfolio

By **Ahmad Raiyan Iman bin Azwan**, management information systems student.

Two PHP and MySQL systems, an online demo and four credit risk analyses, built with PHP, MySQL, JavaScript, Python and Excel on real public data.

**[Open the portfolio](https://cc8826.github.io/credit-risk-portfolio/)** | **[Try the app](https://cc8826.github.io/credit-risk-portfolio/#try)** | **[Set up KreditFlow](#3-run-kreditflow-on-your-computer)**

[![Portfolio homepage, with 30,000 card accounts shown as dots](images/home.jpg)](https://cc8826.github.io/credit-risk-portfolio/)

## What is here

| Part | What it is | What you need |
|---|---|---|
| [Portfolio page](https://cc8826.github.io/credit-risk-portfolio/) | Interactive summary of every project | A browser |
| [Online app](https://cc8826.github.io/credit-risk-portfolio/app/) | Loan demo with three kinds of users | A browser |
| [KreditFlow](kreditflow) | The full system, with sign-in and a database | XAMPP |
| [Ansur](https://github.com/CC8826/ansur) | Pay later tracker and risk monitor for students and young workers, in its own repository | XAMPP |
| [Excel workbooks](workbooks) | Dashboard, scorecard, loan assessor and credit memo | Excel |

## How to use it

### 1. Explore the portfolio page

Open the [page](https://cc8826.github.io/credit-risk-portfolio/). Every button does something.

| Section | Try this |
|---|---|
| The dots | Press **By late payments** to sort 30,000 real accounts, or **Spell a word** and type a name |
| Pick a door | Open a door to jump to a project |
| One month late | Press **Miss a payment** and watch the default rate climb |
| Where would you draw the line? | Drag the pass mark and see who gets a loan |
| Would you lend to them? | Press **Deal me a stranger**, make your call, then compare it with the scorecard |
| Try to break MR D.I.Y. | Push sales and margin down until it can't cover its bills |

The bar at the bottom of the screen jumps between sections. **Back** returns you to the doors.

### 2. Try the online app

![Choose to be the borrower, credit analyst or admin](images/try.jpg)

No sign-up needed. Play one loan from start to finish:

1. Open it as the [**borrower**](https://cc8826.github.io/credit-risk-portfolio/app/?as=borrower) and press **Apply for another loan**.
2. Change the answers, watch the score move, then press **Send application**.
3. Press **Decide it as the analyst**. Read the score and checks, then approve or decline. Going against the system needs a written reason.
4. Press **See it as the borrower**. If it was approved, accept the loan and make a payment.
5. Switch to **Admin** in the menu. Change the pass mark under **Policy and scorecard**, and see who did what under **Data and history**.

| User | Can do |
|---|---|
| [Borrower](https://cc8826.github.io/credit-risk-portfolio/app/?as=borrower) | Apply, withdraw, accept an offer, pay, see the schedule |
| [Analyst](https://cc8826.github.io/credit-risk-portfolio/app/?as=analyst) | Decide applications, record payments, review card accounts, rate and stress test companies |
| [Admin](https://cc8826.github.io/credit-risk-portfolio/app/?as=admin) | Everything the analyst can, plus delete, import, credit policy, scorecard points, backup and history |

| Applying | Deciding |
|---|---|
| ![Applying for a loan with a live score](images/apply.jpg) | ![Deciding an application as the analyst](images/decide.jpg) |

- **Your changes stay in your own browser.** Nobody else sees them.
- **To start again,** go to Admin, then **Data and history**. **Delete all records** followed by **Restore samples** brings back the original sample people.
- **It's a demonstration of roles, not a secure login.** KreditFlow has the real sign-in.
- Everyone in it is made up. Please don't enter real personal data.

### 3. Run KreditFlow on your computer

[`kreditflow/`](kreditflow) is the full loan system in PHP and MySQL: 13 tables, views, a stored procedure, triggers, three roles and an audit log.

1. Install [XAMPP](https://www.apachefriends.org/) with PHP 8.1 or later.
2. On this page, press **Code**, then **Download ZIP**, and extract it.
3. Copy the `kreditflow` folder into `C:\xampp\htdocs\`.
4. In the XAMPP Control Panel, start **Apache** and **MySQL**.
5. Open `http://localhost/kreditflow/` and press **Create the database**.
6. Press **Sign in** and choose a demo account: Borrower, Credit analyst or Admin.

The [KreditFlow guide](kreditflow/README.md) covers what each user can do, the database design, and fixes for common problems.

| Analyst dashboard | Reviewing an application |
|---|---|
| ![KreditFlow analyst dashboard](images/kf-analyst.jpg) | ![KreditFlow application review](images/kf-review.jpg) |

### 4. Use the Excel workbooks

Open a file in [`workbooks/`](workbooks), press the download button, then open it in Excel. If Excel shows **Enable Editing**, press it. Change the yellow cells and everything else recalculates.

## Analysis projects

| Project | What it does | Main finding |
|---|---|---|
| [Card portfolio dashboard](workbooks/Card_Portfolio_Risk_Dashboard.xlsx) | Tracks late payments, roll rates and early-warning rules across 30,000 card accounts | Accounts two months late default 69% of the time, against 14% for accounts that are up to date |
| [Credit scorecard](workbooks/Credit_Scorecard_and_Loan_Assessor.xlsx) | Turns eight application answers into a score | AUC 0.668 on 49,139 unseen loans. The lender's own interest rate scores 0.670 |
| [Loan assessor](workbooks/Credit_Scorecard_and_Loan_Assessor.xlsx) | Gives an approve, refer or decline decision with reasons | At a pass mark of 600, 53% are approved and 11.5% of those go bad |
| [MR D.I.Y. credit memo](workbooks/MR_DIY_Credit_Analysis.xlsx) | Ratios, internal rating, stress test and lending recommendation | Fixed charges are covered 4.3 times, but dividends paid were above free cash flow |

## What the online app can do

- Add, edit, duplicate, delete and undo for applications, loans, payments, companies and all 30,000 card accounts
- Score each application, check policy and give a decision, which an analyst can overrule with a reason
- Work out balances, days late and overdue amounts from the payment records
- Rate companies on ten ratios and run a stress test
- Edit the credit policy, scorecard points and rating benchmarks
- Search, filter, sort, import and export CSV, back up and restore, and see the change history

## Method

**Card dashboard.** `COUNTIFS` formulas run directly on the account data, so the filters change every table and chart. `data/Card_Accounts_for_Power_BI.csv` holds the same data for Power BI.

**Scorecard.** Each input is grouped into bands and measured by weight of evidence. A logistic regression sets the weights, which are scaled to points (600 points = 5:1 odds, 40 points double the odds). The data is split 70/30 at random. The lender's interest rate is left out, because using it would copy the lender's own risk view.

**Loan assessor.** Combines the score with policy rules such as total debt payments under 60% of income. Expected loss = chance of default x loss given default x loan amount.

**Company analysis.** Uses the group's published 2025 results. The RM200 million loan is hypothetical.

## Limits

- The card data is from one Taiwan bank in 2005. Before September it almost never records an account as exactly one month late, so part of the September rise may be a recording change.
- The loan data covers US borrowers and approved loans only, so rejected applicants are unseen. It would need retraining on local data before use in Malaysia.
- The split is random, not by date, so it does not test how the model ages.
- Policy limits, loss given default (65%), ratio benchmarks and rating bands are my own assumptions, not any lender's or regulator's.
- For learning only. Not lending or investment advice.

## For developers

**Run the site locally.** In this folder, run `python -m http.server`, then open `http://localhost:8000/`.

**Test the calculations.** Run `node app/test.js`.

**Rebuild the analysis from the raw data:**

```
pip install -r requirements.txt
cd src
python get_data.py
python train_model.py
python build_scorecard.py
python build_card_dashboard.py
python build_company_analysis.py
python build_page.py
```

Rebuilt workbooks calculate when you open them in Excel.

## Data sources

- Yeh, I-Cheng. *Default of Credit Card Clients*. UCI Machine Learning Repository. Licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: gender, marital status and unused columns removed, blank status codes restored to -1, labels added. Copy taken from the R package [creditmodel](https://github.com/cran/creditmodel).
- LendingClub loans, as published by [H2O.ai](https://github.com/h2oai/app-consumer-loan).
- MR D.I.Y. Group (M) Berhad, [fourth quarter 2025 report](https://newsfile.futunn.com/public/NN-PersistNoticeAttachment/7781/20260224/MYX/MYX_3637391_236722.pdf), unaudited.
