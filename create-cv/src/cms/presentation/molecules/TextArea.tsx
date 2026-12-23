import type { ReactNode } from "react";
import { inputCls } from "../../../shared/presentation/ui/formStyles";

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: ReactNode;
  value: string | undefined;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} resize-y min-h-[4.5rem] leading-relaxed`}
      />
    </label>
  );
}
