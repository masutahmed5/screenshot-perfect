import { Fragment } from "react";
import type { GuideCategory } from "@/data/excel-content";
import { SafeExcelLink } from "./SafeExcelLink";

type ProsePart = string | { label: string; category: GuideCategory; slug: string };

/** Only authored internal guide links are interpreted; no HTML or external URLs. */
export function parseGuideProse(text: string): ProsePart[] {
  const parts: ProsePart[] = [];
  const pattern = /\[([^\]]+)\]\(\/excel\/(functions|errors|how-to|compare)\/([a-z0-9]+(?:-[a-z0-9]+)*)\)/g;
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    const [whole, label, category, slug] = match;
    if (!label || !category || !slug || match.index === undefined) continue;
    parts.push(text.slice(start, match.index));
    parts.push({ label, category: category as GuideCategory, slug });
    start = match.index + whole.length;
  }
  parts.push(text.slice(start));
  return parts;
}

export function GuideProse({ text }: { text: string }) {
  return <>{parseGuideProse(text).map((part, index) => <Fragment key={index}>{typeof part === "string" ? part : <SafeExcelLink category={part.category} slug={part.slug}>{part.label}</SafeExcelLink>}</Fragment>)}</>;
}