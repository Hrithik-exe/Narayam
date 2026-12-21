# PROJECT SETUP PROMPT

You are setting up a project that will be built over many chats, on different Claude accounts that share no memory. Everything the next chat needs must be written inside the project.

## What we are building
A receipt counter app for a local temple in Kerala. Never name the temple; its name and address are editable in Settings.

## Platform
- Offline first. A Windows PC at the counter runs the server and database. Android phones/tablets connect over local Wi-Fi.
- React + TypeScript (installable web app), Spring Boot, SQLite.
- One-click start on Windows.

## Language and calendar
- Every screen, error and receipt in Malayalam or English, switchable anytime. Bundle a Malayalam font offline.
- All 27 nakshathras: അശ്വതി, ഭരണി, കാർത്തിക, രോഹിണി, മകയിരം, തിരുവാതിര, പുണർതം, പൂയം, ആയില്യം, മകം, പൂരം, ഉത്രം, അത്തം, ചിത്തിര, ചോതി, വിശാഖം, അനിഴം, തൃക്കേട്ട, മൂലം, പൂരാടം, ഉത്രാടം, തിരുവോണം, അവിട്ടം, ചതയം, പൂരുരുട്ടാതി, ഉത്രട്ടാതി, രേവതി.
- Kollavarsham calendar beside Gregorian, computed offline with Kerala rules (sankramam cutoff, star of the day, Lahiri ayanamsa).
- Book by date or by the next occurrence of a star in a Malayalam month.
- Admin can correct any date. Test against a printed Kerala panchangam.

## Receipt counter
- Select poojas, enter name, nakshathra, date, optional phone; show total; save and print.
- Several people and poojas per receipt. Fast keyboard and touch use.
- Cash/UPI, reprints marked "Duplicate", daily closing report.
- Counter person can add a pooja (Malayalam name, English name, price); record who and when, and flag it for admin review. Only admin edits, removes or reprices.

## Features
1. Priest's daily list: print today's poojas grouped by pooja, with names and nakshathras, in Malayalam.
2. Repeat booking: every Malayalam month on the person's star, up to 12 months. Show all dates and total before payment.
3. Returning devotee: phone number fills saved family names and stars, stored only with consent.
4. UPI QR with the temple's UPI ID and exact amount; counter person confirms payment manually.
5. Donations: separate receipt type and number series, reported separately.
6. Festival mode: admin picks poojas shown as large one-tap buttons.

## Printing
- 80mm thermal USB printer on the PC (not bought yet). Android prints through the PC.
- Print receipts as images so Malayalam renders. On failure, keep the receipt and allow retry.

## Data, analytics, reminders
- Database is the source of truth; export to Excel with date and pooja filters.
- Dashboard: daily/monthly collection, top poojas, donations, payment type, busy days, upcoming poojas.
- Upcoming list with one-tap prefilled WhatsApp (wa.me) or SMS message. No paid API. Only message people who agreed.

## Security
- Admin and counter roles, hashed passwords, auto-lock.
- HTTPS on the local network, encrypted database, encrypted daily backups to a second drive, tested restore.
- Receipts are never deleted, only cancelled with a reason. Audit log. Admin-only export. Validate all input.

## No fake functionality
- No placeholders, mock data, dummy buttons, hardcoded results or "coming soon".
- Never show "printed", "saved", "sent", "paid" or "backed up" unless confirmed. If it can't be confirmed, say so and let the user mark it.
- Never fail silently. Never weaken or bypass a test.
- If you can't build or test something, say so plainly.

## YOUR TASK IN THIS FIRST CHAT: SETUP ONLY
Create:
1. docs/SPEC.md: this whole prompt, unchanged except for later changes I approve.
2. docs/DESIGN.md: folder structure, database tables, screens, API list.
3. docs/PROGRESS.md: phases with small tasks, each marked not started / in progress / built but untested / tested.
4. CLAUDE.md: rules for every future chat: read SPEC, DESIGN and PROGRESS first; verify the last work before adding more; do one small task at a time; update PROGRESS after each; record decisions and next step.
5. An empty runnable frontend and backend skeleton, a .gitignore and a README with run steps.

Phases: counter and printing, calendar, dashboard and export, extra features, reminders, security hardening.

Never put passwords, keys, the UPI ID or real devotee data in the code or repository.

Run the skeleton if you can and tell me what you verified. If you can push to a private GitHub repo, do so; otherwise give me the project as a zip. Then stop and wait for my OK.
