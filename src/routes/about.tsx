import { contentOptions } from "@/features/events/use-event";
import { createFileRoute } from "@tanstack/react-router";
import { AboutSection, RegisterCta } from "@/components/public/Sections";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";

export const Route = createFileRoute("/about")({
  loader: ({context}) => context.queryClient.ensureQueryData(contentOptions),
  head: () => ({
    meta: [
      { title: "About the Trip — Adadi Maryam Excursion" },
      { name: "description", content: "The history and meaning of Adadi Maryam, the rock-hewn church the Gibi Gubae excursion visits." },
      { property: "og:title", content: "About the Trip — Adadi Maryam Excursion" },
      { property: "og:description", content: "The history and meaning of Adadi Maryam, the rock-hewn church the Gibi Gubae excursion visits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <PageShell>
      <SiteHeader />
      <main className="flex-1"><AboutSection /><RegisterCta /></main>
      <SiteFooter />
    </PageShell>
  ),
});
