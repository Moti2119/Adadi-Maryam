import { useEvent } from "@/features/events/use-event";
import { Link } from "@tanstack/react-router";
import {
  Backpack,
  Bus,
  CalendarDays,
  Clock,
  Megaphone,
  MapPin,
  Play,
  Undo2,
  Wallet,
  ChevronLeft,
  ChevronRight,
  VideoOff,
} from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { EVENT_INFO } from "@/features/events/event";
import {
  PHOTOS as DEFAULT_PHOTOS,
  VIDEOS as DEFAULT_VIDEOS,
  type Photo,
  type Video,
} from "@/features/media/media";

export function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-foreground/70">
        <span className="mr-2 inline-block h-px w-8 bg-accent align-middle" />
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-primary sm:text-5xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-muted-foreground">{intro}</p>}
    </div>
  );
}

export function AboutSection() {
  const EVENT = useEvent();
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <SectionHeading eyebrow="The destination" title="A church carved from living rock" />
          <div className="mt-6 space-y-4 text-foreground/80">
            <p>
              Adadi Maryam lies {EVENT.distance}, in the Sodo area. Hewn downward into a single mass
              of volcanic rock, it is one of the southernmost rock-hewn churches in Ethiopia.
            </p>
            <p>
              Tradition links its carving to the era of King Lalibela, more than eight centuries
              ago. Unlike a museum, it remains a living parish where liturgy, kidase and mezmur
              continue today.
            </p>
            <p>{EVENT.description}</p>
            <p>
              For Gibi Gubae students it is a journey of prayer, a lesson in our history, and a
              weekend of fellowship with friends from every department.
            </p>
          </div>
        </div>
        <div className="relative">
          <img
            src="/assets/aistudio/interior_8c1a3e8f.jpg"
            alt="Worshippers praying in the rock-hewn corridor of Adadi Maryam"
            loading="lazy"
            width={674}
            height={446}
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-card"
          />
          <img
            src="/assets/aistudio/students_ac64101d.jpg"
            alt="Sanctuary interior of Adadi Maryam with icons and red curtains"
            loading="lazy"
            width={547}
            height={365}
            className="absolute -bottom-8 -left-4 hidden w-48 rounded-xl border-4 border-background object-cover shadow-card sm:block"
          />
        </div>
      </div>
    </section>
  );
}

export function GallerySection() {
  const EVENT = useEvent();
  const PHOTOS = EVENT.media.filter((m) => m.kind === "photo").length
    ? EVENT.media
        .filter((m) => m.kind === "photo")
        .map((m) => ({
          kind: "photo" as const,
          src: m.url,
          alt: m.caption,
          caption: m.caption,
          width: 1600,
          height: 1000,
        }))
    : DEFAULT_PHOTOS;
  const uploadedVideos = EVENT.media
    .filter((m) => m.kind === "video" && m.caption.trim().toLowerCase() !== "sample video tiktok")
    .map((m) => ({
      kind: "video" as const,
      src: m.url,
      title: m.caption,
      poster: "/assets/aistudio/interior_8c1a3e8f.jpg",
    }));
  const VIDEOS = [
    ...DEFAULT_VIDEOS,
    ...uploadedVideos.filter((v) => !DEFAULT_VIDEOS.some((d) => d.src === v.src)),
  ];
  const [index, setIndex] = useState<number | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const current: Photo | undefined = index === null ? undefined : PHOTOS[index];
  const step = (d: number) =>
    setIndex((i) => (i === null ? i : (i + d + PHOTOS.length) % PHOTOS.length));
  return (
    <section id="gallery" className="bg-secondary/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="Gallery"
          title="Glimpses of the journey"
          intro="Tap a photo to view it larger."
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {PHOTOS.map((p, i) => (
            <button
              key={p.alt}
              onClick={() => setIndex(i)}
              className={`group relative overflow-hidden rounded-xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}
            >
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                width={p.width}
                height={p.height}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-hero-overlay p-3 text-left text-sm text-ink-foreground opacity-0 transition group-hover:opacity-100">
                {p.caption}
              </span>
            </button>
          ))}
        </div>
        <h3 className="mt-14 font-display text-2xl font-semibold text-primary">Videos</h3>
        {VIDEOS.length === 0 ? (
          <div className="mt-4 flex items-center gap-4 rounded-xl border border-dashed bg-card p-6 text-sm text-muted-foreground">
            <VideoOff className="h-6 w-6 shrink-0" /> Videos from Adadi Maryam will appear here once
            the organizers share them.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {VIDEOS.map((v) => (
              <button
                key={v.src}
                onClick={() => setVideo(v)}
                className="group relative overflow-hidden rounded-xl text-left"
              >
                <img
                  src={v.poster}
                  alt={v.title}
                  className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="glass rounded-full p-4 transition group-hover:scale-110">
                    <Play className="h-6 w-6 text-accent" />
                  </span>
                </span>
                <span className="absolute bottom-2.5 left-3 right-3 text-sm font-medium text-ink-foreground">
                  {v.title}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <Dialog open={index !== null} onOpenChange={(o) => !o && setIndex(null)}>
        <DialogContent className="max-w-4xl border-none bg-ink p-2 text-ink-foreground">
          <DialogTitle className="sr-only">{current?.caption ?? "Photo"}</DialogTitle>
          {current && (
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-[75vh] w-full rounded-lg object-contain"
            />
          )}
          <div className="flex items-center justify-between px-2 pb-1">
            <button
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className="rounded-full p-2 hover:bg-ink-foreground/10"
            >
              <ChevronLeft />
            </button>
            <span className="text-sm">{current?.caption}</span>
            <button
              aria-label="Next photo"
              onClick={() => step(1)}
              className="rounded-full p-2 hover:bg-ink-foreground/10"
            >
              <ChevronRight />
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!video} onOpenChange={(o) => !o && setVideo(null)}>
        <DialogContent className="max-w-4xl border-none bg-ink p-2">
          <DialogTitle className="sr-only">{video?.title ?? "Video"}</DialogTitle>
          {video && (
            <video
              src={video.src}
              poster={video.poster}
              controls
              autoPlay
              className="max-h-[80vh] w-full rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function InfoSection() {
  const EVENT = useEvent();
  const details = [
    { icon: CalendarDays, label: "Event date", value: EVENT.dateLabel },
    { icon: MapPin, label: "Departure location", value: EVENT.meetingPoint },
    { icon: Clock, label: "Departure time", value: `${EVENT.travelDate}, ${EVENT.departureTime}` },
    { icon: Undo2, label: "Return", value: EVENT.returnLabel },
    { icon: Bus, label: "Transportation", value: EVENT_INFO.transport },
    {
      icon: Bus,
      label: "Seat availability",
      value: `${EVENT.capacity ?? "Not configured"} maximum · ${EVENT.reserved} reserved · ${EVENT.remaining ?? "Not configured"} remaining`,
    },
    {
      icon: Wallet,
      label: "Registration fee",
      value: `${EVENT.fee} ${EVENT.currency} — ${EVENT.feeIncludes.join(", ")}`,
    },
  ];
  return (
    <section id="info" className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
      <SectionHeading eyebrow="Excursion information" title="Everything you need to know" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border bg-card p-6 shadow-card">
            <Icon className="h-6 w-6 text-primary" />
            <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
              {label}
            </div>
            <div className="mt-1 font-num font-semibold tabular-nums">{value}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-2 font-display text-2xl font-semibold text-primary">
            <Backpack className="h-5 w-5" /> What to bring
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {EVENT_INFO.bring.map((b) => (
              <li key={b} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-accent/50 bg-accent/10 p-6">
          <div className="flex items-center gap-2 font-display text-2xl font-semibold text-primary">
            <Megaphone className="h-5 w-5" /> Announcements
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {EVENT.announcements.map((b) => (
              <li key={b} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function RegisterCta() {
  const EVENT = useEvent();
  return (
    <section className="px-5 pb-20 sm:pb-28">
      <div className="mx-auto grid max-w-6xl gap-8 overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-accent">Seats are limited</p>
          <h2 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">
            Reserve your place on the bus
          </h2>
          <p className="mt-4 max-w-md text-primary-foreground/80">
            Pay the fee, upload your transaction screenshot, and receive your digital ticket once an
            admin verifies your payment.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-block rounded-full bg-accent px-8 py-3.5 font-semibold text-accent-foreground shadow-gold transition hover:brightness-105"
          >
            Register now
          </Link>
        </div>
        <div className="rounded-2xl border border-primary-foreground/15 bg-ink/30 p-6">
          <div className="text-xs uppercase tracking-widest text-primary-foreground/70">
            Excursion fee
          </div>
          <div className="font-num text-6xl font-semibold tabular-nums text-accent">
            {EVENT.fee} <span className="text-2xl">{EVENT.currency}</span>
          </div>
          <ul className="mt-3 space-y-1 text-sm text-primary-foreground/85">
            {EVENT.feeIncludes.map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 text-sm">
            {EVENT.payment.map((p) => (
              <div
                key={p.method}
                className="flex justify-between gap-2 border-t border-primary-foreground/15 pt-2"
              >
                <span className="font-semibold text-accent">{p.method}</span>
                <span className="font-num text-right tabular-nums">
                  {p.account}
                  <br />
                  <span className="font-sans text-primary-foreground/70">{p.name}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
