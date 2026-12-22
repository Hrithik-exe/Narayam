# Area B: Calendar
Owner: Account B. Branch prefix `b/`. Migrations: V2xx.
Blocked until: A's first commit is on main. Not blocked after that. Do not add the PUT /calendar endpoint until A's login is merged; never add an unauthenticated stand-in. The service and its tests do not need it.

## Role rules
- Pure logic: no database access and no web code in the calculation classes. A thin service and controller sit on top.
- Expected values in tests must come from a printed Kerala panchangam or another independent source the user gives you. Never compute an expected value with your own code and paste it in. Never invent a date.
- At the start, ask the user for panchangam pages covering several months, including a month where a sankramam falls near midnight. Until you have them, mark the work built but untested and say what is missing.
- Where sources disagree on a rule (sankramam cutoff, which day's star counts), record both in this file and ask the user. Add boundary tests: leap years, a star spanning two dates, sankramam near the cutoff, month ends.

## Tasks
| # | Task | Status |
|---|---|---|
| 1 | Lahiri ayanamsa and sidereal position offline; document the method and the library licence | not started |
| 2 | Nakshathra (1 to 27) of a date and time | not started |
| 3 | Kollavarsham year, month, day with the sankramam cutoff rule | not started |
| 4 | Next occurrence of a star in a Malayalam month, and the next 12 months | not started |
| 5 | date_overrides table (V2xx) and override service; the controller waits for A's auth | not started |
| 6 | /calendar endpoints exactly as in docs/API.md | not started |
| 7 | Tests against a printed panchangam the user supplies; until then the work stays built but untested | not started |

## Verified so far
(nothing yet)

## Decisions
(nothing yet)

## Next step
Task 1.
