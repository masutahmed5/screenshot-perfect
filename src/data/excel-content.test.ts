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
    const v = getPublishedGuide("functions", "vlookup")!;
    expect(v.richContent?.practicePrompts?.every((p) => p.targetCell === "B2")).toBe(true);
    expect(v.cta?.lessonId).toBe("L043");
  });
});
