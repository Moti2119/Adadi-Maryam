# Adadi Maryam — Gibi Gubae Excursion Registration & Ticketing: Architecture Plan

## 0. Important platform note (please read first)
This project runs on React + TypeScript + Tailwind (TanStack Start), and is published by Lovable, not Firebase Hosting. Firebase Cloud Functions cannot be deployed from here.

Two options for the backend:

- **Option A — Lovable Cloud (recommended).** Built in, no external accounts. Gives the same capabilities: Auth, Postgres database (instead of Firestore), private file storage (instead of Firebase Storage), trusted server functions (instead of Cloud Functions), row-level security (instead of Security Rules). Fully testable here end to end.
- **Option B — Your own Firebase project.** Firebase Auth/Firestore/Storage from the browser, plus trusted logic run as server functions inside this app using the Firebase Admin SDK with a service-account secret. Requires you to create the Firebase project and supply credentials; Security Rules must be deployed by you with the Firebase CLI.

The design below is written backend-neutral; table = collection.

## 1. System architecture
```text
 Browser (phone/tablet/desktop)
   |-- Public site: hero, gallery, video, info, fees, countdown
   |-- Student area: sign in, register, upload payment proof, view status/ticket
   |-- Admin area (role-guarded): review, approve/reject, tickets, print, scan
        |
        v  (authenticated requests)
 Trusted server functions  -- approve/reject, ticket issue, verify QR, audit
        |
   Database (RLS)   Private storage (payment proofs)   Public storage (media)
```
Students only write their own registration and proof. Approval, ticket creation and verification happen only on the server.

## 2. Data model
- **events**: id, title, description, date_time, meeting_point, departure_time, fee_amount, currency, payment_instructions (bank/telebirr accounts), capacity, registration_open, status.
- **media**: id, event_id, type (photo/video), url, caption, sort_order.
- **profiles**: user_id, full_name, phone, gender, created_at.
- **user_roles**: user_id, role (admin, staff, student). Separate table, never on profile.
- **registrations**: id, event_id, user_id, full_name, phone, email, gender, university/college, department, year_of_study, student_id, church/parish (optional), emergency_contact, payment_method, transaction_reference, payment_proof_path, status (pending, approved, rejected, cancelled), rejection_reason, reviewed_by, reviewed_at, created_at. Unique (event_id, user_id), unique (event_id, transaction_reference).
- **tickets**: id, registration_id (unique), event_id, user_id, ticket_number (e.g. ADM-2026-0042, sequential), seat/bus_number, qr_token (random, signed), status (valid, used, revoked), issued_at, checked_in_at, checked_in_by.
- **audit_log**: id, actor_id, action (registration_created, approved, rejected, ticket_issued, ticket_revoked, checked_in), target_id, details, created_at. Insert-only, server-written.

## 3. Roles & permissions
| Action | Visitor | Student | Staff | Admin |
|---|---|---|---|---|
| View public event, media | yes | yes | yes | yes |
| Create own registration / upload proof | - | own, once | - | - |
| See own registration & ticket | - | own only | - | - |
| See all registrations & proofs | - | - | read | yes |
| Approve / reject | - | - | - | yes |
| Check in tickets (scan) | - | - | yes | yes |
| Edit event, media, fees | - | - | - | yes |
| Manage roles, view audit log | - | - | - | yes |

## 4. Registration & approval workflow
1. Student signs up (email + password) and verifies email.
2. Fills registration form (validated on client and server).
3. Pays via the listed method, uploads screenshot + transaction reference.
4. Status = pending. Duplicate per user per event, or reused transaction reference, is rejected by the database.
5. Admin opens queue, views proof via a short-lived signed link, approves or rejects with reason.
6. Approval runs one server transaction: lock row, require status = pending, set approved, create ticket, write audit. A repeated click finds status already approved and returns the existing ticket (idempotent).
7. Rejected students may correct and resubmit (status back to pending, audited).

## 5. Ticket workflow
- Ticket created only inside the approval transaction; never by the client.
- QR encodes a ticket verification URL with an unguessable token (no personal data).
- Student sees ticket page: name, ticket number, event, date, bus, QR; downloadable/printable.
- Admin: ticket list, search, print single or batch, revoke.
- Check-in: staff scans QR, server verifies token, marks used once; second scan shows "already used".
- QR library: `qrcode` (generation) and a camera scanner (`html5-qrcode`) for check-in.

## 6. Security architecture
- Row-level security on every table; students limited to `user_id = auth user`.
- Roles checked server-side via a security-definer `has_role` function; admin UI guards are convenience only.
- Payment proofs in a private bucket, path `user_id/registration_id/file`; only owner upload, admins read via signed URLs; size/type limits (images, 5 MB).
- Status, ticket and audit fields not writable by students.
- No secrets in frontend; service keys only in server secrets.
- Input validation with zod on client and server.

## 7. Folder structure
```text
src/
  routes/            index (public), gallery, register, my-registration, ticket.$id,
                     verify.$token, auth, _authenticated/, _admin/ (dashboard,
                     registrations, tickets, check-in, event-settings, audit)
  components/        ui/, public/, registration/, tickets/, admin/
  features/          events/, registrations/, tickets/, auth/  (queries, schemas)
  server/            *.functions.ts  (approve, reject, issue, verify, check-in)
  lib/               validation, formatting, qr
  integrations/      backend client
  test/
```

## 8. Phases
1. **Public site**: design system, hero, church photos/video gallery, event info, fees, countdown, payment instructions. (No backend needed except optional event data.)
2. **Backend & auth**: enable backend, tables, roles, RLS, sign up / sign in / reset password.
3. **Registration**: form, private proof upload, duplicate protection, student status page.
4. **Admin review**: protected dashboard, queue, filters, proof viewer, approve/reject, audit log.
5. **Tickets**: server-side issuance on approval, student ticket page with QR, admin ticket list, print.
6. **Check-in & verification**: QR scan page, verify, one-time check-in.
7. **Hardening**: security scan, tests for rules (duplicates, idempotent approval, access), mobile QA, publish.

## 9. External configuration needed
- Backend choice (A or B above). For B: Firebase project config + service-account key (stored as secret).
- Event details: date, time, meeting point, fee, capacity, payment accounts (bank / telebirr).
- Real photos/videos of Adadi Maryam (or I generate/source placeholders).
- First admin account email.
- Registration form fields you require (university, department, etc. — confirm list).
