import type { LessonContentStep } from "./lesson-schema";
import { Workbook, addr, parseRef, type CellMap } from "./formula";
import { shiftFormula } from "./lesson-validation";
import type { LessonCheckResult } from "./lesson-validation";

export type OperationState = {
  sheets: Record<string, CellMap>;
  active: string;
  names: Record<string, string>;
  selection: string;
  metadata: Record<string, unknown>;
};
const enabledLessons = new Set([
  "L013",
  "L016",
  "L017",
  "L019",
  "L025",
  "L029",
  "L071",
  "L089",
  "L090",
  "L094",
  "L095",
  "L097",
  "L098",
  "L107",
]);
export function isWorksheetOperation(lessonId: string, step: LessonContentStep) {
  return (
    enabledLessons.has(lessonId) && step.type === "menu_action" && step.validation.mode === "state"
  );
}
const rawTracks = import.meta.glob("../../content/lessons/track-*.json", {
  eager: true,
  import: "default",
}) as Record<
  string,
  Array<{
    steps?: Array<{
      id: string;
      validation?: { start_cell?: string };
      workbook: { sheets: Array<{ formats?: Record<string, unknown> }> };
    }>;
  }>
>;
function sourceFormats(step: LessonContentStep) {
  return (
    Object.values(rawTracks)
      .flat()
      .flatMap((l) => l.steps ?? [])
      .find((s) => s.id === step.id)?.workbook.sheets[0]?.formats ?? {}
  );
}
export function initialOperationState(step: LessonContentStep): OperationState {
  return {
    sheets: Object.fromEntries(
      step.workbook.sheets.map((s) => [
        s.name,
        Object.fromEntries(
          Object.entries(s.cells).map(([a, v]) => [
            a,
            v === null
              ? ""
              : typeof v === "object"
                ? "formula" in v
                  ? v.formula
                  : v.date
                : typeof v === "string" && /^\d+$/.test(v)
                  ? `'${v}`
                  : String(v),
          ]),
        ),
      ]),
    ),
    active: step.workbook.sheets[0]?.name ?? "",
    names: { ...step.workbook.named_ranges },
    selection:
      Object.values(rawTracks)
        .flat()
        .flatMap((l) => l.steps ?? [])
        .find((s) => s.id === step.id)?.validation?.start_cell ?? "A1",
    metadata: { formats: sourceFormats(step) },
  };
}
export function renameSheet(state: OperationState, name: string): OperationState {
  if (
    !name.trim() ||
    name.length > 31 ||
    /[:\\/?*\[\]]/.test(name) ||
    Object.keys(state.sheets).some(
      (n) => n !== state.active && n.toLowerCase() === name.toLowerCase(),
    )
  )
    throw new Error("Use a unique sheet name of 1–31 characters without : \\ / ? * [ ].");
  return {
    ...state,
    active: name,
    sheets: Object.fromEntries(
      Object.entries(state.sheets).map(([n, c]) => [n === state.active ? name : n, c]),
    ),
  };
}
export function addSheet(state: OperationState): OperationState {
  let index = Object.keys(state.sheets).length + 1;
  while (state.sheets[`Sheet${index}`]) index++;
  const name = `Sheet${index}`;
  return { ...state, active: name, sheets: { ...state.sheets, [name]: {} } };
}
export function checkWorksheetOperation(
  step: LessonContentStep,
  state: OperationState,
): LessonCheckResult {
  if (step.validation.mode !== "state")
    return {
      status: "error",
      feedbackKey: "unsupported-step",
      message: "This is not a worksheet operation.",
    };
  const expected = step.validation.expect;
  const names = Object.keys(state.sheets);
  let correct = matchOperationExpected(expected, state, step);
  if (expected.type === "sheets") {
    correct =
      (!Array.isArray(expected.names) ||
        JSON.stringify(names) === JSON.stringify(expected.names)) &&
      (!Array.isArray(expected.contains) ||
        expected.contains.every((n) => names.includes(String(n)))) &&
      (typeof expected.active !== "string" || state.active === expected.active) &&
      (typeof expected.pattern !== "string" ||
        (names.length > step.workbook.sheets.length &&
          names.some((n) => new RegExp(`^${expected.pattern}$`).test(n))));
  }
  return correct
    ? { status: "correct", feedbackKey: "correct", message: step.explanation }
    : {
        status: "incorrect",
        feedbackKey: "worksheet-state",
        message:
          "The workbook does not match the task yet. Check your sheet, selection and applied settings, then try again.",
      };
}

export function rangeAddresses(range: string): string[] {
  const [a, b] = range.toUpperCase().replace(/\$/g, "").split(":");
  const start = parseRef(a ?? "");
  const end = parseRef(b ?? a ?? "");
  if (
    !start ||
    !end ||
    start.row < 0 ||
    end.row < 0 ||
    Math.abs(end.row - start.row) > 500 ||
    Math.abs(end.col - start.col) > 100
  )
    throw new Error("Enter a valid cell or range, such as B2:B5.");
  const addresses: string[] = [];
  for (let r = Math.min(start.row, end.row); r <= Math.max(start.row, end.row); r++)
    for (let c = Math.min(start.col, end.col); c <= Math.max(start.col, end.col); c++)
      addresses.push(addr(c, r));
  return addresses;
}
function same(left: unknown, right: unknown): boolean {
  if (typeof left === "number" && typeof right === "number") return Math.abs(left - right) < 1e-8;
  if (typeof left === "string" && typeof right === "string")
    return left.toLowerCase() === right.toLowerCase();
  if (left && right && typeof left === "object" && typeof right === "object") {
    const entries = Object.entries(left);
    return (
      entries.length === Object.keys(right).length &&
      entries.every(([k, v]) => same(v, (right as Record<string, unknown>)[k]))
    );
  }
  return left === right;
}
export function matchOperationExpected(
  e: Record<string, unknown>,
  state: OperationState,
  step: LessonContentStep,
): boolean {
  const cells = state.sheets[state.active] ?? {};
  if (
    e.pivot &&
    (state.metadata["destination"] !== initialOperationState(step).selection ||
      !same(e.pivot, state.metadata["pivot"]) ||
      !same(e.results, state.metadata["results"]))
  )
    return false;
  if (e.validation && !same(e.validation, state.metadata["validation"])) return false;
  if (e.type === "state" && e.validation) return true;
  if (e.traces && (!same(e.traces, state.metadata["traces"]) || !state.metadata["traceUsed"]))
    return false;
  if (e.type === "traces")
    return !!e.traces && (!e.selection || same(e.selection, rangeAddresses(state.selection)));
  if (e.view && !same(e.view, state.metadata["view"])) return false;
  if (e.selection && !same(e.selection, rangeAddresses(state.selection))) return false;
  if (e.type === "state" && (e.view || e.selection)) return true;
  if (
    e.rules &&
    (!same(e.rules, state.metadata["rules"]) || !same(e.highlight, state.metadata["highlight"]))
  )
    return false;
  if (e.type === "conditional_formatting") return !!e.rules;
  if (e.type === "state" && e.pivot) return true;
  if (e.type === "formulas" && Array.isArray(e.cells))
    return e.cells.every((a) => cells[String(a)]?.startsWith("="));
  if (e.type === "names" && e.names && typeof e.names === "object")
    return Object.entries(e.names).every(([n, r]) => state.names[n] === r);
  if (e.type === "all" && Array.isArray(e.of))
    return e.of.every((x) => matchOperationExpected(x as Record<string, unknown>, state, step));
  if (
    ["constants", "value", "cells"].includes(String(e.type)) &&
    e.cells &&
    typeof e.cells === "object"
  )
    return Object.entries(e.cells).every(
      ([a, v]) =>
        same(
          typeof v === "string" && !cells[a]?.startsWith("=")
            ? (cells[a] ?? "").replace(/^'/, "")
            : new Workbook(cells).get(a),
          v,
        ) &&
        (e.type !== "constants" || !cells[a]?.startsWith("=")),
    );
  if (e.type === "format" && e.cells && typeof e.cells === "object") {
    const formats = state.metadata["formats"] as Record<string, unknown>;
    return Object.entries(e.cells).every(([a, v]) => same(formats[a], v));
  }
  return false;
}
export function pasteSpecial(
  state: OperationState,
  source: string,
  target: string,
  mode: string,
): OperationState {
  const cells = { ...state.sheets[state.active] };
  const wb = new Workbook(cells);
  const from = rangeAddresses(source),
    to = rangeAddresses(target);
  const origin = parseRef(to[0] ?? "");
  const first = parseRef(from[0] ?? "");
  if (!origin || !first) throw new Error("Choose source and destination cells.");
  const formats = { ...(state.metadata["formats"] as Record<string, unknown>) };
  for (const [i, a] of from.entries()) {
    const pos = parseRef(a);
    if (!pos) continue;
    const dest = addr(
      origin.col + (mode === "transpose" ? pos.row - first.row : pos.col - first.col),
      origin.row + (mode === "transpose" ? pos.col - first.col : pos.row - first.row),
    );
    if (mode === "multiply") {
      for (const d of to) cells[d] = String(Number(wb.get(d)) * Number(wb.get(a)));
      break;
    }
    if (mode === "formats") {
      if (formats[a]) formats[dest] = structuredClone(formats[a]);
      continue;
    }
    if (mode === "skip_blanks" && !cells[a]) continue;
    cells[dest] = String(wb.get(a) ?? "");
  }
  return {
    ...state,
    sheets: { ...state.sheets, [state.active]: cells },
    metadata: { ...state.metadata, formats },
  };
}

export function fillSeries(
  state: OperationState,
  source: string,
  target: string,
  series = true,
): OperationState {
  const cells = { ...state.sheets[state.active] };
  const from = rangeAddresses(source),
    to = rangeAddresses(target);
  const first = parseRef(from[0] ?? "");
  if (!first) throw new Error("Select the starting cells.");
  const seed = cells[from[0] ?? ""] ?? "";
  const second = cells[from[1] ?? ""];
  const increment = second === undefined ? 1 : Number(second) - Number(seed);
  for (const [i, a] of to.entries()) {
    const pos = parseRef(a);
    if (!pos) continue;
    cells[a] = seed.startsWith("=")
      ? shiftFormula(seed, pos.col - first.col, pos.row - first.row)
      : series && seed !== "" && Number.isFinite(Number(seed))
        ? String(Number(seed) + increment * i)
        : seed;
  }
  return { ...state, sheets: { ...state.sheets, [state.active]: cells } };
}
export function autoFill(state: OperationState): OperationState {
  const first = parseRef(state.selection.split(":")[0] ?? "");
  if (!first || first.col < 1) throw new Error("Select a formula beside a filled column.");
  const cells = state.sheets[state.active] ?? {};
  let row = first.row;
  while (cells[addr(first.col - 1, row + 1)] && row < 499) row++;
  return fillSeries(
    state,
    addr(first.col, first.row),
    `${addr(first.col, first.row)}:${addr(first.col, row)}`,
    false,
  );
}

export function defineName(
  state: OperationState,
  name: string,
  range = state.selection,
): OperationState {
  if (!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) || parseRef(name) || /^[RC]$/i.test(name))
    throw new Error("Start a name with a letter or underscore, without spaces or cell addresses.");
  rangeAddresses(range);
  return { ...state, names: { ...state.names, [name]: range.toUpperCase().replace(/\$/g, "") } };
}
export function namesFromHeadings(state: OperationState, range: string): OperationState {
  const addresses = rangeAddresses(range),
    first = parseRef(addresses[0] ?? ""),
    last = parseRef(addresses.at(-1) ?? "");
  if (!first || !last || first.row === last.row) throw new Error("Select headings and their data.");
  let result = state;
  const cells = state.sheets[state.active] ?? {};
  for (let col = first.col; col <= last.col; col++) {
    const name = (cells[addr(col, first.row)] ?? "").replace(/ /g, "_");
    result = defineName(result, name, `${addr(col, first.row + 1)}:${addr(col, last.row)}`);
  }
  return result;
}

export function autoSum(state: OperationState, fn: string): OperationState {
  if (!["SUM", "AVERAGE", "COUNT", "MAX", "MIN"].includes(fn))
    throw new Error("Choose an AutoSum function.");
  const cell = state.selection.split(":")[0] ?? "";
  const pos = parseRef(cell);
  if (!pos || pos.row < 1) throw new Error("Select the empty result cell below your data.");
  const cells = { ...state.sheets[state.active] };
  let row = pos.row - 1;
  while (
    row > 0 &&
    cells[addr(pos.col, row - 1)] &&
    Number.isFinite(Number(new Workbook(cells).get(addr(pos.col, row - 1))))
  )
    row--;
  cells[cell] = `=${fn}(${addr(pos.col, row)}:${addr(pos.col, pos.row - 1)})`;
  return { ...state, sheets: { ...state.sheets, [state.active]: cells } };
}

export function splitColumns(
  state: OperationState,
  range: string,
  delimiter: string,
  asText: boolean,
): OperationState {
  if (!delimiter) throw new Error("Choose a delimiter.");
  const cells = { ...state.sheets[state.active] };
  const source = { ...cells };
  for (const a of rangeAddresses(range)) {
    const pos = parseRef(a);
    if (!pos) continue;
    for (const [i, text] of (source[a] ?? "").split(delimiter).entries())
      cells[addr(pos.col + i, pos.row)] = asText
        ? text
        : text.trim() !== "" && Number.isFinite(Number(text))
          ? String(Number(text))
          : text;
  }
  return { ...state, sheets: { ...state.sheets, [state.active]: cells } };
}
export function flashFill(state: OperationState, source: string, target: string): OperationState {
  const cells = { ...state.sheets[state.active] };
  const from = rangeAddresses(source);
  const dest = parseRef(rangeAddresses(target)[0] ?? "");
  const first = parseRef(from[0] ?? "");
  if (!dest || !first) throw new Error("Choose source names and the example cell.");
  const transforms = [
    (x: string) => {
      const parts = x.trim().split(/\s+/);
      return `${parts[0]?.[0] ?? ""}. ${parts.at(-1) ?? ""}`;
    },
    (x: string) => {
      const parts = x.trim().split(/\s+/);
      return `${parts[0]?.[0] ?? ""}${parts.at(-1) ?? ""}`.toLowerCase();
    },
    (x: string) => x.trim().split(/\s+/)[0] ?? "",
    (x: string) => x.trim().split(/\s+/).at(-1) ?? "",
  ];
  const example = cells[addr(dest.col, dest.row)] ?? "";
  const transform = transforms.find((f) => f(cells[from[0] ?? ""] ?? "") === example);
  if (!example || !transform)
    throw new Error("Type a clear example in the first output cell before Flash Fill.");
  for (const a of from) {
    const pos = parseRef(a);
    if (pos) cells[addr(dest.col, dest.row + pos.row - first.row)] = transform(cells[a] ?? "");
  }
  return { ...state, sheets: { ...state.sheets, [state.active]: cells } };
}

export type PivotConfig = {
  source: string;
  rows: string[];
  columns: string[];
  filters: Array<{ field: string; selected: string[] }>;
  values: Array<{ field: string; aggregation: string }>;
};
export function buildPivot(
  state: OperationState,
  config: PivotConfig,
  destination: string,
): OperationState {
  const addresses = rangeAddresses(config.source),
    first = parseRef(addresses[0] ?? ""),
    last = parseRef(addresses.at(-1) ?? "");
  const dest = parseRef(destination);
  const value = config.values[0];
  if (!first || !last || !dest || !value || !config.rows.length)
    throw new Error("Choose source, destination, a row field and a value field.");
  const cells = { ...state.sheets[state.active] };
  const headers = Array.from(
    { length: last.col - first.col + 1 },
    (_, i) => cells[addr(first.col + i, first.row)] ?? "",
  );
  for (const name of [
    ...config.rows,
    ...config.columns,
    ...config.filters.map((f) => f.field),
    value.field,
  ])
    if (!headers.includes(name)) throw new Error(`Field ${name} is not in the source table.`);
  const groups: Record<string, number[]> = {};
  const rowNames = new Set<string>(),
    columnNames = new Set<string>();
  for (let r = first.row + 1; r <= last.row; r++) {
    const record = Object.fromEntries(
      headers.map((h, i) => [h, cells[addr(first.col + i, r)] ?? ""]),
    );
    if (
      config.filters.some((f) => f.selected.length && !f.selected.includes(record[f.field] ?? ""))
    )
      continue;
    const row = config.rows.map((f) => record[f]).join(" / "),
      col = config.columns.map((f) => record[f]).join(" / ");
    rowNames.add(row);
    if (config.columns.length) columnNames.add(col);
    const raw = record[value.field] ?? "";
    const n = Number(raw);
    const amount =
      value.aggregation === "count"
        ? raw !== ""
          ? 1
          : 0
        : raw !== "" && Number.isFinite(n)
          ? n
          : null;
    const keys = config.columns.length
      ? [`${row}|${col}`, `${row}|Grand Total`, `Grand Total|${col}`, "Grand Total|Grand Total"]
      : [row, "Grand Total"];
    for (const key of keys) {
      groups[key] ??= [];
      if (amount !== null) groups[key]?.push(amount);
    }
  }
  const results = Object.fromEntries(
    Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => [
        k,
        value.aggregation === "average"
          ? v.reduce((a, b) => a + b, 0) / (v.length || 1)
          : v.reduce((a, b) => a + b, 0),
      ]),
  );
  const rows = [...rowNames].sort().concat("Grand Total"),
    cols = config.columns.length ? [...columnNames].sort().concat("Grand Total") : [""];
  cells[destination] = config.rows.join(" / ");
  for (const [i, col] of cols.entries())
    cells[addr(dest.col + i + 1, dest.row)] = col || `${value.aggregation} of ${value.field}`;
  for (const [r, row] of rows.entries()) {
    cells[addr(dest.col, dest.row + r + 1)] = row;
    for (const [c, col] of cols.entries())
      cells[addr(dest.col + c + 1, dest.row + r + 1)] = String(
        results[col ? `${row}|${col}` : row] ?? 0,
      );
  }
  return {
    ...state,
    sheets: { ...state.sheets, [state.active]: cells },
    metadata: { ...state.metadata, pivot: config, results, destination },
  };
}

export function removeDuplicates(
  state: OperationState,
  range: string,
  columns: string[],
  headers: boolean,
  trim: boolean,
  blanksOnly = false,
): OperationState {
  const addresses = rangeAddresses(range),
    first = parseRef(addresses[0] ?? ""),
    last = parseRef(addresses.at(-1) ?? "");
  if (!first || !last || !columns.length)
    throw new Error("Choose a table and at least one matching column.");
  const cells = { ...state.sheets[state.active] },
    rows: string[][] = [],
    seen = new Set<string>();
  for (let r = first.row + (headers ? 1 : 0); r <= last.row; r++) {
    const values = Array.from({ length: last.col - first.col + 1 }, (_, i) => {
      const v = cells[addr(first.col + i, r)] ?? "";
      return trim ? v.trim() : v;
    });
    if (blanksOnly) {
      if (values.every((v) => v === "")) continue;
    } else {
      const key = JSON.stringify(
        columns.map((col) => {
          const pos = parseRef(`${col}1`);
          return values[(pos?.col ?? first.col) - first.col]?.toLowerCase() ?? "";
        }),
      );
      if (seen.has(key)) continue;
      seen.add(key);
    }
    rows.push(values);
  }
  for (let r = first.row + (headers ? 1 : 0); r <= last.row; r++)
    for (let c = first.col; c <= last.col; c++)
      cells[addr(c, r)] = rows[r - first.row - (headers ? 1 : 0)]?.[c - first.col] ?? "";
  return { ...state, sheets: { ...state.sheets, [state.active]: cells } };
}

export type FormatRule = {
  range: string;
  type: string;
  operator?: string;
  value?: string | number;
  formula?: string;
  format: { fill: string };
};
export function applyFormatRule(state: OperationState, rule: FormatRule): OperationState {
  const cells = state.sheets[state.active] ?? {},
    addresses = rangeAddresses(rule.range),
    first = parseRef(addresses[0] ?? "");
  if (!first) throw new Error("Select the rule range.");
  const highlight = addresses.filter((a) => {
    const value = new Workbook(cells).get(a);
    if (rule.type === "duplicate_values")
      return (
        addresses.filter((b) => (cells[b] ?? "").toLowerCase() === (cells[a] ?? "").toLowerCase())
          .length > 1
      );
    if (rule.type === "formula") {
      if (!rule.formula?.startsWith("=")) throw new Error("Start the rule formula with =.");
      const pos = parseRef(a);
      return pos
        ? new Workbook({
            ...cells,
            ZZ1000: shiftFormula(rule.formula, pos.col - first.col, pos.row - first.row),
          }).get("ZZ1000") === true
        : false;
    }
    if (rule.operator === "greater_than")
      return typeof value === "number" && value > Number(rule.value);
    if (rule.operator === "less_than")
      return typeof value === "number" && value < Number(rule.value);
    return String(value).toLowerCase() === String(rule.value).toLowerCase();
  });
  return { ...state, metadata: { ...state.metadata, rules: [rule], highlight } };
}

export function evaluationSteps(
  state: OperationState,
  cell: string,
): Array<{ cell: string; expression: string; value: unknown }> {
  const cells = state.sheets[state.active] ?? {},
    wb = new Workbook(cells),
    seen = new Set<string>(),
    steps: Array<{ cell: string; expression: string; value: unknown }> = [];
  const visit = (a: string) => {
    if (seen.has(a)) return;
    seen.add(a);
    const expression = cells[a] ?? "";
    if (expression.startsWith("=")) {
      for (const ref of expression.match(/\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?/gi) ?? [])
        for (const dependency of rangeAddresses(ref)) visit(dependency);
    }
    steps.push({ cell: a, expression, value: wb.get(a) });
  };
  visit(cell);
  return steps;
}

export function traceCells(state: OperationState, type: string): OperationState {
  const cell = state.selection.split(":")[0] ?? "A1",
    cells = state.sheets[state.active] ?? {};
  const references = (formula: string) => [
    ...new Set(
      (formula.match(/\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?/gi) ?? []).flatMap(rangeAddresses),
    ),
  ];
  const edges =
    type === "precedents"
      ? references(cells[cell]?.startsWith("=") ? cells[cell] : "").map((from) => ({
          from,
          to: cell,
        }))
      : Object.entries(cells)
          .filter(([, v]) => v.startsWith("=") && references(v).includes(cell))
          .map(([to]) => ({ from: cell, to }));
  return {
    ...state,
    metadata: { ...state.metadata, traces: [{ type, cell }], edges, traceUsed: true },
  };
}

export type ValidationRule = {
  range: string;
  type: string;
  operator?: string;
  min?: number;
  max?: number;
  value?: number;
  source?: string;
  start?: string;
  end?: string;
  formula?: string;
  error_style: string;
};
export function setValidationRule(state: OperationState, rule: ValidationRule): OperationState {
  rangeAddresses(rule.range);
  if (rule.type === "list" && !rule.source?.trim()) throw new Error("Enter allowed list values.");
  if (rule.type === "custom" && !rule.formula?.startsWith("="))
    throw new Error("Enter a formula starting with =.");
  return { ...state, metadata: { ...state.metadata, validation: [rule] } };
}
export function validatedEdit(state: OperationState, next: CellMap): OperationState {
  const rules = (state.metadata["validation"] as ValidationRule[] | undefined) ?? [],
    old = state.sheets[state.active] ?? {};
  for (const rule of rules) {
    const addresses = rangeAddresses(rule.range),
      first = parseRef(addresses[0] ?? "");
    for (const a of addresses) {
      if (next[a] === old[a] || !next[a]) continue;
      const raw = next[a] ?? "",
        n = Number(raw);
      let valid = false;
      if (rule.type === "list")
        valid = (rule.source ?? "")
          .split(",")
          .some((v) => v.trim().toLowerCase() === raw.toLowerCase());
      else if (rule.type === "custom" && first && rule.formula) {
        const pos = parseRef(a);
        valid =
          !!pos &&
          new Workbook({
            ...next,
            ZZ1000: shiftFormula(rule.formula, pos.col - first.col, pos.row - first.row),
          }).get("ZZ1000") === true;
      } else if (rule.type === "date") {
        const serial = Number.isFinite(n) ? n : Date.parse(raw) / 86400000 + 25569;
        valid =
          Number.isFinite(serial) &&
          serial >= Date.parse(rule.start ?? "") / 86400000 + 25569 &&
          serial <= Date.parse(rule.end ?? "") / 86400000 + 25569;
      } else
        valid =
          Number.isFinite(n) &&
          (rule.type !== "whole_number" || Number.isInteger(n)) &&
          (rule.operator === "between"
            ? n >= Number(rule.min) && n <= Number(rule.max)
            : n >= Number(rule.value));
      if (!valid && rule.error_style === "stop")
        throw new Error(`${a}: this entry is refused by the data validation rule.`);
    }
  }
  return { ...state, sheets: { ...state.sheets, [state.active]: next } };
}
