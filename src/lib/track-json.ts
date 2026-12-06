import { lessonSchema, type LessonContent } from "./lesson-schema";
import { indexToCol, parseRef } from "./formula";

/** Preserve exported state requirements when the canonical expectation is absent. */
function stateExpectation(validation: Record<string, unknown>) {
  if (validation.expect != null) return validation.expect;
  if (validation.expected != null) return validation.expected;
  const fields = Object.fromEntries(Object.entries(validation)
    .filter(([key, value]) => key.startsWith("expected_") && value != null)
    .map(([key, value]) => [key.slice("expected_".length), value]));
  const cells = validation.accepted_values;
  if (cells && typeof cells === "object" && !Array.isArray(cells) && Object.keys(cells).length > 0) {
    return { ...fields, type: "cells", cells };
  }
  if (fields.rules != null) return { ...fields, type: "conditional_formatting" };
  if (fields.traces != null) return { ...fields, type: "traces" };
  // Unknown expected_* metadata is kept too (e.g. pivot/results or view/selection).
  // Do not invent an empty expectation that could conceal malformed content.
  return Object.keys(fields).length > 0 ? { ...fields, type: "state" } : undefined;
}

/** Normalize exported track aliases without weakening the content schema. */
export function adaptTrackLesson(raw: unknown, file: string): LessonContent | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  // Checkpoints are not numbered catalog lessons; retain the source untouched.
  if (item.kind === "checkpoint") return null;
  const steps = Array.isArray(item.steps) ? item.steps.map((rawStep) => {
    const step = rawStep as Record<string, unknown>;
    const validation = step.validation as Record<string, unknown>;
    const expected = validation.expected as Record<string, unknown> | undefined;
    const options = validation.options as Array<{ id: string; text: string }> | undefined;
    const hints = Array.isArray(step.hints) ? step.hints : [];
    const acceptedSequences = validation.accepted_sequences ?? (validation.accepted_chords != null
      ? { windows: validation.accepted_chords, mac: validation.accepted_chords }
      : undefined);
    const fillTest = validation.fill_test as Record<string, unknown> | null | undefined;
    const normalizedFillTest = (() => {
      if (!fillTest || typeof fillTest !== "object") return undefined;
      const from = typeof fillTest.from === "string" ? fillTest.from : undefined;
      const to = typeof fillTest.to === "string" ? fillTest.to : undefined;
      const range = typeof fillTest.range === "string" ? fillTest.range : from && to ? `${from}:${to}` : undefined;
      if (!range) return undefined;
      const [startRef, endRef] = range.split(":");
      const start = startRef ? parseRef(startRef) : null;
      const end = endRef ? parseRef(endRef) : null;
      if (!start || !end) return undefined;
      // The fill grader only walks a single axis; a 2D block fill has no
      // single-axis equivalent, so drop it and let accepted_values grade.
      if (start.row !== end.row && start.col !== end.col) return undefined;
      const direction = fillTest.direction === "right" || (fillTest.direction === "both" && start.row === end.row) ? "right" : "down";
      return { range, direction };
    })();
    return {
      ...step,
      hints: [hints[0] ?? "", hints[1] ?? "", hints[2] ?? ""],
      validation: {
        ...validation,
        fill_test: normalizedFillTest,
        ...(validation.mode === "mcq" && options ? {
          choices: options.map((option) => ({ id: option.id, label: option.text })),
          accepted_choice: validation.correct_option_id,
        } : {}),
        ...(step.type === "shortcut" && acceptedSequences ? {
          mode: "shortcut", start_cell: validation.start_cell ?? "A1",
          target: validation.target ?? expected?.cell ?? expected?.range ?? (Array.isArray(step.target_cells) ? step.target_cells[0] : undefined) ?? "A1",
          accepted_sequences: acceptedSequences,
        } : {}),
        ...(validation.mode === "state" && step.type !== "shortcut" ? { expect: stateExpectation(validation) } : {}),
      },
    };
  }) : item.steps;
  const examples = Array.isArray(item.examples) ? item.examples.map((rawExample) => {
    const example = rawExample as Record<string, unknown>;
    const cells = example.cells && typeof example.cells === "object" ? example.cells as Record<string, unknown> : null;
    const addresses = cells ? Object.keys(cells).map(parseRef).filter((ref) => ref !== null) : [];
    const rows = Math.max(1, ...addresses.map((ref) => ref.row + 1));
    const cols = Math.max(1, ...addresses.map((ref) => ref.col + 1));
    const data = cells ? Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => cells[`${indexToCol(col)}${row + 1}`] ?? null)) : example.data;
    return { ...example, data: typeof data === "string" ? [[data]] : data };
  }).slice(0, 3) : item.examples;
  const parsed = lessonSchema.safeParse({
    ...item,
    track: typeof item.track === "string" ? item.track.slice(0, 2) : item.track,
    syntax: item.syntax ?? "—",
    examples,
    steps,
  });
  if (parsed.success) return parsed.data;
  console.error(`[lessons] ${file}: ${parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")}`);
  return null;
}