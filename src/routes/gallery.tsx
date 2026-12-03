import { contentOptions } from "@/features/events/use-event";
import { createFileRoute } from "@tanstack/react-router";
import { GallerySection, RegisterCta } from "@/components/public/Sections";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageShell, SiteFooter } from "@/components/layout/SiteFooter";

export const Route = createFileRoute("/gallery")({
  loader: ({context}) => context.queryClient.ensureQueryData(contentOptions),
  head: () => ({
    meta: [
      { title: "Gallery — Adadi Maryam Excursion" },
      { name: "description", content: "Photos and videos of Adadi Maryam and the Gibi Gubae excursion." },
      { property: "og:title", content: "Gallery — Adadi Maryam Excursion" },
      { property: "og:description", content: "Photos and videos of Adadi Maryam and the Gibi Gubae excursion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <PageShell>
      <SiteHeader />
      <main className="flex-1"><GallerySection /><RegisterCta /></main>
      <SiteFooter />
    </PageShell>
  ),
});
