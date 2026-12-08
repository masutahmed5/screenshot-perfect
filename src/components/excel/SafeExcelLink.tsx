import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { isPublished, type GuideCategory } from "@/data/excel-content";

/** Links only to published guides; drafts render as plain text so no internal 404s ship. */
export function SafeExcelLink({ category, slug, children, className = "text-primary hover:underline" }: { category: GuideCategory; slug: string; children: ReactNode; className?: string }) {
  if (!isPublished(category, slug)) return <span className="font-medium text-foreground">{children}</span>;
  if (category === "functions") return <Link to="/excel/functions/$slug" params={{ slug }} className={className}>{children}</Link>;
  if (category === "errors") return <Link to="/excel/errors/$slug" params={{ slug }} className={className}>{children}</Link>;
  if (category === "how-to") return <Link to="/excel/how-to/$slug" params={{ slug }} className={className}>{children}</Link>;
  return <Link to="/excel/compare/$slug" params={{ slug }} className={className}>{children}</Link>;
}
