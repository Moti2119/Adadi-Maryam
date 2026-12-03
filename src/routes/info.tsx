import { contentOptions } from "@/features/events/use-event";
import { createFileRoute } from "@tanstack/react-router";
import { InfoSection, RegisterCta } from "@/components/public/Sections";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";

export const Route = createFileRoute("/info")({
  loader: ({context}) => context.queryClient.ensureQueryData(contentOptions),
  head: () => ({
    meta: [
      { title: "Event Information — Adadi Maryam Excursion" },
      { name: "description", content: "Date, departure, return, fee, what to bring and announcements for the Adadi Maryam excursion." },
      { property: "og:title", content: "Event Information — Adadi Maryam Excursion" },
      { property: "og:description", content: "Date, departure, return, fee, what to bring and announcements for the Adadi Maryam excursion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <PageShell>
      <SiteHeader />
      <main className="flex-1"><InfoSection /><RegisterCta /></main>
      <SiteFooter />
    </PageShell>
  ),
});
