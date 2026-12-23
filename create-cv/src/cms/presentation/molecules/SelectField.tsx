import { useId, type ReactNode } from "react";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { Select, type SelectOption } from "../../../shared/presentation/ui/Select";

/** Desplegable del panel con su etiqueta (ver Select) */
export function SelectField({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: ReactNode;
  value: string | undefined;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  disabled?: boolean;
}) {
  const labelId = useId();
  return (
    <div className="space-y-1.5">
      <span id={labelId} className="block text-xs font-medium text-gray-400">
        {label}
      </span>
      <Select
        value={value ?? ""}
        onChange={onChange}
        options={options}
        labelledBy={labelId}
        disabled={disabled}
        className={`${inputCls} min-h-10`}
      />
    </div>
  );
}
