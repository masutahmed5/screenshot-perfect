import { useCallback, useRef, useState } from "react";
import { parseRef } from '@/lib/formula';
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/Sheet";
import type { LessonContentStep } from "@/lib/lesson-schema";
import {
  addSheet,
  initialOperationState,
  renameSheet,
  pasteSpecial,
  fillSeries,
  autoFill,
  defineName,
  namesFromHeadings,
  rangeAddresses,
  applyFormatRule,
  autoSum,
  splitColumns,
  flashFill,
  evaluationSteps,
  traceCells,
  validatedEdit,
  type OperationState,
} from "@/lib/worksheet-operations";

import { ValidationControls } from "./ValidationControls";
import { TraceOverlay } from "./TraceOverlay";
import { FormattingControls } from "./FormattingControls";
import { DuplicateControls } from "./DuplicateControls";
import { PivotControls } from "./PivotControls";

type Props = { step: LessonContentStep; onChange: (state: OperationState) => void };
export function WorksheetOperations({ step, onChange }: Props) {
  const [state, setState] = useState(() => initialOperationState(step));
  const [rename, setRename] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [mode, setMode] = useState("values");
  const isValidation = step.id.startsWith("L107-");
  const isTrace = step.id.startsWith("L098-");
  const sheetContainer = useRef<HTMLDivElement>(null);
  const isAudit = step.id.startsWith("L097-");
  const [evaluation, setEvaluation] = useState<ReturnType<typeof evaluationSteps>>([]);
  const [evaluationIndex, setEvaluationIndex] = useState(0);
  const isFormatting = step.id.startsWith("L095-");
  const isDuplicates = step.id.startsWith("L094-");
  const isPivot = /^L(089|090)-/.test(step.id);
  const isText = step.id.startsWith("L071-");
  const [delimiter, setDelimiter] = useState(",");
  const [asText, setAsText] = useState(false);
  const isAutoSum = /^L(025|029)-/.test(step.id);
  const [sumFunction, setSumFunction] = useState("SUM");
  const isNames = step.id.startsWith("L019-");
  const [nameBox, setNameBox] = useState("");
  const [jump, setJump] = useState(state.selection);
  const isFill = step.id.startsWith("L017-");
  const isSheets = step.validation.mode === "state" && step.validation.expect.type === "sheets";
  const apply = (action: () => OperationState) => {
    try {
      update(action());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check the selected settings.");
    }
  };
  const update = useCallback(
    (next: OperationState) => {
      setState(next);
      onChange(next);
      setError("");
    },
    [onChange],
  );
  const cells = state.sheets[state.active] ?? {};
  const positions=Object.keys(cells).map(parseRef).filter(p=>p!==null);
  const rows=Math.max(10,...positions.map(p=>p.row+1));
  const cols=Math.max(8,...positions.map(p=>p.col+1));
  const appearance: Record<string, { display?: string; className?: string }> = {};
  const formats = state.metadata["formats"] as Record<
    string,
    { bold?: boolean; italic?: boolean; num_format?: string } | string
  >;
  for (const [a, f] of Object.entries(formats ?? {})) {
    if (typeof f === "string" && /yy/i.test(f) && cells[a])
      appearance[a] = {
        display: new Date((Number(cells[a]) - 25569) * 86400000).toLocaleDateString("en-GB"),
      };
    else if (typeof f === "object" && f)
      appearance[a] = {
        className: [f.bold ? "font-bold" : "", f.italic ? "italic" : ""].join(" "),
        ...(f.num_format === "percent" ? { display: `${Number(cells[a]) * 100}%` } : {}),
      };
  }
  const rules = state.metadata["rules"] as Array<{ format: { fill: string } }> | undefined;
  for (const a of (state.metadata["highlight"] as string[] | undefined) ?? [])
    appearance[a] = {
      className: rules?.[0]?.format.fill === "red" ? "bg-destructive/20" : "bg-primary/20",
    };
  for (const [a, v] of Object.entries(cells))
    if (/^0\d+$/.test(v) || v.startsWith("'"))
      appearance[a] = { ...appearance[a], display: v.replace(/^'/, "") };
  const latest = useRef({ state, onChange });
  latest.current = { state, onChange };
  if ((state.metadata["view"] as { show_formulas?: boolean } | undefined)?.show_formulas)
    for (const [a, v] of Object.entries(cells))
      if (v.startsWith("=")) appearance[a] = { ...appearance[a], display: v };
  const select = useCallback((active: string, range: string) => {
    const current = latest.current;
    if (current.state.selection === range) return;
    const next = { ...current.state, selection: range };
    setState(next);
    current.onChange(next);
  }, []);
  return (
    <div className="space-y-3" aria-label="Worksheet operations">
      {!isSheets &&
        !isFill &&
        !isNames &&
        !isAutoSum &&
        !isText &&
        !isPivot &&
        !isDuplicates &&
        !isFormatting &&
        !isAudit &&
        !isTrace &&
        !isValidation && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm">
              Copy from
              <input
                aria-label="Copy from"
                className="block w-36 rounded border bg-background p-2"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </label>
            <label className="text-sm">
              Paste into
              <input
                aria-label="Paste into"
                className="block w-36 rounded border bg-background p-2"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
            <label className="text-sm">
              Paste special
              <select
                aria-label="Paste special"
                className="block rounded border bg-background p-2"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                {[
                  ["values", "Values"],
                  ["transpose", "Transpose"],
                  ["formats", "Formats"],
                  ["multiply", "Multiply"],
                  ["skip_blanks", "Skip blanks"],
                ].map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <Button
              size="sm"
              onClick={() => apply(() => pasteSpecial(state, source, target, mode))}
            >
              Paste special
            </Button>
          </div>
        )}
      {isValidation && <ValidationControls state={state} apply={apply} />}
      {isTrace && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => apply(() => traceCells(state, "precedents"))}>
            Trace Precedents
          </Button>
          <Button size="sm" onClick={() => apply(() => traceCells(state, "dependents"))}>
            Trace Dependents
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              update({ ...state, metadata: { ...state.metadata, traces: [], edges: [] } })
            }
          >
            Remove Arrows
          </Button>
        </div>
      )}
      {isAudit && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              aria-pressed={
                !!(state.metadata["view"] as { show_formulas?: boolean } | undefined)?.show_formulas
              }
              onClick={() =>
                update({
                  ...state,
                  metadata: {
                    ...state.metadata,
                    view: {
                      show_formulas: !(
                        state.metadata["view"] as { show_formulas?: boolean } | undefined
                      )?.show_formulas,
                    },
                  },
                })
              }
            >
              Show Formulas
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEvaluation(evaluationSteps(state, state.selection.split(":")[0] ?? "A1"));
                setEvaluationIndex(0);
              }}
            >
              Evaluate Formula
            </Button>
          </div>
          {evaluation.length > 0 && (
            <div className="border-l-2 border-primary pl-3">
              <p className="font-mono text-sm">
                {evaluation[evaluationIndex]?.cell}: {evaluation[evaluationIndex]?.expression} →{" "}
                {String(evaluation[evaluationIndex]?.value)}
              </p>
              <Button
                size="sm"
                variant="ghost"
                disabled={evaluationIndex >= evaluation.length - 1}
                onClick={() => setEvaluationIndex((i) => i + 1)}
              >
                Evaluate next
              </Button>
            </div>
          )}
        </div>
      )}
      {isFormatting && <FormattingControls state={state} apply={apply} />}
      {isDuplicates && <DuplicateControls state={state} apply={apply} />}
      {isPivot && <PivotControls state={state} apply={apply} />}
      {isText && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            Source range
            <input
              aria-label="Source range"
              className="block w-36 rounded border bg-background p-2"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            />
          </label>
          <label className="text-sm">
            Delimiter
            <input
              aria-label="Delimiter"
              className="block w-24 rounded border bg-background p-2"
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <input type="checkbox" checked={asText} onChange={(e) => setAsText(e.target.checked)} />{" "}
            Keep columns as text
          </label>
          <Button
            size="sm"
            onClick={() => apply(() => splitColumns(state, source, delimiter, asText))}
          >
            Text to Columns
          </Button>
          <label className="text-sm">
            Example cell
            <input
              aria-label="Example cell"
              className="block w-28 rounded border bg-background p-2"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </label>
          <Button size="sm" onClick={() => apply(() => flashFill(state, source, target))}>
            Flash Fill
          </Button>
        </div>
      )}
      {isAutoSum && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            AutoSum
            <select
              aria-label="AutoSum function"
              className="block rounded border bg-background p-2"
              value={sumFunction}
              onChange={(e) => setSumFunction(e.target.value)}
            >
              {["SUM", "AVERAGE", "COUNT", "MAX", "MIN"].map((fn) => (
                <option key={fn}>{fn}</option>
              ))}
            </select>
          </label>
          <Button size="sm" onClick={() => apply(() => autoSum(state, sumFunction))}>
            AutoSum
          </Button>
        </div>
      )}
      {isNames && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            apply(() => {
              if (/^[A-Z]+\d+(?::[A-Z]+\d+)?$/i.test(nameBox)) {
                rangeAddresses(nameBox);
                setJump(nameBox.toUpperCase());
                return { ...state, selection: nameBox.toUpperCase() };
              }
              return defineName(state, nameBox);
            });
          }}
        >
          <label className="text-sm">
            Name box
            <input
              aria-label="Name box or defined name"
              className="block w-44 rounded border bg-background p-2"
              value={nameBox}
              onChange={(e) => setNameBox(e.target.value)}
            />
          </label>
          <Button size="sm" type="submit">
            Go / Define name
          </Button>
          <Button
            size="sm"
            variant="outline"
            type="button"
            onClick={() => apply(() => namesFromHeadings(state, state.selection))}
          >
            Create from selection
          </Button>
          <div className="w-full text-sm" aria-label="Defined names">
            {Object.entries(state.names).map(([name, range]) => (
              <p key={name}>
                {name}: {range}
              </p>
            ))}
          </div>
        </form>
      )}
      {isFill && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            Starting cells
            <input
              aria-label="Starting cells"
              className="block w-36 rounded border bg-background p-2"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            />
          </label>
          <label className="text-sm">
            Fill range
            <input
              aria-label="Fill range"
              className="block w-36 rounded border bg-background p-2"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </label>
          <Button
            size="sm"
            draggable
            onDragStart={(e) =>
              e.dataTransfer.setData("application/gridwise-fill", source || state.selection)
            }
            onDoubleClick={() => apply(() => autoFill(state))}
            onClick={() =>
              target && apply(() => fillSeries(state, source || state.selection, target))
            }
            title="Drag to the last cell, or double-click to fill beside adjacent data"
          >
            Fill handle
          </Button>
        </div>
      )}
      {rename !== null && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            try {
              update(renameSheet(state, rename));
              setRename(null);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Invalid sheet name.");
            }
          }}
        >
          <label className="text-sm">
            Sheet name
            <input
              autoFocus
              aria-label="Sheet name"
              className="block rounded border bg-background p-2"
              value={rename}
              onChange={(e) => setRename(e.target.value)}
            />
          </label>
          <Button type="submit" size="sm">
            Rename
          </Button>
          <Button variant="ghost" size="sm" type="button" onClick={() => setRename(null)}>
            Cancel
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div
        ref={sheetContainer}
        className="relative"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const end = (e.target as HTMLElement)
            .closest('[role="gridcell"]')
            ?.getAttribute("aria-label");
          const start = e.dataTransfer.getData("application/gridwise-fill");
          if (start && end) apply(() => fillSeries(state, start, `${start.split(":")[0]}:${end}`));
        }}
      >
        <Sheet
          key={state.active}
          cells={cells}
          cellAppearance={appearance}
          {...(isFill ? {onFillHandle:()=>apply(()=>autoFill(state))} : {})}
          onChange={(next) => {
            apply(() => {
              const changed = validatedEdit(state, next);
              return rules?.[0]
                ? applyFormatRule(changed, rules[0] as Parameters<typeof applyFormatRule>[1])
                : changed;
            });
          }}
          rows={rows}
          cols={cols}
          initialSelected={jump.split(":")[0] ?? "A1"}
          initialRange={jump}
          variant="practice"
          scale={1}
          onInteraction={select}
        />
        {isTrace && (
          <TraceOverlay
            container={sheetContainer}
            edges={
              (state.metadata["edges"] as Array<{ from: string; to: string }> | undefined) ?? []
            }
          />
        )}
      </div>
      {isSheets && (
        <div
          role="tablist"
          aria-label="Worksheet tabs"
          className="flex flex-wrap items-center gap-1"
        >
          {Object.keys(state.sheets).map((name) => (
            <Button
              key={name}
              role="tab"
              aria-selected={state.active === name}
              variant={state.active === name ? "secondary" : "ghost"}
              size="sm"
              onClick={() => update({ ...state, active: name })}
              onDoubleClick={() => {
                update({ ...state, active: name });
                setRename(name);
              }}
            >
              {name}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Add worksheet"
            onClick={() => update(addSheet(state))}
          >
            <Plus />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setRename(state.active)}>
            Rename sheet
          </Button>
        </div>
      )}
    </div>
  );
}
