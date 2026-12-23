import { useId } from "react";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { IconPicker } from "./IconPicker";

/** Campo de texto con su icono al lado, como sale en la página: delante y, si lo hay, también detrás */
export function IconField({
  label,
  value,
  onChange,
  icon,
  onIconChange,
  endIcon,
  onEndIconChange,
}: {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  icon: string | undefined;
  onIconChange: (name: string) => void;
  endIcon?: string;
  onEndIconChange?: (name: string) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-gray-400">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <IconPicker label={`Icono de «${label}»`} value={icon} onChange={onIconChange} />
        <input
          id={id}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} h-9 min-w-0 flex-1`}
        />
        {onEndIconChange ? (
          <IconPicker
            label={`Icono final de «${label}»`}
            value={endIcon}
            onChange={onEndIconChange}
          />
        ) : null}
      </div>
    </div>
  );
}
