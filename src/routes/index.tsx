import { SiteFooterColumns } from "@/components/excel/ExcelChrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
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

const moduleLinkClass = "font-medium text-primary underline underline-offset-2";

const FAQ_ITEMS: { question: string; answer: ReactNode }[] = [
  {
    question: "Is Gridwise free?",
    answer: "The first lesson of every module is free, and you can start it without signing up. The remaining lessons are part of the paid version, so you can try Gridwise before you decide.",
  },
  {
    question: "Do I need an account?",
    answer: "Not to start. You can try the first lesson of every module without signing up. You'll sign up when you decide to continue to the paid lessons, which also saves your progress to your account.",
  },
  {
    question: "Does Gridwise save my progress?",
    answer: "Yes. Until you sign up, your progress is saved on the device you're using. When you sign up to continue to the paid lessons, that progress moves into your account, so you don't start over. Progress saved before sign-up doesn't follow you to another device.",
  },
  {
    question: "Which Excel formulas and functions can I practice?",
    answer: <>The eight modules cover <Link to="/learn/track/$trackId" params={{ trackId: "01" }} className={moduleLinkClass}>Module 01</Link>: spreadsheet basics and keyboard shortcuts; arithmetic, cell references and rounding; SUM, COUNT and AVERAGE; IF, AND, OR, IFS and SWITCH; VLOOKUP, HLOOKUP, XLOOKUP and INDEX MATCH; text functions such as LEFT, MID, FIND, CONCAT and TEXTJOIN; fixing formula errors and cleaning data; and SUMIF, SUMIFS, COUNTIF and COUNTIFS.</>,
  },
  {
    question: "Can I practice VLOOKUP, XLOOKUP and INDEX MATCH?",
    answer: <>Yes. <Link to="/learn/track/$trackId" params={{ trackId: "05" }} className={moduleLinkClass}>Module 05</Link>, Lookups, has 16 lessons on VLOOKUP, HLOOKUP, XLOOKUP, MATCH and INDEX MATCH, each with a hands-on exercise in the spreadsheet. The first lesson is free.</>,
  },
  {
    question: "Can I practice SUMIF, SUMIFS and COUNTIF?",
    answer: <>Yes. <Link to="/learn/track/$trackId" params={{ trackId: "08" }} className={moduleLinkClass}>Module 08</Link>, Conditional summaries, covers SUMIF, SUMIFS, COUNTIF and COUNTIFS with hands-on exercises in the spreadsheet. The first lesson is free.</>,
  },
  {
    question: "Which devices and Excel versions does Gridwise support?",
    answer: "Gridwise runs in your browser on Mac and Windows computers, so you don't need Excel installed to practice. The formulas you learn work in Excel 2019 and later, with two exceptions: the XLOOKUP lessons need Excel 2021 or later, and the TEXTBEFORE and TEXTAFTER lesson needs Excel 2024 or Microsoft 365.",
  },
  {
    question: "Will this help with Excel assessments for jobs?",
    answer: "Gridwise drills core skills that job assessments often test, such as formulas, SUM, COUNT, AVERAGE, IF logic, lookups and SUMIFS. It isn't a copy of any employer's test, so treat it as skills practice, not a guaranteed result.",
  },
  {
    question: "What if my formula differs from the solution?",
    answer: "That's fine. We check the result and the structure, so any correct approach passes.",
  },
];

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
          <Link to="/excel" className="hidden hover:text-foreground sm:inline">Excel Guides</Link>
          <Link to="/excel/shortcuts" className="hidden hover:text-foreground sm:inline">Shortcuts</Link>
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

      <section id="faq" aria-labelledby="faq-heading" className="border-y bg-muted">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:py-24 lg:grid-cols-12 lg:gap-12">
          <div className="self-start lg:sticky lg:top-8 lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">FAQ</p>
            <h2 id="faq-heading" className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">Excel practice questions, answered</h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">Straight answers about how Gridwise works. No sign-up needed to start.</p>
          </div>
          <div className="rounded-2xl border bg-card px-6 shadow-soft lg:col-span-7">
            <Accordion type="single" collapsible>
              {FAQ_ITEMS.map(({ question, answer }) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger className="text-left">{question}</AccordionTrigger>
                  <AccordionContent forceMount className="leading-relaxed text-muted-foreground">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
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
        <SiteFooterColumns />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 border-t border-primary-foreground/25 px-6 py-4 text-xs"><span>© {new Date().getFullYear()} Gridwise</span><nav className="ml-auto flex gap-5"><Link to="/terms" className="hover:underline">Terms</Link><Link to="/privacy" className="hover:underline">Privacy Policy</Link><Link to="/sitemap" className="hover:underline">Sitemap</Link></nav></div>
      </footer>
    </div>
  );
}
