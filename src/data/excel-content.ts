export type GuideCategory = "functions" | "errors" | "how-to" | "compare";
export type ExcelVersion = "All Excel versions" | "Excel 365 / 2021+" | "Excel 2019+" | "Excel 2013+" | "Excel 2007+";

export interface FunctionGuideCard {
  slug: string;
  title: string;
  badge: ExcelVersion;
  desc: string;
}

/** Curated hub copy stays separate from each guide's longer introductory prose. */
export const FUNCTION_GUIDE_CARDS: FunctionGuideCard[] = [
  { slug: "vlookup", title: "VLOOKUP in Excel: Syntax, Examples & Practice", badge: "All Excel versions", desc: "Pull a price, name, or category from a table by matching the first column. Learn exact vs approximate match and how to fix #N/A." },
  { slug: "xlookup", title: "XLOOKUP in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "The modern lookup that matches exactly, looks left, and shows your own message when nothing is found. Includes wildcards and multiple criteria." },
  { slug: "index-match", title: "INDEX MATCH in Excel: Syntax, Examples & Practice", badge: "All Excel versions", desc: "Combine two functions for a lookup that works in every version, looks in any direction, and reads a cell from a grid by row and column. Use it as a flexible alternative to VLOOKUP without rearranging your data." },
  { slug: "sumif-sumifs", title: "SUMIF and SUMIFS in Excel: Syntax, Examples & Practice", badge: "Excel 2007+", desc: "Total only the rows that meet your conditions, such as one region, one product, or sales above a limit. Covers wildcards, dates, and OR logic." },
  { slug: "countif-countifs", title: "COUNTIF and COUNTIFS in Excel: Syntax, Examples & Practice", badge: "Excel 2007+", desc: "Count how many rows meet one or more conditions. Spot duplicates quickly and tell blank cells from non-blank ones." },
  { slug: "filter", title: "FILTER Function in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "Pull every matching row into a live list that updates itself. Learn AND and OR conditions, no-match messages, and combining with SORT." },
  { slug: "unique", title: "UNIQUE Function in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "List each value once, count distinct items, or find values that appear only once, without deleting anything from your data. Use it for dynamic dropdowns, summaries, and duplicate checks." },
  { slug: "sort-sortby", title: "SORT and SORTBY in Excel: Syntax, Examples & Practice", badge: "Excel 365 / 2021+", desc: "Return your data in order with a formula, sort by several columns, use a custom order, and rank the top rows. Keep the original table unchanged while the sorted results update automatically." },
];

const IFNA_GUIDE_CARD: FunctionGuideCard = {
  slug: "ifna",
  title: "IFNA Function in Excel: Syntax, Examples & Practice",
  badge: "Excel 2013+",
  desc: "Replace only #N/A errors with a message or value you choose. Leave other errors visible so broken formulas remain easy to spot.",
};

export const FUNCTION_CARD_COPY: Record<string, FunctionGuideCard> = Object.fromEntries(
  [...FUNCTION_GUIDE_CARDS, IFNA_GUIDE_CARD].map((card) => [card.slug, card]),
);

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
  /** Concise hub copy; the full introduction remains on the guide page. */
  cardBlurb?: string;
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
  cta?: { label: string; lessonId?: string; trackId?: string; trackLabel?: string };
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

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}
function columnIndex(letters: string): number {
  return [...letters.toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}
function sectionEyebrow(heading: string): string {
  if (/syntax/i.test(heading)) return "Syntax";
  if (/example/i.test(heading)) return "Worked example";
  if (/problem|error|fix/i.test(heading)) return "Troubleshooting";
  if (/\bvs\b|compar/i.test(heading)) return "Comparison";
  if (/^what (is|are)/i.test(heading)) return "The basics";
  return "Techniques";
}
function normalizeTable(value: unknown): GuideTable | undefined {
  if (!isRecord(value) || !Array.isArray(value.headers) || !Array.isArray(value.rows)) return undefined;
  const headers = value.headers.map(String);
  const rows = value.rows.filter(Array.isArray).map((row) => row.map(String));
  if (!headers.length || !rows.length) return undefined;
  return {
    headers, rows,
    ...(text(value.caption) ? { caption: text(value.caption) } : {}),
    ...(text(value.range) ? { range: text(value.range) } : {}),
  };
}

/** Convert authored block sections without changing already-canonical sections. */
function normalizeSections(value: unknown): GuideSection[] | undefined {
  if (!Array.isArray(value)) return undefined;
  if (!value.some((section) => isRecord(section) && Array.isArray(section.blocks))) return value as GuideSection[];
  const output: GuideSection[] = [];

  const normalizeSubsections = (blocks: unknown[]): GuideSubsection[] => {
    const subs: GuideSubsection[] = [];
    for (const value of blocks) {
      if (!isRecord(value) || value.type !== "subsection") continue;
      const heading = text(value.heading) ?? "Details";
      const sub: GuideSubsection = { heading };
      for (const block of Array.isArray(value.blocks) ? value.blocks : []) {
        if (!isRecord(block)) continue;
        const body = text(block.text);
        if (block.type === "paragraph" && body) (sub.paragraphs ??= []).push(body);
        if (block.type === "list" && Array.isArray(block.items)) {
          const items = block.items.map(String).filter(Boolean);
          if (block.ordered === true) (sub.paragraphs ??= []).push(...items.map((item, i) => `${i + 1}. ${item}`));
          else (sub.bullets ??= []).push(...items);
        }
        if (block.type === "code" && body) {
          if (sub.code) (sub.paragraphs ??= []).push(body);
          else sub.code = body;
        }
      }
      subs.push(sub);
    }
    return subs;
  };

  value.forEach((value, sectionIndex) => {
    if (!isRecord(value)) return;
    const heading = text(value.heading) ?? `Guide section ${sectionIndex + 1}`;
    const id = text(value.id) ?? `section-${sectionIndex + 1}`;
    const eyebrow = text(value.eyebrow) ?? sectionEyebrow(heading);
    let current: GuideSection = { id, heading, eyebrow };
    let part = 1;
    const continueSection = () => {
      output.push(current);
      part += 1;
      current = { id: `${id}-${part}`, heading: `${heading} (continued)`, eyebrow };
    };

    for (const block of Array.isArray(value.blocks) ? value.blocks : []) {
      if (!isRecord(block)) continue;
      const body = text(block.text);
      if (block.type === "paragraph" && body) (current.paragraphs ??= []).push(body);
      if (block.type === "list" && Array.isArray(block.items)) {
        const items = block.items.map(String).filter(Boolean);
        if (block.ordered === true) (current.steps ??= []).push(...items);
        else (current.bullets ??= []).push(...items);
      }
      if (block.type === "code" && body) {
        if (current.code) continueSection();
        current.code = body;
      }
      if (block.type === "table") {
        const table = normalizeTable(block);
        if (table) {
          if (current.table) continueSection();
          current.table = table;
        }
      }
      if (block.type === "subsection") {
        const subs = normalizeSubsections([block]);
        if (subs.length) (current.subsections ??= []).push(...subs);
      }
    }
    output.push(current);
  });
  return output;
}

function normalizeRelated(value: unknown): RelatedRef[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const refs = value.flatMap((item): RelatedRef[] => {
    if (!isRecord(item)) return [];
    const label = text(item.label);
    const url = text(item.url);
    const match = url?.match(/\/excel\/(functions|errors|how-to|compare)\/([^/?#]+)/);
    if (!label || !match?.[1] || !match[2]) return [];
    return [{ category: match[1] as GuideCategory, slug: match[2], label }];
  });
  return refs.length ? refs : undefined;
}

function cellsFromTable(table: GuideTable): { initialCells: Record<string, string>; targetCell: string; cols: number; rows: number } {
  const start = table.range?.match(/^\$?([A-Z]+)\$?(\d+)/i);
  const startCol = start?.[1] ? columnIndex(start[1]) : 0;
  const startRow = start?.[2] ? Number(start[2]) : 1;
  const initialCells: Record<string, string> = {};
  [table.headers, ...table.rows].forEach((row, rowOffset) => {
    row.forEach((value, colOffset) => { initialCells[`${columnName(startCol + colOffset)}${startRow + rowOffset}`] = value; });
  });
  const targetCol = startCol + table.headers.length + 1;
  return {
    initialCells,
    targetCell: `${columnName(targetCol)}${startRow + 1}`,
    cols: targetCol + 1,
    rows: Math.max(20, startRow + table.rows.length),
  };
}

function sampleGrid(sections: GuideSection[] | undefined) {
  const table = sections?.find((section) => /example|sample|data/i.test(`${section.id ?? ""} ${section.heading}`) && section.table)?.table;
  return table ? cellsFromTable(table) : undefined;
}

function normalizePractice(value: unknown, sections: GuideSection[] | undefined): PracticePrompt[] | undefined {
  if (!isRecord(value) || !Array.isArray(value.problems)) return undefined;
  const fallback = sampleGrid(sections);
  const prompts = value.problems.flatMap((item): PracticePrompt[] => {
    if (!isRecord(item)) return [];
    const prompt = text(item.prompt);
    const expectedFormula = text(item.expectedFormula) ?? text(item.answer);
    if (!prompt || !expectedFormula) return [];
    const ownCells = isRecord(item.initialCells)
      ? Object.fromEntries(Object.entries(item.initialCells).map(([cell, cellValue]) => [cell, String(cellValue)]))
      : undefined;
    const grid = ownCells ? {
      initialCells: ownCells,
      targetCell: text(item.targetCell) ?? "B2",
      cols: typeof item.cols === "number" ? item.cols : 5,
      rows: typeof item.rows === "number" ? item.rows : 6,
    } : fallback;
    if (!grid) return [];
    const level = text(item.difficulty) ?? text(item.level);
    return [{
      difficulty: level === "Medium" || level === "Hard" ? level : "Easy",
      prompt, expectedFormula,
      initialCells: grid.initialCells,
      targetCell: text(item.targetCell) ?? grid.targetCell,
      cols: typeof item.cols === "number" ? item.cols : grid.cols,
      rows: typeof item.rows === "number" ? item.rows : grid.rows,
    }];
  });
  return prompts.length ? prompts : undefined;
}

function nestedCta(value: unknown): ExcelGuideItem["cta"] {
  if (!isRecord(value)) return undefined;
  const label = text(value.cta);
  const target = text(value.cta_target)?.toLowerCase();
  if (!label || !target) return undefined;
  if (/^l\d{3}$/.test(target)) return {
    label, lessonId: target.toUpperCase(),
    ...(target === "l082" ? { trackId: "08", trackLabel: "Browse all Module 08 conditional summaries lessons" } : {}),
  };
  if (target.includes("conditional summaries")) return {
    label, lessonId: "L082", trackId: "08", trackLabel: "Browse all Module 08 conditional summaries lessons",
  };
  return undefined;
}

function derivedSyntax(sections: GuideSection[] | undefined): ExcelGuideItem["syntax"] {
  const section = sections?.find((item) => /syntax/i.test(item.heading) && item.code && item.table);
  if (!section?.code || !section.table) return undefined;
  return {
    formula: section.code,
    args: section.table.rows.map((row) => ({ name: row[0] ?? "", description: row[1] ?? "" })),
  };
}

function derivedVersion(raw: Partial<ExcelGuideItem>, page: JsonRecord): ExcelVersion {
  if (raw.excelVersion) return raw.excelVersion;
  const badge = text(page.badge) ?? "";
  if (/2007/.test(badge)) return "Excel 2007+";
  if (/365|2021/.test(badge)) return "Excel 365 / 2021+";
  return "All Excel versions";
}

export function normalizeGuide(path: string, raw: Partial<ExcelGuideItem>): ExcelGuideItem | null {
  const source = raw as unknown as JsonRecord;
  const page = isRecord(source.page) ? source.page : {};
  const m = path.match(/guides\/([^/]+)\/([^/]+)\.json$/);
  const url = text(page.url)?.match(/\/excel\/(functions|errors|how-to|compare)\/([^/?#]+)/);
  const category = (raw.category ?? url?.[1] ?? m?.[1]) as GuideCategory;
  const fileSlug = m?.[2]?.replace(/-page$/, "");
  const slug = raw.slug ?? url?.[2] ?? fileSlug;
  const h1 = raw.h1 ?? text(page.h1);
  const title = raw.title ?? h1;
  const intro = raw.intro;
  if (!slug || !CATEGORIES.includes(category) || !title || !intro) {
    console.warn(`[guides] skipped ${path}: needs title, intro and a valid category folder`);
    return null;
  }

  const sections = normalizeSections(raw.sections);
  const related = raw.related ?? normalizeRelated(source.related_links);
  const practicePrompts = raw.richContent?.practicePrompts ?? normalizePractice(source.practice, sections);
  const richContent = raw.richContent ?? (practicePrompts ? { practicePrompts } : undefined);
  const published = raw.published ?? (typeof page.published === "boolean" ? page.published : true);
  const topic = raw.topic ?? h1?.replace(/\s+in Excel.*$/i, "") ?? title;

  return {
    ...raw, slug, category, layout: "rich",
    published: published !== false,
    title, intro, h1, topic,
    metaTitle: raw.metaTitle ?? text(page.title_tag) ?? `${title} | Gridwise`,
    metaDescription: raw.metaDescription ?? text(page.meta_description) ?? intro,
    excelVersion: FUNCTION_CARD_COPY[slug]?.badge ?? derivedVersion(raw, page),
    cardBlurb: raw.cardBlurb ?? text(page.card_blurb) ?? FUNCTION_CARD_COPY[slug]?.desc,
    sections,
    syntax: raw.syntax ?? derivedSyntax(sections),
    faqs: raw.faqs ?? (Array.isArray(source.faq) ? source.faq as ExcelGuideItem["faqs"] : undefined),
    related,
    keepLearning: raw.keepLearning ?? related,
    richContent,
    cta: raw.cta ?? nestedCta(source.practice),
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
