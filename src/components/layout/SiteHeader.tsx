import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About the Trip" },
  { to: "/gallery", label: "Gallery" },
  { to: "/info", label: "Event Information" },
  { to: "/register", label: "Registration" },
] as const;

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img
        src="/assets/aistudio/image_05fd64df.png"
        alt="Gibi Gubae logo"
        width={40}
        height={40}
        className="h-10 w-10 shrink-0 rounded-full border border-accent/60 object-cover"
      />
      <span className={`leading-tight ${light ? "text-ink-foreground" : "text-foreground"}`}>
        <span className="block font-display text-lg font-semibold">Gibi Gubae</span>
        <span className="block text-[10px] uppercase tracking-[0.25em] opacity-70">
          Adadi Maryam 2026
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const linkCls = overlay
    ? "text-ink-foreground/85 hover:text-accent"
    : "text-foreground/75 hover:text-primary";
  return (
    <header
      className={`${overlay ? "absolute glass" : "sticky glass-light border-b"} inset-x-0 top-0 z-40`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo light={overlay} />
        <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`transition ${linkCls}`}
              activeProps={{ className: "text-accent" }}
              activeOptions={{ exact: true }}
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/status"
            className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-foreground shadow-gold transition hover:brightness-105"
          >
            My Ticket
          </Link>
        </nav>
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className={`lg:hidden ${overlay ? "text-ink-foreground" : "text-foreground"}`}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border/30 bg-ink px-4 pb-5 pt-2 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-3 text-base text-ink-foreground/90"
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/status"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full bg-accent py-3 text-center font-semibold text-accent-foreground"
          >
            My Ticket
          </Link>
        </nav>
      )}
    </header>
  );
}
