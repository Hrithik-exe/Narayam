# Rules for every chat on Narayam

Chats run on different accounts and share no memory. If it is not in this repository, it is lost.

## Start of every chat
1. Find your account number (1 to 5) in the first message. If there is none, ask.
2. Read `docs/SPEC.md` and `docs/HANDOFF.md`.
3. Check the whole repository layout. If it is broken or does not match the spec, propose structure changes with reasons before building on it.

## Permission
Do not create, edit, scaffold or restructure anything until the user says to start. Before every task or refactor, list the files you will touch (2 to 5 short bullets) and ask.

## Short updates
Never reprint unchanged code or whole unchanged files. Use whichever costs fewer tokens:
- Exact edit (default): file path, line numbers, existing code, full replacement.
- `.patch` unified diff: only if shorter.

End every completed update with a 5-line note in `docs/HANDOFF.md`.

## Ownership
| Account | Role | Paths |
|---|---|---|
| 1 | Architect, Core Platform and Packaging | `docs/`, `CLAUDE.md`, `backend/pom.xml`, `backend/src/main/resources/`, `com.narayam.{NarayamApplication,config,security,common,auth,settings,audit}`, `scripts/build-windows.ps1` |
| 2 to 5 | Not yet assigned here | The user will supply them. Do not guess. |

Edit only your own paths. Account 1 never edits paths belonging to accounts 2 to 5.

## Old files
`docs/API.md`, `DESIGN.md`, `PROGRESS.md`, `REQUESTS.md`, `areas/A.md` to `E.md`, `docs/superpowers/`, `README.md` and the `app.counter` code describe the earlier design. Where they differ from `docs/SPEC.md`, the spec wins.

## Never
- No placeholders, mock data, dummy buttons, hardcoded results or "coming soon". Test doubles in test files are fine.
- Never show "printed", "saved", "sent", "paid" or "backed up" unless confirmed.
- Never fail silently. Never weaken, skip or bypass a test.
- Never put passwords, keys, the UPI ID, the temple's name or real devotee data in the repository.
- Never delete a receipt. Cancel it with a reason.
- If you cannot build or test something, say so and mark it "built but untested".

## Git
Work on a branch named `<account>/<task>`. Never push to `main` or force-push. Commit and push only when the user asks.
