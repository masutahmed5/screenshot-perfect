import { useState } from "react";
import { Button } from "@/components/ui/button";
import { applyFormatRule, type OperationState, type FormatRule } from "@/lib/worksheet-operations";
export function FormattingControls({
  state,
  apply,
}: {
  state: OperationState;
  apply: (action: () => OperationState) => void;
}) {
  const [range, setRange] = useState("");
  const [type, setType] = useState("cell_value");
  const [operator, setOperator] = useState("greater_than");
  const [value, setValue] = useState("");
  const [fill, setFill] = useState("red");
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="text-sm">
        Applies to
        <input
          aria-label="Rule range"
          className="block w-32 rounded border bg-background p-2"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        />
      </label>
      <label className="text-sm">
        Rule type
        <select
          aria-label="Rule type"
          className="block rounded border bg-background p-2"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {[
            ["cell_value", "Cell value"],
            ["duplicate_values", "Duplicate values"],
            ["formula", "Formula"],
          ].map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      {type === "cell_value" && (
        <label className="text-sm">
          Condition
          <select
            aria-label="Rule condition"
            className="block rounded border bg-background p-2"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
          >
            {[
              ["greater_than", "Greater than"],
              ["less_than", "Less than"],
              ["equal_to", "Equal to"],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
      )}
      {type !== "duplicate_values" && (
        <label className="text-sm">
          {type === "formula" ? "Formula" : "Value"}
          <input
            aria-label="Rule value"
            className="block w-48 rounded border bg-background p-2"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
      )}
      <label className="text-sm">
        Fill
        <select
          aria-label="Rule fill"
          className="block rounded border bg-background p-2"
          value={fill}
          onChange={(e) => setFill(e.target.value)}
        >
          <option value="red">Red</option>
          <option value="green">Green</option>
        </select>
      </label>
      <Button
        size="sm"
        onClick={() =>
          apply(() => {
            const rule: FormatRule = { range: range.toUpperCase(), type, format: { fill } };
            if (type === "formula") rule.formula = value;
            else if (type === "cell_value") {
              rule.operator = operator;
              rule.value = value !== "" && Number.isFinite(Number(value)) ? Number(value) : value;
            }
            return applyFormatRule(state, rule);
          })
        }
      >
        Apply formatting rule
      </Button>
    </div>
  );
}
