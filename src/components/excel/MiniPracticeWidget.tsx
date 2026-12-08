import { useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Sheet } from "@/components/Sheet";
import { Workbook } from "@/lib/formula";
import type { PracticePrompt } from "@/data/excel-content";

/** Single-cell practice: any formula producing the reference result is accepted. */
export function MiniPracticeWidget({ prompt }: { prompt: PracticePrompt }) {
  const [cells, setCells] = useState<Record<string, string>>(prompt.initialCells);
  const [showAnswer, setShowAnswer] = useState(false);
  const expected = useMemo(() => new Workbook({ ...prompt.initialCells, [prompt.targetCell]: prompt.expectedFormula }).get(prompt.targetCell), [prompt]);
  const raw = cells[prompt.targetCell] ?? "";
  const actual = raw.startsWith("=") ? new Workbook(cells).get(prompt.targetCell) : null;
  const solved = actual !== null && String(actual).toLowerCase() === String(expected).toLowerCase();
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm"><span className="mr-2 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{prompt.difficulty}</span>{prompt.prompt}</p>
        {solved && <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success"><Check className="size-3" />Correct</span>}
      </div>
      <div className="h-[290px] w-full">
        <Sheet cells={cells} onChange={setCells} cols={prompt.cols ?? 5} rows={prompt.rows ?? 6} initialSelected={prompt.targetCell} highlight={[prompt.targetCell]} compact />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>{solved ? "That's it. Your formula gives the right result." : raw && !raw.startsWith("=") ? "Start with = so Excel calculates it." : <>Type your formula in <span className="font-mono">{prompt.targetCell}</span> and press Enter.</>}</span>
        <button type="button" className="ml-auto hover:text-foreground" onClick={() => setShowAnswer((s) => !s)}>{showAnswer ? "Hide answer" : "Show answer"}</button>
        <button type="button" className="flex items-center gap-1 hover:text-foreground" onClick={() => { setCells(prompt.initialCells); setShowAnswer(false); }}><RotateCcw className="size-3" />Reset</button>
      </div>
      {showAnswer && <p className="mt-2 font-mono text-sm">{prompt.expectedFormula}</p>}
    </div>
  );
}
