import { askConfirm } from "../../../shared/presentation/ui/confirm";
import type { Key, ReactNode } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { EyeButton } from "../../../shared/presentation/ui/EyeButton";
import { isItemHidden } from "../../domain/visibility";
import { DragHandle } from "../atoms/DragHandle";
import { useReorder } from "../hooks/useReorder";

const iconBtnCls =
  "p-1 rounded text-gray-500 hover:text-white hover:bg-white/5 disabled:opacity-20 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";

/**
 * Lista editable inline (textos u objetos): alta, orden ↑↓ y borrado.
 * Para listas cortas dentro de un detalle; colecciones grandes → MasterDetailList.
 */
export function ListEditor<T>({
  label,
  items = [],
  onChange,
  renderItem,
  createItem,
  addLabel = "Añadir",
  itemLabel = (_, index) => `Elemento ${index + 1}`,
  emptyMessage = "Sin elementos todavía.",
  setHidden,
}: {
  label: ReactNode;
  items?: T[];
  onChange: (next: T[]) => void;
  /** Campos del ítem; `patch` lo sustituye en la lista */
  renderItem: (item: T, index: number, patch: (next: T) => void) => ReactNode;
  createItem?: () => T;
  addLabel?: string;
  itemLabel?: (item: T, index: number) => string;
  emptyMessage?: string;
  /** Con esto, cada ítem lleva un ojo: devuelve el ítem oculto o visible */
  setHidden?: (item: T, hidden: boolean) => T;
}) {
  const { handleProps, rowProps, rowClass, move } = useReorder(items, onChange);

  const removeAt = async (index: number) => {
    const item = items[index];
    if (item === undefined) return;
    const accepted = await askConfirm({
      title: `¿Eliminar «${itemLabel(item, index)}»?`,
      message: setHidden ? "Si solo quieres que no salga en la web, usa el ojo." : undefined,
      confirmLabel: "Eliminar",
      tone: "danger",
    });
    if (!accepted) return;
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
          <span className="ml-2 font-mono text-gray-600 tabular-nums">
            {items.length}
          </span>
        </span>
        {createItem && (
          <button
            type="button"
            onClick={() => onChange([...items, createItem()])}
            className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 min-h-9"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            {addLabel}
          </button>
        )}
      </div>
      {items.map((item, index) => {
        const name = itemLabel(item, index);
        const hidden = isItemHidden(item);
        const patch = (next: T) => onChange(items.map((it, i) => (i === index ? next : it)));
        return (
          // key por índice: los campos editan el propio ítem (sin remontar)
          <div
            key={(item as { id?: Key } | null)?.id ?? index}
            {...rowProps(index)}
            className={`rounded-lg border border-white/10 bg-white/[0.03] p-3 space-y-2 transition-colors ${rowClass(index)}`}
          >
            <div className="flex items-center gap-2">
              <DragHandle {...handleProps(index, name)} />
              <span className="grid size-6 shrink-0 place-items-center rounded bg-white/10 font-mono text-[10px] font-bold text-gray-400">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={`flex-1 min-w-0 truncate text-xs text-gray-400 ${hidden ? "opacity-55" : ""}`}>
                {name}
              </span>
              {setHidden ? (
                <EyeButton name={name} hidden={hidden} onToggle={(next) => patch(setHidden(item, next))} />
              ) : null}
              <button
                type="button"
                onClick={() => move(index, index - 1)}
                disabled={index === 0}
                aria-label={`Subir ${name}`}
                title="Subir"
                className={iconBtnCls}
              >
                <ChevronUp aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(index, index + 1)}
                disabled={index === items.length - 1}
                aria-label={`Bajar ${name}`}
                title="Bajar"
                className={iconBtnCls}
              >
                <ChevronDown aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeAt(index)}
                aria-label={`Eliminar ${name}`}
                title="Eliminar"
                className={`${iconBtnCls} hover:!text-red-400`}
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
              </button>
            </div>
            {renderItem(item, index, patch)}
          </div>
        );
      })}
      {items.length === 0 && (
        <p className="text-xs text-gray-500">{emptyMessage}</p>
      )}
    </div>
  );
}
