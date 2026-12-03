import { BoardingPass } from "@/components/tickets/BoardingPass";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import type { RegistrationView } from "@/features/registration/schema";

const STATUS = {
  PENDING: {
    icon: Clock3,
    label: "Pending verification",
    cls: "bg-warning/15 text-accent-foreground border-warning/50",
    text: "Our team is checking your payment. This usually takes 1–2 days.",
  },
  APPROVED: {
    icon: CheckCircle2,
    label: "Approved",
    cls: "bg-success/15 text-primary border-success/50",
    text: "Your seat is confirmed. See you at the bus!",
  },
  REJECTED: {
    icon: XCircle,
    label: "Rejected",
    cls: "bg-destructive/10 text-destructive border-destructive/40",
    text: "Your registration could not be approved.",
  },
} as const;
const PAY = {
  PENDING_VERIFICATION: "Awaiting verification",
  VERIFIED: "Verified",
  REJECTED: "Not accepted",
} as const;

export function StatusCard({ r }: { r: RegistrationView }) {
  const s = STATUS[r.status];
  const Icon = s.icon;
  return (
    <div className="rounded-2xl border bg-card p-6 shadow-card sm:p-8">
      <div className={`flex items-center gap-3 rounded-xl border p-4 ${s.cls}`}>
        <Icon className="h-6 w-6 shrink-0" />
        <div>
          <div className="font-semibold">{s.label}</div>
          <div className="text-sm opacity-90">{s.text}</div>
        </div>
      </div>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <Row k="Student" v={r.fullName} />
        <Row k="Department" v={r.department ?? r.ticket?.snapshot.department ?? "—"} />
        <Row
          k="Submitted"
          v={new Date(r.submittedAt).toLocaleString("en-GB", {
            timeZone: "Africa/Addis_Ababa",
            dateStyle: "medium",
            timeStyle: "short",
          })}
        />
        <Row k="Payment" v={PAY[r.paymentStatus]} />
      </dl>
      {r.status === "REJECTED" && r.feedback && (
        <div className="mt-6 rounded-xl bg-muted p-4 text-sm">
          <div className="font-semibold">Message from the organizers</div>
          <p className="mt-1">{r.feedback}</p>
        </div>
      )}
      {r.status === "APPROVED" && r.ticket && (
        <>
          <div
            className="student-ticket mt-6 select-none"
            onContextMenu={(e) => e.preventDefault()}
          >
            <BoardingPass ticket={r.ticket} controls={false} />
            <p className="mt-3 text-xs text-muted-foreground">
              View-only student pass. Only event administrators are permitted to print or export
              tickets.
            </p>
          </div>
          <div className="print-only rounded-xl border p-6 text-sm">
            Ticket printing is restricted to event administrators.
          </div>
        </>
      )}
      {r.status === "APPROVED" && !r.ticket && (
        <p role="alert" className="mt-6 text-destructive">
          Your approval has no available ticket. Contact the organizers for reconciliation.
        </p>
      )}
    </div>
  );
}
function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-muted-foreground">{k}</dt>
      <dd className={`mt-1 font-semibold ${mono ? "font-mono" : ""}`}>{v}</dd>
    </div>
  );
}
