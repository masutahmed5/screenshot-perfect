import { describe, expect, it } from "vitest";
import { isPublished } from "@/data/excel-content";
import { parseGuideProse } from "./GuideProse";

describe("authored inline guide references", () => {
  it("recognizes guide destinations and retains publication gating", () => {
    const parts = parseGuideProse("Read [VLOOKUP](/excel/functions/vlookup) or [TRIM](/excel/functions/trim).");
    const refs = parts.filter((part) => typeof part !== "string");
    expect(refs.map((ref) => [ref.category, ref.slug])).toEqual([["functions", "vlookup"], ["functions", "trim"]]);
    expect(refs.map((ref) => isPublished(ref.category, ref.slug))).toEqual([true, false]);
  });
  it("does not turn external destinations or unbuilt track paths into guide references", () => {
    expect(parseGuideProse("[External](https://example.com) [Track](/excel/tracks/conditional-summaries)" )).toEqual(["[External](https://example.com) [Track](/excel/tracks/conditional-summaries)"]);
  });
});