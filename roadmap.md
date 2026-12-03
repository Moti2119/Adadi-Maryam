# Roadmap
- [x] Architecture plan (approved; backend = Lovable Cloud)
- [x] Phase 1: public site (event details confirmed: 12–13 Dec 2026, 3:00 AM, AUWC Campus, 999 ETB)
- [x] Collect payment details: Telebirr 0904575282 (Motuma), CBE 1000283410645 (Motuma Desalegn)
- [x] Confirm what the 999 ETB covers: two meals (እራት + ምሳ) with transport, no cost breakdown
- [x] Phase 2: Lovable Cloud database and protected organizer sign-in; students use private registration codes
- [x] Phase 3–6 core: registration, administration, ticketing and dynamic event controls

## Nov 20 request (Phases 1–3 brief)
- [x] Phase 1 redesign: forest green/ivory/gold, nav, hero, about, gallery+lightbox, info, countdown done-state, CTA, footer, /about /gallery /info pages
- [x] Registration page (3 steps) + status page
- [x] Backend on Lovable Cloud (user confirmed): events, registrations, tickets, audit_logs, user_roles, rate_limits; private proofs bucket
- [x] Real registration submit + secure status lookup (reference + access code)
- [x] Admin sign-in, review, approve/reject, ticket generation, verification (next phases)
- [ ] Real photos/videos, contact details, social links (waiting on organizer)

## Administrator, ticketing, content and audit request
- [x] Location icon links to administrator login
- [x] Protected admin login and account initialization
- [x] Dashboard, registration review, atomic approval/rejection and audit
- [x] Secure QR tickets, PDF, printing, export and verification
- [x] Dynamic event settings, capacity/deadline and gallery management
- [x] Core browser checks, real two-admin final-seat transaction test, and deployment/testing documentation
- [ ] Deep security scan results (waiting on the requested scan)
- [ ] Production-domain and physical printer checks (waiting on publication and organizer device/printer)
- [ ] Ethiopic PDF fonts and gallery replace/edit screen: remaining work documented in docs/DEPLOYMENT-AND-TESTING.md
- [x] Confirm capacity: 300 students (organizer confirmed)

## December 2 reset and ticket output request
- [x] Reset all registrations and tickets; retain event settings and audit trail
- [x] Keep protected reference/private-code lookup (organizer confirmed after privacy clarification)
- [ ] Remove student ticket PDF/print actions and suppress tickets from student browser print
- [ ] Make administrator single/batch ticket print and PDF output reliable
- [ ] Strict Ethiopian phone formats with concrete validation tests
- [ ] Verify administrator output and reset counts
