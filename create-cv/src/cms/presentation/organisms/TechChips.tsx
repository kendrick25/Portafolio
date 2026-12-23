import { useState, type ReactNode } from "react";
import { normalizeTech, type TechInput } from "../../../shared/presentation/icons/techs";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { DragHandle } from "../atoms/DragHandle";
import { useReorder } from "../hooks/useReorder";
import { IconPicker } from "./IconPicker";

/** Tech ya normalizado (lo que guarda TechChips) */
type TechItem = { name: string; icon: string };

/**
 * Techs con icono opcional: string | { name, icon }.
 * Cada chip permite elegir icono del registry.
 */
export function TechChips({
  label,
  value = [],
  onChange,
}: {
  label: ReactNode;
  value?: TechInput[];
  onChange: (next: TechItem[]) => void;
}) {
  const [draft, setDraft] = useState("");
  // Texto tal cual se escribe en la fila que se edita: al guardar, normalizeTech recorta
  // los espacios, y un espacio recién escrito al final desaparecería (no dejaba escribir
  // «Sharepoint Online»). Se guarda igualmente en cada tecla; el texto local solo se muestra.
  const [editing, setEditing] = useState<{ index: number; text: string } | null>(null);
  const items = (value || []).map((t) =>
    typeof t === "string" ? normalizeTech({ name: t }) : normalizeTech(t)
  );

  const commit = (next: TechItem[]) => onChange(next);

  const add = () => {
    const name = draft.trim();
    if (!name) return;
    if (items.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      setDraft("");
      return;
    }
    commit([...items, normalizeTech({ name })]);
    setDraft("");
  };

  const patchAt = (i: number, patch: Partial<TechItem>) => {
    commit(items.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  };

  const removeAt = (i: number) => {
    commit(items.filter((_, idx) => idx !== i));
  };

  const { handleProps, rowProps, rowClass } = useReorder(items, commit);

  return (
    <div className="space-y-2">
      <span className="text-xs font-medium text-gray-400">{label}</span>

      <div className="space-y-2">
        {items.map((tech, i) => {
          return (
            // key por índice: el nombre se edita en el propio input (remontaría y perdería foco)
            <div
              key={i}
              {...rowProps(i)}
              className={`flex flex-wrap items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-2 py-1.5 transition-colors ${rowClass(i)}`}
            >
              <DragHandle {...handleProps(i, tech.name || `tech ${i + 1}`)} />
              <IconPicker
                label={`Icono de ${tech.name || `tech ${i + 1}`}`}
                value={tech.icon || ""}
                onChange={(v) => patchAt(i, { icon: v })}
              />
              <input
                value={editing?.index === i ? editing.text : tech.name}
                onChange={(e) => {
                  setEditing({ index: i, text: e.target.value });
                  patchAt(i, { name: e.target.value });
                }}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => {
                  // Enter confirma el nombre y suelta el foco
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
                className={`${inputCls} flex-1 min-w-[7rem] !py-1.5`}
                aria-label={`Nombre tech ${i + 1}`}
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                aria-label={`Quitar ${tech.name}`}
                className="text-gray-500 hover:text-red-400 px-1 min-h-9 text-sm"
              >
                ×
              </button>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="text-xs text-gray-500">Sin techs todavía.</p>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            const name = draft.trim();
            const exists = items.some((t) => t.name.toLowerCase() === name.toLowerCase());
            // Enter añade y deja el foco para seguir; vacío o ya añadido, suelta el foco
            if (!name || exists) {
              setDraft("");
              e.currentTarget.blur();
              return;
            }
            add();
          }}
          placeholder="Añadir tech y pulsar Enter"
          className={inputCls}
        />
        <button
          type="button"
          onClick={add}
          className="text-xs px-2 rounded bg-white/5 text-gray-300 min-h-9"
        >
          +
        </button>
      </div>
    </div>
  );
}
