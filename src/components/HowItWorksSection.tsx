import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
  { title: "Read the lesson", text: "Each lesson explains one Excel skill, like SUM, IF or a keyboard shortcut, in plain language.", art: "lesson" },
  { title: "See your to-do questions", text: "Get clear tasks to complete, like \u201Ctotal the units in B5\u201D, so you always know what the spreadsheet needs from you.", art: "todo" },
  { title: "Practice in the spreadsheet", text: "Type the real formula into a spreadsheet cell. Gridwise checks it instantly and accepts any correct formula.", art: "grid" },
  { title: "Use hints when you\u2019re stuck", text: "Get up to three hints, plus feedback that explains what went wrong. The last hint reveals the solution.", art: "hints" },
] as const;

function Art({ kind }: { kind: (typeof STEPS)[number]["art"] }) {
  return (
    <div aria-hidden="true" className="gw-how-art">
      {kind === "lesson" && (
        <div className="gw-how-mini">
          <div className="h-2 w-2/3 rounded-sm bg-primary/70" />
          <div className="mt-2 h-1.5 w-full rounded-sm bg-muted" />
          <div className="mt-1.5 h-1.5 w-11/12 rounded-sm bg-muted" />
          <div className="mt-1.5 h-1.5 w-3/4 rounded-sm bg-muted" />
          <span className="gw-formula-chip mt-2 inline-block rounded-full border px-2 font-mono text-[9px]">SUM</span>
        </div>
      )}
      {kind === "todo" && (
        <div className="gw-how-mini space-y-2">
          <div className="flex items-center gap-2"><span className="grid size-3.5 place-items-center rounded-sm bg-primary text-primary-foreground"><Check className="size-2.5" /></span><span className="h-1.5 w-3/4 rounded-sm bg-muted" /></div>
          <div className="flex items-center gap-2"><span className="size-3.5 rounded-sm border border-border" /><span className="h-1.5 w-2/3 rounded-sm bg-muted" /></div>
        </div>
      )}
      {kind === "grid" && (
        <div className="gw-how-mini p-0 overflow-hidden">
          <div className="flex items-center gap-1.5 border-b px-2 py-1 font-mono text-[9px] text-muted-foreground"><span className="border-r pr-1.5">fx</span><span className="text-foreground">=SUM(B2:B4)</span></div>
          <div className="grid grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className={`h-4 border-b border-r ${i === 4 ? "border-2 border-primary bg-primary/10" : ""}`} />
            ))}
          </div>
        </div>
      )}
      {kind === "hints" && (
        <div className="gw-how-mini space-y-1.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className={`grid size-3.5 place-items-center rounded-full font-mono text-[8px] ${n === 3 ? "bg-primary text-primary-foreground" : n === 2 ? "bg-primary/40 text-foreground" : "bg-muted text-muted-foreground"}`}>{n}</span>
              <span className={`h-1.5 rounded-sm ${n === 3 ? "w-full bg-primary/60" : n === 2 ? "w-3/4 bg-primary/30" : "w-1/2 bg-muted"}`} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function HowItWorksSection() {
  return (
    <section className="gw-premium gw-learning border-b" aria-labelledby="gw-how-heading">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="gw-how-heading" className="gw-premium-heading">How Excel practice works on Gridwise</h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">Every lesson follows the same four steps, so you always know what to do next.</p>
        </div>
        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="gw-how-card">
              <span className="font-mono text-xs text-primary">Step {i + 1}</span>
              <Art kind={s.art} />
              <h3 className="mt-4 text-base font-medium leading-snug">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.text}</p>
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="gw-how-chevron"><ChevronRight className="size-4" /></span>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg"><Link to="/try-lessons">Try the first lesson <ArrowRight aria-hidden /></Link></Button>
        </div>
      </div>
    </section>
  );
}
