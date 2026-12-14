import { useEffect, useState } from "react";
import { typingDelay } from "../../application/typing";

/** Pausa antes de la primera letra */
const START_DELAY_MS = 250;

/**
 * Cuántas letras de `text` se ven. Empieza cuando `active` (p. ej. al terminar la
 * pantalla de carga) y vuelve a empezar si cambian el texto o la velocidad.
 * Desactivada: el texto completo desde el principio.
 * @returns {{ count: number, done: boolean, runKey: string }} `runKey` cambia en cada nueva pasada
 */
export function useTypewriter(text, { enabled, speed, active }) {
  const runKey = `${enabled}|${speed}|${text}`;
  const [progress, setProgress] = useState({ key: runKey, count: 0 });

  useEffect(() => {
    if (!enabled || !active) return;
    let i = 0;
    let timer;
    const tick = () => {
      i += 1;
      setProgress({ key: runKey, count: i });
      if (i < text.length) timer = setTimeout(tick, typingDelay(text, i, speed));
    };
    timer = setTimeout(tick, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [enabled, active, speed, text, runKey]);

  if (!enabled) return { count: text.length, done: true, runKey };
  const count = progress.key === runKey ? progress.count : 0;
  return { count, done: count >= text.length, runKey };
}
