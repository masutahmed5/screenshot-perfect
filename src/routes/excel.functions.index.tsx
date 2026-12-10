import { createFileRoute, Link } from "@tanstack/react-router";
import { ExcelLayout } from "@/components/excel/ExcelChrome";
import { FUNCTION_GUIDE_CARDS as CARDS, SITE_URL, isPublished } from "@/data/excel-content";

const TITLE = "Excel Functions: Syntax, Examples & Practice | Gridwise";
const DESC = "Free guides to VLOOKUP, XLOOKUP, INDEX MATCH, SUMIFS, COUNTIFS, FILTER, UNIQUE and SORT with worked examples and interactive practice.";

export const Route = createFileRoute("/excel/functions/")({
  head: () => ({
    meta: [
      { title: TITLE }, { name: "description", content: DESC },
      { property: "og:title", content: TITLE }, { property: "og:description", content: DESC },
      { property: "og:type", content: "website" }, { property: "og:url", content: `${SITE_URL}/excel/functions` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/excel/functions` }],
  }),
  component: FunctionsHub,
});

function FunctionsHub() {
  return (
    <ExcelLayout>
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Excel functions</h1>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {CARDS.map((c) => {
          const live = isPublished("functions", c.slug);
          return (
            <li key={c.slug} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{c.badge}</span>
                {!live && <span className="rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">Coming soon</span>}
              </div>
              <h2 className="mt-2 font-medium">
                {live ? <Link to="/excel/functions/$slug" params={{ slug: c.slug }} className="hover:text-primary">{c.title}</Link> : c.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            </li>
          );
        })}
      </ul>
    </ExcelLayout>
  );
}
