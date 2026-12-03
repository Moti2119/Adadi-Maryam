import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { Countdown } from "@/components/public/Countdown";
import {
  AboutSection,
  GallerySection,
  InfoSection,
  RegisterCta,
} from "@/components/public/Sections";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";
import { useEvent, contentOptions } from "@/features/events/use-event";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentOptions),
  head: () => ({
    meta: [
      { title: "Discover Adadi Maryam — Gibi Gubae Excursion 2026" },
      {
        name: "description",
        content:
          "Join the Gibi Gubae student excursion to the rock-hewn church of Adadi Maryam, 12–13 December 2026. Fee, schedule and registration.",
      },
      { property: "og:title", content: "Discover the Heritage of Adadi Maryam" },
      { property: "og:description", content: "Gibi Gubae student excursion, 12–13 December 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const EVENT = useEvent();
  return (
    <PageShell>
      <SiteHeader overlay />
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
        <img
          src="/assets/aistudio/hero_9d36f136.jpg"
          alt="Adadi Maryam rock-hewn church exterior and stone steps"
          width={300}
          height={200}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-28 text-ink-foreground sm:pb-20">
          <div className="max-w-2xl animate-rise">
            <p className="text-xs uppercase tracking-[0.35em] text-accent">
              አዳዲ ማርያም · {EVENT.organizer}
            </p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.95] sm:text-7xl">
              Discover the Heritage of <span className="text-accent">Adadi Maryam</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-ink-foreground/85 sm:text-lg">
              Two days of prayer, mezmur and fellowship at one of Ethiopia's ancient rock-hewn
              churches — walk where faith was carved into stone.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-foreground/85">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-accent" />
                {EVENT.dateLabel}
              </span>
              <span className="flex items-center gap-2">
                <Link
                  to="/auth"
                  aria-label="Administrator sign in"
                  title="Administrator sign in"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-accent focus-visible:outline focus-visible:outline-accent"
                >
                  <MapPin className="h-4 w-4" />
                </Link>
                Departs {EVENT.meetingPoint}, {EVENT.departureTime}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-full bg-accent px-7 py-3.5 font-semibold text-accent-foreground shadow-gold transition hover:brightness-105"
              >
                Register Now
              </Link>
              <a
                href="#about"
                className="glass rounded-full border border-ink-foreground/30 px-7 py-3.5 font-semibold transition hover:border-accent"
              >
                Explore the Destination
              </a>
            </div>
          </div>
          <div className="mt-10 max-w-xl">
            <Countdown dateISO={EVENT.dateISO} />
          </div>
        </div>
      </section>
      <AboutSection />
      <GallerySection />
      <InfoSection />
      <RegisterCta />
      <SiteFooter />
    </PageShell>
  );
}
