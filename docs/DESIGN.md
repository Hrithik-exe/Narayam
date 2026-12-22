# Design

This is the plan. Only what `PROGRESS.md` marks as built exists.

## How it runs
One Windows PC runs Spring Boot, which serves the built React app and the API from one address and owns the SQLite file and the printer. Phones and tablets open the same address over Wi-Fi. They never print or store data themselves.

Until login and HTTPS exist, the server listens on `127.0.0.1` only.

## Folders
    backend/    Spring Boot (Java 21, Maven)
      src/main/java/app/counter/   one package per area as it is built:
                                   auth, pooja, receipt, print, calendar, devotee,
                                   report, reminder, audit, backup, settings
      src/main/resources/          application.properties, db/migration/
      src/test/java/
      data/                        database file (ignored by git)
    frontend/   React + TypeScript (Vite)
      src/
    docs/       SPEC, DESIGN, PROGRESS
    scripts/    start.bat (Windows one-click start)

## Database tables
Schema changes are numbered Flyway migrations, added with the first task that needs them.

| Table | Main columns | Notes |
|---|---|---|
| users | id, username, password_hash, role (ADMIN/COUNTER), active | |
| settings | key, value | temple name and address (ml, en), UPI ID, printer, lock time |
| poojas | id, name_ml, name_en, price_paise, active, festival, needs_review, created_by, created_at | removing sets active = 0 |
| number_series | type (POOJA/DONATION), next_number | updated in the same transaction as the receipt |
| receipts | id, type, number, created_at, created_by, payment (CASH/UPI), total_paise, phone, status (ACTIVE/CANCELLED), cancel_reason, cancelled_by, cancelled_at | unique (type, number); never deleted |
| receipt_items | id, receipt_id, pooja_id, name_ml, name_en, price_paise, devotee_name, nakshathra (1-27), pooja_date | names and price copied, so later edits do not alter old receipts; repeat booking = one item per date; donations have one item with no pooja |
| print_jobs | id, receipt_id, copy (ORIGINAL/DUPLICATE), status (QUEUED/SENT/FAILED/CONFIRMED_BY_USER), error, at | SENT means handed to Windows, not printed |
| devotees | id, phone, consent_save_at, consent_message_at | only with consent |
| family_members | id, devotee_id, name, nakshathra | |
| date_overrides | gregorian_date, kv_year, kv_month, kv_day, nakshathra, changed_by, changed_at, reason | admin corrections win over computed values |
| reminders | id, receipt_item_id, channel (WHATSAPP/SMS), status (OPENED/MARKED_SENT), by, at | |
| daily_closings | date, cash_paise, upi_paise, donation_paise, closed_by, closed_at | |
| audit_log | id, at, user_id, action, entity, entity_id, detail | append only |

## Screens
1. First run: create the admin account
2. Login and lock
3. Counter: poojas, devotee lines, date or star-and-month, total, payment, save and print
4. Receipts: search, view, reprint, cancel
5. Daily closing
6. Priest's list
7. Upcoming and reminders
8. Donations
9. Dashboard and Excel export
10. Admin: poojas and review queue, festival picks, users, settings, date corrections, audit log, backup and restore

## API
The exact contract is in `docs/API.md`; this table is the overview. All under `/api`, JSON. "A" = admin only. Only `GET /api/health` exists today.

| Method and path | Purpose |
|---|---|
| GET /health | server and database reachable |
| GET /setup, POST /setup | first-run admin |
| POST /auth/login, POST /auth/logout, GET /auth/me, POST /auth/unlock | sessions and the lock screen |
| GET /poojas, POST /poojas | list; counter may add (flagged) |
| PUT /poojas/{id}, DELETE /poojas/{id}, POST /poojas/{id}/review (A) | edit, deactivate, approve |
| POST /receipts, GET /receipts, GET /receipts/{id} | create, search, view |
| POST /receipts/{id}/cancel | cancel with reason |
| POST /receipts/{id}/print, POST /print-jobs/{id}/confirm | print or retry; user confirms paper came out |
| GET /receipts/{id}/upi-qr | QR for exact amount |
| GET /closing/{date}, POST /closing/{date} | daily closing |
| GET /priest-list?date=, POST /priest-list/print | daily list |
| GET /calendar/{date}, GET /calendar/next?star=&month= | Kollavarsham and star |
| PUT /calendar/{date} (A) | correct a date |
| GET /devotees?phone=, POST /devotees, DELETE /devotees/{id} | saved families; delete withdraws consent |
| GET /reminders/upcoming, POST /reminders | list, record action |
| GET /dashboard, GET /export.xlsx (A) | analytics, export |
| GET/PUT /settings (A), /users (A), GET /audit (A), /backups (A) | administration |

## Decisions
| Date | Decision | Reason |
|---|---|---|
| 2026-12-21 | Spring Boot 4.1.4, Java 21 | current supported line |
| 2026-12-21 | `io.github.willena:sqlite-jdbc` 3.53.2.0 driver | supports database encryption, which the standard Xerial driver does not. Encryption is not switched on yet |
| 2026-12-21 | Backend serves `frontend/dist` | one process to start |
| 2026-12-21 | Basic login, roles and audit log go in phase 1 | the counter's add-pooja rule depends on them |

## Risks to handle before the related task
- **Phones and HTTPS:** installing the web app on Android needs a certificate the phone trusts. Plan: a local certificate authority installed once on each device.
- **Printing:** Windows may not report whether paper came out. The user confirms it.
- **Calendar:** the sankramam cutoff and the time of day that decides the day's star must be checked against the panchangam the temple actually uses.
- **Messages:** wa.me and SMS links only open the message. The user marks it sent.
