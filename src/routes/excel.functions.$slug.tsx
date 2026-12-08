import { createFileRoute, notFound } from "@tanstack/react-router";
import { GuideError, GuideNotFound, GuidePage, guideHead } from "@/components/excel/GuidePage";
import { getPublishedGuide } from "@/data/excel-content";

export const Route = createFileRoute("/excel/functions/$slug")({
  loader: ({ params }) => {
    const guide = getPublishedGuide("functions", params.slug);
    if (!guide) throw notFound();
    return { guide };
  },
  head: ({ loaderData }) => guideHead(loaderData?.guide),
  component: Page,
  errorComponent: GuideError,
  notFoundComponent: GuideNotFound,
});

function Page() {
  const { guide } = Route.useLoaderData();
  return <GuidePage guide={guide} />;
}
