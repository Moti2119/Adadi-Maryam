# Adadi Maryam — administration, ticketing, event management and deployment

## Platform and deliverables
This application extends the existing TanStack Start website and uses Lovable Cloud, as selected by the organizer. It does **not** use Firebase, Firestore, Firebase Hosting or Firebase Cloud Functions. Firebase rules or deployment commands would not apply to this code and are not supplied as if they did. Source code, real database migrations, protected server functions, private storage and this report are kept in the project repository.

## Database structure and access
- `events`: public event description, dates, departure/return, fees, deadline, capacity, announcements and open/closed/completed state.
- `registrations`: student name, phone, department, year, private proof path, reference, hashed access code, payment/approval statuses, decision actor/time/reason and evidence-review actor/time. No student accounts; no public direct access.
- `tickets`: one record per registration, unique ticket number, secure verification token/hash, status and immutable issued-event/student snapshot. Public verification returns no student name or contact information.
- `user_roles`: protected administrator/staff roles, separate from profiles. No public administrator signup screen.
- `audit_logs`: server-written actions; admin interface is read-only.
- `rate_limits`: request limits for registration/status/verification.
- `event_media`: publicly published image/video metadata; uploaded binaries remain in private storage and receive temporary viewing links.

Database definition and executable access policies are in `drizzle/migrations/`. Do not redeploy these against a second production database manually: the connected Lovable Cloud database already has them. Private `payment-proofs` and `event-media` buckets are configured separately. Only trusted handlers upload or generate private signed URLs.

## Security and reliability
- `/auth` is public; `/admin/*` uses a client-side authenticated route gate plus backend administrator-role checks on every operation.
- Student access requires reference **and** private code. Only a hash is stored. The code cannot be recovered.
- Payment screenshot links expire after two minutes and only administrators can request them.
- Approval locks the event then registration, checks pending status, evidence review and capacity, inserts the ticket, updates payment/registration state, and records audit together. Failure rolls back the ticket/reservation. Repeated approval returns the original ticket.
- Capacity cannot be lowered beneath reserved seats. New registrations are blocked by a database trigger once the event is closed, past its deadline or full.
- Rejection requires a reason, recorded decision actor/time, and creates no ticket. The student sees that reason through secure lookup.
- Print/CSV tools use real rows. Spreadsheet-formula input is escaped on export.

## Admin initialization and operational instructions
1. The requested organizer administrator account has been initialized and its sign-in was verified. The password is not in source code, documentation or browser defaults.
2. Open the location icon beside the departure text on Home, or visit `/auth`.
3. Use the supplied organizer credentials; change the shared initial password in Lovable Cloud Users settings before publishing because it was pasted in chat.
4. Confirm Event settings: organizer-stated capacity 300, departure 3:00 AM, 12 December 2026; fee 999 ETB and AUWC Campus.
5. Review a registration's actual payment screenshot, check the payment-review checkbox, and confirm approval. Rejection requires a reason.
6. Student retrieves the resulting boarding pass at `/status` using the original reference and private code.
7. Additional administrators must be provisioned deliberately through Cloud Users and a protected role assignment; creating an ordinary account alone does not make it an administrator.

## Deployment using the actual platform
1. Review the test report and known limitations below; do not claim readiness until remaining critical checks are passed.
2. In Lovable Cloud confirm Auth email/password is enabled (already enabled), the two buckets remain private, access policies exist, and the organizer role is assigned.
3. Cloud manages server-only runtime credentials. Never commit them or rename privileged keys to `VITE_*`. The generated public URL/publishable config is not a secret.
4. Use Lovable's Publish action to deploy the website and bundled server functions. Database and private storage persist in the connected Cloud instance.
5. Verify production-origin login, private proof viewing, a disposable registration approval/rejection, PDF and QR verification again after publication. Remove test records and private test files afterward.
6. For a custom domain, connect it through Lovable and re-check authentication redirects. QR codes encode the origin where the ticket was generated; use the final production domain for real boarding passes.

## Actual test results
- Prior browser check: location icon opened `/auth`; organizer login reached dashboard; a real test registration was approved; the student's secure status lookup returned a QR boarding pass; no page errors observed. Its test registration/ticket was removed afterward.
- `src/test/admin-rules.test.ts`: four passing checks for reviewed evidence, rejection reasons, fee/capacity bounds and safe CSV cells.
- `src/test/event-details.test.ts`: eight passing checks including the organizer-confirmed 300 capacity and dates, time, fee, accounts and meals.
- Existing registration and routing tests: eight passing checks. Together the non-database suite has **20 passing tests**.
- `src/test/admin-database.test.ts`: real Cloud API integration test passed. Uses two disposable authenticated administrators, 299 occupied fixture seats, and two concurrent actual approval calls. Exactly one wins the final seat; total approved occupancy is 300. Also passed non-admin denial, unreviewed evidence denial, rejection reason/actor persistence, invalid-ticket-token rollback, idempotent retry, unique ticket, full-event registration denial and single approval audit. Fixture event, roles/users, registrations and tickets are removed in `finally`.
- Initial database-connection test could not run under the sandbox database account's table permissions; replaced with authenticated Cloud API integration rather than weakening grants.
- Basic security scan: no warning/error findings; two informational findings concern intentionally public event/gallery metadata.
- Browser checks at 390×844 and 1280×1800 passed: the location icon opens admin sign-in, signed-out access to ticket administration redirects to sign-in, public seat capacity is 300, no horizontal page overflow or page errors.
- Deep security scan requested and started; results are pending and require follow-up.

## Known limitations and unresolved checks
**Not declared production-ready.** This is a working core implementation, not a completed certification of every Phase 7 request.
- Full published-environment verification is still required; nothing has been published by this request.
- Deep scan results are pending. A repeated request against the same transaction is tested; long-lived backend outages and every browser/network interruption scenario have not all been exercised.
- PDF uses the library's built-in Latin fonts. Ethiopic student names may not render correctly in the downloaded PDF until a suitable embedded font is added; browser printing uses the site fonts.
- Uploaded videos are MP4/WebM and links must point to playable media. YouTube/Vimeo watch-page URLs are not embedded video sources.
- Gallery can upload, caption, publish, move earlier and delete. A dedicated edit/replace-in-place screen and atomic gallery reordering are not yet implemented.
- Public-site hero and About imagery still use labelled AI illustrations; real organizer photos/videos and contact/social details are missing.
- Statistics poll every 15 seconds and public event content every 30 seconds, not a realtime push subscription.
- Verified payment amount is currently calculated from verified count and the current fee; historic paid-amount snapshots should be introduced before fees change. The verified payment **count** is accurate.
- Legacy tickets issued under test event settings retain their immutable snapshots. Organizer data should not be rewritten by bulk ticket edits.
- Rate-limit checks are not atomic and old counters do not yet have a retention cleanup process. Private codes lost during a response interruption cannot be recovered.
- Camera boarding check-in, revoke tools, admin password recovery/change UI, and automatic reconciliation for legacy approved rows without tickets are outside this completed core.
- Ticket/PDF/print/QR readability need final production device and printer checks. The new print isolation prevents navigation and lookup forms appearing in ticket output.
