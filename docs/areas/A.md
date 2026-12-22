# Area A: Foundation
Owner: Account A. Branch prefix `a/`. Migrations: V1xx.
Blocked until: nothing

## Role rules
- You also do the first commit and keep docs/API.md, docs/DESIGN.md and CLAUDE.md current. Check docs/REQUESTS.md at the start of every chat and answer requests addressed to A.
- Receipts are never deleted, only cancelled with a reason. Every change writes an audit log entry. Validate all input.
- Passwords are stored hashed. The backend returns error codes, not sentences.

## Tasks
| # | Task | Status |
|---|---|---|
| 1 | Run backend CI for the first time and fix what breaks (the backend has never been compiled) | tested (GitHub Actions build passes) |
| 2 | Flyway and V100 (users, settings, audit_log); set spring.flyway.out-of-order=true so a lower-numbered migration from another range can still apply | built but untested (CI running) |
| 3 | First-run admin, login, roles, hashed passwords, auto-lock | built but untested (CI pending) |
| 4 | Settings: temple name and address in Malayalam and English | built but untested (CI pending) |
| 5 | Poojas: admin manages; counter adds with review flag | built but untested (CI pending) |
| 6 | Receipts: several people and poojas per receipt, number series per type, cash/UPI, cancel with reason, never delete | built but untested (CI pending) |
| 7 | Keep docs/API.md exact and answer docs/REQUESTS.md at the start of every chat | built but untested (CI pending) |

## Verified so far
- Backend compiles and tests pass on GitHub Actions (Java 21, Maven verify)
- Flyway + V100 migration committed (users, settings, audit_log tables)

## Decisions
(nothing yet)

## Next step
Task 3: First-run admin, login, roles, hashed passwords, auto-lock.
