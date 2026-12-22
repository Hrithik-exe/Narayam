# Area E: Reports, reminders, devotees, security
Owner: Account E. Branch prefix `e/`. Migrations: V4xx.
Blocked until: each task starts only after the endpoints it reads are merged and tested. Receipts (A) for tasks 1, 2, 3 and 5; the calendar (B) for upcoming dates; task 4 (devotees) needs only A's login and first commit. Task 6 only when the user says.

## Role rules
- Start a task only once the endpoints it needs are merged (see Blocked until, and docs/areas/A.md and B.md).
- Dashboard and export numbers come from queries on real data; check them against a hand count on a small test database inside the test. Open the produced Excel file to check it.
- Devotee data is stored only with recorded consent; withdrawing consent deletes it. Only message people who agreed. wa.me and SMS links only open the message; the user marks it sent. Never write sent unless the user marked it.
- Export is admin only. In every report remind the user: no real devotee data until the security phase is tested.

## Tasks
| # | Task | Status |
|---|---|---|
| 1 | Daily closing report | not started |
| 2 | Excel export, admin only, with date and pooja filters | not started |
| 3 | Dashboard queries and page, numbers checked against a hand count | not started |
| 4 | Devotee records with recorded consent and withdrawal | not started |
| 5 | Upcoming list and wa.me / SMS links, marked sent by the user only | not started |
| 6 | Phase 6, only when the user says: HTTPS, database encryption switch-on, input validation review, audit review | not started |

## Verified so far
(nothing yet)

## Decisions
(nothing yet)

## Next step
Task 1.
