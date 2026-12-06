# PocketSpark upgrade
- [ ] Apply glass card surfaces and desktop tilt; verify scroll depth, reduced motion, and unchanged controls.
- [x] Optional income, work hours, fixed costs and derived daily allowance
- [x] Need/want logger, live life-time and compound-value ticker
- [x] 48-hour temptation timers and one-time savings / XP claims
- [x] Daily check-in and personalized behavioral finance tips
- [x] Vault wealth metrics and milestone artwork
- [x] Preserve existing device data and verify financial rules and mobile flows
- [x] Add estimated day-one runway and a 30%-daily-savings projection
- [x] Add the need/want spending ratio and behavioral insight to History
- [x] Add privacy-safe streak and freedom sharing
- [x] Add the 7-day Pro trial, referral reward, and $0.99/month or $7.99/year paywall
- [x] Verify migration, financial rules, sharing, referral, and phone/desktop flows

# Account backup and Founder CRM
- [x] Create private account and wallet tables with strict ownership rules
- [x] Add email/password and magic-link authentication and durable sync
- [x] Add secure Founder CRM and trial/Pro actions
- [x] Configure automatic Founder access for the verified admin email
- [x] Verify phone/desktop guest flow, persistence, unsigned admin redirect, and 55 tests
- [ ] Verify signed-in backup and CRM actions — external Supabase does not provide a test session
- [ ] Activate Founder account — waits for sign-up and email confirmation

## Personal finance planner

The Today screen opens a nine-section money plan. Each field is optional. A person can use a single section, follow the guided questions, save a partial entry, leave setup, or return to edit. Existing wallet snapshots can load the new fields. The planner keeps each record in its original currency.

| Area available in this update | What the user can do |
| --- | --- |
| Income | List pay sources, take-home amounts, pay frequency and the next payday. Compare weekly, biweekly and monthly income on a monthly basis. |
| Bills and subscriptions | List recurring costs, payment dates and autopay preferences. Review entered dates in one place. |
| Category budgets | Compare a monthly spending limit with this month’s logged expenses in the same category and currency. |
| Savings goals | Enter targets, current savings, contributions and deadlines. See the outstanding amount, completion percentage and estimated time at the chosen pace. |
| Debt payoff | Track balances, APRs and planned payments. Estimate payoff time under fixed monthly assumptions and identify payments that fail to cover interest. |
| Cash and other assets | Record balances and their valuation dates. Combine them with investment values and debt balances for tracked net worth. |
| Investments and retirement | Record holding values and cost basis manually. Review the difference between value and basis. |
| Emergency funds | Compare accessible savings with monthly essential costs and a personally chosen coverage target. |
| Taxes and annual costs | Set aside money for an expected amount and deadline. See the remaining gap and the daily amount needed to meet it. |

### Further releases

| Proposed feature | Optional questions | What to build and check |
| --- | --- | --- |
| Account ledger and transfers | Which accounts do you use? What are their opening balances? Which two accounts did a transfer use? | Post paired transfer entries atomically. Internal transfers should change account balances while leaving income and spending totals alone. |
| CSV and bank imports | Which account and currency does this file use? Which column is the transaction date? Should an existing entry match this transaction? | Start with a CSV preview, duplicate detection and undo. Add opt-in bank connections after checking provider coverage in the target market. |
| Bill reminders and a payday forecast | Which expenses recur? When are you usually paid? How early would you like reminders? | Compute future due dates, support marking a bill paid and forecast running balances from a specified starting balance. Get permission for notifications. |
| Irregular income and envelopes | What was your lowest recent month? Which spending categories can vary? Should unused amounts roll over? | Let people compare lean and typical months, reserve essentials and choose a rollover rule. |
| Debt comparisons | What are the minimum payments? Is there an extra monthly amount? Which balances have promotional rates? | Compare smallest-balance-first and highest-interest-first schedules under the same payment assumptions. Support rate changes and actual payments. |
| Investment and retirement scenarios | How many years remain? What contributions and fees should the scenario use? Which return and inflation assumptions would you like to compare? | Compare user-defined scenarios, show assumptions and distinguish deposits from changes in value. |
| Multi-currency and shared finances | Do you use USD and LBP together? Which rate and date should a transfer use? Which accounts are shared? | Keep original amounts and dated exchange rates. Add household invitations and per-account access controls before sharing balances. |
| Reports and portability | Which month or account should the report cover? Which figures should the export include? | Add reconciled monthly reports, year-to-date totals and downloadable records. Provide review and deletion controls. |
