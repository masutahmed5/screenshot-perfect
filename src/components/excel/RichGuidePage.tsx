import { getSkillTrack } from "@/lib/skill-tracks";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, BookOpen, Check, Lightbulb, X } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, type ExcelGuideItem, type GuideSection, type GuideTable, type RelatedRef } from "@/data/excel-content";
import { ExcelLayout } from "./ExcelChrome";
import { MiniPracticeWidget } from "./MiniPracticeWidget";
import { SafeExcelLink } from "./SafeExcelLink";
import { GuideProse } from "./GuideProse";

/** Magazine-style guide layout: contents rail, section cards, callouts and sheet-like tables. Presentation only. */
export function RichGuidePage({ guide }: { guide: ExcelGuideItem }) {
  const rc = guide.richContent;
  const topic = guide.topic ?? guide.title.replace(/ (function|formula) in Excel$/i, "").replace(/^How to /, "");
  const toc = [
    ...(guide.sections ?? []).flatMap((s) => s.id && s.eyebrow ? [{ id: s.id, label: s.heading }] : []),
    ...(rc?.comparisonTable ? [{ id: "compare", label: rc.comparisonTitle ?? "Comparison" }] : []),
    ...(rc?.practicePrompts?.length ? [{ id: "practice", label: "Practice (free)" }] : []),
    ...(guide.faqs?.length ? [{ id: "faq", label: "FAQ" }] : []),
  ];
  return (
    <ExcelLayout wide>
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground"><Link to="/" className="hover:underline">Home</Link> / <Link to="/excel" className="hover:underline">Excel Guides</Link> / <Link to="/excel" hash={guide.category} className="hover:underline">{CATEGORY_LABELS[guide.category]}</Link></nav>

      <header className="relative mt-5 overflow-hidden rounded-3xl border bg-accent/60 px-6 py-10 md:px-12 md:py-14">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 font-medium text-primary-foreground"><Check className="size-3" />Works in {guide.excelVersion.toLowerCase()}</span>
            <span className="rounded-full border bg-card px-3 py-1 text-muted-foreground">{CATEGORY_LABELS[guide.category]}</span>
          </div>
          <h1 className="mt-5 font-serif text-4xl leading-tight tracking-tight md:text-6xl">{guide.h1 ?? guide.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{guide.intro}</p>
          {guide.syntax && <pre className="mt-6 overflow-x-auto rounded-xl border bg-card px-4 py-3 font-mono text-sm text-foreground shadow-sm">{guide.syntax.formula}</pre>}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {guide.cta && <Button asChild size="lg" className="h-auto min-h-10 max-w-full whitespace-normal px-4 py-2 text-center">{guide.cta.lessonId ? <Link to="/practice/$lessonId" params={{ lessonId: guide.cta.lessonId }}>Practice {topic} now<ArrowRight className="size-4 shrink-0" /></Link> : <Link to="/learn">{guide.cta.label}<ArrowRight className="size-4 shrink-0" /></Link>}</Button>}
            {guide.alternative && <span className="text-sm text-muted-foreground">Looking for the modern alternative? See the <SafeExcelLink category={guide.alternative.category} slug={guide.alternative.slug}>{guide.alternative.label}</SafeExcelLink>.</span>}
          </div>
        </div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 rounded-2xl border bg-card p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><BookOpen className="size-3.5" />On this page</p>
            <ol className="mt-3 space-y-1 text-sm">{toc.map((t, i) => <li key={t.id}><a href={`#${t.id}`} className="flex gap-2 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"><span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>{t.label}</a></li>)}</ol>
          </nav>
        </aside>

        <div className="min-w-0 space-y-8 [overflow-wrap:anywhere]">
          {guide.sections?.map((s) => <RichSection key={s.heading} section={s} />)}

          {rc?.comparisonTable && (
            <section id="compare" className="scroll-mt-24 rounded-3xl bg-foreground p-6 text-background md:p-10">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Which lookup?</p>
              <h2 className="mt-2 font-serif text-3xl">{rc.comparisonTitle ?? "Comparison"}</h2>
              {rc.comparisonIntro?.map((p) => <p key={p} className="mt-4 leading-relaxed opacity-80"><GuideProse text={p} /></p>)}
              <div className="mt-6 overflow-x-auto rounded-2xl bg-background text-foreground">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b bg-muted">{rc.comparisonTable.headers.map((h, i) => <th key={i} className={`px-4 py-3 font-semibold ${i === 1 ? "text-primary" : ""}`}>{h}</th>)}</tr></thead>
                  <tbody>{rc.comparisonTable.rows.map((r) => <tr key={r.join()} className="border-b last:border-0">{r.map((c, i) => <td key={i} className={`px-4 py-3 ${i ? "" : "font-medium"}`}><CompareCell value={c} first={i === 0} /></td>)}</tr>)}</tbody>
                </table>
              </div>
              {rc.comparisonLinks?.length ? <p className="mt-5 text-sm opacity-80 [&_span]:text-background">Compare them in detail: {rc.comparisonLinks.map((l, i) => <span key={l.slug}>{i ? ", " : ""}<SafeExcelLink category={l.category} slug={l.slug} className="underline underline-offset-4 hover:opacity-80">{l.label}</SafeExcelLink></span>)}.</p> : null}
            </section>
          )}

          {rc?.practicePrompts?.length ? (
            <section id="practice" className="scroll-mt-24 rounded-3xl border bg-accent/40 p-6 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Hands-on</p>
              <h2 className="mt-2 font-serif text-3xl">Practice {topic} (free)</h2>
              <p className="mt-3 text-muted-foreground">The fastest way to learn {topic} is to write it. Try this in the Gridwise practice grid. No account needed.</p>
              <div className="mt-6 space-y-6">{rc.practicePrompts.slice(0, 1).map((p) => <MiniPracticeWidget key={p.prompt} prompt={p} />)}</div>
              {guide.cta && <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-auto min-h-10 max-w-full whitespace-normal px-4 py-2 text-center">{guide.cta.lessonId ? <Link to="/practice/$lessonId" params={{ lessonId: guide.cta.lessonId }}>{guide.cta.label}<ArrowRight className="size-4 shrink-0" /></Link> : <Link to="/learn">{guide.cta.label}<ArrowRight className="size-4 shrink-0" /></Link>}</Button>
                {guide.cta.trackId && <Button asChild variant="outline" size="lg" className="h-auto min-h-10 max-w-full whitespace-normal px-4 py-2 text-center"><Link to="/learn/track/$trackId" params={{ trackId: guide.cta.trackId }}>{guide.cta.trackLabel}</Link></Button>}
              </div>}
            </section>
          ) : null}

          {guide.faqs?.length ? (
            <section id="faq" className="scroll-mt-24 grid gap-6 rounded-3xl border bg-card p-6 md:grid-cols-[1fr_2fr] md:p-10">
              <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">FAQ</p><h2 className="mt-2 font-serif text-3xl">{topic} FAQ</h2></div>
              <Accordion type="single" collapsible>{guide.faqs.map((f) => <AccordionItem key={f.question} value={f.question}><AccordionTrigger className="text-left">{f.question}</AccordionTrigger><AccordionContent forceMount className="leading-relaxed text-muted-foreground"><GuideProse text={f.answer} /></AccordionContent></AccordionItem>)}</Accordion>
            </section>
          ) : null}

          {guide.keepLearning?.length ? (
            <section className="rounded-3xl border p-6 md:p-10">
              <h2 className="font-serif text-2xl">Keep learning</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">{guide.keepLearning.slice(0, guide.cta ? 2 : 3).map((r) => <li key={r.slug} className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 text-sm"><ArrowRight className="size-4 shrink-0 text-primary" /><SafeExcelLink category={r.category} slug={r.slug}>{r.label}</SafeExcelLink></li>)}
                {guide.cta?.trackId && <li className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 text-sm"><ArrowRight className="size-4 shrink-0 text-primary" /><Link to="/learn/track/$trackId" params={{ trackId: guide.cta.trackId }} className="text-primary hover:underline">{moduleLabel(guide.cta.trackId)}</Link></li>}
                {guide.cta && !guide.cta.trackId && <li className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 text-sm"><ArrowRight className="size-4 shrink-0 text-primary" /><Link to="/learn" className="text-primary hover:underline">Available Excel practice lessons</Link></li>}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </ExcelLayout>
  );
}

function moduleLabel(id: string) {
  const t = getSkillTrack(id);
  return t ? `Module ${id}: ${t.title}` : `Module ${id}`;
}

function RichSection({ section: s }: { section: GuideSection }) {
  const tables = [...(s.table ? [s.table] : []), ...(s.tables ?? [])];
  const hasAside = tables.some((t) => t.headers.length === 2);
  return (
    <section id={s.id} className={`scroll-mt-24 ${s.eyebrow ? "rounded-3xl border bg-card p-6 shadow-sm md:p-10" : "-mt-4 rounded-3xl border border-dashed bg-muted/50 p-6 md:px-10"}`}>
      {s.eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{s.eyebrow}</p>}
      <h2 className={s.eyebrow ? "mt-2 font-serif text-3xl tracking-tight" : "text-lg font-semibold"}>{s.heading}</h2>
      <div className={hasAside && !s.subsections ? "mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_240px]" : "mt-5"}>
        <div className="min-w-0">
          {s.paragraphs && !s.subsections && s.paragraphs.map((p) => <p key={p} className="mb-4 leading-relaxed text-muted-foreground"><GuideProse text={p} /></p>)}
          {s.bullets && <ul className="grid gap-2">{s.bullets.map((b) => <li key={b} className="flex gap-3 rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" /><span><GuideProse text={b} /></span></li>)}</ul>}
          {s.code && !s.subsections && <FormulaBar code={s.code} caption={s.codeCaption} />}
          {s.steps && <ol className="mt-5 space-y-3">{s.steps.map((st, i) => <li key={st} className="flex gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span><span className="pt-0.5 leading-relaxed text-muted-foreground"><Mono text={st} /></span></li>)}</ol>}
          {s.result && <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-success-soft px-4 py-2 text-sm text-success"><Check className="size-4" />The result is <span className="font-mono font-semibold">{s.result}</span></p>}
        </div>
        {hasAside && !s.subsections && s.table?.headers.length === 2 && <div className="min-w-0 space-y-4">{tables.map((t) => <SheetTable key={t.caption ?? t.headers.join()} table={t} />)}</div>}
      </div>
      {s.table && s.table.headers.length > 2 && <ArgTable table={s.table} />}

      {s.subsections && (
        <div className={`mt-2 grid gap-6 ${s.table ? "md:grid-cols-[minmax(0,1fr)_auto]" : ""}`}>
          <div className={`grid gap-4 ${s.subsections.length > 2 ? "" : "sm:grid-cols-2"}`}>
            {s.subsections.map((sub) => (
              <div key={sub.heading} className="rounded-2xl border bg-background p-5">
                <h3 className={`font-semibold ${sub.heading.startsWith("#") ? "inline-flex rounded-md bg-destructive/10 px-2 py-0.5 font-mono text-destructive" : ""}`}>{sub.heading}</h3>
                {sub.paragraphs?.map((p) => <p key={p} className="mt-3 text-sm leading-relaxed text-muted-foreground"><Mono text={p} /></p>)}
                {sub.bullets && <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{sub.bullets.map((b) => <li key={b} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" /><span><GuideProse text={b} /></span></li>)}</ul>}
                {sub.code && <FormulaBar code={sub.code} />}
                {sub.seeAlso && <SeeAlso refs={sub.seeAlso} />}
              </div>
            ))}
          </div>
          {s.table && s.table.headers.length === 2 && <div className="md:w-56"><SheetTable table={s.table} /></div>}
        </div>
      )}
      {s.subsections && s.paragraphs?.map((p) => <p key={p} className="mt-5 leading-relaxed text-muted-foreground"><GuideProse text={p} /></p>)}
      {s.subsections && s.code && <FormulaBar code={s.code} />}

      {s.callout && (
        <div className={`mt-6 flex gap-3 rounded-2xl border-l-4 p-4 text-sm leading-relaxed ${s.callout.tone === "tip" ? "border-primary bg-accent" : "border-warning bg-warning-soft"}`}>
          {s.callout.tone === "tip" ? <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />}
          <p><span className="font-semibold">{s.callout.tone === "tip" ? "Tip: " : "Warning: "}</span><GuideProse text={s.callout.text} /></p>
        </div>
      )}
      {s.seeAlso && <SeeAlso refs={s.seeAlso} />}
    </section>
  );
}

function FormulaBar({ code, caption }: { code: string; caption?: string | undefined }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-3 border-b bg-muted px-3 py-1.5 text-xs text-muted-foreground"><span className="font-serif italic">fx</span>{caption && <span>{caption}</span>}</div>
      <pre className="whitespace-pre-wrap break-all px-4 py-3 font-mono text-sm">{code}</pre>
    </div>
  );
}

function SheetTable({ table }: { table: GuideTable }) {
  return (
    <figure className="overflow-hidden rounded-xl border bg-background text-sm shadow-sm">
      <figcaption className="flex items-center justify-between border-b bg-muted px-3 py-2 text-xs"><span className="font-medium">{table.caption}</span>{table.range && <span className="font-mono text-muted-foreground">{table.range}</span>}</figcaption>
      <table className="w-full table-fixed break-words">
        <thead><tr className="border-b">{table.headers.map((h) => <th key={h} className="px-3 py-1.5 text-left text-xs font-semibold text-muted-foreground">{h}</th>)}</tr></thead>
        <tbody>{table.rows.map((r, rowIndex) => <tr key={rowIndex} className="border-b last:border-0 odd:bg-muted/40">{r.map((c, i) => <td key={i} className={`break-all px-3 py-1.5 font-mono text-xs ${i ? "text-right" : ""}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  );
}

function ArgTable({ table }: { table: GuideTable }) {
  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      {table.rows.map((r, rowIndex) => (
        <div key={rowIndex} className="min-w-0 break-words rounded-2xl border bg-background p-4">
          <div className="flex items-center justify-between gap-2"><span className="font-mono text-sm font-semibold text-primary">{r[0]}</span><span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs">{r[2]}</span></div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r[1]}</p>
        </div>
      ))}
    </div>
  );
}

function CompareCell({ value, first }: { value: string; first: boolean }) {
  if (first) return <>{value}</>;
  if (value === "Yes") return <span className="inline-flex items-center gap-1 text-success"><Check className="size-4" />Yes</span>;
  if (value === "No") return <span className="inline-flex items-center gap-1 text-destructive"><X className="size-4" />No</span>;
  return <>{value}</>;
}

function SeeAlso({ refs }: { refs: RelatedRef[] }) {
  return <p className="mt-4 text-sm text-muted-foreground">Read more: {refs.map((r, i) => <span key={r.slug}>{i ? " · " : ""}<SafeExcelLink category={r.category} slug={r.slug}>{r.label}</SafeExcelLink></span>)}</p>;
}

/** Renders cell refs / formulas at the start of a step in monospace. */
function Mono({ text }: { text: string }) {
  const m = text.match(/^(\S+)( .*)$/);
  if (m?.[1] && m[2] && /[$\d]/.test(m[1]) && /^[A-Z$0-9:]+$/.test(m[1])) return <><span className="font-mono text-foreground">{m[1]}</span><GuideProse text={m[2]} /></>;
  return <GuideProse text={text} />;
}
