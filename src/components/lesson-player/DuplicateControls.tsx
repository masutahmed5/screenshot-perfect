import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { removeDuplicates, type OperationState } from "@/lib/worksheet-operations";
export function DuplicateControls({
  state,
  apply,
}: {
  state: OperationState;
  apply: (action: () => OperationState) => void;
}) {
  const [range, setRange] = useState("");
  const [columns, setColumns] = useState<string[]>([]);
  const [headers, setHeaders] = useState(true);
  const [trim, setTrim] = useState(false);
  const available = [
    ...new Set(Object.keys(state.sheets[state.active] ?? {}).map((a) => a.replace(/\d+/g, ""))),
  ];
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="text-sm">
        Table range
        <input
          aria-label="Table range"
          className="block w-36 rounded border bg-background p-2"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        />
      </label>
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm">Remove duplicates</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Remove duplicates</DialogTitle>
          <DialogDescription>Match columns</DialogDescription>
          {available.map((col) => (
            <label key={col} className="text-sm">
              <input
                type="checkbox"
                checked={columns.includes(col)}
                onChange={(e) =>
                  setColumns((current) =>
                    e.target.checked ? [...current, col] : current.filter((c) => c !== col),
                  )
                }
              />{" "}
              Column {col}
            </label>
          ))}
          <label className="text-sm">
            <input
              type="checkbox"
              checked={headers}
              onChange={(e) => setHeaders(e.target.checked)}
            />{" "}
            My data has headers
          </label>
          <label className="text-sm">
            <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} />{" "}
            Trim spaces first
          </label>
          <Button
            onClick={() => apply(() => removeDuplicates(state, range, columns, headers, trim))}
          >
            Apply removal
          </Button>
        </DialogContent>
      </Dialog>
      <Button
        size="sm"
        variant="outline"
        onClick={() => apply(() => removeDuplicates(state, range, available, headers, trim, true))}
      >
        Delete blank rows
      </Button>
    </div>
  );
}
