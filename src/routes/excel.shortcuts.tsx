import { createFileRoute } from "@tanstack/react-router";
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

function Shortcuts() {
  const [q, setQ] = useState("");
  const [mac, setMac] = useState(false);
  const rows = EXCEL_SHORTCUTS.filter((s) => `${s.action} ${s.group} ${s.windows} ${s.mac}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <ExcelLayout>
      <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Excel keyboard shortcuts</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">The shortcuts worth learning first, for Windows and Mac. Practise them for real in Module 01.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Input aria-label="Search shortcuts" placeholder="Search shortcuts…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <div role="group" aria-label="Platform" className="flex rounded-lg border p-0.5 text-sm">
          {[["Windows", false], ["Mac", true]].map(([l, v]) => <button key={String(l)} type="button" aria-pressed={mac === v} onClick={() => setMac(v as boolean)} className={`rounded-md px-3 py-1 ${mac === v ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>{l}</button>)}
        </div>
      </div>
      <table className="mt-6 w-full text-left text-sm">
        <thead><tr className="border-b"><th className="py-2 pr-4">Action</th><th className="py-2 pr-4">Group</th><th className="py-2">{mac ? "Mac" : "Windows"}</th></tr></thead>
        <tbody>{rows.map((s) => <tr key={s.action} className="border-b"><td className="py-2 pr-4">{s.action}</td><td className="py-2 pr-4 text-muted-foreground">{s.group}</td><td className="py-2 font-mono">{mac ? s.mac : s.windows}</td></tr>)}</tbody>
      </table>
      {!rows.length && <p className="mt-6 text-muted-foreground">No shortcuts match “{q}”.</p>}
    </ExcelLayout>
  );
}
