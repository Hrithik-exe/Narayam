# Progress

**Next step:** wait for the user's OK. Then push to their GitHub repo, confirm the automatic build passes, and fix it if not. No phase 1 work before that.

## Phase 0: setup
| Task | Status |
|---|---|
| SPEC, DESIGN, PROGRESS, CLAUDE.md, README, .gitignore | tested (files reviewed; SPEC identical to the prompt) |
| Frontend skeleton: language switch, bundled Malayalam font, server status | tested (4 tests, production build, headless browser in both languages; "connected" state only against a test double) |
| Backend skeleton: health check with database query | built but untested (Maven Central blocked in the setup workspace) |
| `start.bat` one-click start | built but untested (no Windows) |
| Automatic build on GitHub (Windows) | built but untested (no repo yet) |

## Phase 1: counter and printing
All `not started`.
1. Flyway and first migration (users, settings, audit_log)
2. First-run admin, login, roles, auto-lock
3. Settings: temple name and address
4. Poojas: admin manage; counter add with review flag
5. Create receipt: several people and poojas, total, cash/UPI, number series
6. Counter screen: keyboard and touch
7. Receipt search and cancel with reason
8. Receipt rendered as an image (80mm, Malayalam)
9. Print on the PC, retry on failure, "Duplicate" reprint
10. Daily closing report

## Phase 2: calendar
All `not started`.
1. Lahiri ayanamsa, sankramam and star of the day, offline
2. Kollavarsham beside Gregorian
3. Book by next star in a Malayalam month
4. Admin date corrections
5. Test against a printed Kerala panchangam

## Phase 3: dashboard and export
All `not started`.
1. Excel export with date and pooja filters (admin)
2. Dashboard: collections, top poojas, donations, payment type, busy days, upcoming

## Phase 4: extra features
All `not started`.
1. Priest's daily list
2. Repeat booking up to 12 months
3. Returning devotee with consent
4. UPI QR with manual confirmation
5. Donations with own number series
6. Festival mode
7. Android access: installable web app over Wi-Fi

## Phase 5: reminders
All `not started`.
1. Upcoming list with consent filter
2. WhatsApp and SMS prefilled links, marked sent by user

## Phase 6: security hardening
All `not started`. **No real devotee data until this phase is tested.**
1. HTTPS on the local network
2. Encrypted database and key handling
3. Encrypted daily backup to a second drive
4. Restore, tested
5. Input validation and audit log review

Phase 4 task 7 needs phase 6 task 1 first: phones must not connect over plain HTTP.

## Needed from the user
- [ ] Private GitHub repo
- [ ] Before phase 2: which printed panchangam, with a few months of its pages
- [ ] Before printing is tested: the 80mm printer
- [ ] Before phase 6: a second drive on the counter PC

## Log
- 2026-12-21: project set up. Frontend tested. Backend never compiled. `npm audit`: 0 vulnerabilities. Next: see "Next step".
