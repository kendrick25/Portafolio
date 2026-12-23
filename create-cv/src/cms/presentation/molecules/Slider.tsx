import type { ReactNode } from "react";

/** Deslizador con el valor a la derecha de la etiqueta */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled,
  format = (v) => `${Math.round(v)} %`,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  format?: (value: number) => string;
}) {
  return (
    <label className={`block space-y-1 ${disabled ? "opacity-40" : ""}`}>
      <span className="flex justify-between text-xs text-gray-400">
        {label}
        <span className="tabular-nums text-gray-300">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-cyan-400"
      />
    </label>
  );
}
