import { createFileRoute, Link } from "@tanstack/react-router";
import { ExcelLayout } from "@/components/excel/ExcelChrome";
import { SITE_URL, isPublished } from "@/data/excel-content";

const TITLE = "Excel Functions: Syntax, Examples & Practice | Gridwise";
const DESC = "Free guides to VLOOKUP, XLOOKUP, INDEX MATCH, SUMIFS, COUNTIFS, FILTER, UNIQUE and SORT with worked examples and interactive practice.";

const CARDS = [
  { slug: "vlookup", title: "VLOOKUP in Excel: Syntax, Examples & Practice", badge: "All Excel versions", desc: "Pull a price, name, or category from a table by matching the first column. Learn exact vs approximate match and how to fix #N/A." },
  { slug: "xlookup", title: "XLOOKUP in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "The modern lookup that matches exactly, looks left, and shows your own message when nothing is found. Includes wildcards and multiple criteria." },
  { slug: "index-match", title: "INDEX MATCH in Excel: Syntax, Examples & Practice", badge: "All Excel versions", desc: "Combine two functions for a lookup that works in every version, looks in any direction, and reads a cell from a grid by row and column." },
  { slug: "sumif-sumifs", title: "SUMIF and SUMIFS in Excel: Syntax, Examples & Practice", badge: "Excel 2007+", desc: "Total only the rows that meet your conditions, such as one region, one product, or sales above a limit. Covers wildcards, dates, and OR logic." },
  { slug: "countif-countifs", title: "COUNTIF and COUNTIFS in Excel: Syntax, Examples & Practice", badge: "Excel 2007+", desc: "Count how many rows meet one or more conditions, find duplicates, and tell blank cells from non-blank ones." },
  { slug: "filter", title: "FILTER Function in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "Pull every matching row into a live list that updates itself. Learn AND and OR conditions, no-match messages, and combining with SORT." },
  { slug: "unique", title: "UNIQUE Function in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "List each value once, count distinct items, or find values that appear only once, without deleting anything from your data." },
  { slug: "sort-sortby", title: "SORT and SORTBY in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "Return your data in order with a formula, sort by several columns, use a custom order, and rank the top rows." },
];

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
