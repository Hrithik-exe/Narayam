# API contract

Owned by Account A. Backend accounts implement it exactly; the frontend codes against it. To change it, ask A through `docs/REQUESTS.md`. A changes it in its own small commit.

Status per endpoint: `planned` (not built) or `implemented` (built and its tests pass). Implemented: `GET /api/health`, `GET/POST /api/setup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/unlock`, `GET/POST /api/poojas`, `PUT/DELETE /api/poojas/{id}`, `POST /api/poojas/{id}/review`, `POST/GET /api/receipts`, `GET /api/receipts/{id}`, `POST /api/receipts/{id}/cancel`, `GET/PUT /api/settings`, `GET/POST/PUT /api/users`, `GET /api/audit`.

## Conventions
- Base path `/api`. JSON, UTF-8, except where an endpoint says otherwise.
- Money: integer paise, in fields ending `Paise`. Never floats.
- Dates `yyyy-MM-dd` (India time). Timestamps ISO-8601 with `+05:30`.
- Nakshathra: integer 1 to 27 in the order in `docs/SPEC.md` (അശ്വതി = 1, രേവതി = 27). Malayalam months: integer 1 to 12 starting with Chingam = 1.
- Roles: `ADMIN`, `COUNTER`. "A" below means admin only; everything else except `/health`, `/setup` and `/auth/login` needs a logged-in user.
- Login is a session cookie, `HttpOnly`, `SameSite=Strict` (A's call; `Secure` is added with HTTPS).
- The server never returns user-facing sentences. Errors are `{"code":"UPPER_SNAKE_CASE"}` (validation errors add `"fields":{"name":"CODE"}`). Statuses: 400 bad request, 401 not logged in or locked, 403 wrong role, 404 not found, 409 conflict, 422 validation, 503 dependency down.
- Lists that can grow use `?page=0&size=50` and return `{"items":[...],"total":N}`.
- Messages (including reminder and receipt text) are built by the frontend or the print renderer from data, never by the API.

Common errors for every endpoint: `NOT_LOGGED_IN` 401, `SESSION_LOCKED` 401, `FORBIDDEN` 403, `VALIDATION_FAILED` 422.

## Health and setup
- `GET /health`, no login. Status: implemented. 200 `{"database":"ok"}`; 503 `{"database":"error"}`.
- `GET /setup`, no login. 200 `{"needed":boolean}`. `needed` is true until the first admin exists. Implemented.
- `POST /setup`, no login. Body `{"username","password"}`. 201 `{"username","role":"ADMIN"}`. Errors: `SETUP_ALREADY_DONE` 409. Implemented.

## Auth
- `POST /auth/login`, no login. Body `{"username","password"}`. 200 `{"username","role"}` and sets the cookie. Errors: `INVALID_CREDENTIALS` 401, `ACCOUNT_INACTIVE` 403. Implemented.
- `POST /auth/logout`. 204. Implemented.
- `GET /auth/me`. 200 `{"username","role","lockMinutes":int}`. Implemented.
- `POST /auth/unlock`. Body `{"password"}`. 204 after an idle lock. Errors: `INVALID_CREDENTIALS` 401. Implemented.

## Poojas (A owns)
Pooja object: `{"id","nameMl","nameEn","pricePaise","active","festival","needsReview","createdBy","createdAt"}`.
- `GET /poojas?active=true`. 200 `[Pooja]`. Implemented.
- `POST /poojas`. Body `{"nameMl","nameEn","pricePaise"}`. Counter or admin. 201 `Pooja`; a pooja added by a counter user has `needsReview:true`. Errors: `NAME_REQUIRED`, `PRICE_INVALID` (both 422). Implemented.
- `PUT /poojas/{id}` (A). Body `{"nameMl","nameEn","pricePaise","festival"}`. 200 `Pooja`. Errors: `POOJA_NOT_FOUND` 404. Implemented.
- `DELETE /poojas/{id}` (A). 204; sets `active:false`, never removes the row. Implemented.
- `POST /poojas/{id}/review` (A). 200 `Pooja` with `needsReview:false`. Implemented.

## Receipts (A owns)
Receipt object: `{"id","type":"POOJA|DONATION","number","createdAt","createdBy","payment":"CASH|UPI","totalPaise","phone","status":"ACTIVE|CANCELLED","cancelReason","cancelledBy","cancelledAt","items":[Item]}`.
Item: `{"id","poojaId","nameMl","nameEn","pricePaise","devoteeName","nakshathra","poojaDate"}`. Names and price are copied at creation. A donation has one item with `poojaId:null` and `pricePaise` holding the amount.
- `POST /receipts`. Body `{"clientRequestId":string,"type","payment","phone":string|null,"items":[{"poojaId":int|null,"devoteeName","nakshathra","poojaDate","amountPaise":int|null}]}`. 201 `Receipt`. The same `clientRequestId` sent twice returns the first receipt (200), so a double tap or retry never makes two. `amountPaise` is required only for donations. Errors: `ITEMS_EMPTY`, `POOJA_NOT_FOUND` 404, `POOJA_INACTIVE` 409, `NAKSHATHRA_INVALID`, `DATE_INVALID`, `AMOUNT_INVALID`. Implemented.
- `GET /receipts?from=&to=&q=&type=&status=&page=&size=`. 200 `{"items":[Receipt],"total"}`. `q` matches number, name or phone. Implemented.
- `GET /receipts/{id}`. 200 `Receipt`. `RECEIPT_NOT_FOUND` 404. Implemented.
- `POST /receipts/{id}/cancel`. Body `{"reason"}`. 200 `Receipt`. Errors: `REASON_REQUIRED`, `RECEIPT_ALREADY_CANCELLED` 409. Implemented.

## Printing (C owns the implementation)
PrintJob: `{"id","receiptId","copy":"ORIGINAL|DUPLICATE","status":"QUEUED|SENT|FAILED|CONFIRMED_BY_USER","error","at"}`. `SENT` means handed to Windows, not that paper came out.
- `POST /receipts/{id}/print`. Body `{"copy":"ORIGINAL|DUPLICATE"}`. 202 `PrintJob`. Also the retry. Errors: `RECEIPT_NOT_FOUND`, `PRINTER_NOT_CONFIGURED` 409. Planned.
- `POST /print-jobs/{id}/confirm`. The user says the paper came out. 200 `PrintJob` with `status:"CONFIRMED_BY_USER"`. Errors: `PRINT_JOB_NOT_FOUND`. Planned.
- `GET /receipts/{id}/upi-qr`. 200 `image/png` for the receipt's exact total. Errors: `UPI_NOT_CONFIGURED` 409. Planned.
- Open design point (C and A to settle before use): printing the priest's list and the closing report is not tied to a receipt, but `print_jobs.receipt_id` is. `POST /priest-list/print` and `POST /closing/{date}/print` are not specified until then.

## Daily closing and priest's list (E owns closing; C prints)
- `GET /closing/{date}`. 200 `{"date","cashPaise","upiPaise","donationPaise","cancelled":[{"number","type","totalPaise","cancelReason"}],"closed":boolean}`. Planned.
- `POST /closing/{date}`. The user confirms the day is closed. 201 same shape with `closed:true`. Errors: `ALREADY_CLOSED` 409. Planned.
- `GET /priest-list?date=`. 200 `[{"pooja":{"id","nameMl","nameEn"},"entries":[{"devoteeName","nakshathra"}]}]`, cancelled receipts left out. Planned.

## Calendar (B owns)
- `GET /calendar/{date}`. 200 `{"date","kollavarsham":{"year","month","day"},"nakshathra","overridden":boolean}`. Errors: `DATE_INVALID`. Planned.
- `GET /calendar/next?star=&month=&from=&months=`. The next date on or after `from` when the star falls in Malayalam month `month`, and the same for each following month when `months` is given (1 to 12). 200 `[{"date","kollavarsham":{"year","month","day"},"nakshathra"}]`. Errors: `NAKSHATHRA_INVALID`, `MONTH_INVALID`, `NO_MATCH` 404. Planned.
- `PUT /calendar/{date}` (A). Body `{"kollavarsham":{"year","month","day"},"nakshathra","reason"}`. 200 same as GET. Errors: `REASON_REQUIRED`. Planned.

## Devotees (E owns)
- `GET /devotees?phone=`. 200 `{"id","phone","consentMessage":boolean,"family":[{"id","name","nakshathra"}]}`; 404 `DEVOTEE_NOT_FOUND`. Planned.
- `POST /devotees`. Body `{"phone","consentSave":true,"consentMessage":boolean,"family":[{"name","nakshathra"}]}`. 201 as above. `CONSENT_REQUIRED` 422 if `consentSave` is not true. Planned.
- `DELETE /devotees/{id}`. Withdraws consent and deletes the record and its family. 204. Planned.

## Reminders (E owns)
- `GET /reminders/upcoming?from=&to=`. Only people with `consentMessage`. 200 `[{"itemId","devoteeName","poojaNameMl","poojaNameEn","poojaDate","phone","reminder":null|{"channel","status","at"}}]`. Planned.
- `POST /reminders`. Body `{"itemId","channel":"WHATSAPP|SMS","status":"OPENED|MARKED_SENT"}`. 201. `OPENED` means the user opened the link; only the user's own action creates `MARKED_SENT`. Planned.

## Dashboard and export (E owns)
- `GET /dashboard?from=&to=`. 200 `{"dailyPaise":[{"date","totalPaise"}],"monthlyPaise":[{"month","totalPaise"}],"topPoojas":[{"poojaId","nameMl","nameEn","count","totalPaise"}],"donationPaise","byPayment":{"cashPaise","upiPaise"},"busyDays":[{"date","receipts"}],"upcoming":[{"date","count"}]}`. Cancelled receipts are excluded. Planned.
- `GET /export.xlsx?from=&to=&poojaId=` (A). 200 `.xlsx`. Planned.

## Administration (A owns settings, users, audit; C owns backups)
- `GET /settings` (A), `PUT /settings` (A). Body and response `{"templeNameMl","templeNameEn","addressMl","addressEn","upiId","lockMinutes":int,"printerName"}`. Implemented.
- `GET /users` (A) `[{"id","username","role","active"}]`; `POST /users` (A) body `{"username","password","role"}` 201; `PUT /users/{id}` (A) body `{"role","active","password"}` each optional. Errors: `USERNAME_TAKEN` 409, `PASSWORD_WEAK`, `LAST_ADMIN` 409 (cannot remove or deactivate the last admin). Implemented.
- `GET /audit?from=&to=&page=&size=` (A). 200 `{"items":[{"id","at","username","action","entity","entityId","detail"}],"total"}`. Append only; no write endpoint. Implemented.
- `GET /backups` (A). 200 `[{"id","createdAt","sizeBytes","verified":boolean}]`. `POST /backups` (A) runs one now: 202. `verified` is true only after the file was checked. Restore is not an API; it is a script. Both planned (C).
