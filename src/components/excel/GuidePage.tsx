import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, SITE_URL, guidePath, type ExcelGuideItem } from "@/data/excel-content";
import { ExcelLayout } from "./ExcelChrome";
import { MiniPracticeWidget } from "./MiniPracticeWidget";
import { SafeExcelLink } from "./SafeExcelLink";
import { RichGuidePage } from "./RichGuidePage";

export function guideHead(guide: ExcelGuideItem | undefined) {
  if (!guide) return { meta: [{ title: "Guide not found · Gridwise" }, { name: "robots", content: "noindex, follow" }] };
  const url = `${SITE_URL}${guidePath(guide.category, guide.slug)}`;
  const scripts = [{
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Excel Guides", item: `${SITE_URL}/excel` },
      { "@type": "ListItem", position: 3, name: CATEGORY_LABELS[guide.category], item: `${SITE_URL}/excel#${guide.category}` },
      { "@type": "ListItem", position: 4, name: guide.title, item: url },
    ] }),
  }];
  if (guide.layout === "rich") scripts.push({ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "LearningResource", name: guide.h1 ?? guide.title, description: guide.metaDescription, url, learningResourceType: "Tutorial", educationalLevel: "Beginner", inLanguage: "en", isAccessibleForFree: true, teaches: guide.title, provider: { "@type": "Organization", name: "Gridwise", url: `${SITE_URL}/` } }) });
  if (guide.faqs?.length) scripts.push({ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: guide.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }) });
  return {
    meta: [
      { title: guide.metaTitle },
      { name: "description", content: guide.metaDescription },
      { property: "og:title", content: guide.metaTitle },
      { property: "og:description", content: guide.metaDescription },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts,
  };
}

export function GuidePage({ guide }: { guide: ExcelGuideItem }) {
  if (guide.layout === "rich") return <RichGuidePage guide={guide} />;
  const rc = guide.richContent;
  return (
    <ExcelLayout>
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground"><Link to="/" className="hover:underline">Home</Link> / <Link to="/excel" className="hover:underline">Excel Guides</Link> / <Link to="/excel" hash={guide.category} className="hover:underline">{CATEGORY_LABELS[guide.category]}</Link></nav>
      <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">{guide.title}</h1>
      <span className="mt-4 inline-flex rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">{guide.excelVersion}</span>
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{guide.intro}</p>
      {guide.fastAnswer && <div className="mt-8 rounded-xl border-l-4 border-primary bg-card p-5"><p className="text-xs font-semibold uppercase tracking-wider text-primary">Fast answer</p><p className="mt-2 leading-relaxed">{guide.fastAnswer}</p></div>}
      {guide.syntax && <section className="mt-12"><h2 className="text-2xl font-semibold">Syntax</h2><pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm">{guide.syntax.formula}</pre>
        <table className="mt-4 w-full text-left text-sm"><thead><tr className="border-b"><th className="py-2 pr-4">Argument</th><th className="py-2">What it does</th></tr></thead><tbody>{guide.syntax.args.map((a) => <tr key={a.name} className="border-b"><td className="py-2 pr-4 font-mono">{a.name}</td><td className="py-2 text-muted-foreground">{a.description}</td></tr>)}</tbody></table></section>}
      {guide.sections?.map((s) => <section key={s.heading} className="mt-12"><h2 className="text-2xl font-semibold">{s.heading}</h2>
        {s.paragraphs?.map((p) => <p key={p} className="mt-4 leading-relaxed text-muted-foreground">{p}</p>)}
        {s.steps && <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground">{s.steps.map((st) => <li key={st}>{st}</li>)}</ol>}
        {s.code && <pre className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm">{s.code}</pre>}</section>)}
      {rc?.comparisonTable && <section className="mt-12"><h2 className="text-2xl font-semibold">Comparison</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b">{rc.comparisonTable.headers.map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr></thead><tbody>{rc.comparisonTable.rows.map((r) => <tr key={r.join()} className="border-b">{r.map((c, i) => <td key={i} className={`py-2 pr-4 ${i ? "text-muted-foreground" : "font-medium"}`}>{c}</td>)}</tr>)}</tbody></table></div></section>}
      {rc?.practicePrompts?.length ? <section className="mt-12"><h2 className="text-2xl font-semibold">Try it yourself</h2><p className="mt-2 text-sm text-muted-foreground">Any formula that gives the right result is accepted.</p><div className="mt-4 space-y-6">{rc.practicePrompts.map((p) => <MiniPracticeWidget key={p.prompt} prompt={p} />)}</div></section> : null}
      {guide.faqs?.length ? <section className="mt-12"><h2 className="text-2xl font-semibold">Frequently asked questions</h2><Accordion type="single" collapsible className="mt-4">{guide.faqs.map((f) => <AccordionItem key={f.question} value={f.question}><AccordionTrigger className="text-left">{f.question}</AccordionTrigger><AccordionContent forceMount className="leading-relaxed text-muted-foreground">{f.answer}</AccordionContent></AccordionItem>)}</Accordion></section> : null}
      {guide.related?.length ? <section className="mt-12"><h2 className="text-2xl font-semibold">Related guides</h2><ul className="mt-4 space-y-2">{guide.related.map((r) => <li key={r.slug}><SafeExcelLink category={r.category} slug={r.slug}>{r.label}</SafeExcelLink></li>)}</ul></section> : null}
      {guide.targetLessonId && <div className="mt-14 rounded-2xl border bg-card p-6"><h2 className="text-xl font-semibold">Practise this in a full lesson</h2><p className="mt-2 text-sm text-muted-foreground">Step-by-step exercises with instant checking and hints.</p><Button asChild className="mt-4"><Link to="/practice/$lessonId" params={{ lessonId: guide.targetLessonId }}>Start the lesson</Link></Button></div>}
    </ExcelLayout>
  );
}

export function GuideNotFound() {
  return <ExcelLayout><h1 className="font-serif text-4xl">Guide not found</h1><p className="mt-4 text-muted-foreground">This guide doesn't exist yet.</p><Button asChild className="mt-6"><Link to="/excel">Browse all Excel guides</Link></Button></ExcelLayout>;
}

export function GuideError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <ExcelLayout><h1 className="font-serif text-4xl">Something went wrong</h1><p className="mt-4 text-muted-foreground">{error instanceof Error ? error.message : "Unknown error"}</p><Button className="mt-6" onClick={() => { router.invalidate(); reset(); }}>Try again</Button></ExcelLayout>;
}
