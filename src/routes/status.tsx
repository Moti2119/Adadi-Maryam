import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";
import { StatusCard } from "@/components/registration/StatusCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  normalizeEthiopianPhone,
  sanitizePhoneInput,
  type RegistrationView,
} from "@/features/registration/schema";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "My Registration & Ticket — Adadi Maryam Excursion" },
      {
        name: "description",
        content:
          "Check your Adadi Maryam registration status and view your ticket using your full name, department, and phone number.",
      },
      { property: "og:title", content: "My Registration & Ticket — Adadi Maryam" },
      { property: "og:description", content: "Check your registration status and ticket." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StatusPage,
});

function StatusPage() {
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RegistrationView | null>(null);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    if (!normalizeEthiopianPhone(phone)) {
      setError("Enter a valid phone number: 10 digits like 0900848332 or +251975463421.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/public/status", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fullName, department, phone }),
      });
      const body = await res.json();
      if (!res.ok) setError(body.error ?? "Something went wrong.");
      else setResult(body as RegistrationView);
    } catch {
      setError("Network problem. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-14">
        <h1 className="font-display text-4xl font-semibold text-primary sm:text-5xl">
          My registration
        </h1>
        <p className="mt-3 text-muted-foreground">
          Enter your full name, department, and phone number to check your registration status and
          view your ticket.
        </p>
        <form onSubmit={lookup} className="mt-8 space-y-4 rounded-2xl border bg-card p-6">
          <div>
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              required
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 h-12"
              autoComplete="name"
            />
          </div>
          <div>
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              required
              placeholder="Enter your department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1.5 h-12"
              autoComplete="organization-title"
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone number</Label>
            <Input
              id="phone"
              required
              type="tel"
              inputMode="tel"
              maxLength={13}
              placeholder="0900848332 or +251975463421"
              value={phone}
              onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
              className="mt-1.5 h-12 font-mono"
              autoComplete="tel"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              10 digits like 0900848332 or +251975463421 · no spaces or letters
            </p>
          </div>
          <button
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {loading ? "Checking…" : "Check status"}
          </button>
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </form>
        <div className="mt-8">
          {result ? (
            <StatusCard r={result} />
          ) : (
            !error &&
            !loading && (
              <p className="text-center text-sm text-muted-foreground">
                Not registered yet?{" "}
                <Link to="/register" className="font-semibold text-primary underline">
                  Register here
                </Link>
                .
              </p>
            )
          )}
        </div>
      </main>
      <SiteFooter />
    </PageShell>
  );
}
