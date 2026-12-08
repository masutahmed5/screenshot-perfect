import { describe, expect, it } from "vitest";
import { EXCEL_GUIDES, getPublishedGuide, publishedGuides } from "./excel-content";
import { Workbook } from "@/lib/formula";

describe("excel guide registry", () => {
  it("hides draft guides from listings and lookups", () => {
    expect(EXCEL_GUIDES.some((g) => g.slug === "filter" && !g.published)).toBe(true);
    expect(publishedGuides().some((g) => g.slug === "filter")).toBe(false);
    expect(getPublishedGuide("functions", "filter")).toBeUndefined();
    expect(getPublishedGuide("functions", "vlookup")?.title).toContain("VLOOKUP");
  });
  it("every practice prompt's reference answer calculates without error", () => {
    for (const g of publishedGuides()) for (const p of g.richContent?.practicePrompts ?? []) {
      const v = new Workbook({ ...p.initialCells, [p.targetCell]: p.expectedFormula }).get(p.targetCell);
      expect(String(v).startsWith("#"), `${g.slug}: ${p.prompt}`).toBe(false);
    }
  });
});
