# Area C: Printing and backup
Owner: Account C. Branch prefix `c/`. Migrations: V3xx.
Blocked until: tasks 1 and 2 (renderer and ESC/POS output) only need A's first commit on main and the receipt shape in docs/API.md. Tasks 3 and up need A's receipt endpoints merged and tested.

## Role rules
- Malayalam on the receipt must render correctly, including conjuncts. Use the bundled Noto Sans Malayalam, not a system font, and look at the output image yourself. If Java 2D shapes it wrongly, say so and choose another method.
- SENT means handed to Windows, not printed. The user confirms the paper came out. Never mark a job printed automatically. On failure keep the receipt, store the error, allow retry.
- The printer is not bought yet: everything up to the bytes can be tested; sending stays built but untested.
- Open design point: printing the priest's list and closing report is not tied to a receipt, but print_jobs.receipt_id is. Settle it with A through docs/REQUESTS.md before task 5.
- The UPI ID comes from settings, never from code or tests. Never say backed up unless the file exists, is non-empty and the check passed. Ask the user before choosing key handling; keys never go in the repo.

## Tasks
| # | Task | Status |
|---|---|---|
| 1 | Receipt renderer to an 80mm-wide image; Malayalam checked by looking at the image | not started |
| 2 | ESC/POS raster output behind an interface; sending to the printer stays built but untested until a printer exists | not started |
| 3 | print_jobs (V3xx), retry, Duplicate copies, user confirms paper came out | not started |
| 4 | UPI QR offline for an exact amount; UPI ID read from settings | not started |
| 5 | Printable daily closing report and priest's daily list | not started |
| 6 | Encrypted daily backup to a second drive | not started |
| 7 | Restore tested into a fresh database and compared | not started |

## Verified so far
(nothing yet)

## Decisions
(nothing yet)

## Next step
Task 1.
