import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  setValidationRule,
  validatedEdit,
  type OperationState,
  type ValidationRule,
} from "@/lib/worksheet-operations";
export function ValidationControls({
  state,
  apply,
}: {
  state: OperationState;
  apply: (action: () => OperationState) => void;
}) {
  const [range, setRange] = useState("");
  const [type, setType] = useState("whole_number");
  const [operator, setOperator] = useState("between");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [value, setValue] = useState("");
  const [style, setStyle] = useState("stop");
  const input = (label: string, text: string, set: (v: string) => void, inputType = "text") => (
    <label className="text-sm">
      {label}
      <input
        aria-label={`Validation ${label}`}
        type={inputType}
        className="block w-36 rounded border bg-background p-2"
        value={text}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
  const list = (state.metadata["validation"] as ValidationRule[] | undefined)?.find(
    (r) => r.type === "list",
  );
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        {input("range", range, setRange)}
        <label className="text-sm">
          Allow
          <select
            aria-label="Validation type"
            className="block rounded border bg-background p-2"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {[
              ["whole_number", "Whole number"],
              ["decimal", "Decimal"],
              ["list", "List"],
              ["date", "Date"],
              ["custom", "Custom formula"],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        {["whole_number", "decimal"].includes(type) && (
          <label className="text-sm">
            Data
            <select
              aria-label="Validation operator"
              className="block rounded border bg-background p-2"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
            >
              <option value="between">Between</option>
              <option value="greater_than_or_equal">Greater than or equal to</option>
            </select>
          </label>
        )}
        {type === "date" ||
        (["whole_number", "decimal"].includes(type) && operator === "between") ? (
          <>
            {input(
              type === "date" ? "start date" : "minimum",
              min,
              setMin,
              type === "date" ? "date" : "number",
            )}
            {input(
              type === "date" ? "end date" : "maximum",
              max,
              setMax,
              type === "date" ? "date" : "number",
            )}
          </>
        ) : (
          input(
            type === "list" ? "source" : type === "custom" ? "formula" : "value",
            value,
            setValue,
          )
        )}
        <label className="text-sm">
          Error alert
          <select
            aria-label="Validation error style"
            className="block rounded border bg-background p-2"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
          >
            <option value="stop">Stop</option>
            <option value="warning">Warning</option>
          </select>
        </label>
        <Button
          size="sm"
          onClick={() =>
            apply(() => {
              const rule: ValidationRule = { range: range.toUpperCase(), type, error_style: style };
              if (type === "list") rule.source = value;
              else if (type === "custom") rule.formula = value;
              else if (type === "date") {
                rule.operator = "between";
                rule.start = min;
                rule.end = max;
              } else {
                rule.operator = operator;
                if (operator === "between") {
                  rule.min = Number(min);
                  rule.max = Number(max);
                } else rule.value = Number(value);
              }
              return setValidationRule(state, rule);
            })
          }
        >
          Apply data validation
        </Button>
      </div>
      {list && (
        <label className="block text-sm">
          {state.selection}
          <select
            aria-label="Validated cell list"
            className="ml-2 rounded border bg-background p-2"
            value={(state.sheets[state.active] ?? {})[state.selection] ?? ""}
            onChange={(e) =>
              apply(() =>
                validatedEdit(state, {
                  ...state.sheets[state.active],
                  [state.selection]: e.target.value,
                }),
              )
            }
          >
            <option value="">Select value</option>
            {list.source?.split(",").map((v) => (
              <option key={v}>{v.trim()}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
