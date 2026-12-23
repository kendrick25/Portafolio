import { useCallback, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { opensUpward, useAnchored } from "../../../shared/presentation/hooks/anchored";
import { getIcon, ICON_NAMES } from "../../../shared/presentation/icons/IconRegistry";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { ScrollArea } from "../../../shared/presentation/ui/ScrollArea";

/** Separación entre el botón y su lista, y con el borde de la ventana (px) */
const PICKER_GAP = 4;
const PICKER_MARGIN = 8;

/**
 * Selector de icono del registry: un botón cuadrado solo con el icono.
 * La lista se abre flotando sobre el panel. `label` queda como nombre accesible.
 */
export function IconPicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string | undefined;
  onChange: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<CSSProperties>({});
  const selected = value || "";
  const SelectedIcon = getIcon(selected);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = (refocus = false) => {
    setOpen(false);
    setQuery("");
    if (refocus) triggerRef.current?.focus();
  };

  /** Debajo del botón, o encima si abajo no cabe; siempre dentro de la ventana */
  const position = useCallback(() => {
    const button = triggerRef.current;
    const list = listRef.current;
    if (!button || !list) return;
    const box = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = list;
    const up = opensUpward(box, height, PICKER_GAP + PICKER_MARGIN);
    const inside = (at: number, size: number, limit: number) =>
      Math.max(PICKER_MARGIN, Math.min(at, limit - size - PICKER_MARGIN));
    setPlace({
      left: inside(box.left, width, window.innerWidth),
      top: inside(up ? box.top - height - PICKER_GAP : box.bottom + PICKER_GAP, height, window.innerHeight),
    });
  }, []);

  // Clic fuera, o foco que sale con Tab, cierra la lista
  useAnchored({
    open,
    anchorRef: triggerRef,
    listRef,
    position,
    content: query,
    onLeave: () => close(),
    closeOnFocusOut: true,
  });

  const filtered = query.trim()
    ? ICON_NAMES.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase()))
    : ICON_NAMES;

  return (
    <div
      onKeyDown={(e) => {
        // Escape cierra solo la lista, no el panel que la contiene
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
    >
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

      {/* Portal al diálogo: las tarjetas no recortan la lista y el foco sigue dentro del panel */}
      {open
        ? createPortal(
            <div
              ref={listRef}
              className="fixed z-30 w-[min(22rem,80vw)] space-y-2 rounded-lg border border-white/10 bg-zinc-900/95 p-2 shadow-xl backdrop-blur"
              style={place}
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
            </div>,
            triggerRef.current?.closest('[role="dialog"]') ?? document.body
          )
        : null}
    </div>
  );
}
