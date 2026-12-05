import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SKILL_TRACKS } from "@/lib/skill-tracks";

function useSectionReveal() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = section.querySelector("[data-gw-premium-reveal]");
    if (!target) return;
    target.classList.add("gw-reveal");
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        target.classList.add("gw-in");
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);
  return ref;
}

const tracks = SKILL_TRACKS;

const principles = [
  ["Learn by doing", "Every concept is a short exercise in a real spreadsheet, not a video to watch."],
  ["Specific feedback and hints", "Know exactly what went wrong, with three levels of hints, the last one revealing the solution."],
  ["3–7 minute sessions", "Small enough for a coffee break, consistent enough to stick."],
];

export function LearningPathSection() {
  const ref = useSectionReveal();
  return (
    <section ref={ref} className="gw-premium gw-learning border-y" aria-labelledby="gw-level-heading">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24 lg:py-28">
        <div className="mx-auto max-w-2xl text-center" data-gw-premium-reveal>
          <p className="gw-premium-eyebrow">For every level</p>
          <h2 id="gw-level-heading" className="gw-premium-heading mt-4">Learn the Excel you need, <em className="text-primary">then build on it.</em></h2>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-muted-foreground">Practice Excel online, starting with spreadsheet basics and essential Excel formulas and functions. Work your way up to advanced Excel skills like XLOOKUP, SUMIFS and data analysis. Our structured Excel lessons are organised by skill level, so beginners can build a solid foundation while experienced users can focus on the formulas and techniques they want to master.</p>
        </div>
        <div className="gw-track-grid relative mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {tracks.map((track) => (
            <Button key={track.title} asChild variant="outline" className={`gw-track group`}>
              <Link to="/learn/track/$trackId" params={{ trackId: track.id }}>
                <div className="flex items-center gap-2">
                  <span className="bg-card font-mono text-xs text-primary">{track.id}</span>
                  <span className="rounded-full border px-2 py-1 text-[11px] font-normal capitalize text-muted-foreground">{track.level}</span>
                  <ArrowUpRight aria-hidden className="ml-auto text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                </div>
                <h3 className="mt-3 text-base font-medium leading-snug">{track.title}</h3>
                <p className="mt-2 text-xs font-normal leading-relaxed text-muted-foreground">{track.summary}</p>
                <span className="gw-formula-chip mt-auto self-start pt-4 font-mono text-[11px] font-normal">{track.lessons.length} lessons</span>
              </Link>
            </Button>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg">
            <Link to="/try-lessons">Try the first lesson <ArrowRight aria-hidden className="ml-1" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function FormulaProof() {
  return (
    <div className="gw-formula-proof mx-auto mt-10 flex max-w-md flex-wrap items-center justify-center gap-3 rounded-xl border bg-card p-3 shadow-soft" role="img" aria-label="Formula SUM of B2 to B6, with a selected result cell showing 347, marked correct">
      <span className="border-r pr-3 font-mono text-xs text-muted-foreground">fx</span>
      <code className="font-mono text-xs">=SUM(B2:B6)</code>
      <span className="gw-proof-cell ml-auto px-4 py-2 font-mono text-sm text-primary">347</span>
      <span className="flex items-center gap-1 text-xs font-medium text-primary"><Check aria-hidden className="size-3.5" />Correct</span>
    </div>
  );
}

export function WhyGridwiseSection({ founderNote }: { founderNote: string }) {
  const ref = useSectionReveal();
  return (
    <section ref={ref} className="gw-premium relative overflow-hidden bg-card" aria-labelledby="gw-why-heading">
      <div className="gw-premium-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-6 py-16 md:py-24 lg:py-28" data-gw-premium-reveal>
        <div className="mx-auto max-w-2xl text-center">
          <p className="gw-premium-eyebrow">Why Gridwise</p>
          <h2 id="gw-why-heading" className="gw-premium-heading mt-4">We built the practice <em className="text-primary">we wished existed.</em></h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">Gridwise started with one simple belief: you don&apos;t learn Excel by watching someone else use it — you learn by doing it yourself. That&apos;s why we created a practical way to learn Excel online through short, interactive Excel exercises in a real spreadsheet, where you type the formula, get checked instantly, and fix mistakes on the spot. Any correct formula is accepted, so you can solve each problem your own way. No downloads, no setup, and no sign-up needed to start.</p>
          <FormulaProof />
          {founderNote && <blockquote className="mt-8 font-serif text-xl italic">{founderNote}</blockquote>}
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-3 md:gap-0">
          {principles.map(([title, description], index) => (
            <div key={title} className="gw-principle border-t pt-6 md:border-l md:border-t-0 md:px-8 md:pt-0">
              <span className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingSection() {
  const ref = useSectionReveal();
  return (
    <section ref={ref} className="gw-premium relative overflow-hidden border-t bg-background" aria-labelledby="gw-closing-heading">
      <div className="gw-premium-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-5xl px-6 py-20 text-center md:py-28" data-gw-premium-reveal>
        <h2 id="gw-closing-heading" className="gw-premium-heading">Spreadsheet skills are your <em className="text-primary">quiet advantage.</em></h2>
        <p className="mx-auto mt-8 max-w-2xl leading-relaxed text-muted-foreground">From finance and operations to marketing, sales, and administration, almost every industry relies on Excel. Knowing how to use Excel formulas, functions, and data analysis tools can help you work faster, organize information, and solve everyday business problems. Build practical Excel skills through hands-on practice, learn to handle spreadsheets with confidence, and become the person teams can count on to get things done.</p>
        <div className="gw-closing-cols mx-auto mt-14 grid max-w-4xl gap-8 text-left md:grid-cols-2 md:gap-12">
          <div className="gw-closing-col">
            <h3 className="font-bold text-xl leading-snug">Browser-Based Excel Training &amp; Practice Sheets</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Learn Microsoft Excel by actually using it, not just watching tutorials. Gridwise lets you practice Excel online in a browser-based Excel simulator with interactive practice sheets, no downloads or complicated setup required. Work with Excel formulas, master high-demand tools like XLOOKUP, INDEX MATCH, IF statements, and conditional formatting, and speed up your workflow with Excel keyboard shortcuts. From basic calculations to data cleaning, charts, and Excel assessment prep, each exercise gives you a chance to apply what you&apos;ve learned and build confidence step by step. Everything you need for hands-on Excel training is right here, online.</p>
          </div>
          <div className="gw-closing-col">
            <h3 className="font-bold text-xl leading-snug">Master Excel Formulas in Minutes a Day</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">You don&apos;t need hours of tutorials or lengthy articles to get better at Microsoft Excel. Just a few minutes of hands-on Excel training can help you build skills that actually stick. Gridwise makes it easy to learn Excel online using a built-in Excel simulator with short, interactive exercises that fit into your day. Practice formulas, master essential Excel functions like SUM, SUMIF, VLOOKUP, and pivot tables, and work through interactive practice sheets at your own pace. Each lesson introduces something new, lets you try it yourself, and gives instant feedback—making it ideal whether you&apos;re prepping for an Excel test or leveling up on the job. No long videos, no endless reading, and no unnecessary distractions. Just practical Excel practice for work that helps you make the most of every minute.</p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="gw-closing-button group h-14 rounded-xl px-8 text-base font-semibold shadow-soft">
            <Link to="/try-lessons">Try the first lesson <ArrowRight aria-hidden className="transition-transform group-hover:translate-x-1" /></Link>
          </Button>
        </div>
        <p className="mt-6 text-sm font-semibold text-primary">No sign-up needed to start. Practice Excel online in your browser.</p>
      </div>
    </section>
  );
}