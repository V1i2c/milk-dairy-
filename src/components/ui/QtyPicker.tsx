import { useEffect, useState } from "react";
import { QTY_OPTIONS } from "../../constants";
import { Input, Pill } from "./primitives";

export function QtyPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const isPreset = QTY_OPTIONS.some((o) => Math.abs(o.value - value) < 0.001);
  const [customMode, setCustomMode] = useState(!isPreset);
  const [customVal, setCustomVal] = useState(String(value));

  // Resync when the value is changed from outside this component (e.g. "Reset to default"),
  // without disrupting active typing in the custom input.
  useEffect(() => {
    const stillPreset = QTY_OPTIONS.some((o) => Math.abs(o.value - value) < 0.001);
    const parsedCurrent = parseFloat(customVal);
    if (stillPreset) {
      setCustomMode(false);
    } else if (Number.isNaN(parsedCurrent) || Math.abs(parsedCurrent - value) > 0.001) {
      setCustomMode(true);
      setCustomVal(String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {QTY_OPTIONS.map((o) => (
          <Pill
            key={o.value}
            active={!customMode && Math.abs(o.value - value) < 0.001}
            onClick={() => {
              setCustomMode(false);
              onChange(o.value);
            }}
          >
            {o.label}
          </Pill>
        ))}
        <Pill active={customMode} onClick={() => setCustomMode(true)}>
          Custom
        </Pill>
      </div>
      {customMode && (
        <div className="mt-2 flex items-center gap-2">
          <Input
            type="number"
            min={0.05}
            step={0.05}
            value={customVal}
            onChange={(e) => {
              setCustomVal(e.target.value);
              const n = parseFloat(e.target.value);
              if (!Number.isNaN(n) && n > 0) onChange(n);
            }}
            className="max-w-[120px]"
          />
          <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            litres
          </span>
        </div>
      )}
    </div>
  );
}
