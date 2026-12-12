import { useState } from "react";
import { Button } from "@/components/ui/button";
import { buildPivot, type OperationState } from "@/lib/worksheet-operations";
export function PivotControls({
  state,
  apply,
}: {
  state: OperationState;
  apply: (action: () => OperationState) => void;
}) {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("E1");
  const [row, setRow] = useState("");
  const [column, setColumn] = useState("");
  const [value, setValue] = useState("");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState("");
  const [aggregation, setAggregation] = useState("sum");
  const cells = state.sheets[state.active] ?? {};
  const fields = Object.entries(cells)
    .filter(([a]) => /^[A-Z]+1$/.test(a) && a < "E1")
    .map(([, v]) => v);
  const zone = (label: string, current: string, set: (v: string) => void) => (
    <label
      className="min-w-32 text-sm"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        set(e.dataTransfer.getData("text/plain"));
      }}
    >
      {label}
      <select
        aria-label={`Pivot ${label}`}
        className="block w-full rounded border bg-background p-2"
        value={current}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">None</option>
        {fields.map((f) => (
          <option key={f}>{f}</option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2" aria-label="PivotTable fields">
        {fields.map((f) => (
          <span
            key={f}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", f)}
            className="cursor-grab rounded border px-2 py-1 text-sm"
          >
            {f}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          Source range
          <input
            aria-label="Pivot source"
            className="block w-32 rounded border bg-background p-2"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </label>
        <label className="text-sm">
          Destination
          <input
            aria-label="Pivot destination"
            className="block w-24 rounded border bg-background p-2"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </label>
        {zone("Rows", row, setRow)}
        {zone("Columns", column, setColumn)}
        {zone("Values", value, setValue)}
        {zone("Filters", filter, setFilter)}
        {filter && (
          <label className="text-sm">
            Filter item
            <input
              aria-label="Pivot filter item"
              className="block w-32 rounded border bg-background p-2"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            />
          </label>
        )}
        <label className="text-sm">
          Summarize by
          <select
            aria-label="Pivot aggregation"
            className="block rounded border bg-background p-2"
            value={aggregation}
            onChange={(e) => setAggregation(e.target.value)}
          >
            {["sum", "count", "average"].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <Button
          size="sm"
          onClick={() =>
            apply(() =>
              buildPivot(
                state,
                {
                  source,
                  rows: row ? [row] : [],
                  columns: column ? [column] : [],
                  filters: filter ? [{ field: filter, selected: selected ? [selected] : [] }] : [],
                  values: value ? [{ field: value, aggregation }] : [],
                },
                destination,
              ),
            )
          }
        >
          Build / Refresh PivotTable
        </Button>
      </div>
    </div>
  );
}
