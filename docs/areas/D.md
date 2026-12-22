# Area D: Frontend
Owner: Account D. Branch prefix `d/`. Migrations: none.
Blocked until: A's first commit is on main. Tasks 1 and 2 start then. Each later screen can be run end to end only after the endpoints it uses are merged and tested. Task 7 also needs E's HTTPS work (phase 6).

## Role rules
- Build only against docs/API.md. If an endpoint is missing or unclear, ask A through docs/REQUESTS.md; do not guess.
- No invented data in the app: no sample poojas, no fake responses. Test doubles for fetch inside test files are fine. Mark screens not yet run against the real server as built but untested end to end.
- Every string exists in Malayalam and English. Use the bundled Noto Sans Malayalam; load nothing from the internet. Check each screen in both languages at phone width and desktop width by looking at screenshots.
- Touch targets at least 48px; everything reachable by keyboard. Every failed request shows an error the user can read and act on. Do not show printed, saved, sent or paid unless the server confirmed it.

## Tasks
| # | Task | Status |
|---|---|---|
| 1 | App shell, routing, language switch, API client, error-code messages, and a test that fails when a key is missing in either language | not started |
| 2 | First-run setup, login, auto-lock | not started |
| 3 | Counter page, keyboard and touch | not started |
| 4 | Festival mode one-tap buttons | not started |
| 5 | Receipts page: search, reprint, cancel, print status exactly as the server reports it | not started |
| 6 | Settings and admin pages | not started |
| 7 | Installable web app (needs E's HTTPS work) | not started |

## Verified so far
(nothing yet)

## Decisions
(nothing yet)

## Next step
Task 1.
