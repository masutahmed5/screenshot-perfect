import { createFileRoute } from "@tanstack/react-router";
import { ExcelLayout } from "@/components/excel/ExcelChrome";
import { SafeExcelLink } from "@/components/excel/SafeExcelLink";
import { CATEGORY_LABELS, FUNCTION_CARD_COPY, SITE_URL, publishedGuides, type GuideCategory } from "@/data/excel-content";

const TITLE = "Excel Guides: Functions, Errors & How-To | Gridwise";
const DESC = "Free Excel guides with syntax, worked examples and interactive practice: lookup and summary functions, error fixes, how-to guides and comparisons.";

export const Route = createFileRoute("/excel/")({
  head: () => ({
    meta: [
      { title: TITLE }, { name: "description", content: DESC },
      { property: "og:title", content: TITLE }, { property: "og:description", content: DESC },
      { property: "og:type", content: "website" }, { property: "og:url", content: `${SITE_URL}/excel` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/excel` }],
  }),
  component: Hub,
});

const ORDER: GuideCategory[] = ["functions", "errors", "how-to", "compare"];

function Hub() {
  return (
    <ExcelLayout>
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Excel guides</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Short, practical guides to Excel functions, errors and everyday tasks. Each one ends with a practice sheet you can try right here.</p>
      <nav className="mt-6 flex flex-wrap gap-2 text-sm">{ORDER.map((c) => <a key={c} href={`#${c}`} className="rounded-full border bg-card px-3 py-1 hover:bg-muted">{CATEGORY_LABELS[c]}</a>)}</nav>
      {ORDER.map((c) => { const items = publishedGuides(c); if (!items.length) return null; return (
        <section key={c} id={c} className="mt-12 scroll-mt-8">
          <h2 className="text-2xl font-semibold">{CATEGORY_LABELS[c]}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">{items.map((g) => {
            const card = g.category === "functions" ? FUNCTION_CARD_COPY[g.slug] : undefined;
            return (
              <li key={g.slug} className="rounded-xl border bg-card p-4">
                <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{card?.badge ?? g.excelVersion}</span>
                <h3 className="mt-2 font-medium"><SafeExcelLink category={g.category} slug={g.slug} className="hover:text-primary">{card?.title ?? g.title}</SafeExcelLink></h3>
                <p className="mt-1 text-sm text-muted-foreground">{g.cardBlurb ?? g.intro}</p>
              </li>
            );
          })}</ul>
        </section>); })}
    </ExcelLayout>
  );
}
