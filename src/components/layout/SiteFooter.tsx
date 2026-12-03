import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { CONTACT, EVENT } from "@/features/events/event";
import { Logo, NAV } from "./SiteHeader";

function SocialIcon({ label }: { label: string }) {
  if (label === "Telegram") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2AABEE]/20 text-[#2AABEE] transition-colors group-hover:bg-[#2AABEE] group-hover:text-white">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M21.9 4.6a1.1 1.1 0 0 0-1.15-.18L2.77 11.98a1.05 1.05 0 0 0 .08 1.98l4.53 1.43 1.75 5.42a1.05 1.05 0 0 0 1.73.44l2.58-2.54 4.65 3.43a1.1 1.1 0 0 0 1.73-.65l2.32-15.63a1.1 1.1 0 0 0-.24-.94ZM9.7 15.1l7.82-5.93c.2-.15.42.12.24.3l-6.48 6.32-.25 3.04-1.45-4.49.12.76Z" />
        </svg>
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-foreground/15 text-ink-foreground transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M16.6 3.5a5.1 5.1 0 0 0 3.9 1.8v3.3a8.3 8.3 0 0 1-3.9-1.1v6.9a6 6 0 1 1-5.2-5.95v3.36a2.7 2.7 0 1 0 1.9 2.59V3.5h3.3Z" />
      </svg>
    </span>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm text-ink-foreground/70">
            {EVENT.organizer} — a student fellowship journey of faith, heritage and friendship.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-accent">Explore</div>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-ink-foreground/80 hover:text-accent">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/status" className="text-ink-foreground/80 hover:text-accent">
                My Ticket
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-accent">Contact</div>
          <div className="mt-3 space-y-1.5 text-sm text-ink-foreground/85">
            {CONTACT.phones.map((p) => (
              <div key={p.number} className="flex items-center gap-2">
                <a
                  href={`tel:${p.number}`}
                  className="font-num font-medium tabular-nums text-ink-foreground transition-colors hover:text-accent"
                >
                  {p.number}
                </a>
                <span className="text-ink-foreground/65">({p.name})</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            {CONTACT.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 bg-ink-foreground/5 py-1.5 pl-2 pr-3.5 font-medium text-ink-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/80 hover:bg-accent/15 hover:text-accent"
              >
                <SocialIcon label={s.label} />
                <span>{s.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-5 text-center text-xs text-ink-foreground/60">
        © <span className="font-num">2026</span> {EVENT.organizer}. All rights reserved.
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      {children}
    </div>
  );
}
