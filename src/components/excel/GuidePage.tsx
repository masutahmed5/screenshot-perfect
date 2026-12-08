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
  return <RichGuidePage guide={guide} />;
}

export function GuideNotFound() {
  return <ExcelLayout><h1 className="font-serif text-4xl">Guide not found</h1><p className="mt-4 text-muted-foreground">This guide doesn't exist yet.</p><Button asChild className="mt-6"><Link to="/excel">Browse all Excel guides</Link></Button></ExcelLayout>;
}

export function GuideError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <ExcelLayout><h1 className="font-serif text-4xl">Something went wrong</h1><p className="mt-4 text-muted-foreground">{error instanceof Error ? error.message : "Unknown error"}</p><Button className="mt-6" onClick={() => { router.invalidate(); reset(); }}>Try again</Button></ExcelLayout>;
}
