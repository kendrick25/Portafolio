// Mide si un párrafo supera N líneas y guarda si está expandido (lo pinta ClampedText).
import { useEffect, useId, useRef, useState } from "react";

/** Estado del recorte (lo que devuelve useClamp) */
export type Clamp = ReturnType<typeof useClamp>;

/** Estado del recorte de un párrafo de `lines` líneas; `content` vuelve a medir al cambiar */
export function useClamp(lines = 2, content?: unknown) {
  const ref = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // Alto completo del texto (scrollHeight también cuenta lo recortado) frente a N líneas
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
      setOverflows(el.scrollHeight > lineHeight * lines + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [content, lines]);

  return { ref, id, lines, expanded, overflows, toggle: () => setExpanded((v) => !v) };
}
