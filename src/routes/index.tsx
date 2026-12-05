import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Logo } from "@/components/Logo";
import { Sheet } from "@/components/Sheet";
import { LandingStory } from "@/components/LandingStory";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Workbook } from "@/lib/formula";
import { JSON_TRACK_LESSONS } from "@/lib/jsonLessons";
import { SKILL_TRACKS } from "@/lib/skill-tracks";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Excel Practice Online: Formula Exercises | Gridwise" },
      { name: "description", content: "Practice Excel online in a real spreadsheet. Type formulas, get instant checking and step-by-step hints. 86 lessons. No sign-up needed to start." },
      { property: "og:title", content: "Excel Practice Online: Formula Exercises | Gridwise" },
      { property: "og:description", content: "Practice Excel online in a real spreadsheet. Type formulas, get instant checking and step-by-step hints. 86 lessons. No sign-up needed to start." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://gridwise-formula-playground.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Excel Practice Online: Formula Exercises | Gridwise" },
      { name: "twitter:description", content: "Practice Excel online in a real spreadsheet. Type formulas, get instant checking and step-by-step hints. 86 lessons. No sign-up needed to start." },
    ],
    links: [{ rel: "canonical", href: "https://gridwise-formula-playground.lovable.app/" }],
  }),
  component: Landing,
});

const demo = {
  A1: "Store", B1: "Units", C1: "Price", D1: "Region", E1: "Revenue",
  A2: "Harbor St", B2: "120", C2: "$4.50", D2: "North",
  A3: "Elm Ave", B3: "85", C3: "$4.50", D3: "South",
  A4: "Pier 9", B4: "142", C4: "$5.00", D4: "North",
  A5: "Total", B5: "",
};

function Landing() {
  const [cells, setCellsRaw] = useState<Record<string, string>>(demo);
  const [touched, setTouched] = useState(false);
  const [ghost, setGhost] = useState<{ cell: string; text: string; refs?: string[] } | null>(null);
  const setCells = (c: Record<string, string>) => { setTouched(true); setGhost(null); setCellsRaw(c); };

  // Looping demo: type =B2*C2 into E2 (Units * Price = Revenue), until the visitor interacts
  useEffect(() => {
    if (touched) return;
    // Each demo: cell, formula, references (with the char length at which each appears), result
    const demos: { cell: string; formula: string; refs: [string, number][]; result: string }[] = [
      { cell: "E2", formula: "=B2*C2", refs: [["B2", 3], ["C2", 6]], result: "$540.00" },
      { cell: "B5", formula: "=SUM(B2:B4)", refs: [["B2:B4", 10]], result: "347" },
      { cell: "C5", formula: "=COUNT(B2:B4)", refs: [["B2:B4", 12]], result: "3" },
    ];
    const frames: { cell: string; text: string; refs?: string[]; ms: number }[] = [];
    for (const d of demos) {
      frames.push({ cell: d.cell, text: "", ms: 700 });
      for (let i = 1; i <= d.formula.length; i++) {
        const t = d.formula.slice(0, i);
        frames.push({ cell: d.cell, text: t, refs: d.refs.map(([r, n]) => (t.length >= n ? r : "")), ms: 200 });
      }
      frames.push({ cell: d.cell, text: d.formula, refs: d.refs.map(([r]) => r), ms: 900 });
      frames.push({ cell: d.cell, text: d.result, ms: 2200 });
    }
    let i = 0, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const f = frames[i % frames.length]!;
      setGhost({ cell: f.cell, text: f.text, refs: f.refs });
      i++;
      timer = setTimeout(tick, f.ms);
    };
    tick();
    return () => clearTimeout(timer);
  }, [touched]);
  const b5 = cells.B5 ?? "";
  const solved = b5.startsWith("=") && new Workbook(cells).get("B5") === 347;

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Button asChild size="sm"><Link to="/dashboard">Start practicing</Link></Button>
        </nav>
      </header>

      <section className="relative">
        <div className="absolute inset-x-0 top-0 h-[520px] grid-motif" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-24 pt-16 lg:grid-cols-[minmax(490px,1fr)_minmax(0,1fr)]">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" />No sign-up needed</span>
            <h1 className="mt-6 font-serif text-6xl leading-[1.02] tracking-tight md:text-7xl">Practice Excel online with <em className="text-primary sm:whitespace-nowrap">interactive exercises</em></h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">Learn Excel by doing, not just watching. Practice Excel formulas, functions and keyboard shortcuts in a real spreadsheet, get instant checking, and use up to three hints when you&apos;re stuck. Any correct formula is accepted. No sign-up needed to start.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg"><Link to="/try-lessons">Try the first lesson <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="ghost" className="bg-accent text-accent-foreground"><Link to="/learn">Browse all Excel lessons</Link></Button>
            </div>
            <p className="mt-8 text-sm text-muted-foreground">{JSON_TRACK_LESSONS.length} lessons · {SKILL_TRACKS.length} {SKILL_TRACKS.length === 1 ? "module" : "modules"} · 3–7 minute sessions</p>
          </div>

          <div className="animate-rise [animation-delay:80ms] w-full">
            <div className="rounded-2xl border bg-card p-5 shadow-lift">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-sm"><span className="font-medium">Try it:</span> <span className="text-muted-foreground">total the units in</span> <span className="font-mono">B5</span></p>
                {solved && <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success animate-rise"><Check className="size-3" />Correct</span>}
              </div>
              <div className="h-[322px] sm:h-[326px] w-full [&_*]:!font-sans">
                <Sheet cells={cells} onChange={setCells} cols={6} rows={6} initialSelected="B5" highlight={["B5"]} compact ghost={touched ? null : ghost}
                  flash={solved ? { cell: "B5", kind: "correct", key: 1 } : null} />
              </div>
              <p className="mt-3 px-1 text-xs text-muted-foreground">
                {solved ? "That's it. Formulas update automatically when the data changes." : b5 && !b5.startsWith("=") ? "Close. Start with = so Excel calculates it for you." : <>Start typing: <span className="font-mono">=SUM(</span>…</>}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-10 text-center md:grid-cols-4">
          {[["3–7 min", "per session"], ["Instant", "formula checking"], ["Any", "correct formula accepted"], ["3", "levels of hints when you're stuck"]].map(([a, b]) => (
            <div key={b} className="flex flex-col items-center">
              <div className="text-3xl font-bold text-primary">{a}</div>
              <div className="mt-2 border-t border-border px-2 pt-2 text-sm text-foreground">{b}</div>
            </div>
          ))}
        </div>
      </section>

      <HowItWorksSection />

      <LandingStory />

      <section className="mx-auto max-w-3xl px-6 py-24">
        <h2 className="font-serif text-4xl tracking-tight">Questions</h2>
        <Accordion type="single" collapsible className="mt-8">
          {[
            ["Do I need Excel installed?", "No. Everything runs in your browser, in a spreadsheet that behaves like Excel."],
            ["Do I need an account?", "No. Progress is saved on your device. Accounts for syncing are coming soon."],
            ["Will this help with Excel assessments for jobs?", "Yes. Lookups, IF logic, text cleaning and summaries are what most assessments test."],
            ["What if my formula differs from the solution?", "That's fine. We check the result and the structure, so any correct approach passes."],
          ].map(([q, a]) => (
            <AccordionItem key={q} value={q}><AccordionTrigger className="text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>
          ))}
        </Accordion>
      </section>

      <footer className="gw-footer">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 text-sm">
          <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <span className="grid size-6 grid-cols-2 gap-[2px] rounded-md bg-primary-foreground p-[5px]" aria-hidden>
              <span className="rounded-[1px] bg-primary" />
              <span className="rounded-[1px] bg-primary/50" />
              <span className="rounded-[1px] bg-primary/50" />
              <span className="rounded-[1px] bg-primary" />
            </span>
            Gridwise
          </span>
          <span>Learn by doing.</span>
        </div>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 border-t border-primary-foreground/25 px-6 py-4 text-xs"><span>© {new Date().getFullYear()} Gridwise</span><nav className="ml-auto flex gap-5"><Link to="/terms" className="hover:underline">Terms</Link><Link to="/privacy" className="hover:underline">Privacy Policy</Link><Link to="/sitemap" className="hover:underline">Sitemap</Link></nav></div>
      </footer>
    </div>
  );
}
