import { useEffect, useState } from "react";
import { EVENT_TIMEZONE } from "@/features/events/event";

export type Remaining = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

// dateISO carries an explicit +03:00 offset (Africa/Addis_Ababa, no DST), so the target instant is exact.
export function remaining(dateISO: string, now: number): Remaining {
  const ms = new Date(dateISO).getTime() - now;
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  return {
    days: Math.floor(ms / 864e5),
    hours: Math.floor((ms / 36e5) % 24),
    minutes: Math.floor((ms / 6e4) % 60),
    seconds: Math.floor((ms / 1e3) % 60),
    done: false,
  };
}

export function Countdown({
  dateISO,
  tone = "dark",
}: {
  dateISO: string;
  tone?: "dark" | "light";
}) {
  const [t, setT] = useState<Remaining | null>(null);
  useEffect(() => {
    const tick = () => setT(remaining(dateISO, Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [dateISO]);

  if (t?.done) {
    return (
      <div
        className={`rounded-xl border border-accent/40 p-5 text-center ${tone === "dark" ? "glass text-ink-foreground" : "bg-card"}`}
      >
        <div className="font-display text-2xl font-semibold text-accent">
          The excursion has begun
        </div>
        <p className="mt-1 text-sm opacity-80">Thank you to everyone who joined. ተባረኩ!</p>
      </div>
    );
  }
  const items: [string, number | undefined][] = [
    ["Days", t?.days],
    ["Hours", t?.hours],
    ["Minutes", t?.minutes],
    ["Seconds", t?.seconds],
  ];
  return (
    <div
      role="timer"
      aria-label={`Time until departure (${EVENT_TIMEZONE})`}
      className="grid grid-cols-4 gap-2 sm:gap-3"
    >
      {items.map(([label, v]) => (
        <div
          key={label}
          className={`rounded-xl border px-1 py-3 text-center sm:px-4 ${tone === "dark" ? "glass border-ink-foreground/15" : "border-border bg-card"}`}
        >
          <div className="font-num text-3xl font-semibold tabular-nums text-accent sm:text-5xl">
            {v === undefined ? "--" : String(v).padStart(2, "0")}
          </div>
          <div
            className={`mt-1 text-[10px] uppercase tracking-widest sm:text-xs ${tone === "dark" ? "text-ink-foreground/75" : "text-muted-foreground"}`}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
