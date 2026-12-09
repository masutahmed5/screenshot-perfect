import { describe, expect, it } from "vitest";
import { EXCEL_GUIDES, normalizeGuide, getPublishedGuide, publishedGuides } from "./excel-content";
import { Workbook } from "@/lib/formula";

describe("excel guide registry", () => {
  it("hides draft guides from listings and lookups", () => {
    const draft = normalizeGuide("content/guides/functions/filter.json", { title: "FILTER", intro: "x", published: false });
    expect(draft?.published).toBe(false);
    expect(normalizeGuide("content/guides/bogus/x.json", { title: "X", intro: "x" })).toBeNull();
    expect(EXCEL_GUIDES.every((g) => g.layout === "rich")).toBe(true);
    expect(getPublishedGuide("functions", "vlookup")?.title).toContain("VLOOKUP");
  });
  it("every practice prompt's reference answer calculates without error", () => {
    for (const g of publishedGuides()) for (const p of g.richContent?.practicePrompts ?? []) {
      const v = new Workbook({ ...p.initialCells, [p.targetCell]: p.expectedFormula }).get(p.targetCell);
      expect(String(v).startsWith("#"), `${g.slug}: ${p.prompt}`).toBe(false);
    }
  });
});

describe("block-based guide normalization", () => {
  it("keeps only the single Easy practice problem on every guide", () => {
    for (const g of publishedGuides()) {
      const prompts = g.richContent?.practicePrompts ?? [];
      expect(prompts.length).toBeLessThanOrEqual(1);
      expect(prompts.every((p) => p.difficulty === "Easy")).toBe(true);
    }
  });
  it("accepts explicit curriculum lesson IDs in authored CTAs", () => {
    const guide = normalizeGuide("content/guides/functions/example.json", { title: "Example", intro: "Example", ...{ practice: { cta: "Practice", cta_target: "L078" } } });
    expect(guide?.cta?.lessonId).toBe("L078");
    expect(getPublishedGuide("functions", "sumif-sumifs")?.cta?.lessonId).toBe("L082");
  });
  it("publishes only the combined SUMIF/SUMIFS guide", () => {
    expect(getPublishedGuide("functions", "sumif-sumifs")?.slug).toBe("sumif-sumifs");
    expect(getPublishedGuide("functions", "sumif")).toBeUndefined();
    expect(getPublishedGuide("functions", "sumifs")).toBeUndefined();
    expect(getPublishedGuide("functions", "sumif-sumifs-page")).toBeUndefined();
  });
  it("loads the nested SUMIF guide at its clean URL with rich content", () => {
    const guide = getPublishedGuide("functions", "sumif-sumifs");
    expect(guide?.metaTitle).toBe("SUMIF & SUMIFS in Excel: Examples & Practice | Gridwise");
    expect(guide?.topic).toBe("SUMIF and SUMIFS");
    expect(guide?.excelVersion).toBe("Excel 2007+");
    expect(guide?.sections?.some((section) => (section.id ?? "") === "sumif-example" && section.code === '=SUMIF(A2:A9,"East",C2:C9)')).toBe(true);
    expect(guide?.sections?.filter((section) => (section.id ?? "").startsWith("or-logic")).flatMap((section) => [section.code]).filter(Boolean)).toHaveLength(2);
    expect(guide?.faqs).toHaveLength(5);
  });

  it("uses the worked-example table for the Easy practice grid and maps the CTA", () => {
    const guide = getPublishedGuide("functions", "sumif-sumifs");
    if (!guide) throw new Error("SUMIF guide missing");
    const prompts = guide.richContent?.practicePrompts ?? [];
    expect(prompts).toHaveLength(1);
    expect(prompts.every((prompt) => prompt.initialCells.A1 === "Region" && prompt.initialCells.C9 === "60" && prompt.targetCell === "E2")).toBe(true);
    expect(prompts.map((prompt) => new Workbook({ ...prompt.initialCells, E2: prompt.expectedFormula }).get("E2"))).toEqual([980]);
    expect(guide.cta).toMatchObject({ lessonId: "L082", trackId: "08" });
  });

  it("keeps canonical VLOOKUP sections and practice data unchanged", () => {
    const guide = getPublishedGuide("functions", "vlookup");
    if (!guide) throw new Error("VLOOKUP guide missing");
    expect(normalizeGuide("content/guides/functions/vlookup.json", guide)?.sections).toBe(guide.sections);
    expect(normalizeGuide("content/guides/functions/vlookup.json", guide)?.richContent).toBe(guide.richContent);
    expect(guide.richContent?.practicePrompts?.[0]?.targetCell).toBe("B2");
  });

  it("drops placeholders and non-guide URLs from normalized related links", () => {
    const guide = getPublishedGuide("functions", "sumif-sumifs");
    expect(guide?.keepLearning?.some((ref) => ref.slug === "countif-countifs")).toBe(true);
    expect(guide?.keepLearning?.some((ref) => ref.label === "Previous lesson")).toBe(false);
    expect(guide?.keepLearning?.every((ref) => ["functions", "errors", "how-to", "compare"].includes(ref.category))).toBe(true);
  });
});

describe("VLOOKUP guide worked examples", () => {
  const prices = { F2: "P-101", G2: "4.5", F3: "P-102", G3: "12", F4: "P-103", G4: "7.25", F5: "P-104", G5: "19.99", F6: "P-105", G6: "3.1", F7: "P-106", G7: "8.75", F8: "P-107", G8: "15" };
  it("exact match for P-103 in B2 returns 7.25", () => {
    expect(new Workbook({ ...prices, A2: "P-103", B2: "=VLOOKUP(A2,$F$2:$G$8,2,FALSE)" }).get("B2")).toBe(7.25);
  });
  it("approximate match for 85 returns B", () => {
    const g = { E2: "0", F2: "F", E3: "60", F3: "D", E4: "70", F4: "C", E5: "80", F5: "B", E6: "90", F6: "A", H1: "=VLOOKUP(85,$E$2:$F$6,2,TRUE)" };
    expect(new Workbook(g).get("H1")).toBe("B");
  });
  it("practice prompts all target B2 like the worked example and CTA opens L043", () => {
    const v = getPublishedGuide("functions", "vlookup");
    expect(v?.richContent?.practicePrompts?.every((p) => p.targetCell === "B2")).toBe(true);
    expect(v?.cta?.lessonId).toBe("L043");
  });
});

describe("new guide publishing checks", () => {
  it("XLOOKUP Easy practice uses the price list in F2:G8 and returns 7.25 in B2", () => {
    const guide = getPublishedGuide("functions", "xlookup");
    const prompt = guide?.richContent?.practicePrompts?.[0];
    if (!prompt) throw new Error("XLOOKUP practice missing");
    expect(prompt.targetCell).toBe("B2");
    expect(prompt.initialCells.A2).toBe("P-103");
    expect(new Workbook({ ...prompt.initialCells, B2: prompt.expectedFormula }).get("B2")).toBe(7.25);
    expect(guide?.cta).toMatchObject({ lessonId: "L050", trackId: "05" });
  });
  it("COUNTIF Easy practice counts four East rows and opens L085 in Module 08", () => {
    const guide = getPublishedGuide("functions", "countif-countifs");
    const prompt = guide?.richContent?.practicePrompts?.[0];
    if (!prompt) throw new Error("COUNTIF practice missing");
    expect(new Workbook({ ...prompt.initialCells, [prompt.targetCell]: prompt.expectedFormula }).get(prompt.targetCell)).toBe(4);
    expect(guide?.cta).toMatchObject({ lessonId: "L085", trackId: "08" });
  });
  it("FILTER Easy practice totals the East sales from A2:C9 without inventing a lesson", () => {
    const guide = getPublishedGuide("functions", "filter");
    const prompt = guide?.richContent?.practicePrompts?.[0];
    if (!prompt) throw new Error("FILTER practice missing");
    expect(prompt.targetCell).toBe("E2");
    expect(prompt.expectedFormula).toBe('=SUM(FILTER(C2:C9,A2:A9="East"))');
    const workbook = new Workbook({ ...prompt.initialCells, E2: prompt.expectedFormula });
    expect(workbook.get("E2")).toBe(980);
    expect(guide?.cta?.lessonId).toBeUndefined();
    expect(guide?.cta?.trackId).toBeUndefined();
  });
  it("registers only the clean slugs and retains exactly one Easy exercise per new guide", () => {
    for (const slug of ["filter", "countif-countifs", "xlookup"]) {
      const guide = getPublishedGuide("functions", slug);
      expect(guide?.published).toBe(true);
      expect(guide?.richContent?.practicePrompts).toHaveLength(1);
      expect(guide?.richContent?.practicePrompts?.[0]?.difficulty).toBe("Easy");
      expect(getPublishedGuide("functions", `${slug}-page`)).toBeUndefined();
    }
  });
});
