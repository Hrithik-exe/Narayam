# Narayam specification

Approved 2026-12-27. It replaces the earlier setup prompt (still in git history). Change it only with the user's approval.

- Offline-first bilingual (ml/en) Kerala temple Windows desktop app (jpackage .exe wrapping 1 Spring Boot fat JAR serving React dist/ from static/, single origin 127.0.0.1, SPA fallback).
- Data & Core: External data dir (%LOCALAPPDATA%\Narayam or NARAYAM_DATA_DIR, never Program Files), narayam.lock single-instance lock, SQLite (WAL, foreign_keys=ON, busy_timeout=5000, pool=1), Flyway (spring-boot-starter-flyway, ddl-auto=validate), integer paise (long/BIGINT, zero floats, ₹1,23,456.00), UTC timestamps + IST business dates, RFC 9457 ProblemDetail + rolling logs. Target baseline: JDK 25 LTS, Spring Boot 4.1.x, React 19.3.x, Vite 8.x, TS 6.x, Tailwind v4 (@tailwindcss/vite, @import "tailwindcss";, no tailwind.config.js), Apache POI 6.0.1.
- Features:
  1) Setup/Auth/RBAC: First-run wizard (no hardcoded admin123), BCrypt, opaque SHA-256 DB sessions (HttpOnly+SameSite=Strict+CSRF), ADMIN|COUNTER_STAFF|AUDITOR(RO).
  2) Settings/Users: Bilingual temple profile/logo, receipt prefix, FY month, print mode, allow_staff_calendar_entry, user CRUD/reset, secondary backup dir, auto_backup_on_exit.
  3) Catalog: Deities, categories, poojas (EN/ML, phonetic aliases, paise, variable_amount, requires_nakshatra, max_daily_quota, print_token, active, @Version; deactivate-only).
  4) Manual Calendar (NO astro/sankramam math): Seed nakshatras(1-27)+kollavarsham_months(1-12); user-entered calendar_entries (gregorian_date PK, Kollam Y/M/D, star 1/2+end time, tithi EN/ML, festival EN/ML), single/quick-fill/bulk grid/CSV-XLSX template+dryRun import. Never blocks billing if unmapped.
  5) Counter/Receipts: Keyboard-first (F2 devotee, F4 pooja, F8 pay, Ctrl+Enter issue/print, Esc clear), fuzzy EN/ML/phonetic search, multi-line cart, CASH|UPI|CARD|BANK|SPLIT+UTR+change, Idempotency-Key, gapless atomic NR/{FY}/{00001}, snapshot names/prices, immutable (cancel w/ reason, no delete), reprint count + DUPLICATE/പകർപ്പ് watermark.
  6) Print: Offline bundled Noto Sans Malayalam + Inter (.woff2, line-height>=1.55); HarfBuzz-safe @media print (58/80mm, A5, A4, preprinted, prasad token, QR); optional 1-bit monochrome ESC/POS raster (port 9100/spooler).
  7) Bookings/Reminders: ONCE|MONTHLY_NAKSHATRA(entered/manual dates)|MONTHLY_GREGORIAN|ANNUAL_KOLLAM|ANNUAL_GREGORIAN; Today/3d/7d/Overdue, copy bilingual msg, wa.me link, convert-to-receipt, printable Priest Daily Vazhipadu Sheet.
  8) Closures/Reports: Cash variance shift close, KPIs+charts, Apache POI .xlsx (receipts/poojas/closures) w/ Malayalam Unicode.
  9) Backups: VACUUM INTO + .sha256, 30d/12m retention, mirror dir, scheduled+exit hook, admin pwd+checksum+PRE_RESTORE snapshot+restart swap.
  10) Audit: Append-only audit_logs (before/after JSON, user/role, reason) w/ SQLite BEFORE UPDATE/DELETE abort triggers + UI diff viewer.
  11) UI: Warm ivory #FAF8F4/white/slate #1E242B/maroon #7A1E24/brass #B5822A, strict en.json/ml.json (zero hardcoded text), EN|മലയാളം toggle, tabular-nums.

## Also in scope for v1
- Donations, labelled "സംഭാവന" in Malayalam (never "തര്‍പ്പണ").
- Repeat and recurring bookings (feature 7).
- Static offline UPI QR; the UPI ID comes from settings, never from the repository.

## Nakshatra seed names (1 to 27, in order)
അശ്വതി, ഭരണി, കാർത്തിക, രോഹിണി, മകയിരം, തിരുവാതിര, പുണർതം, പൂയം, ആയില്യം, മകം, പൂരം, ഉത്രം, അത്തം, ചിത്തിര, ചോതി, വിശാഖം, അനിഴം, തൃക്കേട്ട, മൂലം, പൂരാടം, ഉത്രാടം, തിരുവോണം, അവിട്ടം, ചതയം, പൂരുരുട്ടാതി, ഉത്രട്ടാതി, രേവതി.

## Not in scope unless the user approves
These are out of scope for v1: Android or LAN mode, festival mode, computed panchangam, phone-based devotee autofill, encrypted database.
