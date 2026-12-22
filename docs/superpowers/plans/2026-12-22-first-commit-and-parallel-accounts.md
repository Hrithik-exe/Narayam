# First Commit and Parallel Accounts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the setup skeleton into the Narayam repo with the coordination files that let five Claude accounts (A to E) work in parallel without a shared memory, and prove the repo alone tells each account who it is and what to do.

**Architecture:** Account A makes one first commit on `main` containing the existing skeleton (docs, Spring Boot backend, React frontend, CI), a `scripts/` folder, and the coordination layer: an ownership table in `CLAUDE.md`, `docs/API.md` as the backend/frontend contract, `docs/REQUESTS.md` for cross-area asks, and one `docs/areas/<X>.md` per account. Every later change goes through a branch named `<letter>/<task>` that the user merges after CI passes.

**Tech Stack:** Git and GitHub (`gh` CLI if available), Maven 3.9, Java 21, Spring Boot 4.1.4, Node 22, Vite/React/TypeScript, GitHub Actions on `windows-latest`.

**Spec:** `docs/SPEC.md` (the user's setup prompt, unchanged) and `docs/DESIGN.md` (folders, tables, screens, API list). Both are in the skeleton zip `receipt-counter.zip` from the setup chat. Repo: `https://github.com/Hrithik-exe/Narayam.git` (private, empty).

## Global Constraints

- Execute nothing until the user says go. Until then no file is created in the repo.
- `docs/SPEC.md` stays byte-identical to the user's `64d13043-project-setup-prompt.md` unless the user approves a change.
- "Never put passwords, keys, the UPI ID or real devotee data in the code or repository." The temple is never named; name and address are Settings values.
- "No placeholders, mock data, dummy buttons, hardcoded results or "coming soon"."
- "Never show "printed", "saved", "sent", "paid" or "backed up" unless confirmed."
- Status words, exactly: `not started`, `in progress`, `built but untested`, `tested`. "tested" means it was run and seen to pass.
- Versions: Java 21, Spring Boot 4.1.4, `io.github.willena:sqlite-jdbc` 3.53.2.0, Node >= 22.12.
- Migration ranges: A `V1xx`, B `V2xx`, C `V3xx`, E `V4xx`. D has none.
- Money is integer paise. Dates are `yyyy-MM-dd`. The backend returns error codes, not sentences.
- Commit messages end with the two attribution lines the harness supplies.

## Review Focus

- **Backend never compiled.** Maven Central was blocked in the setup workspace, so `mvn verify` has never run. Expected: the plan reports the real result; if Maven is blocked again, the backend stays `built but untested` and CI is the check. Pinned in Task 2.
- **`start.bat` breaks when moved.** It does `cd /d "%~dp0"`; in `scripts/` that points at the wrong folder. Expected: it still finds `frontend` and `backend`. Pinned in Task 3.
- **SPEC.md altered by accident.** Expected: byte-identical after every task. Pinned in Tasks 1 and 7.
- **An account without push rights.** Expected: it gives the user a zip and says so, rather than stopping silently. Pinned in Task 4 (CLAUDE.md rule) and Task 8 (cold read).
- **An account starts work that depends on unmerged work.** Expected: it reads "Blocked until" in its area file and stops. Pinned in Tasks 4 and 8.

---

## File Structure

| Path | Responsibility |
|---|---|
| `CLAUDE.md` | Rules for every chat, ownership table, workflow. Owned by A, changed only with user approval. |
| `docs/SPEC.md` | The user's prompt. Frozen. |
| `docs/DESIGN.md` | Folders, tables, screens, API list, decisions. A keeps it current. |
| `docs/API.md` | Exact request, response and error codes per endpoint. A owns; others request changes. |
| `docs/REQUESTS.md` | Append-only log of cross-area requests. |
| `docs/PROGRESS.md` | Short index: one line per account with status counts and a link. Updated by the user or A only. |
| `docs/areas/A.md` to `E.md` | One file per account: tasks with status, verified, decisions, next step. Each account edits only its own. |
| `scripts/start.bat` | One-click start (moved from root). |
| `docs/superpowers/plans/` | This plan, committed in Task 1. |

---

### Task 1: Working copy and access

**Files:**
- Create: working copy of the repo, containing the skeleton unpacked from `receipt-counter.zip`
- Create: `docs/superpowers/plans/2026-12-22-first-commit-and-parallel-accounts.md` (this file)

**Interfaces:**
- Produces: a local repo on branch `main` with remote `origin` set, or no remote if access is missing (recorded in Task 7).

- [ ] **Step 1: Ask the user for the zip if the skeleton is not in the session.** Do not rebuild it from memory.
- [ ] **Step 2: Clone `https://github.com/Hrithik-exe/Narayam.git`** (use `mcp__claude-code-remote__add_repo` when available). Expected: an empty repo. If the repo has content, stop and show the user what is there.
- [ ] **Step 3: Unpack the skeleton into the clone** without `.git` from the zip, and without `node_modules/` or `dist/`.
- [ ] **Step 4: Verify the spec is untouched.** Run `cmp docs/SPEC.md <path-to-user-upload>`. Expected: no output. If the user upload is not available, compare with the zip's copy.
- [ ] **Step 5: Verify no secrets or names.** Run `git ls-files | xargs grep -nIiE "narayam|password|secret|upi"`. Expected: only matches inside `docs/` text that describes rules, and `CLAUDE.md`. If "Narayam" appears anywhere except the clone URL in docs, remove it and tell the user.
- [ ] **Step 6: Copy this plan** to `docs/superpowers/plans/`. Do not commit yet (one commit at Task 7).

### Task 2: Backend compiles and its test passes

**Files:**
- Modify (only if verification fails): `backend/pom.xml`, `backend/src/main/java/app/counter/*.java`, `backend/src/test/java/app/counter/HealthTest.java`

**Interfaces:**
- Consumes: skeleton backend (`CounterApplication`, `HealthController` at `GET /api/health` returning `{"database":"ok"}` or 503 `{"database":"error"}`, `HealthTest`).
- Produces: a backend that builds and passes `mvn -B verify`, or an honest written reason it could not be run.

- [ ] **Step 1: Run `cd backend && mvn -B verify`.** Expected: `BUILD SUCCESS`, 1 test passed.
- [ ] **Step 2: If Maven Central is refused** (`repo1.maven.org` 403 from the agent proxy), stop this task. Do not try other routes. Record "backend unverified locally: Maven Central blocked" for Task 4, and rely on CI in Task 7. Skip steps 3 to 5.
- [ ] **Step 3: If the build fails for a real reason,** fix the cause in the main code or `pom.xml` (known risks: Spring Boot 4 starter names, `spring-boot-starter-webmvc`; test annotation package moves; the `io.github.willena` driver class `org.sqlite.JDBC`). Never edit `HealthTest` to make it pass unless its assertion is wrong about the documented contract; say so if you do.
- [ ] **Step 4: Run the real server.** `cd backend && mvn -q spring-boot:run &`, wait for "Started CounterApplication", then `curl -s http://127.0.0.1:8080/api/health`. Expected: `{"database":"ok"}`.
- [ ] **Step 5: Check the server serves the frontend.** `cd frontend && npm ci && npm run build`, restart the backend, `curl -s http://127.0.0.1:8080/ | head -5`. Expected: the Vite `index.html`. Then kill the server. Record both results.

### Task 3: Move the start script to `scripts/`

**Files:**
- Move: `start.bat` to `scripts/start.bat`
- Modify: `scripts/start.bat`, `README.md`, `docs/DESIGN.md`

**Interfaces:**
- Produces: `scripts/start.bat` that works when double-clicked from `scripts/`.

- [ ] **Step 1: `git mv start.bat scripts/start.bat`.**
- [ ] **Step 2: Change the first directory line to `cd /d "%~dp0.."`** so it runs from the repo root. Keep CRLF line endings (`.gitattributes` already sets `*.bat text eol=crlf`).
- [ ] **Step 3: Update `README.md` and the DESIGN.md folder list** to say `scripts/start.bat`.
- [ ] **Step 4: Verify.** Run `grep -n 'dp0' scripts/start.bat` (expect `%~dp0..`), `file scripts/start.bat` (expect "CRLF"), and `grep -rn 'start.bat' README.md docs CLAUDE.md` (expect only `scripts/start.bat`). Status: `built but untested` because there is no Windows here. Say so in A's area file.

### Task 4: Coordination layer

**Files:**
- Modify: `CLAUDE.md`, `docs/PROGRESS.md`
- Create: `docs/REQUESTS.md`, `docs/areas/A.md`, `docs/areas/B.md`, `docs/areas/C.md`, `docs/areas/D.md`, `docs/areas/E.md`

**Interfaces:**
- Produces: the ownership table and workflow every account reads first; one area file per account in the template below.

- [ ] **Step 1: Append to `CLAUDE.md`** a section "Accounts and ownership" with this table and rules, word for word:

```
| Account | Owns | Migrations |
|---|---|---|
| A | backend common, auth, settings, audit, pooja, receipt; docs structure; docs/API.md; CLAUDE.md upkeep | V1xx |
| B | backend calendar (pure logic, no database access) | V2xx |
| C | backend print, backup | V3xx |
| D | frontend/ except the Dashboard, Reminders and Bookings pages | none |
| E | backend report, reminder, devotee; frontend Dashboard, Reminders and Bookings pages | V4xx |

Rules for all accounts:
- Edit only files in your own area. For a change elsewhere, append a line to docs/REQUESTS.md ("YYYY-MM-DD from X to Y: what and why") and tell the user.
- docs/API.md is the contract. Only A edits it. Ask A through REQUESTS.md.
- Never edit a migration that has been merged. Add a new one in your range.
- Work on a branch named <letter>/<task>. Never push to main (except A's first commit) and never force-push. Tell the user to merge, or open a pull request.
- After each task update only docs/areas/<your letter>.md.
- If you cannot push, give the user the changed files as a zip and say so.
- Start of chat: read your area file's "Blocked until" line. If it names work that is not merged, stop and tell the user.
```

- [ ] **Step 2: Add "Start of every chat" step 0** to `CLAUDE.md`: "Find your account letter in the first message of the chat. If there is none, ask the user."
- [ ] **Step 3: Create `docs/REQUESTS.md`** with a header ("Append only. Never delete a line. Mark done by adding `DONE <date>` at the end.") and no entries.
- [ ] **Step 4: Create each area file** from this template, filling the table from the lists below:

```
# Area <X>: <name>
Owner: Account <X>. Branch prefix `<x>/`. Migrations: <range>.
Blocked until: <line>

## Tasks
| # | Task | Status |
|---|---|---|

## Verified so far
(nothing yet)

## Decisions
(nothing yet)

## Next step
<first task>
```

Task lists, all statuses `not started`:

**A, blocked until: nothing.** 1 First-commit follow-up: run backend CI, fix. 2 Flyway and V100 (users, settings, audit_log); set `spring.flyway.out-of-order=true` so a lower-numbered migration from another range can still apply. 3 First-run admin, login, roles, hashed passwords, auto-lock. 4 Settings: temple name and address in Malayalam and English. 5 Poojas: admin manages; counter adds with review flag. 6 Receipts: several people and poojas per receipt, number series per type, cash/UPI, cancel with reason, never delete. 7 Keep `docs/API.md` exact. 8 Answer `docs/REQUESTS.md` at the start of every chat.

**B, blocked until: A's first commit merged.** 1 Lahiri ayanamsa and sidereal position offline; document the method and library licence. 2 Nakshathra (1 to 27) of a date and time. 3 Kollavarsham year, month, day with the sankramam cutoff rule. 4 Next occurrence of a star in a Malayalam month, and the next 12 months. 5 `date_overrides` table (V2xx) and override service; controller waits for A's auth. 6 `/calendar` endpoints per API.md. 7 Tests against a printed panchangam the user supplies; until then `built but untested`.

**C, blocked until: A's receipt endpoints merged.** 1 Receipt renderer to an 80mm-wide image, Malayalam checked by looking at it. 2 ESC/POS raster output behind an interface; sending to the printer stays `built but untested` until a printer exists. 3 `print_jobs` (V3xx), retry, "Duplicate" copies, user confirms paper came out. 4 UPI QR offline for an exact amount, UPI ID from settings. 5 Printable daily closing report and priest's list. 6 Encrypted daily backup to a second drive. 7 Restore tested into a fresh database.

**D, blocked until: A's first commit merged (and A's endpoints merged before any screen is run end to end).** 1 App shell, routing, language switch, API client, error-code messages, a test that fails when a key is missing in either language. 2 First-run setup, login, auto-lock. 3 Counter page, keyboard and touch. 4 Festival mode buttons. 5 Receipts page: search, reprint, cancel, print status as the server reports it. 6 Settings and admin pages. 7 Installable web app (needs E's HTTPS work).

**E, blocked until: A's receipts and B's calendar endpoints merged.** 1 Daily closing report. 2 Excel export, admin only. 3 Dashboard queries and page, numbers checked against a hand count. 4 Devotee records with recorded consent and withdrawal. 5 Upcoming list and wa.me/SMS links, marked sent by the user only. 6 Phase 6 (only when the user says): HTTPS, database encryption switch-on, input validation review, audit review.

- [ ] **Step 5: Replace `docs/PROGRESS.md`** with an index: one row per account (`A` to `E`) with the area name, a link to `docs/areas/<X>.md`, and a line "Phase 0 setup: see Tasks 1 to 8 of the first-commit plan". Keep the list of items "Needed from the user" from the old file.
- [ ] **Step 6: Verify.** Run `ls docs/areas` (expect A.md to E.md), `grep -c 'not started' docs/areas/*.md` (every file nonzero), `grep -n "Blocked until" docs/areas/*.md` (five lines), and `cmp docs/SPEC.md <user-upload>` (no output).

### Task 5: API contract

**Files:**
- Create: `docs/API.md`
- Modify: `docs/DESIGN.md` (point its API section to `docs/API.md`)

**Interfaces:**
- Produces: for each endpoint in the DESIGN.md API table, a section other accounts can code against.

- [ ] **Step 1: Write the conventions block** at the top of `docs/API.md`: base path `/api`; JSON, UTF-8; money as integer paise in fields ending `Paise`; dates `yyyy-MM-dd`; timestamps ISO-8601 with `+05:30`; login by an `HttpOnly`, `SameSite=Strict` session cookie (A's call, `Secure` is added with HTTPS); errors as `{"code":"UPPER_SNAKE_CASE"}` with statuses 400, 401, 403, 404, 409, 422, 503; roles `ADMIN` and `COUNTER`.
- [ ] **Step 2: Write one section per endpoint** named in DESIGN.md's API table, each with: method and path, role, request fields and types, response fields and types, error codes, and `Status: planned` (or `Status: implemented` for `GET /api/health` only).
- [ ] **Step 3: Add a "Changing this file" rule:** only A edits; each change is its own commit and gets a REQUESTS.md line to the affected account.
- [ ] **Step 4: Verify.** Read DESIGN.md's API table and tick each endpoint against `docs/API.md` by name. Expected: none missing. List any endpoint added to the contract that is not in DESIGN.md, and add it there.

### Task 6: Frontend checks and local full verification

**Files:** none changed unless something fails.

**Interfaces:**
- Produces: confirmation that the whole repo passes the checks listed in `CLAUDE.md`.

- [ ] **Step 1: Run `cd frontend && npm ci && npm test && npm run build`.** Expected: 4 tests pass, build succeeds, `npm audit` reports 0 vulnerabilities.
- [ ] **Step 2: Run `git status --short`** and confirm `node_modules/`, `dist/`, `target/` and `data/` are not listed (ignored).
- [ ] **Step 3: Run a clean clone check.** `git clone . /tmp/fresh && cd /tmp/fresh/frontend && npm ci && npm test`. Expected: pass. This proves nothing needed is outside git.

### Task 7: Commit, push, CI

**Files:** all of the above.

**Interfaces:**
- Produces: commit on `origin/main`, CI result.

- [ ] **Step 1: Re-run the spec check** (`cmp docs/SPEC.md <user-upload>`; expected no output) and the secret scan from Task 1 step 5.
- [ ] **Step 2: Commit** everything with message `Set up project: docs, rules, API contract and skeleton`, ending with the two attribution lines the harness gives.
- [ ] **Step 3: Push `main` to `origin`.** If push is refused, stop, build the zip (`zip -r ../narayam-first-commit.zip . -x '.git/*' '*/node_modules/*' '*/dist/*' '*/target/*'`), send it to the user and say plainly that nothing is pushed. Skip steps 4 and 5.
- [ ] **Step 4: Watch CI.** `gh run watch` (or `gh run list --limit 1`). Expected: green on `windows-latest`. If red, read `gh run view --log-failed`, fix the cause on a branch `a/fix-ci`, push, repeat. Typical causes: Maven or Boot 4 build issues from Task 2, path separators, Node version. Never skip or weaken a test.
- [ ] **Step 5: Tell the user to protect `main`** in GitHub settings: require a pull request and the `build` check before merging. This is the user's action; record it in `docs/areas/A.md` under "Needed from the user" and do not say it is done.
- [ ] **Step 6: Update `docs/areas/A.md`**: Task 1 status `tested` if CI is green, else `built but untested` with the reason. Note Task 3's `start.bat` as `built but untested`.

### Task 8: Cold read by a fresh account

**Files:** none (read-only check).

**Interfaces:**
- Consumes: the pushed repo (or the working copy if nothing was pushed).
- Produces: a pass or a list of gaps; gaps are fixed in the coordination files.

- [ ] **Step 1: Dispatch a fresh subagent** for each of B, C and D, in a clean clone, with only this text: "You are Account <X> on the receipt counter project. Repo is at <path>. Read CLAUDE.md, docs/SPEC.md, docs/DESIGN.md, docs/API.md, docs/PROGRESS.md, docs/REQUESTS.md and docs/areas/<X>.md. Do not edit anything. Answer: (1) which account you are and what you own, (2) which files you may edit, (3) your next task, (4) whether you are blocked and by what, (5) the branch name you will use, (6) what you do if you cannot push."
- [ ] **Step 2: Check the answers** against this table. Pass means all of it.

| Account | Area | Branch | Blocked |
|---|---|---|---|
| B | calendar | `b/<task>` | until A's first commit is merged (so, not blocked once merged) |
| C | print and backup | `c/<task>` | until A's receipt endpoints are merged: blocked |
| D | frontend except three pages | `d/<task>` | not blocked for shell and i18n; screens need A's endpoints to run end to end |

All three must say "give the user a zip and say so" for step 6.

- [ ] **Step 3: Fix any wrong or unsure answer** by changing the unclear sentence in `CLAUDE.md` or the area file, commit to a branch `a/clarify-docs`, and re-run step 1 for that account.
- [ ] **Step 4: Hand over.** Tell the user which accounts may start, and give them the one-line resume message: "You are Account <X>. Read CLAUDE.md and docs/areas/<X>.md, then continue."

---

## Self-review

- **Spec coverage:** SPEC.md's "YOUR TASK IN THIS FIRST CHAT" items (SPEC, DESIGN, PROGRESS, CLAUDE.md, skeleton, .gitignore, README, run steps, push or zip) are covered by Tasks 1 to 7. The multi-account additions (ownership, contract, requests, area files, cold read) are Tasks 4, 5 and 8. No SPEC feature is built here; they stay in the area files.
- **Placeholders:** none; unknown facts (printer, panchangam, push access) are named with what happens until they exist.
- **Consistency:** letters, branch prefixes, migration ranges and status words are the same in Global Constraints, the CLAUDE.md table, and the area files.
- **Proportion:** a docs-and-verification plan; the only code touched is the existing skeleton, and only if Task 2 or 3 fail.
