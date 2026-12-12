import { describe, expect, it } from "vitest";
import {
  addSheet,
  checkWorksheetOperation,
  initialOperationState,
  isWorksheetOperation,
  renameSheet,
} from "./worksheet-operations";
import { loadContentLesson } from "./lesson-content";

describe("Worksheets lesson operations", () => {
  it("opens Mar, renames Costs, adds Summary, renames both months and rejects slashes", async () => {
    const { lesson } = await loadContentLesson("L013");
    if (!lesson) throw new Error("L013 missing");
    const [s1, s2, s3, s4, s5] = lesson.steps;
    if (!s1 || !s2 || !s3 || !s4 || !s5) throw new Error("Missing tasks");
    expect(checkWorksheetOperation(s1, initialOperationState(s1)).status).toBe("incorrect");
    expect(
      checkWorksheetOperation(s1, { ...initialOperationState(s1), active: "Mar" }).status,
    ).toBe("correct");
    expect(
      checkWorksheetOperation(
        s2,
        renameSheet({ ...initialOperationState(s2), active: "Sheet2" }, "Costs"),
      ).status,
    ).toBe("correct");
    expect(
      checkWorksheetOperation(s3, renameSheet(addSheet(initialOperationState(s3)), "Summary"))
        .status,
    ).toBe("correct");
    let state = renameSheet(initialOperationState(s4), "January");
    state = renameSheet({ ...state, active: "Sheet2" }, "February");
    expect(checkWorksheetOperation(s4, state).status).toBe("correct");
    expect(() => renameSheet(addSheet(initialOperationState(s5)), "Costs/Income")).toThrow();
    expect(
      checkWorksheetOperation(s5, renameSheet(addSheet(initialOperationState(s5)), "Costs-Income"))
        .status,
    ).toBe("correct");
    expect(isWorksheetOperation("L001", s1)).toBe(false);
  });
});

import { pasteSpecial } from "./worksheet-operations";
it("pastes values, transposes, copies only formats, multiplies and skips blanks in L016", async () => {
  const { lesson } = await loadContentLesson("L016");
  if (!lesson) throw new Error("L016 missing");
  const operations = [
    ["D2:D4", "F2", "values"],
    ["A2:A5", "C1", "transpose"],
    ["B1", "D1", "formats"],
    ["D1", "B2:B5", "multiply"],
    ["D2:D5", "B2", "skip_blanks"],
  ];
  for (const [i, step] of lesson.steps.entries()) {
    const o = operations[i];
    if (!o) throw new Error("Missing operation");
    let state = initialOperationState(step);
    if (i === 3) state.sheets[state.active] = { ...state.sheets[state.active], D1: "1.1" };
    expect(checkWorksheetOperation(step, state).status).toBe("incorrect");
    expect(
      checkWorksheetOperation(step, pasteSpecial(state, o[0] ?? "", o[1] ?? "", o[2] ?? "")).status,
    ).toBe("correct");
  }
});
import { fillSeries, autoFill } from "./worksheet-operations";
it("fills L017 steps 3–5 and leaves shortcut steps outside the operation adapter", async () => {
  const { lesson } = await loadContentLesson("L017");
  if (!lesson) throw new Error("Missing L017");
  expect(
    isWorksheetOperation("L017", lesson.steps[0] as NonNullable<(typeof lesson.steps)[0]>),
  ).toBe(false);
  for (const [i, step] of lesson.steps.entries()) {
    if (i < 2) continue;
    let state = initialOperationState(step);
    state =
      i === 2
        ? fillSeries(state, "A2:A3", "A2:A9")
        : i === 3
          ? autoFill({ ...state, selection: "D2" })
          : fillSeries(state, "A2", "A2:A6");
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
  }
});
import { defineName, namesFromHeadings } from "./worksheet-operations";
it("defines VAT, Sales and three heading names in L019 without changing formula steps", async () => {
  const { lesson } = await loadContentLesson("L019");
  if (!lesson) throw new Error("Missing L019");
  for (const [i, step] of lesson.steps.entries()) {
    if (step.type !== "menu_action") {
      expect(isWorksheetOperation("L019", step)).toBe(false);
      continue;
    }
    const state = initialOperationState(step);
    const next =
      i === 0
        ? defineName(state, "VAT", "H1")
        : i === 2
          ? defineName(state, "Sales", "B2:B7")
          : namesFromHeadings(state, "B1:D5");
    expect(checkWorksheetOperation(step, next).status).toBe("correct");
  }
  expect(() =>
    defineName({ sheets: {}, active: "", names: {}, selection: "A1", metadata: {} }, "B2"),
  ).toThrow();
});
import { autoSum } from "./worksheet-operations";
it("inserts AVERAGE in B8 and COUNT in B7 through AutoSum, not hardcoded values", async () => {
  for (const [id, fn, index] of [
    ["L025", "AVERAGE", 3],
    ["L029", "COUNT", 1],
  ] as const) {
    const { lesson } = await loadContentLesson(id);
    const step = lesson?.steps[index];
    if (!step) throw new Error("Missing AutoSum task");
    const state = initialOperationState(step);
    expect(checkWorksheetOperation(step, autoSum(state, "SUM")).status).toBe("incorrect");
    expect(checkWorksheetOperation(step, autoSum(state, fn)).status).toBe("correct");
  }
});
import { splitColumns, flashFill } from "./worksheet-operations";
it("splits text and infers Flash Fill from examples while retaining leading zeros in L071", async () => {
  const { lesson } = await loadContentLesson("L071");
  if (!lesson) throw new Error("Missing L071");
  for (const [i, step] of lesson.steps.entries()) {
    let state = initialOperationState(step);
    if (i === 2 || i === 3) {
      state.sheets[state.active] = {
        ...state.sheets[state.active],
        B2: i === 2 ? "A. Okafor" : "aokafor",
      };
      state = flashFill(state, "A2:A4", "B2");
    } else state = splitColumns(state, "A2:A4", i === 0 ? "," : "-", i === 4);
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
    if (i === 4) expect(state.sheets[state.active]?.["B2"]).toBe("00123");
  }
});
import { buildPivot, type PivotConfig } from "./worksheet-operations";
it("calculates all five L089 PivotTables from their selected fields and source rows", async () => {
  const { lesson } = await loadContentLesson("L089");
  if (!lesson) throw new Error("Missing L089");
  for (const step of lesson.steps) {
    if (step.validation.mode !== "state") throw new Error("Wrong mode");
    const state = initialOperationState(step),
      config = step.validation.expect["pivot"] as PivotConfig;
    expect(checkWorksheetOperation(step, state).status).toBe("incorrect");
    expect(checkWorksheetOperation(step, buildPivot(state, config, "E1")).status).toBe("correct");
    expect(
      checkWorksheetOperation(
        step,
        buildPivot(
          state,
          { ...config, values: config.values.map((v) => ({ ...v, aggregation: "count" })) },
          "E1",
        ),
      ).status,
    ).toBe("incorrect");
  }
});
it("calculates L090 columns, filters, counts, averages and refreshed source data", async () => {
  const { lesson } = await loadContentLesson("L090");
  if (!lesson) throw new Error("Missing L090");
  for (const [i, step] of lesson.steps.entries()) {
    if (step.validation.mode !== "state") throw new Error("Wrong mode");
    let state = initialOperationState(step);
    const config = step.validation.expect["pivot"] as PivotConfig;
    if (i === 4) {
      const stale = buildPivot(state, config, "E1");
      state = {
        ...stale,
        sheets: { ...stale.sheets, [stale.active]: { ...stale.sheets[stale.active], C3: "180" } },
      };
      expect(checkWorksheetOperation(step, state).status).toBe("incorrect");
    }
    expect(checkWorksheetOperation(step, buildPivot(state, config, "E1")).status).toBe("correct");
    expect(checkWorksheetOperation(step, buildPivot(state, config, "F1")).status).toBe("incorrect");
  }
});
import { removeDuplicates } from "./worksheet-operations";
it("removes duplicate records and blank rows using the selected matching columns in L094", async () => {
  const { lesson } = await loadContentLesson("L094");
  if (!lesson) throw new Error("Missing L094");
  const ranges = ["A1:A8", "A1:B7", "A1:C6", "A1:B7", "A1:A7"];
  for (const [i, step] of lesson.steps.entries()) {
    const state = initialOperationState(step);
    expect(checkWorksheetOperation(step, state).status).toBe("incorrect");
    expect(
      checkWorksheetOperation(
        step,
        removeDuplicates(
          state,
          ranges[i] ?? "",
          i === 1 ? ["A", "B"] : ["A"],
          true,
          i === 4,
          i === 3,
        ),
      ).status,
    ).toBe("correct");
  }
});
import { applyFormatRule, type FormatRule } from "./worksheet-operations";
it("computes all five L095 highlights and excludes a sale exactly equal to 100", async () => {
  const { lesson } = await loadContentLesson("L095");
  if (!lesson) throw new Error("Missing L095");
  for (const [i, step] of lesson.steps.entries()) {
    if (step.validation.mode !== "state") throw new Error("Wrong mode");
    const rule = (step.validation.expect["rules"] as FormatRule[])[0];
    if (!rule) throw new Error("Missing rule");
    const state = applyFormatRule(initialOperationState(step), rule);
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
    if (i === 0) {
      expect(state.metadata["highlight"]).toEqual(["B2", "B5", "B8"]);
      expect(state.metadata["highlight"]).not.toContain("B4");
    }
    expect(
      checkWorksheetOperation(
        step,
        applyFormatRule(initialOperationState(step), { ...rule, format: { fill: "green" } }),
      ).status,
    ).toBe("incorrect");
  }
});
import { evaluationSteps } from "./worksheet-operations";
it("checks Show Formulas and actual selections in L097 and evaluates the failing lookup inputs", async () => {
  const { lesson } = await loadContentLesson("L097");
  if (!lesson) throw new Error("Missing L097");
  for (const [i, step] of lesson.steps.entries()) {
    if (step.type !== "menu_action") {
      expect(isWorksheetOperation("L097", step)).toBe(false);
      continue;
    }
    let state = initialOperationState(step);
    state = {
      ...state,
      selection: i === 1 ? "D4" : i === 2 ? "B2" : "D6",
      metadata: { ...state.metadata, view: { show_formulas: true } },
    };
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
    if (i === 2) {
      const trace = evaluationSteps(initialOperationState(step), "E2");
      expect(trace.find((t) => t.cell === "B2")?.value).toBe("P-9");
      expect(trace.at(-1)?.value).toBe("#N/A");
    } else
      expect(checkWorksheetOperation(step, { ...state, metadata: {} }).status).toBe("incorrect");
  }
});
import { traceCells } from "./worksheet-operations";
it("computes L098 arrows, preserves a text amount and checks the selected diagnosis cell", async () => {
  const { lesson } = await loadContentLesson("L098");
  if (!lesson) throw new Error("Missing L098");
  for (const [i, step] of lesson.steps.entries()) {
    let state = traceCells(
      initialOperationState(step),
      i === 1 || i === 4 ? "dependents" : "precedents",
    );
    if (i === 2) {
      expect(state.sheets[state.active]?.["B4"]).toBe("'40");
      state = { ...state, selection: "B4" };
    }
    if (i === 3) state = { ...state, metadata: { ...state.metadata, traces: [], edges: [] } };
    if (i === 4) {
      expect(state.metadata["edges"]).not.toContainEqual({ from: "H1", to: "C4" });
      state = { ...state, selection: "C4" };
    }
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
  }
});
import { setValidationRule, validatedEdit, type ValidationRule } from "./worksheet-operations";
it("configures and enforces each L107 rule, including Stop alerts, dates and unique order IDs", async () => {
  const { lesson } = await loadContentLesson("L107");
  if (!lesson) throw new Error("Missing L107");
  const invalid = ["1.5", "Unknown", "-1", "2027-01-01", "1001"],
    valid = ["100", "Overdue", "0", "2026-12-31", "1003"];
  for (const [i, step] of lesson.steps.entries()) {
    if (step.validation.mode !== "state") throw new Error("Wrong mode");
    const rule = (step.validation.expect["validation"] as ValidationRule[])[0];
    if (!rule) throw new Error("Missing rule");
    const state = setValidationRule(initialOperationState(step), rule),
      cell = i === 1 ? "C4" : i === 4 ? "A4" : "B4";
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
    expect(() =>
      validatedEdit(state, { ...state.sheets[state.active], [cell]: invalid[i] ?? "" }),
    ).toThrow("refused");
    expect(() =>
      validatedEdit(state, { ...state.sheets[state.active], [cell]: valid[i] ?? "" }),
    ).not.toThrow();
    expect(
      checkWorksheetOperation(
        step,
        setValidationRule(initialOperationState(step), { ...rule, error_style: "warning" }),
      ).status,
    ).toBe("incorrect");
  }
});

describe.each([
  ["L013", [0, 1, 2, 3, 4]],
  ["L016", [0, 1, 2, 3, 4]],
  ["L017", [2, 3, 4]],
  ["L019", [0, 2, 4]],
  ["L025", [3]],
  ["L029", [1]],
  ["L071", [0, 1, 2, 3, 4]],
  ["L089", [0, 1, 2, 3, 4]],
  ["L090", [0, 1, 2, 3, 4]],
  ["L094", [0, 1, 2, 3, 4]],
  ["L095", [0, 1, 2, 3, 4]],
  ["L097", [1, 2, 4]],
  ["L098", [0, 1, 2, 3, 4]],
  ["L107", [0, 1, 2, 3, 4]],
] as const)("%s exact task checks", (id, indices) => {
  it.each(indices)("checks step index %i against actual operation output", async (i) => {
    const { lesson } = await loadContentLesson(id),
      step = lesson?.steps[i];
    if (!step || step.validation.mode !== "state") throw new Error("Missing requested task");
    let state = initialOperationState(step);
    expect(checkWorksheetOperation(step, state).status).toBe("incorrect");
    if (id === "L013") {
      if (i === 0) state = { ...state, active: "Mar" };
      if (i === 1) state = renameSheet({ ...state, active: "Sheet2" }, "Costs");
      if (i === 2) state = renameSheet(addSheet(state), "Summary");
      if (i === 3) {
        state = renameSheet(state, "January");
        state = renameSheet({ ...state, active: "Sheet2" }, "February");
      }
      if (i === 4) state = renameSheet(addSheet(state), "Costs Income");
    } else if (id === "L016") {
      const options = [
        ["D2:D4", "F2", "values"],
        ["A2:A5", "C1", "transpose"],
        ["B1", "D1", "formats"],
        ["D1", "B2:B5", "multiply"],
        ["D2:D5", "B2", "skip_blanks"],
      ];
      const o = options[i];
      if (!o) throw new Error("Missing paste fixture");
      if (i === 3) state.sheets[state.active] = { ...state.sheets[state.active], D1: "1.1" };
      state = pasteSpecial(state, o[0], o[1], o[2]);
    } else if (id === "L017")
      state =
        i === 2
          ? fillSeries(state, "A2:A3", "A2:A9")
          : i === 3
            ? autoFill(state)
            : fillSeries(state, "A2", "A2:A6");
    else if (id === "L019")
      state =
        i === 0
          ? defineName(state, "VAT", "H1")
          : i === 2
            ? defineName(state, "Sales", "B2:B7")
            : namesFromHeadings(state, "B1:D5");
    else if (id === "L025" || id === "L029")
      state = autoSum(state, id === "L025" ? "AVERAGE" : "COUNT");
    else if (id === "L071") {
      if (i === 2 || i === 3) {
        state.sheets[state.active] = {
          ...state.sheets[state.active],
          B2: i === 2 ? "A. Okafor" : "aokafor",
        };
        state = flashFill(state, "A2:A4", "B2");
      } else state = splitColumns(state, "A2:A4", i === 0 ? "," : "-", i === 4);
    } else if (id === "L089" || id === "L090") {
      if (id === "L090" && i === 4)
        state.sheets[state.active] = { ...state.sheets[state.active], C3: "180" };
      state = buildPivot(state, step.validation.expect["pivot"] as PivotConfig, "E1");
    } else if (id === "L094")
      state = removeDuplicates(
        state,
        ["A1:A8", "A1:B7", "A1:C6", "A1:B7", "A1:A7"][i] ?? "",
        i === 1 ? ["A", "B"] : ["A"],
        true,
        i === 4,
        i === 3,
      );
    else if (id === "L095")
      state = applyFormatRule(state, (step.validation.expect["rules"] as FormatRule[])[0]);
    else if (id === "L097")
      state = {
        ...state,
        selection: i === 1 ? "D4" : i === 2 ? "B2" : "D6",
        metadata: { ...state.metadata, view: { show_formulas: true } },
      };
    else if (id === "L098") {
      state = traceCells(state, i === 1 || i === 4 ? "dependents" : "precedents");
      if (i === 2) state = { ...state, selection: "B4" };
      if (i === 3) state = { ...state, metadata: { ...state.metadata, traces: [], edges: [] } };
      if (i === 4) state = { ...state, selection: "C4" };
    } else if (id === "L107")
      state = setValidationRule(
        state,
        (step.validation.expect["validation"] as ValidationRule[])[0],
      );
    expect(checkWorksheetOperation(step, state).status).toBe("correct");
  });
});
