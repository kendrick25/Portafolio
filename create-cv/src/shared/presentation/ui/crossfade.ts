// Fundido entre archivos sin parpadeos (mismo sistema que MICRO-APP): el que sale se queda
// debajo hasta que el que entra está listo y ha terminado de aparecer encima.
import { useCallback, useEffect, useRef, useState } from "react";

/** Con una conexión muy lenta no se espera más: se muestra lo que haya */
const MAX_WAIT_MS = 4000;

/** Capas visibles, de abajo arriba. `show(id)` pone una encima; tras el fundido se retiran las demás */
export function useCrossfadeStack(activeId: string, ids: readonly string[], fadeMs: number) {
  const [stack, setStack] = useState<readonly string[]>([activeId]);

  const show = useCallback((id: string) => {
    setStack((prev) => (prev.at(-1) === id ? prev : [...prev.filter((other) => other !== id), id]));
  }, []);

  useEffect(() => {
    if (stack.length < 2) return;
    const timer = setTimeout(() => setStack((prev) => prev.slice(-1)), fadeMs + 200);
    return () => clearTimeout(timer);
  }, [stack, fadeMs]);

  // Si cambia la lista (panel) y no queda ninguna capa, la activa se ve directamente
  const alive = stack.filter((id) => ids.includes(id));
  return { stack: alive.length > 0 ? alive : [activeId], show };
}

/** Avisa con `onShow` cuando la capa activa se puede enseñar */
export function useShowWhenReady(isActive: boolean, onShow: () => void) {
  const [ready, setReady] = useState(false);
  const onShowRef = useRef(onShow);
  useEffect(() => {
    onShowRef.current = onShow;
  });

  const markReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!isActive) return;
    if (ready) {
      onShowRef.current();
      return;
    }
    const timer = setTimeout(() => onShowRef.current(), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, [isActive, ready]);

  return { ready, markReady };
}
