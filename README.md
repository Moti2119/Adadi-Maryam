# Adadi Maryam Tickets

PROJECT: ADADI MARYAM — GIBI GUBAE EVENT REGISTRATION & DIGITAL TICKETING PLATFORM



You are a senior full-stack software architect, UI/UX designer, Firebase engineer, and security-focused developer.



We are building a professional, production-ready website for a Gibi Gubae student excursion to Adadi Maryam Church, Ethiopia.



1. Project objectives



Build a complete platform where:



1. Students discover the excursion through a beautiful website.

2. Students view photographs and videos of Adadi Maryam Church.

3. Students see event information, transportation fees, and a countdown.

4. Interested students register by providing their personal and academic information.

5. Students upload screenshots of their payment transactions.

6. Administrators review registrations and verify payment evidence.

7. Administrators approve or reject registrations.

8. Approved registrations automatically generate reserved digital tickets.

9. Students can access their tickets.

10. Administrators can view, print, and manage all generated tickets.



2. Technology requirements



Use:



- React

- TypeScript

- Tailwind CSS

- Firebase Authentication

- Cloud Firestore

- Firebase Storage

- Firebase Cloud Functions

- Firebase Hosting

- A reliable QR code generation library



Use a clean, modular, maintainable architecture.



3. Important development rules



- This must be a real full-stack application, not a frontend demonstration.

- Never use localStorage as the primary database.

- Never simulate successful payments or admin approvals.

- Never generate a valid ticket before actual administrator approval.

- All sensitive operations must be performed on the trusted backend.

- Never expose Firebase Admin SDK credentials or secrets in frontend code.

- Implement Firebase Security Rules and role-based access control.

- Keep payment screenshots private.

- Do not expose one student's personal information to another student.

- Prevent duplicate registrations and duplicate tickets.

- Make approval operations safe against repeated requests.

- Maintain registration and approval audit records.

- Use proper loading, success, error, and empty states.

- Ensure the application works on Android phones, tablets, and desktops.



4. Project architecture



Separate the application into:



- Public student interface

- Student registration and ticket interface

- Protected administrator interface

- Backend services

- Database models

- File storage services

- Ticket generation and verification services



Keep the code modular so that future event-management features can be added without rewriting the application.



5. Development workflow



We will develop this application phase by phase.



For every phase:



1. Inspect the existing project.

2. Understand the existing architecture.

3. Implement only the requested phase.

4. Preserve all previously completed functionality.

5. Do not redesign or rewrite unrelated components.

6. Test the implementation.

7. Report files created or modified.

8. Report completed features and remaining issues.

9. Never claim that a feature works unless it has actually been implemented and tested.



If Firebase configuration or credentials are missing, identify exactly what is needed. Never fabricate credentials or pretend a service is connected.



Do not begin implementing all phases immediately.



First, analyze the project requirements and produce:



- Complete system architecture.

- Database collection design.

- User roles and permissions.

- Registration and approval workflow.

- Ticket generation workflow.

- Security architecture.

- Recommended folder structure.

- Phase-by-phase implementation plan.

- External configuration requirements.



Wait for my approval before beginning Phase 1.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/8f83b8ea-0ee5-43a6-ba46-409f45d0832b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
