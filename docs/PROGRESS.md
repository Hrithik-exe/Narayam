# Progress

Index only. Task statuses live in each account's file under `docs/areas/`. Status words: `not started`, `in progress`, `built but untested`, `tested`.

## Accounts
| Account | Area | File |
|---|---|---|
| A | Foundation: common, auth, settings, audit, pooja, receipt, API contract | [A](areas/A.md) |
| B | Calendar | [B](areas/B.md) |
| C | Printing and backup | [C](areas/C.md) |
| D | Frontend | [D](areas/D.md) |
| E | Reports, reminders, devotees, security | [E](areas/E.md) |

## Phases (from SPEC) and who builds them
1. Counter and printing: A (receipts), D (counter screens), C (printing)
2. Calendar: B, with D for screens
3. Dashboard and export: E, with D for shared screens
4. Extra features: priest's list and UPI QR (C), repeat booking (B dates, A receipts, D screens), returning devotee and reminders (E), donations (A), festival mode (D)
5. Reminders: E
6. Security hardening: E, with A and C for their parts. No real devotee data until this phase is tested.

## Phase 0: setup
| Task | Status |
|---|---|
| SPEC, DESIGN, CLAUDE.md, README, .gitignore | tested (files reviewed; SPEC identical to the prompt) |
| Frontend skeleton: language switch, bundled Malayalam font, server status | tested (4 tests, production build, headless browser in both languages; "connected" only against a test double) |
| Backend skeleton: health check with database query | tested (GitHub Actions CI: Maven verify passes, HealthTest passes) |
| `scripts/start.bat` one-click start | built but untested (no Windows) |
| Automatic build on GitHub (Windows) | tested (build workflow passes on push) |

## Phase 1: counter and printing (Account A)
| Task | Status |
|---|---|
| Flyway + V100 (users, settings, audit_log) | built but untested (CI pending) |
| First-run admin, login, roles, hashed passwords, auto-lock | built but untested (CI pending) |
| Settings: temple name/address (ml/en) | built but untested (CI pending) |
| Poojas: admin manage; counter add with review flag | built but untested (CI pending) |
| Receipts: multi-person/pooja, number series, cash/UPI, cancel | built but untested (CI pending) |
| API contract updated | built but untested (CI pending) |

## Needed from the user
- [ ] Private GitHub repo with Claude access, and `main` protected: require a pull request and the `build` check
- [ ] Before the calendar is tested: pages of the printed panchangam the temple uses, covering several months
- [ ] Before printing is tested: the 80mm printer
- [ ] Before phase 6: a second drive on the counter PC
