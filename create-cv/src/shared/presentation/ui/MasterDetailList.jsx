// Lista maestro–detalle al estilo MILORD (PhasesSection + PhasesListColumn)
// Cabecera con badge + alta · columna numerada con ↑/↓ · solo el ítem activo en el detalle.
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Layers,
  Plus,
  Trash2,
} from "lucide-react";
import { inputCls } from "./formStyles";


export function MasterDetailList({
  title = "Elementos",
  icon: Icon = Layers,
  items = [],
  onChange,
  onCreate,
  getItemId = (item, index) => item?.id ?? index,
  getItemLabel = (item) => item?.title || "Sin título",
  renderItem,
  createLabel = "Añadir",
  createPlaceholder = "Nombre del nuevo elemento…",
  emptyMessage = "Aún no hay elementos. Crea el primero arriba.",
  confirmDelete = true,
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
  /** Antepone el título de la lista en la cabecera del detalle («Lista · ítem») */
  detailPrefix = true,
  /** Cabecera del detalle; ocultarla si el contenido ya trae su propio título */
  detailHeader = true,
}) {
  const p = palette;
  const [activeId, setActiveId] = useState(() =>
    items.length ? getItemId(items[0], 0) : null
  );
  const [collapsed, setCollapsed] = useState(false);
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
    if (activeId === null || !ids.includes(activeId)) {
      setActiveId(ids[0] ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const activeIndex = items.findIndex(
    (it, i) => getItemId(it, i) === activeId
  );
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;

  const move = (index, direction) => {
    const next = [...items];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    const movedId = getItemId(next[target], target);
    setActiveId(movedId);
  };

  const removeAt = (index) => {
    const id = getItemId(items[index], index);
    if (
      confirmDelete &&
      !confirm(
        `¿Eliminar "${getItemLabel(items[index])}"? Esta acción no se puede deshacer en el panel.`
      )
    ) {
      return;
    }
    const next = items.filter((_, i) => i !== index);
    onChange(next);
    if (id === activeId) {
      setActiveId(next.length ? getItemId(next[0], 0) : null);
    }
  };

  const patchActive = (nextItem) => {
    if (activeIndex < 0) return;
    const next = items.map((it, i) => (i === activeIndex ? nextItem : it));
    onChange(next);
  };

  const handleCreate = (e) => {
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
            className="text-xs font-bold uppercase tracking-wider text-gray-300 truncate"
            style={p ? { color: p.muted } : undefined}
          >
            {title}
          </h3>
          {!minimal && (
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/5 border border-white/10 text-gray-400 tabular-nums">
              {items.length}
            </span>
          )}
        </div>
      </header>

      <div className="p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Columna lista */}
          <div
            className={`flex flex-col min-h-0 ${
              collapsed ? "lg:col-span-1" : "lg:col-span-4"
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
                  Lista [{items.length}]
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

            {/*
              Scroll interno: estilos globales de scrollbars.css (barra personalizada).
              pr-5 = hueco para la barra (no se monta sobre las cards).
            */}
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-5 pl-1">
              {items.map((item, idx) => {
                const id = getItemId(item, idx);
                const isSelected = id === activeId;
                const number = String(idx + 1).padStart(2, "0");
                const label = getItemLabel(item);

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
                      collapsed ? "p-2 justify-center" : "gap-2 p-2.5"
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
                      className={`flex min-w-0 flex-1 items-center gap-2 rounded text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${collapsed ? "justify-center" : ""}`}
                    >
                    {!(selectOnly && minimal) && (
                    <div
                      className={`flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-black ${
                        isSelected
                          ? "bg-cyan-500 text-white"
                          : "bg-white/10 text-gray-400"
                      } ${selectOnly ? "opacity-0" : ""}`}
                      aria-hidden={selectOnly || undefined}
                    >
                      {number}
                    </div>
                    )}

                    {!collapsed && (
                        <span
                          className="flex-1 min-w-0 font-bold text-xs text-gray-200 truncate"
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
            </div>

            {addForm && collapsed && <div className="mt-2">{addForm}</div>}
          </div>

          {/* Detalle: solo el activo */}
          <div
            className={`space-y-4 min-w-0 ${
              collapsed ? "lg:col-span-11" : "lg:col-span-8"
            }`}
          >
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
                    <span
                      className="text-[11px] font-bold uppercase tracking-wider text-gray-500"
                      style={p ? { color: p.muted } : undefined}
                    >
                      {detailPrefix
                        ? `${title} · ${getItemLabel(item)}`
                        : getItemLabel(item)}
                    </span>
                    {!selectOnly && (
                      <span className="font-mono text-[10px] text-gray-600 truncate max-w-[10rem]">
                        {String(id)}
                      </span>
                    )}
                  </div>
                  )}
                  <div className={`px-4 pb-4 ${detailHeader ? "" : "pt-4"}`}>
                    {renderItem(item, idx, (next) => patchActive(next))}
                  </div>
                </div>
              );
            })}
            {activeItem == null && items.length > 0 && (
              <p className="text-sm text-gray-500 text-center py-8">
                Selecciona un elemento de la lista.
              </p>
            )}
            {items.length === 0 && !addForm && (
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
