import type { InputHTMLAttributes, ReactNode } from "react";
import { inputCls } from "../../../shared/presentation/ui/formStyles";

export function Field({
  label,
  value,
  onChange,
  type = "text",
  ...rest
}: {
  label: ReactNode;
  value: string | number | null | undefined;
  onChange: (value: string) => void;
  type?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
        {...rest}
      />
    </label>
  );
}
