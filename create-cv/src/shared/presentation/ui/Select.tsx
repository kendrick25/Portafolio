// Desplegable propio (sustituye a <select>): mismo aspecto en todos los navegadores, con icono y
// descripción por opción. Patrón WAI-ARIA «select-only combobox»: el foco no sale del botón.
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEventHandler,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { stripAccents } from "../../application/text";
import { opensUpward, useAnchored } from "../hooks/anchored";
import { getIcon } from "../icons/IconRegistry";
import type { IconComponent } from "../icons/IconRegistry";

export interface SelectOption {
  value: string;
  label: string;
  /** Segunda línea, más tenue */
  hint?: string;
  /** Dato a la derecha (p. ej. el precio) */
  meta?: string;
  /** Nombre del registro de iconos o el propio componente */
  icon?: string | IconComponent;
}

export interface SelectPalette {
  background: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  /** Fondo de la opción señalada */
  highlight: string;
}

/** Colores del panel de administración */
const PANEL_PALETTE: SelectPalette = {
  background: "#18181b",
  border: "rgba(255, 255, 255, 0.14)",
  text: "#f4f4f5",
  muted: "#a1a1aa",
  accent: "#22d3ee",
  highlight: "rgba(255, 255, 255, 0.08)",
};

const GAP = 6;
const MAX_HEIGHT = 400;
/** Tiempo sin teclear tras el que empieza una búsqueda nueva */
const TYPE_AHEAD_MS = 600;

const plain = (text: string) => stripAccents(text).toLowerCase();

const OptionIcon = ({ icon, ...rest }: { icon: SelectOption["icon"]; className: string; style?: CSSProperties }) => {
  const Icon = typeof icon === "string" ? getIcon(icon) : icon;
  return Icon ? <Icon aria-hidden="true" {...rest} /> : null;
};

/**
 * @param options opciones en orden; si `value` no está entre ellas se muestra `placeholder`
 * @param className, style aspecto del botón (el del campo de texto vecino)
 * @param palette colores de la lista; por defecto, los del panel
 * @param labelledBy id del elemento que hace de etiqueta
 */
export function Select({
  id,
  name,
  value,
  options,
  onChange,
  labelledBy,
  placeholder = "Elige una opción",
  palette = PANEL_PALETTE,
  className = "",
  style,
  disabled,
  onFocus,
  onBlur,
}: {
  id?: string;
  name?: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  labelledBy: string;
  placeholder?: string;
  palette?: SelectPalette;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  onFocus?: FocusEventHandler<HTMLButtonElement>;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
}) {
  const autoId = useId();
  const buttonId = id ?? `${autoId}-button`;
  const listId = `${autoId}-list`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  /** Opción señalada con el teclado o el ratón */
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<CSSProperties>({});

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = options[selectedIndex];

  const show = () => {
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  };
  const choose = (index: number) => {
    const option = options[index];
    setOpen(false);
    if (option && option.value !== value) onChange(option.value);
  };

  /** Debajo del botón, o encima si abajo no cabe */
  const position = useCallback(() => {
    const button = buttonRef.current;
    const list = listRef.current;
    if (!button || !list) return;
    const box = button.getBoundingClientRect();
    const wanted = Math.min(MAX_HEIGHT, list.scrollHeight + 2);
    const up = opensUpward(box, wanted, GAP * 2);
    const room = (up ? box.top : window.innerHeight - box.bottom) - GAP * 2;
    setPlace({
      left: box.left,
      width: box.width,
      maxHeight: Math.max(96, Math.min(MAX_HEIGHT, room)),
      ...(up ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    });
  }, []);

  useAnchored({ open, anchorRef: buttonRef, listRef, position, content: options, onLeave: () => setOpen(false) });

  // La opción señalada, siempre a la vista (sin mover la página)
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop - 4;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight + 4;
    }
  }, [open, active, place]);

  /** Escribir salta a la opción que empieza así; repetir una letra pasa a la siguiente */
  const typeAhead = (key: string) => {
    const now = Date.now();
    const previous = now - typed.current.at < TYPE_AHEAD_MS ? typed.current.text : "";
    const text = previous + plain(key);
    typed.current = { text, at: now };
    const same = [...text].every((c) => c === text[0]);
    const query = same ? text[0]! : text;
    const from = open ? active : selectedIndex;
    const start = same ? from + 1 : Math.max(0, from);
    for (let i = 0; i < options.length; i++) {
      const index = (start + i) % options.length;
      if (!plain(options[index]!.label).startsWith(query)) continue;
      if (open) setActive(index);
      else choose(index);
      return;
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const { key } = e;
    if (e.ctrlKey || e.metaKey) return;
    const letter = key.length === 1 && key !== " ";
    if (letter) {
      e.preventDefault();
      typeAhead(key);
      return;
    }
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
      PageDown: Math.min(last, active + 6),
      PageUp: Math.max(0, active - 6),
    };
    if (key in moves) {
      e.preventDefault();
      setActive(moves[key]!);
    } else if (key === "Enter" || key === " ") {
      e.preventDefault();
      choose(active);
    } else if (key === "Escape") {
      // Cierra solo la lista, no el panel o modal que la contiene
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (key === "Tab") choose(active);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        id={buttonId}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelledBy} ${buttonId}`}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={(e) => {
          setOpen(false);
          onBlur?.(e);
        }}
        className={`flex cursor-pointer items-center gap-2 text-left disabled:cursor-default disabled:opacity-40 ${className}`}
        style={style}
      >
        {selected?.icon ? (
          <OptionIcon icon={selected.icon} className="size-4 shrink-0" style={{ color: palette.accent }} />
        ) : null}
        <span className="min-w-0 flex-1 truncate">{selected?.label ?? placeholder}</span>
        {selected?.meta ? <span className="shrink-0 text-[0.85em] opacity-75">{selected.meta}</span> : null}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 opacity-70 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {name ? <input type="hidden" name={name} value={value} /> : null}

      {/* Portal: ni los contenedores con scroll ni los que tienen transform recortan la lista */}
      {open
        ? createPortal(
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={labelledBy}
              // El foco sigue en el botón al pulsar la lista
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => e.stopPropagation()}
              className="fixed z-[80] overflow-y-auto overscroll-contain rounded-lg border p-1 text-sm shadow-[0_16px_40px_rgba(0,0,0,0.35)] motion-safe:animate-[select-in_120ms_ease-out]"
              style={{
                ...place,
                backgroundColor: palette.background,
                borderColor: palette.border,
                color: palette.text,
                scrollbarWidth: "thin",
                scrollbarColor: `${palette.border} transparent`,
              }}
            >
              {options.map((option, i) => {
                const isSelected = i === selectedIndex;
                return (
                  <li
                    key={option.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => choose(i)}
                    onPointerMove={() => setActive(i)}
                    className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 py-2"
                    style={{ backgroundColor: i === active ? palette.highlight : undefined }}
                  >
                    {option.icon ? (
                      <OptionIcon
                        icon={option.icon}
                        className="size-4 shrink-0"
                        style={{ color: isSelected ? palette.accent : palette.muted }}
                      />
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span className={`block ${isSelected ? "font-semibold" : ""}`}>{option.label}</span>
                      {option.hint ? (
                        <span className="block text-xs" style={{ color: palette.muted }}>
                          {option.hint}
                        </span>
                      ) : null}
                    </span>
                    {option.meta ? (
                      <span className="shrink-0 text-xs tabular-nums" style={{ color: palette.muted }}>
                        {option.meta}
                      </span>
                    ) : null}
                    <Check
                      aria-hidden="true"
                      className={`size-4 shrink-0 ${isSelected ? "" : "invisible"}`}
                      style={{ color: palette.accent }}
                    />
                  </li>
                );
              })}
            </ul>,
            document.body
          )
        : null}
    </>
  );
}
