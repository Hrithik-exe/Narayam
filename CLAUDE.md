# Rules for every chat on this project

Chats run on different accounts and share no memory. If it is not written in this repository, it is lost.

## Start of every chat
0. Find your account letter (A to E) in the first message of the chat. If there is none, ask the user.
1. Read `docs/SPEC.md`, `docs/DESIGN.md`, `docs/API.md`, `docs/PROGRESS.md`, `docs/REQUESTS.md` and `docs/areas/<your letter>.md`. If your area file's "Blocked until" line names work that is not merged, stop and tell the user.
2. Verify the last work before adding anything: run the checks below and try the last finished task. Fix what is broken first.
3. Tell the user which single task you will do next.

## While working
- Do one small task at a time.
- After each task, update `docs/areas/<your letter>.md` (not PROGRESS.md): its status, what was verified and how, decisions made, and the next step. Then commit, and push your branch. If you cannot push, give the user the changed files as a zip and say so.
- Change `docs/SPEC.md` only for changes the user has approved.
- Update `docs/DESIGN.md` when the design changes.

## Never
- No placeholders, mock data, dummy buttons, hardcoded results or "coming soon". Test doubles inside test files are fine.
- Never show "printed", "saved", "sent", "paid" or "backed up" unless confirmed. If it cannot be confirmed, say so and let the user mark it.
- Never fail silently. Never weaken, skip or bypass a test.
- Never put passwords, keys, the UPI ID, the temple's name or real devotee data in the code, tests or repository.
- Never delete a receipt. Cancel it with a reason.
- If you cannot build or test something, say so plainly and mark it "built but untested".

## Conventions
- Every user-facing string exists in both Malayalam and English (`frontend/src/i18n.ts`). The backend returns error codes, not sentences.
- Money is stored as integer paise. Dates are ISO `yyyy-MM-dd` text, local to India.
- Everything must work with no internet: no CDN links, online fonts or external APIs.

## Status words in PROGRESS
`not started`, `in progress`, `built but untested`, `tested`. "tested" means you ran it and saw it pass.

## Checks
    cd backend && mvn -B verify
    cd frontend && npm ci && npm test && npm run build

## Accounts and ownership
Five Claude accounts (A to E) work on this project in parallel and share no memory. This repository is the only shared memory.

| Account | Owns | Paths | Migrations |
|---|---|---|---|
| A | backend common, auth, settings, audit, pooja, receipt; docs structure; docs/API.md; CLAUDE.md upkeep; scripts/ | `backend/src/main/java/app/counter/{common,auth,settings,audit,pooja,receipt}/`, their tests, `backend/pom.xml`, `application.properties`, `.github/` | V1xx |
| B | backend calendar (pure logic, no database access) | `app/counter/calendar/` and its tests | V2xx |
| C | backend print, backup | `app/counter/{print,backup}/`, their tests, `backend/src/main/resources/fonts/` | V3xx |
| D | frontend/ except the Dashboard, Reminders and Bookings pages | `frontend/`, including the setup skeleton already there (`App.tsx`, `i18n.ts`, tests) | none |
| E | backend report, reminder, devotee; frontend Dashboard, Reminders and Bookings pages | `app/counter/{report,reminder,devotee}/`, their tests, `frontend/src/pages/{Dashboard,Reminders,Bookings}*` | V4xx |

Migrations live in `backend/src/main/resources/db/migration/` and are named `V<number>__<what>.sql`. Files created in the setup chat belong to the account that owns their folder. Libraries: see "Adding a library" below.

Rules for all accounts:
- Edit only files in your own area. For a change elsewhere, append a line to docs/REQUESTS.md ("YYYY-MM-DD from X to Y: what and why") and tell the user.
- docs/API.md is the contract. Only A edits it. Ask A through REQUESTS.md.
- Never edit a migration that has been merged. Add a new one in your range.
- Work on a branch named `<letter>/<task>`. Never push to main (except A's first commit) and never force-push. Tell the user to merge, or open a pull request.
- After each task update only docs/areas/<your letter>.md.
- If you cannot push, give the user the changed files as a zip and say so.
- docs/SPEC.md and this file change only with the user's approval.

## What "A's first commit" means
It is the commit that adds `docs/areas/`, `docs/API.md` and `docs/REQUESTS.md`. Once those files are on `main`, it is done, and B and D (tasks 1 and 2) may start. It is separate from the tasks listed in `docs/areas/A.md`, which A does afterwards.

## Adding a library
Any account may add the dependency lines it needs to `backend/pom.xml` or `frontend/package.json` on its own branch. Change nothing else in those files, check the licence allows free offline use, and record the library and why in your area file under Decisions.

## How to tell whether work is merged
Run `git fetch` and `git log origin/main`, then read the blocking account's area file on `main`. Work counts as merged only when it is on `main` and its row in that account's area file says `tested`. If you cannot reach GitHub, ask the user. Do not assume.

## If Maven Central or npm is unreachable in your workspace
Say so plainly. Do not look for another route. Mark backend work `built but untested`, and rely on the GitHub build (`.github/workflows/ci.yml`); ask the user to paste its log if it fails.
