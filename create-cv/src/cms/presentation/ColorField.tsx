import { formatColor, parseColor } from "../../shared/application/theme/colorUtils";
import { inputCls } from "../../shared/presentation/ui/formStyles";


/** Selector de color con soporte alfa (transparencia). */
export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const color = parseColor(value);
  const hex = color.hex;
  const alphaPct = Math.round(color.a * 100);

  const emit = (nextHex: string, nextAlpha: number) => {
    const base = parseColor(nextHex);
    onChange(formatColor({ ...base, a: nextAlpha }));
  };

  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium text-gray-400 flex items-center justify-between gap-2">
        <span>{label}</span>
        <code className="text-[10px] text-gray-500">{value || "—"}</code>
      </span>

      <div className="flex items-center gap-2">
        <label
          className="relative size-10 shrink-0 rounded border border-white/20 overflow-hidden cursor-pointer"
          title="Elegir color"
          style={{
            backgroundImage:
              "linear-gradient(45deg,#ccc 25%,transparent 25%,transparent 75%,#ccc 75%),linear-gradient(45deg,#ccc 25%,transparent 25%,transparent 75%,#ccc 75%)",
            backgroundSize: "12px 12px",
            backgroundPosition: "0 0, 6px 6px",
          }}
        >
          <span
            className="absolute inset-0"
            style={{ backgroundColor: formatColor(color) }}
            aria-hidden="true"
          />
          <input
            type="color"
            value={hex}
            onChange={(e) => emit(e.target.value, color.a)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            aria-label={`${label} color`}
          />
        </label>

        <div className="flex-1 space-y-1 min-w-0">
          <input
            type="range"
            min={0}
            max={100}
            value={alphaPct}
            onChange={(e) => emit(hex, Number(e.target.value) / 100)}
            className="w-full accent-cyan-400"
            aria-label={`${label} transparencia`}
          />
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-8 shrink-0">
              {alphaPct}%
            </span>
            <input
              value={value ?? ""}
              onChange={(e) => onChange(e.target.value)}
              className={`${inputCls} flex-1 font-mono text-xs`}
              placeholder="#3b82f6 o rgba(...)"
              aria-label={`${label} valor`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ColorPair({
  label,
  aLabel = "Color",
  bLabel = "Hover",
  valueA,
  valueB,
  onChangeA,
  onChangeB,
}: {
  label: string;
  aLabel?: string;
  bLabel?: string;
  valueA: string;
  valueB: string;
  onChangeA: (value: string) => void;
  onChangeB: (value: string) => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-white/10 p-3 bg-black/20">
      <span className="text-xs font-semibold text-gray-400">{label}</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ColorField label={aLabel} value={valueA} onChange={onChangeA} />
        <ColorField label={bLabel} value={valueB} onChange={onChangeB} />
      </div>
    </div>
  );
}
