<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Student registration and status lookup go through server routes under src/routes/api/public/ using the admin client; students have no accounts and no direct table access. Why: students authenticate with a reference + hashed private access code, and payment proofs stay in a private bucket.
- Landing sections live in src/components/public/Sections.tsx and are reused by / and the /about, /gallery, /info routes. Why: one source per section.

- Administrator pages live under the client-gated authenticated layout and every server operation independently verifies the protected admin role; route guards are not security boundaries. Why: direct calls must be protected too.
- Seat decisions and ticket issuance run together in a locked database transaction with immutable ticket snapshots. Why: concurrent approvals cannot overbook or lose a ticket after approval.
- Public event sections consume one loader-backed event query; media storage stays private and only published gallery records receive temporary read links. Why: configuration changes propagate without exposing payment proofs.

- Print tickets and registration lists through a same-origin isolated print document, waiting for images and fonts. Why: public forms, navigation and modal overlays must not appear on A4 output.
- Ticket output uses an administrator-verified action and isolated, fully loaded DOM capture for PDFs; batch tickets stay in an offscreen rendered staging area. Why: QR generation and font loading must finish before single or multi-ticket output, including Ethiopic names.
