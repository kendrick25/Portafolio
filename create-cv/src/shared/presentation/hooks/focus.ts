import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from "react";

const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/** Elementos enfocables y visibles dentro de `root` */
function focusableIn(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.closest("[inert]") && el.getClientRects().length > 0
  );
}

/* Pila de modales abiertos: Tab/Escape solo actúan sobre el de arriba
   (p. ej. MediaPicker abierto encima del panel admin). */
const stack: { root: HTMLElement }[] = [];

/**
 * Comportamiento de diálogo modal accesible:
 * - al abrir enfoca el primer control (o el contenedor);
 * - Tab / Shift+Tab quedan atrapados dentro;
 * - Escape llama a `onClose`;
 * - al cerrar devuelve el foco al elemento que lo abrió.
 * @param ref contenedor del diálogo
 */
export function useModalFocus(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onClose?: () => void
): void {
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const root = ref.current;
    if (!active || !root) return;

    const opener = document.activeElement;
    const entry = { root };
    stack.push(entry);

    if (!root.contains(document.activeElement)) {
      const [first] = focusableIn(root);
      if (first) first.focus({ preventScroll: true });
      else {
        if (!root.hasAttribute("tabindex")) root.setAttribute("tabindex", "-1");
        root.focus({ preventScroll: true });
      }
    }

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (stack[stack.length - 1] !== entry) return;
      if (e.key === "Escape" && closeRef.current) {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusableIn(root);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !root.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !root.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const i = stack.indexOf(entry);
      if (i !== -1) stack.splice(i, 1);
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [active, ref]);
}

/**
 * Navegación de teclado para un `role="tablist"` (patrón WAI-ARIA, activación automática):
 * ←/→ (y ↑/↓), Inicio y Fin mueven el foco y seleccionan. Cada tab necesita `data-tab`.
 * @param e evento del contenedor tablist
 */
export function handleTablistKeyDown(e: KeyboardEvent<HTMLElement>, onSelect: (key: string) => void): void {
  const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])')];
  const current = tabs.indexOf(document.activeElement as HTMLElement);
  if (current === -1) return;
  const target = ({
    ArrowRight: current + 1,
    ArrowDown: current + 1,
    ArrowLeft: current - 1,
    ArrowUp: current - 1,
    Home: 0,
    End: tabs.length - 1,
  } as Record<string, number>)[e.key];
  if (target === undefined) return;
  e.preventDefault();
  const next = tabs[(target + tabs.length) % tabs.length]!;
  next.focus();
  onSelect(next.dataset.tab ?? "");
}
