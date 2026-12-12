import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ExcelLayout } from "@/components/excel/ExcelChrome";
import { Input } from "@/components/ui/input";
import { SITE_URL } from "@/data/excel-content";
import { EXCEL_SHORTCUTS } from "@/data/excel-shortcuts";

const TITLE = "Excel Keyboard Shortcuts Cheat Sheet (Windows & Mac) | Gridwise";
const DESC = "Searchable list of the most useful Excel keyboard shortcuts for Windows and Mac: navigation, selection, editing, formulas and formatting.";

export const Route = createFileRoute("/excel/shortcuts")({
  head: () => ({
    meta: [
      { title: TITLE }, { name: "description", content: DESC },
      { property: "og:title", content: TITLE }, { property: "og:description", content: DESC },
      { property: "og:type", content: "article" }, { property: "og:url", content: `${SITE_URL}/excel/shortcuts` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/excel/shortcuts` }],
  }),
  component: Shortcuts,
});

const GROUPS = ["Navigation", "Selection", "Editing", "Formulas", "Formatting", "Data"];
const MAC_KEYS: Record<string, string> = { Cmd: "⌘ Cmd", Ctrl: "⌃ Ctrl", Shift: "⇧ Shift" };

function splitKeys(combo: string) {
  return combo.split(/\+(?!$)/).map((k) => (k === "" ? "+" : k));
}

function Shortcuts() {
  const [q, setQ] = useState("");
  const [mac, setMac] = useState(false);
  const needle = q.trim().toLowerCase();
  const rows = EXCEL_SHORTCUTS.filter((s) => `${s.action} ${s.group} ${mac ? s.mac : s.windows}`.toLowerCase().includes(needle));
  const groups = GROUPS.map((g) => ({ g, items: rows.filter((s) => s.group === g) })).filter((x) => x.items.length);
  return (
    <ExcelLayout wide>
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Excel keyboard shortcuts</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">The shortcuts worth learning first, for Windows and Mac. Practise them for real in <Link to="/learn/track/$trackId" params={{ trackId: "01" }} className="text-primary underline underline-offset-4 hover:no-underline">Module 01</Link>.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="shortcut-search" className="sr-only">Search shortcuts</label>
        <Input id="shortcut-search" type="search" placeholder="Search shortcuts…" value={q} onChange={(e) => setQ(e.target.value)} className="sm:max-w-xs" />
        <div role="group" aria-label="Platform" className="inline-flex w-fit rounded-lg border p-0.5 text-sm">
          {([["Windows", false], ["Mac", true]] as const).map(([l, v]) => <button key={l} type="button" aria-pressed={mac === v} onClick={() => setMac(v)} className={`rounded-md px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mac === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{l}</button>)}
        </div>
      </div>
      {groups.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map(({ g, items }) => (
            <section key={g} aria-labelledby={`sc-${g}`} className="rounded-xl border bg-card p-4">
              <h2 id={`sc-${g}`} className="font-medium">{g}</h2>
              <ul className="mt-2 divide-y">
                {items.map((s) => (
                  <li key={s.action} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{s.action}</span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1">
                      {splitKeys(mac ? s.mac : s.windows).map((k, i) => (
                        <kbd key={i} className="rounded-md border border-b-2 bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{mac ? MAC_KEYS[k] ?? k : k}</kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-8 text-muted-foreground">No shortcut matches that search. Try an action such as 'fill' or 'select'.</p>
      )}
    </ExcelLayout>
  );
}
