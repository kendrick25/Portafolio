// Estado de la interfaz que se conserva al cerrar un panel o recargar la página.
import { useEffect, useLayoutEffect, useState, type Dispatch, type RefObject, type SetStateAction } from "react";

const PREFIX = "portafolio-ui:";

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
  } catch {
    return null; // dato corrupto o storage bloqueado
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage bloqueado o lleno */
  }
}

/**
 * useState que recuerda su último valor en este navegador.
 * @param key sin ella, es un useState normal
 * @param isValid descarta lo guardado que ya no sirve (p. ej. una pestaña que no existe)
 */
export function useStoredState<T>(
  key: string | undefined,
  initial: T | (() => T),
  isValid: (value: unknown) => boolean = (value) => value !== null
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const saved = key ? read(key) : null;
    if (saved !== null && isValid(saved)) return saved as T;
    return typeof initial === "function" ? (initial as () => T)() : initial;
  });
  useEffect(() => {
    if (key) write(key, value);
  }, [key, value]);
  return [value, setValue];
}

/** Lo que tarda como mucho en llegar el contenido que se carga aparte (ms) */
const RESTORE_LIMIT = 4000;

/**
 * Recuerda el desplazamiento de un contenedor y lo recupera al montarse. Espera a que el contenido
 * tenga alto suficiente, y deja de intentarlo en cuanto el usuario se mueve.
 * @param view qué se está viendo: solo se recupera si es lo mismo que al guardar
 */
export function useStoredScroll(ref: RefObject<HTMLElement | null>, key: string, view: string): void {
  const [saved] = useState(() => read(key) as { view?: string; top?: number } | null);

  // Solo al montar: después, cada vista se abre desde arriba
  useLayoutEffect(() => {
    const box = ref.current;
    const top = saved?.view === view ? Number(saved.top) || 0 : 0;
    if (!box || top <= 0) return undefined;
    const started = performance.now();
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const restore = () => {
      box.scrollTop = top;
      if (Math.abs(box.scrollTop - top) > 1 && performance.now() - started < RESTORE_LIMIT) {
        frame = requestAnimationFrame(restore);
      }
    };
    restore();
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    return () => {
      stop();
      events.forEach((name) => window.removeEventListener(name, stop));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    let top = box.scrollTop;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      clearTimeout(timer);
      timer = undefined;
      write(key, { view, top: Math.round(top) });
    };
    const onScroll = () => {
      top = box.scrollTop;
      timer ??= setTimeout(save, 150);
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      box.removeEventListener("scroll", onScroll);
      // Cerrado o recargado antes de guardar
      if (timer !== undefined) save();
    };
  }, [ref, key, view]);
}
