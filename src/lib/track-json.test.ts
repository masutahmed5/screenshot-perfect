import { describe, expect, it, vi } from "vitest";
import { adaptTrackLesson } from "./track-json";
import { lessonSchema } from "./lesson-schema";

const files = import.meta.glob("../../content/lessons/track-*.json", { eager: true, import: "default" }) as Record<string, Array<Record<string, unknown>>>;
const sources = Object.entries(files).flatMap(([file, items]) => items.map((item) => ({ file, item })));

function source(id: string) {
  const found = sources.find(({ item }) => item.id === id);
  if (!found) throw new Error(`Missing lesson ${id}`);
  return found;
}

function withValidation(id: string, validation: Record<string, unknown>) {
  const { file, item } = source(id);
  const steps = item.steps as Array<Record<string, unknown>>;
  const first = steps[0];
  if (!first) throw new Error(`Missing step for ${id}`);
  return adaptTrackLesson({ ...item, steps: [{ ...first, validation }] }, file);
}

describe("non-destructive track aliases", () => {
  it("loads all nine numbered Module 07 lessons, keeping the checkpoint outside the catalog", () => {
    const module = sources.filter(({ item }) => String(item.track).startsWith("07"));
    const loaded = module.map(({ item, file }) => adaptTrackLesson(item, file)).filter((item) => item !== null);
    expect(loaded.map((lesson) => lesson.id)).toEqual(Array.from({ length: 9 }, (_, index) => `L${String(index + 92).padStart(3, "0")}`));
    expect(module.find(({ item }) => item.kind === "checkpoint")).toBeDefined();
    for (const { item, file } of module.filter(({ item }) => item.kind === "checkpoint")) {
      expect(adaptTrackLesson(item, file)).toBeNull();
    }
  });

  it("retains every numbered lesson across all eight modules", () => {
    const counts: Record<string, number> = {};
    for (const { item, file } of sources) {
      const lesson = adaptTrackLesson(item, file);
      if (item.kind === "checkpoint") continue;
      expect(lesson, String(item.id)).not.toBeNull();
      if (lesson) counts[lesson.track] = (counts[lesson.track] ?? 0) + 1;
    }
    expect(counts).toEqual({ "01": 13, "02": 10, "03": 12, "04": 7, "05": 16, "06": 19, "07": 9, "08": 12 });
  });

  it("preserves every already-canonical validation without changing the source", () => {
    for (const { item, file } of sources) {
      if (item.kind === "checkpoint") continue;
      const before = structuredClone(item);
      const steps = item.steps as Array<Record<string, unknown>>;
      const lesson = adaptTrackLesson(item, file);
      if (!lesson) throw new Error(`Lesson rejected: ${item.id}`);
      steps.forEach((step, index) => {
        const parsed = lessonSchema.safeParse({ ...lesson, steps: [step] });
        const normalized = lesson.steps[index];
        if (parsed.success) expect(normalized?.validation).toEqual(parsed.data.steps[0]?.validation);
      });
      expect(item).toEqual(before);
    }
  });

  it("maps shared accepted chords to both platforms without overriding canonical platform sequences", () => {
    const { item, file } = source("L097");
    const shortcut = adaptTrackLesson(item, file)?.steps[0]?.validation;
    expect(shortcut).toMatchObject({ mode: "shortcut", accepted_sequences: { windows: [["Ctrl+`"]], mac: [["Ctrl+`"]] } });
    const sequences = { windows: [["Ctrl+A"]], mac: [["Meta+A"]] };
    const canonical = withValidation("L097", { mode: "shortcut", start_cell: "B2", target: "B2", accepted_sequences: sequences, accepted_chords: [["Ctrl+`"]] });
    expect(canonical?.steps[0]?.validation).toEqual({ mode: "shortcut", start_cell: "B2", target: "B2", accepted_sequences: sequences });
  });

  it("uses supplied cell outcomes for menu actions", () => {
    const { item, file } = source("L094");
    const lesson = adaptTrackLesson(item, file);
    const step = (item.steps as Array<Record<string, unknown>>)[0];
    if (!step) throw new Error("Missing menu action");
    const validation = step.validation as Record<string, unknown>;
    expect(lesson?.steps[0]?.validation).toEqual({ mode: "state", expect: { type: "cells", cells: validation.accepted_values } });
  });

  it("retains rules, highlights, traces, view, selection, pivot configuration and results", () => {
    for (const id of ["L095", "L097", "L098", "L089", "L090"]) {
      const { item, file } = source(id);
      const lesson = adaptTrackLesson(item, file);
      const steps = item.steps as Array<Record<string, unknown>>;
      steps.forEach((step, index) => {
        if (step.type !== "menu_action") return;
        const validation = step.validation as Record<string, unknown>;
        const normalized = lesson?.steps[index]?.validation;
        if (!normalized || normalized.mode !== "state") throw new Error(`Missing state: ${id}`);
        for (const [key, value] of Object.entries(validation)) {
          if (key.startsWith("expected_")) expect(normalized.expect[key.slice(9)]).toEqual(value);
        }
        const cells = validation.accepted_values as Record<string, unknown> | undefined;
        expect(normalized.expect.type).toBe(cells && Object.keys(cells).length > 0 ? "cells" : validation.expected_rules ? "conditional_formatting" : validation.expected_traces ? "traces" : "state");
      });
    }
  });

  it("prioritizes canonical expect and expected fields over inferred outcomes", () => {
    const canonical = { type: "custom_command", option: false };
    for (const key of ["expect", "expected"]) {
      const lesson = withValidation("L094", { mode: "state", [key]: canonical, accepted_values: { A2: "wrong fallback" }, expected_rules: [] });
      expect(lesson?.steps[0]?.validation).toEqual({ mode: "state", expect: canonical });
    }
  });

  it("preserves future expected-state metadata without accepting missing or invalid validation", () => {
    const lesson = withValidation("L094", { mode: "state", expected_filter: { column: "A", value: "Amina" } });
    expect(lesson?.steps[0]?.validation).toEqual({ mode: "state", expect: { type: "state", filter: { column: "A", value: "Amina" } } });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(withValidation("L094", { mode: "state", accepted_values: {} })).toBeNull();
      expect(withValidation("L094", { mode: "state", expect: {}, expected_rules: [] })).toBeNull();
      expect(withValidation("L097", { mode: "shortcut", accepted_chords: ["Ctrl+`"] })).toBeNull();
      expect(withValidation("L097", { mode: "shortcut", accepted_sequences: {}, accepted_chords: [["Ctrl+`"]] })).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });
});