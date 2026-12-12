import { Workbook, formatValue, type CellMap } from "./formula";
import type { LessonContentStep } from "./lesson-schema";
import type { LessonCheckResult } from "./lesson-validation";

// Intro tasks use worksheet state, not the ribbon-command simulator.
export function isIntroSheetStep(lessonId: string, step: LessonContentStep) {
  return lessonId === "L001" && step.type === "menu_action" && step.surface === "sheet" &&
    step.validation.mode === "state" && ["value", "selection"].includes(step.validation.expect.type);
}

export function checkIntroSheetStep(step: LessonContentStep, cells: CellMap, range: string): LessonCheckResult {
  if (step.validation.mode !== "state") {
    return { status: "error", feedbackKey: "unsupported-step", message: "This task needs worksheet state validation." };
  }
  const expected = step.validation.expect;
  let message: string | undefined;
  if (expected.type === "selection") {
    if (range !== expected.range) message = `Selected ${range}. Select ${String(expected.range)} instead.`;
  } else if (expected.cells && typeof expected.cells === "object" && !Array.isArray(expected.cells)) {
    const workbook = new Workbook(cells);
    for (const [address, value] of Object.entries(expected.cells)) {
      const actual = workbook.get(address);
      const matches = typeof value === "number" ? actual === value
        : String(actual ?? "").trim().toLowerCase() === String(value ?? "").trim().toLowerCase();
      if (!matches) {
        message = `${address} shows ${formatValue(actual) || "blank"}. Enter ${String(value)} in ${address} and press Enter.`;
        break;
      }
    }
  } else {
    return { status: "error", feedbackKey: "unsupported-step", message: "This task has no expected worksheet values." };
  }
  return message ? { status: "incorrect", feedbackKey: "worksheet-mismatch", message }
    : { status: "correct", feedbackKey: "correct", message: step.explanation };
}