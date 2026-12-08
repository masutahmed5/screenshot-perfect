export type GuideCategory = "functions" | "errors" | "how-to" | "compare";
export type ExcelVersion = "All Excel versions" | "Excel 365 / 2021+" | "Excel 2019+";

export interface PracticePrompt {
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  initialCells: Record<string, string>;
  targetCell: string;
  /** Reference answer; any formula giving the same result is accepted. */
  expectedFormula: string;
  cols?: number;
  rows?: number;
}

export interface RelatedRef { category: GuideCategory; slug: string; label: string }
export interface GuideTable { caption?: string; range?: string; headers: string[]; rows: string[][] }
export interface GuideSubsection { heading: string; paragraphs?: string[]; bullets?: string[]; code?: string; seeAlso?: RelatedRef[] }
export interface GuideSection {
  heading: string; paragraphs?: string[]; code?: string; steps?: string[];
  /** Rich-layout extras (optional; basic guides ignore them). */
  id?: string; eyebrow?: string; codeCaption?: string;
  table?: GuideTable; tables?: GuideTable[];
  callout?: { tone: "tip" | "warning"; text: string };
  subsections?: GuideSubsection[]; bullets?: string[]; seeAlso?: RelatedRef[];
  result?: string;
}

export interface ExcelGuideItem {
  slug: string;
  category: GuideCategory;
  published: boolean;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excelVersion: ExcelVersion;
  intro: string;
  targetLessonId?: string;
  fastAnswer?: string;
  syntax?: { formula: string; args: Array<{ name: string; description: string }> };
  sections?: GuideSection[];
  faqs?: Array<{ question: string; answer: string }>;
  related?: RelatedRef[];
  /** "rich" renders the magazine-style layout with contents rail, callouts and tables. */
  layout?: "rich";
  h1?: string;
  /** Short name used in buttons and headings, e.g. "VLOOKUP". Defaults from the title. */
  topic?: string;
  alternative?: RelatedRef;
  cta?: { label: string; lessonId: string; trackId?: string; trackLabel?: string };
  keepLearning?: RelatedRef[];
  richContent?: {
    comparisonTable?: { headers: string[]; rows: string[][] };
    practicePrompts?: PracticePrompt[];
    comparisonTitle?: string;
    comparisonIntro?: string[];
    comparisonLinks?: RelatedRef[];
  };
}

export const CATEGORY_LABELS: Record<GuideCategory, string> = {
  functions: "Excel functions",
  errors: "Excel errors",
  "how-to": "How-to guides",
  compare: "Comparisons",
};

/**
 * Workflow B: every JSON file in content/guides/<category>/<slug>.json becomes a guide page.
 * Category and slug default to the folder and file name; all guides use the rich layout.
 */
const guideFiles = import.meta.glob("../../content/guides/*/*.json", { eager: true, import: "default" }) as Record<string, Partial<ExcelGuideItem>>;
const CATEGORIES: GuideCategory[] = ["functions", "errors", "how-to", "compare"];

export function normalizeGuide(path: string, raw: Partial<ExcelGuideItem>): ExcelGuideItem | null {
  const m = path.match(/guides\/([^/]+)\/([^/]+)\.json$/);
  const category = (raw.category ?? m?.[1]) as GuideCategory;
  const slug = raw.slug ?? m?.[2];
  if (!slug || !CATEGORIES.includes(category) || !raw.title || !raw.intro) {
    console.warn(`[guides] skipped ${path}: needs title, intro and a valid category folder`);
    return null;
  }
  return {
    ...raw, slug, category, layout: "rich",
    published: raw.published !== false,
    title: raw.title, intro: raw.intro,
    metaTitle: raw.metaTitle ?? `${raw.title} | Gridwise`,
    metaDescription: raw.metaDescription ?? raw.intro,
    excelVersion: raw.excelVersion ?? "All Excel versions",
  } as ExcelGuideItem;
}

export const EXCEL_GUIDES: ExcelGuideItem[] = Object.entries(guideFiles)
  .map(([path, raw]) => normalizeGuide(path, raw))
  .filter((g): g is ExcelGuideItem => g !== null)
  .sort((x, y) => x.title.localeCompare(y.title));

export const SITE_URL = "https://gridwise-formula-playground.lovable.app";

export function guidePath(category: GuideCategory, slug: string) {
  return `/excel/${category}/${slug}`;
}
export function publishedGuides(category?: GuideCategory) {
  return EXCEL_GUIDES.filter((g) => g.published && (!category || g.category === category));
}
/** Only published guides resolve; drafts behave as not found. */
export function getPublishedGuide(category: GuideCategory, slug: string) {
  return EXCEL_GUIDES.find((g) => g.published && g.category === category && g.slug === slug);
}
export function isPublished(category: GuideCategory, slug: string) {
  return Boolean(getPublishedGuide(category, slug));
}
