// Lista maestro–detalle al estilo MILORD (PhasesSection + PhasesListColumn)
// Cabecera con badge + alta · columna numerada con ↑/↓ · solo el ítem activo en el detalle.
import { useEffect, useRef, useState, type FormEvent, type Key, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Layers,
  Plus,
  Trash2,
} from "lucide-react";
import { askConfirm } from "./confirm";
import { EyeButton } from "./EyeButton";
import { inputCls } from "./formStyles";
import { useStoredState } from "../hooks/storedState";
import { ScrollArea } from "./ScrollArea";
import type { IconComponent } from "../icons/IconRegistry";

/** Colores opcionales de la lista (tema público); sin ellos, estilos oscuros del panel */
export interface MasterDetailPalette {
  border: string;
  surface: string;
  panel: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
}

/** Lo que la sección añade a la barra del título */
export interface ListHeader {
  /** Control a la derecha del título */
  action?: ReactNode;
  /** Aviso bajo el título */
  note?: ReactNode;
}

/** Entrada fija al principio de la lista: no se ordena, oculta ni elimina */
export interface PinnedEntry {
  id: string;
  label: string;
  content: ReactNode;
}

/** Con esto, cada fila lleva un ojo para mostrar u ocultar el elemento */
export interface ListVisibility<T> {
  isHidden: (item: T) => boolean;
  setHidden: (item: T, hidden: boolean) => void;
  /** Filas que llevan ojo; sin esto, todas */
  canHide?: (item: T) => boolean;
}

export interface MasterDetailListProps<T> {
  title?: string;
  icon?: IconComponent;
  header?: ListHeader;
  /** Entradas fijas antes de los elementos (p. ej. la cabecera de la sección) */
  pinned?: readonly PinnedEntry[];
  /** Rótulo entre las entradas fijas y los elementos */
  itemsLabel?: string;
  items?: T[];
  onChange?: (next: T[]) => void;
  /** Alta desde la cabecera; devolver el elemento creado lo selecciona */
  onCreate?: (label: string) => T | void;
  getItemId?: (item: T, index: number) => Key;
  getItemLabel?: (item: T) => string;
  /** Detalle del ítem activo; `patch` sustituye el ítem en la lista */
  renderItem?: (item: T, index: number, patch: (next: T) => void) => ReactNode;
  createLabel?: string;
  createPlaceholder?: string;
  emptyMessage?: string;
  confirmDelete?: boolean;
  /** false: los elementos no se pueden eliminar */
  canDelete?: boolean;
  visibility?: ListVisibility<T>;
  /** Con ella se recuerda el elemento abierto y si la lista está contraída */
  memoryKey?: string;
  selectOnly?: boolean;
  minimal?: boolean;
  palette?: MasterDetailPalette | null;
  detailHeader?: boolean;
}

/** id del ítem si lo tiene; si no, su posición */
const defaultItemId = (item: unknown, index: number): Key => {
  const id = (item as { id?: unknown } | null)?.id;
  return typeof id === "string" || typeof id === "number" ? id : index;
};

const defaultItemLabel = (item: unknown): string => {
  const title = (item as { title?: unknown } | null)?.title;
  return typeof title === "string" && title ? title : "Sin título";
};

/**
 * Iniciales para la lista contraída: «CTA primario» → «CP», «Fondo» → «Fo»,
 * «Análisis de datos» → «AD» (sin conectores como «de», «y», «no»)
 */
const CONNECTORS = new Set(
  "a al con de del e el en la las los no o para por que u un una y".split(" ")
);
function initials(label: string): string | null {
  const all = String(label).match(/[\p{L}\p{N}]+/gu) || [];
  const words = all.length > 1 ? all.filter((w) => !CONNECTORS.has(w)) : all;
  const [a, b] = words.length ? words : all;
  if (!a) return null;
  if (!b) {
    const [first = "", second = ""] = [...a];
    return first.toUpperCase() + second.toLowerCase();
  }
  return (([...a][0] ?? "") + ([...b][0] ?? "")).toUpperCase();
}

/** Iniciales por ítem; si dos coinciden (o no hay letras), esos usan su número */
function collapsedMarks(labels: string[]): string[] {
  const marks = labels.map(initials);
  return marks.map((mark, i) =>
    mark && marks.indexOf(mark) === marks.lastIndexOf(mark)
      ? mark
      : String(i + 1).padStart(2, "0")
  );
}

const NO_PINNED: readonly PinnedEntry[] = [];

export function MasterDetailList<T>({
  title = "Elementos",
  icon: Icon = Layers,
  header,
  pinned = NO_PINNED,
  itemsLabel,
  items = [],
  onChange,
  onCreate,
  getItemId = defaultItemId,
  getItemLabel = defaultItemLabel,
  renderItem,
  createLabel = "Añadir",
  createPlaceholder = "Nombre del nuevo elemento…",
  emptyMessage = "Aún no hay elementos. Crea el primero arriba.",
  confirmDelete = true,
  canDelete = true,
  visibility,
  memoryKey,
  /** Lista fija (p. ej. grupos de tema): sin alta, orden ni borrado */
  selectOnly = false,
  /**
   * Variante pública (sitio): sin badge, sin “Lista”, sin contraer/expandir.
   * El panel local no usa esta flag y conserva su chrome.
   */
  minimal = false,
  /**
   * Colores opcionales (p. ej. tema público claro/oscuro). Sin palette se usan
   * los estilos oscuros fijos del panel local.
   * { border, surface, panel, text, muted, accent, accentSoft }
   */
  palette = null,
  /** Cabecera del detalle; ocultarla si el contenido ya trae su propio título */
  detailHeader = true,
}: MasterDetailListProps<T>) {
  const p = palette;
  const [activeId, setActiveId] = useStoredState<Key | null>(memoryKey && `${memoryKey}-item`, () =>
    pinned[0]?.id ?? (items[0] !== undefined ? getItemId(items[0], 0) : null)
  );
  const [collapsed, setCollapsed] = useStoredState(memoryKey && `${memoryKey}-collapsed`, false);
  const [draft, setDraft] = useState("");
  const knownRef = useRef(items.map((it, i) => getItemId(it, i)));

  useEffect(() => {
    const ids = items.map((it, i) => getItemId(it, i));
    const added = ids.find((id) => !knownRef.current.includes(id));
    knownRef.current = ids;
    if (added !== undefined && added !== null) {
      setActiveId(added);
      return;
    }
    if (pinned.some((entry) => entry.id === activeId)) return;
    if (activeId === null || !ids.includes(activeId)) {
      setActiveId(ids[0] ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const activeIndex = items.findIndex(
    (it, i) => getItemId(it, i) === activeId
  );
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;
  const activePinned = pinned.find((entry) => entry.id === activeId);
  const marks = selectOnly && collapsed ? collapsedMarks(items.map(getItemLabel)) : [];

  const move = (index: number, direction: "up" | "down") => {
    const next = [...items];
    const target = direction === "up" ? index - 1 : index + 1;
    const a = next[index];
    const b = next[target];
    if (a === undefined || b === undefined) return;
    next[index] = b;
    next[target] = a;
    onChange?.(next);
    setActiveId(getItemId(a, target));
  };

  const removeAt = async (index: number) => {
    const item = items[index];
    if (item === undefined) return;
    const id = getItemId(item, index);
    if (confirmDelete) {
      const accepted = await askConfirm({
        title: `¿Eliminar «${getItemLabel(item)}»?`,
        message: `No se puede deshacer en el panel.${
          visibility ? " Si solo quieres que no salga en la web, usa el ojo." : ""
        }`,
        confirmLabel: "Eliminar",
        tone: "danger",
      });
      if (!accepted) return;
    }
    const next = items.filter((_, i) => i !== index);
    onChange?.(next);
    if (id === activeId) {
      setActiveId(next[0] !== undefined ? getItemId(next[0], 0) : null);
    }
  };

  const patchActive = (nextItem: T) => {
    if (activeIndex < 0) return;
    const next = items.map((it, i) => (i === activeIndex ? nextItem : it));
    onChange?.(next);
  };

  const handleCreate = (e?: FormEvent) => {
    e?.preventDefault?.();
    const label = draft.trim();
    if (!label || !onCreate) return;
    const created = onCreate(label);
    setDraft("");
    if (created && typeof created === "object") {
      const id = getItemId(created, items.length);
      if (id != null) setActiveId(id);
    }
  };

  const addForm =
    onCreate && !selectOnly ? (
      <form
        onSubmit={handleCreate}
        className={`flex items-center gap-2 ${collapsed ? "flex-col" : "w-full"}`}
      >
        {!collapsed && (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={createPlaceholder}
            className={`${inputCls} flex-1 min-w-0`}
            aria-label={createPlaceholder}
          />
        )}
        <button
          type="submit"
          disabled={!draft.trim()}
          title={createLabel}
          aria-label={createLabel}
          className="inline-flex items-center justify-center gap-1.5 text-xs px-3 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white min-h-9 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 shrink-0"
        >
          <Plus aria-hidden="true" className="size-3.5" />
          {!collapsed && createLabel}
        </button>
      </form>
    ) : null;

  return (
    <section
      className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden"
      style={p ? { borderColor: p.border, backgroundColor: p.surface } : undefined}
    >
      {/* Cabecera: solo título + badge + contraer (sin alta) */}
      <header
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-white/[0.02]"
        style={p ? { borderColor: p.border, backgroundColor: "transparent" } : undefined}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="text-cyan-400 shrink-0"
            aria-hidden="true"
            style={p ? { color: p.accent } : undefined}
          >
            <Icon className="size-5" />
          </span>
          <h3
            className={`text-gray-300 truncate ${minimal ? "text-base font-semibold" : "text-xs font-bold uppercase tracking-wider"}`}
            style={p ? { color: p.text } : undefined}
          >
            {title}
          </h3>
          {!minimal && (
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 border border-white/10 text-gray-400 tabular-nums">
              {items.length}
            </span>
          )}
        </div>
        {header?.action}
        {header?.note ? <p className="w-full text-xs text-gray-400">{header.note}</p> : null}
      </header>

      <div className="p-4">
        {/* Contraída, la lista ocupa lo que miden sus tarjetas (1/12 no basta en el panel) */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            collapsed ? "lg:grid-cols-[auto_minmax(0,1fr)]" : "lg:grid-cols-12"
          }`}
        >
          {/* Columna lista */}
          <div
            className={`flex flex-col min-h-0 ${
              collapsed ? "" : "lg:col-span-4"
            }`}
          >
            <div
              className={`flex items-center justify-between px-1 pb-2 shrink-0 ${
                minimal ? "hidden" : ""
              }`}
            >
              {!collapsed && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                  <Layers
                    aria-hidden="true"
                    className="size-3.5 text-cyan-400"
                  />
                  Lista
                </span>
              )}
              <button
                type="button"
                onClick={() => setCollapsed((v) => !v)}
                className="ml-auto p-1.5 text-gray-500 hover:text-cyan-300 rounded hover:bg-white/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                title={collapsed ? "Expandir lista" : "Contraer lista"}
                aria-label={collapsed ? "Expandir lista" : "Contraer lista"}
              >
                {collapsed ? (
                  <ChevronsRight className="size-4" />
                ) : (
                  <ChevronsLeft className="size-4" />
                )}
              </button>
            </div>

            {/* Scroll interno con barra propia (ScrollArea): va en su columna, sin tapar las cards */}
            <ScrollArea
              outerClassName={`max-h-[70vh] ${
                // En la web, apilada en móvil: sin barra ni su columna, a lo ancho del detalle
                minimal ? "max-lg:max-h-none max-lg:gap-0 max-lg:[&>[aria-hidden]]:hidden" : ""
              }`}
              className={`space-y-2 px-1 py-0.5 ${minimal ? "max-lg:px-0" : ""}`}
            >
              {pinned.map((entry) => {
                const isSelected = entry.id === activeId;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={collapsed ? entry.label : undefined}
                    title={collapsed ? entry.label : undefined}
                    onClick={() => setActiveId(entry.id)}
                    className={`flex w-full items-center gap-2 rounded-lg border text-left transition-[border-color,background-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                      collapsed ? "justify-center p-2" : "min-h-13 px-3.5 py-2.5"
                    } ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-400/70 shadow-md"
                        : "bg-white/[0.02] border-white/10 hover:border-white/25"
                    }`}
                  >
                    {collapsed ? (
                      <span
                        className={`grid size-8 place-items-center rounded-md font-mono text-[11px] font-black ${
                          isSelected ? "bg-cyan-500 text-white" : "bg-white/10 text-gray-400"
                        }`}
                      >
                        {initials(entry.label)}
                      </span>
                    ) : (
                      <span className="min-w-0 truncate text-xs font-bold text-gray-200">{entry.label}</span>
                    )}
                  </button>
                );
              })}
              {pinned.length > 0 && itemsLabel && !collapsed ? (
                <p className="px-1 pt-2 text-[11px] font-medium text-gray-500">{itemsLabel}</p>
              ) : null}

              {items.map((item, idx) => {
                const id = getItemId(item, idx);
                const isSelected = id === activeId;
                const number = String(idx + 1).padStart(2, "0");
                const label = getItemLabel(item);
                const hidden = visibility?.isHidden(item) ?? false;

                return (
                  <div
                    key={String(id)}
                    onClick={() => setActiveId(id)}
                    title={
                      collapsed ? `${title} ${number}: ${label}` : undefined
                    }
                    style={
                      p
                        ? {
                            borderColor: isSelected ? p.accent : p.border,
                            backgroundColor: isSelected
                              ? p.accentSoft
                              : "transparent",
                          }
                        : undefined
                    }
                    className={`flex items-center rounded-lg border cursor-pointer transition-[border-color,background-color,box-shadow] ${
                      collapsed ? "p-2 justify-center" : minimal ? "min-h-11 gap-2 px-3.5" : selectOnly ? "min-h-13 px-3.5 py-2.5" : "gap-2 p-2.5"
                    } ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-400/70 shadow-md"
                        : "bg-white/[0.02] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={collapsed ? label : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveId(id);
                      }}
                      className={`${hidden ? "opacity-55" : ""} flex min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${collapsed ? "justify-center" : ""}`}
                    >
                    {(!selectOnly || (collapsed && !minimal)) && (
                    <div
                      className={`flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-black ${
                        isSelected
                          ? "bg-cyan-500 text-white"
                          : "bg-white/10 text-gray-400"
                      }`}
                      aria-hidden={selectOnly || undefined}
                    >
                      {/* Lista fija sin numeración: al contraerse, las iniciales identifican cada ítem */}
                      {selectOnly ? marks[idx] : number}
                    </div>
                    )}

                    {!collapsed && (
                        <span
                          className={`flex-1 min-w-0 text-gray-200 truncate ${minimal ? "text-sm font-medium" : "font-bold text-xs"}`}
                          style={
                            p ? { color: isSelected ? p.text : p.muted } : undefined
                          }
                        >
                          {label}
                        </span>
                    )}
                    </button>

                    {!collapsed && (
                      <>
                        {visibility && (visibility.canHide?.(item) ?? true) ? (
                          <EyeButton
                            name={label}
                            hidden={hidden}
                            onToggle={(next) => visibility.setHidden(item, next)}
                          />
                        ) : null}
                        {!selectOnly && (
                          <>
                            <div className="flex flex-col shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  move(idx, "up");
                                }}
                                className="p-0.5 text-gray-500 hover:text-white disabled:opacity-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded"
                                title="Subir"
                                aria-label={`Subir ${label}`}
                              >
                                <ChevronUp className="size-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === items.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  move(idx, "down");
                                }}
                                className="p-0.5 text-gray-500 hover:text-white disabled:opacity-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded"
                                title="Bajar"
                                aria-label={`Bajar ${label}`}
                              >
                                <ChevronDown className="size-3" />
                              </button>
                            </div>

                            {canDelete ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeAt(idx);
                                }}
                                className="p-1 shrink-0 rounded border border-white/10 text-gray-500 hover:text-red-400 hover:border-red-500/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                                title="Eliminar"
                                aria-label={`Eliminar ${label}`}
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            ) : null}
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {items.length === 0 && !collapsed && (
                <p className="py-6 text-center text-sm text-gray-500">
                  {emptyMessage}
                </p>
              )}

              {/* Alta al final de la columna izquierda */}
              {addForm && !collapsed && <div className="pt-1">{addForm}</div>}
            </ScrollArea>

            {addForm && collapsed && <div className="mt-2">{addForm}</div>}
          </div>

          {/* Detalle: solo el activo */}
          <div
            className={`space-y-4 min-w-0 ${
              collapsed ? "" : "lg:col-span-8"
            }`}
          >
            {activePinned ? (
              <div
                key={activePinned.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/70 p-4"
              >
                <h4 className="mb-3 text-sm font-semibold tracking-tight text-cyan-200">{activePinned.label}</h4>
                {activePinned.content}
              </div>
            ) : null}
            {items.map((item, idx) => {
              const id = getItemId(item, idx);
              const isActive = id === activeId;
              if (!isActive || !renderItem) return null;
              return (
                <div
                  key={String(id)}
                  className="rounded-xl border border-white/10 bg-zinc-900/70 p-0 overflow-hidden"
                  style={
                    p ? { borderColor: p.border, backgroundColor: p.panel } : undefined
                  }
                >
                  {detailHeader && (
                  <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2">
                    <h4
                      className="min-w-0 text-sm font-semibold tracking-tight text-cyan-200"
                      style={p ? { color: p.muted } : undefined}
                    >
                      {getItemLabel(item)}
                    </h4>
                    {!selectOnly && (
                      <span className="font-mono text-[10px] text-gray-600 truncate max-w-[10rem]">
                        {String(id)}
                      </span>
                    )}
                  </div>
                  )}
                  <div className={`px-4 pb-4 ${detailHeader ? "" : "pt-4"}`}>
                    {renderItem(item, idx, (next: T) => patchActive(next))}
                  </div>
                </div>
              );
            })}
            {activeItem == null && !activePinned && items.length > 0 && (
              <p className="text-sm text-gray-500 text-center py-8">
                Selecciona un elemento de la lista.
              </p>
            )}
            {items.length === 0 && !activePinned && !addForm && (
              <p className="text-sm text-gray-500 text-center py-8">
                Selecciona un elemento de la lista.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
