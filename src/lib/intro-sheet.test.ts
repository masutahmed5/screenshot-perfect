import { describe, expect, it } from "vitest";
import introTrack from "../../content/lessons/track-01-intro-to-excel.json";
import { adaptTrackLesson } from "./track-json";
import { checkIntroSheetStep, isIntroSheetStep } from "./intro-sheet";

const lesson = adaptTrackLesson(introTrack[0], "intro worksheet test");
if (!lesson) throw new Error("Lesson 01 must load");
function stepAt(index: number) {
  const step = lesson?.steps[index];
  if (!step) throw new Error(`Missing step ${index + 1}`);
  return step;
}

describe("Lesson 01 worksheet rules", () => {
  it("requires 150 in B4, not Wednesday's label or Thursday's row", () => {
    const step = stepAt(0);
    expect(checkIntroSheetStep(step, { B4: "150" }, "B4").status).toBe("correct");
    expect(checkIntroSheetStep(step, { A4: "150", B5: "150" }, "B5").status).toBe("incorrect");
  });
  it("requires Paid in invoice INV-102's status cell D3", () => {
    const step = stepAt(1);
    expect(checkIntroSheetStep(step, { D3: "Paid" }, "D3").status).toBe("correct");
    expect(checkIntroSheetStep(step, { D2: "Paid", D3: "Open" }, "D2").status).toBe("incorrect");
  });
  it("requires exactly Gadget's B3:D3 selection", () => {
    const step = stepAt(2);
    expect(checkIntroSheetStep(step, {}, "B3:D3").status).toBe("correct");
    for (const range of ["B3", "B2:D2", "A3:D3"]) expect(checkIntroSheetStep(step, {}, range).status).toBe("incorrect");
  });
  it("requires Total in the next empty row A9", () => {
    const step = stepAt(3);
    expect(checkIntroSheetStep(step, { A9: "Total" }, "A9").status).toBe("correct");
    expect(checkIntroSheetStep(step, { A8: "Total", B9: "Total" }, "B9").status).toBe("incorrect");
  });
  it("requires Paper's price 6 in B3 and preserves Item in A1", () => {
    const step = stepAt(4);
    expect(checkIntroSheetStep(step, { B3: "6", A1: "Item" }, "B3").status).toBe("correct");
    expect(checkIntroSheetStep(step, { B3: "5", A1: "Item" }, "B3").status).toBe("incorrect");
    expect(checkIntroSheetStep(step, { B3: "6", A1: "6" }, "B3").status).toBe("incorrect");
  });
  it("leaves the worksheet adapter disabled for every other lesson", () => {
    expect(isIntroSheetStep("L001", stepAt(0))).toBe(true);
    expect(isIntroSheetStep("L013", stepAt(0))).toBe(false);
  });
});