# Rules for every chat on this project

Chats run on different accounts and share no memory. If it is not written in this repository, it is lost.

## Start of every chat
1. Read `docs/SPEC.md`, `docs/DESIGN.md` and `docs/PROGRESS.md`.
2. Verify the last work before adding anything: run the checks below and try the last finished task. Fix what is broken first.
3. Tell the user which single task you will do next.

## While working
- Do one small task at a time.
- After each task, update `docs/PROGRESS.md`: its status, what was verified and how, decisions made, and the next step. Then commit, and push if a remote exists. Otherwise give the user a zip.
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
