import { AdminTicketActions } from "./AdminTicketActions";
import { useEffect, useState, useRef } from "react";
import QRCode from "qrcode";
import type { TicketView } from "@/features/admin/types";

export function BoardingPass({
  ticket,
  controls = false,
}: {
  ticket: TicketView;
  controls?: boolean;
}) {
  const pass = useRef<HTMLElement>(null);
  const [qr, setQr] = useState("");
  const [error, setError] = useState("");
  const s = ticket.snapshot;

  useEffect(() => {
    let active = true;
    setQr("");
    setError("");
    if (!ticket.qrToken) {
      setError("Verification code is unavailable. Contact the organizers.");
      return;
    }
    QRCode.toDataURL(`${window.location.origin}/verify/${ticket.qrToken}`, {
      width: 640,
      margin: 4,
      errorCorrectionLevel: "M",
    })
      .then((v) => {
        if (active) setQr(v);
      })
      .catch(() => setError("QR code could not be generated."));
    return () => {
      active = false;
    };
  }, [ticket.qrToken]);

  return (
    <div className="ticket-wrap">
      <article
        ref={pass}
        data-ticket-number={ticket.number}
        data-ticket-status={ticket.status === "valid" ? "RESERVED" : ticket.status.toUpperCase()}
        data-ticket-title={s.title}
        data-ticket-name={s.fullName}
        data-ticket-dept={`${s.department} · ${s.year}`}
        data-ticket-ref={s.reference}
        data-ticket-date={new Date(s.startsAt).toLocaleDateString("en-GB", {
          timeZone: "Africa/Addis_Ababa",
        })}
        data-ticket-departure={`${s.location}, ${s.departureTime}`}
        className="boarding-pass overflow-hidden rounded-lg border-2 border-primary bg-card text-card-foreground"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 bg-primary px-6 py-5 text-primary-foreground">
          <div>
            <div className="text-xs uppercase tracking-widest text-accent">
              Gibi Gubae · Boarding pass
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold">{s.title}</h2>
          </div>
          <span className="text-xs font-bold uppercase">
            {ticket.status === "valid" ? "RESERVED" : ticket.status}
          </span>
        </header>
        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_180px]">
          <div>
            <h3 className="font-display text-3xl font-semibold text-primary">{s.fullName}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {s.department} · {s.year}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-5 text-sm">
              {[
                ["Ticket number", ticket.number],
                ["Reference", s.reference],
                [
                  "Event date",
                  new Date(s.startsAt).toLocaleDateString("en-GB", {
                    timeZone: "Africa/Addis_Ababa",
                  }),
                ],
                ["Departure", `${s.location}, ${s.departureTime}`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase text-muted-foreground">{k}</dt>
                  <dd className="mt-1 break-words font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col items-center justify-center border-t border-dashed pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            {qr ? (
              <img
                src={qr}
                width={180}
                height={180}
                draggable={controls}
                alt={`Verification QR for ${ticket.number}`}
                className="h-44 w-44"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-sm">
                Preparing QR…
              </div>
            )}
            <p className="mt-2 font-mono text-xs">{ticket.number}</p>
          </div>
        </div>
      </article>
      {controls && <AdminTicketActions pass={pass} title={ticket.number} ready={!!qr} />}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
