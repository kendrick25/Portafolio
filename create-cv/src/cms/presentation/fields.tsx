import { useEffect, useRef, useState, type InputHTMLAttributes, type Key, type ReactNode } from "react";
import { CalendarDays, ChevronDown, ChevronUp, Plus, Trash2, X } from "lucide-react";
import { formatDate, isIsoDate } from "../../shared/application/date";
import { getIcon, ICON_NAMES } from "../../shared/presentation/icons/IconRegistry";
import { normalizeTech, type TechInput } from "../../shared/presentation/icons/techs";
import { inputCls } from "../../shared/presentation/ui/formStyles";
import { ScrollArea } from "../../shared/presentation/ui/ScrollArea";
import { DragHandle } from "./DragHandle";
import { useReorder } from "./useReorder";
import type { Content } from "../domain/types";

/** Ruta dentro del contenido: claves de objeto e índices de lista */
export type ContentPath = (string | number)[];

/** Escribe un valor en una ruta del contenido (ver updatePath) */
export type SetPath = (path: ContentPath, value: unknown) => void;

/** Props de las pestañas del panel que editan el contenido */
export interface PanelProps {
  content: Content;
  set: SetPath;
}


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

/**
 * Fecha con calendario (input date nativo, calendario oscuro). Guarda "AAAA-MM-DD";
 * vacío = sin fecha. Si el valor es un texto antiguo escrito a mano, se avisa.
 */
export function DateField({
  label,
  value,
  onChange,
}: {
  label: ReactNode;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const iso = isIsoDate(value) ? value : "";
  const legacy = value && !iso ? value : "";
  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-gray-400">{label}</span>
        <span className="relative block">
            <CalendarDays
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cyan-400"
            />
            <input
              type="date"
              value={iso}
              onChange={(e) => onChange(e.target.value)}
              className={`${inputCls} pl-9 [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100`}
            />
        </span>
      </label>
      <div className="flex min-h-5 items-center justify-between gap-2 text-[11px]">
        <span className="text-gray-500">
          {iso ? <>En la web: <span className="text-gray-300">{formatDate(iso)}</span></> : legacy ? (
            <span className="text-amber-300/80">Texto anterior: «{legacy}». Elige la fecha en el calendario.</span>
          ) : "Sin fecha"}
        </span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-gray-400 hover:bg-white/5 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X aria-hidden="true" className="size-3" />
            Quitar fecha
          </button>
        ) : null}
      </div>
    </div>
  );
}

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

/** Casilla con texto de ayuda debajo */
export function CheckField({
  label,
  hint,
  checked,
  onChange,
}: {
  label: ReactNode;
  hint?: ReactNode;
  checked: boolean | undefined;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-xs text-gray-300">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-3.5 shrink-0 accent-cyan-400"
      />
      <span>
        {label}
        {hint ? <span className="block text-[11px] text-gray-500">{hint}</span> : null}
      </span>
    </label>
  );
}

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

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: ReactNode;
  value: string | undefined;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-zinc-900">
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Selector de icono del registry.
 * `compact`: solo el icono (cuadrado), sin etiqueta visible ni nombre;
 *   la lista se abre flotando debajo. `label` queda como nombre accesible.
 */
export function IconPicker({
  label,
  value,
  onChange,
  compact = false,
}: {
  label?: string;
  value: string | undefined;
  onChange: (name: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = value || "";
  const SelectedIcon = getIcon(selected);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = (refocus = false) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  };

  // Clic fuera cierra la lista
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const filtered = query.trim()
    ? ICON_NAMES.filter((n) =>
        n.toLowerCase().includes(query.trim().toLowerCase())
      )
    : ICON_NAMES;

  return (
    <div
      ref={rootRef}
      className={compact ? "relative" : "space-y-1.5"}
      onKeyDown={(e) => {
        // Escape cierra solo la lista, no el panel que la contiene
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
    >
      {compact ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={`${label || "Icono"}: ${selected || "sin icono"}. Cambiar`}
          title={selected ? `${selected} · cambiar icono` : "Elegir icono"}
          className="grid size-9 shrink-0 place-items-center rounded border border-white/10 bg-white/5 text-cyan-300 hover:border-cyan-400/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          {SelectedIcon ? (
            <SelectedIcon aria-hidden="true" className="size-4" />
          ) : (
            <span aria-hidden="true" className="text-xs text-gray-500">—</span>
          )}
        </button>
      ) : (
      <div className="space-y-1.5">
        {label ? (
          <span className="block text-xs font-medium text-gray-400">
            {label}
          </span>
        ) : null}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={label || "Elegir icono"}
          className="inline-flex items-center gap-2 px-2 py-1.5 rounded border border-white/10 bg-white/5 text-xs text-gray-200 hover:bg-white/10 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <span
            className="size-5 grid place-items-center rounded bg-cyan-500/15 text-cyan-300"
            aria-hidden="true"
          >
            {SelectedIcon ? (
              <SelectedIcon className="size-3.5" />
            ) : (
              <span className="text-[10px] text-gray-500">—</span>
            )}
          </span>
          <span className="font-mono text-[10px] text-gray-400 max-w-[7rem] truncate">
            {selected || "sin icono"}
          </span>
        </button>
      </div>
      )}

      {open && (
        <div
          className={`rounded-lg border border-white/10 bg-zinc-900/95 p-2 space-y-2 shadow-xl ${
            compact ? "absolute left-0 top-full z-30 mt-1 w-[min(22rem,80vw)] backdrop-blur" : ""
          }`}
        >
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar icono…"
              className={inputCls}
              aria-label="Buscar icono"
              autoFocus
            />
            <button
              type="button"
              onClick={() => {
                onChange("");
                close(true);
              }}
              className="text-xs px-2 rounded bg-white/5 text-gray-300 hover:bg-white/10 min-h-9 shrink-0"
              title="Quitar icono"
            >
              Quitar
            </button>
          </div>

          <ScrollArea
            role="listbox"
            aria-label="Lista de iconos"
            outerClassName="max-h-56"
            className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 pl-1 pr-1 pb-1"
          >
            {filtered.map((name) => {
              const Icon = getIcon(name);
              const isActive = name === selected;
              return (
                <button
                  key={name}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  title={name}
                  onClick={() => {
                    onChange(name);
                    close(true);
                  }}
                  className={`aspect-square grid place-items-center rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    isActive
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : "border-white/10 bg-white/5 text-gray-300 hover:border-blue-400/50 hover:text-white"
                  }`}
                >
                  {Icon ? (
                    <Icon className="size-5" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="col-span-full text-xs text-gray-500 py-3 text-center">
                Sin resultados
              </p>
            )}
          </ScrollArea>

          <p className="text-[10px] text-gray-500">
            {filtered.length} iconos · clic para seleccionar
          </p>
        </div>
      )}
    </div>
  );
}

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
}) {
  const { handleProps, rowProps, rowClass, move } = useReorder(items, onChange);

  const removeAt = (index: number) => {
    const item = items[index];
    if (item === undefined || !confirm(`¿Eliminar "${itemLabel(item, index)}"?`)) return;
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
              <span className="flex-1 min-w-0 truncate text-xs text-gray-400">
                {name}
              </span>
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
            {renderItem(item, index, (next: T) =>
              onChange(items.map((it, i) => (i === index ? next : it)))
            )}
          </div>
        );
      })}
      {items.length === 0 && (
        <p className="text-xs text-gray-500">{emptyMessage}</p>
      )}
    </div>
  );
}

export function ArrayChips({
  label,
  value = [],
  onChange,
}: {
  label: ReactNode;
  value?: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const { handleProps, rowProps, rowClass } = useReorder(value, onChange);
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <div className="flex flex-wrap gap-1.5 mb-1.5">
        {value.map((item, i) => (
          <span
            key={`${item}-${i}`}
            {...rowProps(i)}
            className={`inline-flex items-center gap-1 text-xs bg-blue-500/10 text-blue-300 rounded-full border border-transparent pl-0.5 pr-2 py-0.5 transition-colors ${rowClass(i)}`}
          >
            <DragHandle {...handleProps(i, item)} className="!min-h-6 !w-5 rounded-full" />
            {item}
            <button
              type="button"
              aria-label={`Quitar ${item}`}
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="hover:text-white"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const v = draft.trim();
              if (v && !value.includes(v)) onChange([...value, v]);
              setDraft("");
            }
          }}
          placeholder="Añadir y pulsar Enter"
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => {
            const v = draft.trim();
            if (v && !value.includes(v)) onChange([...value, v]);
            setDraft("");
          }}
          className="text-xs px-2 rounded bg-white/5 text-gray-300 min-h-9"
        >
          +
        </button>
      </div>
    </div>
  );
}

/**
 * Techs con icono opcional: string | { name, icon }.
 * Cada chip permite elegir icono del registry.
 */
/** Tech ya normalizado (lo que guarda TechChips) */
type TechItem = { name: string; icon: string };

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
                compact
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

export function AdminSection({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
      <h3 className="text-sm font-semibold text-cyan-300 tracking-wide">
        {title}
      </h3>
      {children}
    </section>
  );
}
