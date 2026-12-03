import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Check, ImagePlus, Loader2, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useEvent, contentOptions } from "@/features/events/use-event";
import {
  MAX_PROOF_MB,
  YEARS,
  normalizeEthiopianPhone,
  sanitizePhoneInput,
  studentSchema,
  validateProof,
  type StudentInfo,
} from "@/features/registration/schema";

export const Route = createFileRoute("/register")({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentOptions),
  head: () => ({
    meta: [
      { title: "Register — Adadi Maryam Excursion" },
      {
        name: "description",
        content:
          "Register for the Gibi Gubae Adadi Maryam excursion: your details, payment screenshot, and review.",
      },
      { property: "og:title", content: "Register — Adadi Maryam Excursion" },
      { property: "og:description", content: "Reserve your seat for 12–13 December 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

type Errors = Partial<Record<keyof StudentInfo | "proof" | "consent", string | undefined>>;
const STEPS = ["Your details", "Payment", "Review"];

function RegisterPage() {
  const EVENT = useEvent();
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState<Record<keyof StudentInfo, string>>({
    fullName: "",
    phone: "",
    department: "",
    year: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [requestId, setRequestId] = useState<string>("");
  const [progress, setProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [done, setDone] = useState<{ fullName: string; department: string; phone: string } | null>(
    null,
  );
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setRequestId(crypto.randomUUID());
  }, []);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (k: keyof StudentInfo) => (v: string) => {
    setInfo((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function checkStep1() {
    const r = studentSchema.safeParse(info);
    if (r.success) {
      setErrors({});
      return true;
    }
    const e: Errors = {};
    for (const i of r.error.issues) {
      const k = i.path[0] as keyof StudentInfo;
      e[k] ??= i.message;
    }
    setErrors(e);
    return false;
  }
  function pick(f: File | undefined) {
    if (!f) return;
    const err = validateProof(f);
    if (err) {
      setErrors((e) => ({ ...e, proof: err }));
      return;
    }
    setErrors((e) => ({ ...e, proof: undefined }));
    setFile(f);
  }
  function next() {
    if (step === 0 && !checkStep1()) return;
    if (step === 1 && !file) {
      setErrors((e) => ({ ...e, proof: "Upload your payment screenshot to continue." }));
      return;
    }
    setStep(step + 1);
    window.scrollTo({ top: 0 });
  }

  function submit() {
    if (!consent) {
      setErrors((e) => ({ ...e, consent: "Please confirm the declaration." }));
      return;
    }
    if (!checkStep1()) {
      setStep(0);
      return;
    }
    if (!file) {
      setStep(1);
      return;
    }
    const fd = new FormData();
    Object.entries(info).forEach(([k, v]) => fd.append(k, v));
    fd.append("proof", file);
    fd.append("consent", "true");
    fd.append("requestId", requestId);
    setSubmitError(null);
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/public/register");
    xhr.upload.onprogress = (e) =>
      e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 95));
    xhr.onload = () => {
      setProgress(null);
      let body: { error?: string; reference?: string; accessCode?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* handled below */
      }
      if (xhr.status === 201 && body.reference && body.accessCode) {
        setDone({
          fullName: info.fullName.trim(),
          department: info.department.trim(),
          phone: normalizeEthiopianPhone(info.phone) ?? info.phone,
        });
      } else setSubmitError(body.error ?? "Something went wrong. Please try again.");
    };
    xhr.onerror = () => {
      setProgress(null);
      setSubmitError(
        "Upload failed — check your connection and try again. Check your status if you received a reference; otherwise retry.",
      );
    };
    xhr.timeout = 120000;
    xhr.ontimeout = () => {
      setProgress(null);
      setSubmitError("Upload timed out. Check your connection and retry.");
    };
    xhr.send(fd);
  }

  return (
    <PageShell>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-5 sm:py-14">
        {done ? (
          <Success {...done} />
        ) : (
          <>
            <h1 className="font-display text-4xl font-semibold text-primary sm:text-5xl">
              Register
            </h1>
            <p className="mt-2 text-muted-foreground">
              {EVENT.title} · {EVENT.dateLabel}
            </p>
            <ol className="mt-8 flex gap-2">
              {STEPS.map((s, i) => (
                <li key={s} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`} />
                  <div
                    className={`mt-2 text-xs font-semibold sm:text-sm ${i === step ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {i + 1}. {s}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-2xl border bg-card p-5 shadow-card sm:p-8">
              {step === 0 && (
                <div className="space-y-5">
                  <Field id="fullName" label="Full name" error={errors.fullName}>
                    <Input
                      id="fullName"
                      autoComplete="name"
                      value={info.fullName}
                      onChange={(e) => set("fullName")(e.target.value)}
                      className="h-12"
                    />
                  </Field>
                  <Field
                    id="phone"
                    label="Phone number"
                    hint="0900848332 or +251975463421 · no spaces or letters"
                    error={errors.phone}
                  >
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={13}
                      value={info.phone}
                      onChange={(e) => set("phone")(sanitizePhoneInput(e.target.value))}
                      className="h-12"
                    />
                  </Field>
                  <Field id="department" label="Department" error={errors.department}>
                    <Input
                      id="department"
                      value={info.department}
                      onChange={(e) => set("department")(e.target.value)}
                      className="h-12"
                    />
                  </Field>
                  <Field id="year" label="Year of study" error={errors.year}>
                    <select
                      id="year"
                      value={info.year}
                      onChange={(e) => set("year")(e.target.value)}
                      className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Choose…</option>
                      {YEARS.map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}
              {step === 1 && (
                <div>
                  <div className="rounded-xl bg-primary p-5 text-primary-foreground">
                    <div className="text-xs uppercase tracking-widest opacity-75">
                      Excursion fee
                    </div>
                    <div className="font-num text-5xl font-semibold tabular-nums text-accent">
                      {EVENT.fee} {EVENT.currency}
                    </div>
                    <div className="mt-1 text-sm opacity-85">{EVENT.feeIncludes.join(" · ")}</div>
                  </div>
                  <h2 className="mt-6 font-semibold">
                    1. Send <span className="font-num tabular-nums">{EVENT.fee}</span>{" "}
                    {EVENT.currency} to one of these accounts
                  </h2>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {EVENT.payment.map((p) => (
                      <div key={p.method} className="rounded-xl border p-4">
                        <div className="text-xs uppercase tracking-widest text-muted-foreground">
                          {p.method}
                        </div>
                        <div className="mt-1 font-num text-lg font-semibold tabular-nums">
                          {p.account}
                        </div>
                        <div className="text-sm text-muted-foreground">{p.name}</div>
                      </div>
                    ))}
                  </div>
                  <h2 className="mt-6 font-semibold">2. Upload the transaction screenshot</h2>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      pick(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                  {preview ? (
                    <div className="mt-3 overflow-hidden rounded-xl border">
                      <img
                        src={preview}
                        alt="Selected payment screenshot"
                        className="max-h-80 w-full bg-muted object-contain"
                      />
                      <div className="flex items-center justify-between gap-2 p-3 text-sm">
                        <span className="truncate">{file?.name}</span>
                        <span className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="rounded-full border px-3 py-1.5"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setFile(null)}
                            aria-label="Remove image"
                            className="rounded-full border px-3 py-1.5 text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="mt-3 flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-muted-foreground transition hover:border-primary hover:text-primary"
                    >
                      <ImagePlus className="h-8 w-8" />
                      <span className="font-semibold">Choose screenshot</span>
                      <span className="text-xs">JPG, PNG or WebP · up to {MAX_PROOF_MB} MB</span>
                    </button>
                  )}
                  {errors.proof && (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      {errors.proof}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    Your screenshot is stored privately — only the organizers can see it.
                  </p>
                </div>
              )}
              {step === 2 && (
                <div>
                  <ReviewBlock
                    title="Your details"
                    onEdit={() => setStep(0)}
                    rows={[
                      ["Full name", info.fullName],
                      ["Phone", normalizeEthiopianPhone(info.phone) ?? info.phone],
                      ["Department", info.department],
                      ["Year of study", info.year],
                    ]}
                  />
                  <div className="mt-4 rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">Payment screenshot</div>
                      <button
                        onClick={() => setStep(1)}
                        className="flex items-center gap-1 text-sm text-primary"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </div>
                    {preview && (
                      <img
                        src={preview}
                        alt="Payment screenshot"
                        className="mt-3 h-32 rounded-lg border object-cover"
                      />
                    )}
                  </div>
                  <label className="mt-6 flex items-start gap-3 rounded-xl bg-muted p-4 text-sm">
                    <Checkbox
                      checked={consent}
                      onCheckedChange={(v) => {
                        setConsent(v === true);
                        setErrors((e) => ({ ...e, consent: undefined }));
                      }}
                      className="mt-0.5"
                    />
                    <span>
                      I confirm these details are true, that I paid {EVENT.fee} {EVENT.currency}{" "}
                      myself, and I agree that the organizers may review my payment screenshot. I
                      understand my seat is confirmed only after approval.
                    </span>
                  </label>
                  {errors.consent && (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      {errors.consent}
                    </p>
                  )}
                  {progress !== null && (
                    <div className="mt-5">
                      <Progress value={progress} />
                      <p className="mt-1 text-xs text-muted-foreground">Uploading… {progress}%</p>
                    </div>
                  )}
                  {submitError && (
                    <p
                      role="alert"
                      className="mt-4 flex gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      {submitError}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-8 flex gap-3">
                {step > 0 && (
                  <button
                    type="button"
                    disabled={progress !== null}
                    onClick={() => setStep(step - 1)}
                    className="h-12 flex-1 rounded-full border font-semibold disabled:opacity-50"
                  >
                    Back
                  </button>
                )}
                {step < 2 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="h-12 flex-[2] rounded-full bg-primary font-semibold text-primary-foreground"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={progress !== null || !requestId}
                    onClick={submit}
                    className="flex h-12 flex-[2] items-center justify-center gap-2 rounded-full bg-accent font-semibold text-accent-foreground shadow-gold disabled:opacity-60"
                  >
                    {progress !== null && <Loader2 className="h-4 w-4 animate-spin" />}
                    {progress !== null ? "Submitting…" : "Submit registration"}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </PageShell>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
function ReviewBlock({
  title,
  rows,
  onEdit,
}: {
  title: string;
  rows: [string, string][];
  onEdit: () => void;
}) {
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <div className="font-semibold">{title}</div>
        <button onClick={onEdit} className="flex items-center gap-1 text-sm text-primary">
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
function Success({
  fullName,
  department,
  phone,
}: {
  fullName: string;
  department: string;
  phone: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-6 text-center shadow-card sm:p-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-primary">
        <Check className="h-7 w-7" />
      </div>
      <h1 className="mt-4 font-display text-4xl font-semibold text-primary">
        Registration received
      </h1>
      <p className="mt-2 text-muted-foreground">
        Status: <b>Pending verification</b>. The organizers will check your payment.
      </p>
      <div className="mt-6 space-y-3 rounded-xl bg-muted p-5 text-left">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Full name</div>
          <div className="text-lg font-semibold">{fullName}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Department</div>
          <div className="text-lg font-semibold">{department}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">
            Phone number
          </div>
          <div className="font-mono text-lg font-semibold">{phone}</div>
        </div>
      </div>
      <p className="mt-4 rounded-lg bg-secondary/70 p-3 text-left text-sm text-foreground/85">
        Use your <b>full name</b>, <b>department</b>, and <b>phone number</b> on the status page to
        check your approval and view your ticket.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/status"
          className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
        >
          Check my status
        </Link>
      </div>
    </div>
  );
}
