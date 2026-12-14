import { useEffect, useState } from "react";
import { useTypewriter } from "../../../shared/presentation/hooks/typewriter";

/** Tras escribir, el cursor parpadea este tiempo y desaparece */
const CARET_LINGER_MS = 2400;

const gradientText = (from, to) => ({
  backgroundImage: `linear-gradient(to right, ${from}, ${to})`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
});

/** Cursor de ancho 0 (no mueve el texto) apoyado en la línea base */
const Caret = ({ color, blink }) => (
  <span aria-hidden="true" className="relative inline-block w-0">
    <span
      className={`absolute bottom-[-0.12em] left-[0.04em] h-[0.95em] w-[0.07em] rounded-full ${blink ? "animate-blink" : ""}`}
      style={{ backgroundColor: color }}
    />
  </span>
);

/**
 * Título con trozos en degradado que se escribe letra a letra. Las letras pendientes
 * ocupan ya su sitio (invisibles): el título no salta ni cambia de líneas al escribirse.
 * Los lectores de pantalla leen el texto completo desde el principio.
 * @param {{ segments: { text: string, from: string, to: string }[],
 *   typing: { enabled: boolean, speed: number }, active: boolean,
 *   className?: string, style?: React.CSSProperties }} props
 */
export function TypedHeading({ segments, typing, active, className, style }) {
  const text = segments.map((s) => s.text).join("");
  const { count, done, runKey } = useTypewriter(text, { ...typing, active });

  const [caretOff, setCaretOff] = useState(null);
  useEffect(() => {
    if (!done || !typing.enabled) return;
    const id = setTimeout(() => setCaretOff(runKey), CARET_LINGER_MS);
    return () => clearTimeout(id);
  }, [done, typing.enabled, runKey]);
  const showCaret = typing.enabled && caretOff !== runKey;

  // El cursor va en el trozo donde toca la siguiente letra (o al final del último)
  let caretSegment = segments.length - 1;
  let end = 0;
  for (let s = 0; s < segments.length; s++) {
    end += segments[s].text.length;
    if (count < end) {
      caretSegment = s;
      break;
    }
  }

  let start = 0;
  return (
    <h1 className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {segments.map((seg, s) => {
          const shown = Math.min(Math.max(count - start, 0), seg.text.length);
          start += seg.text.length;
          return (
            <span key={s} style={gradientText(seg.from, seg.to)}>
              {seg.text.slice(0, shown)}
              {showCaret && s === caretSegment ? <Caret color={seg.to} blink={done} /> : null}
              {shown < seg.text.length ? (
                <span className="invisible">{seg.text.slice(shown)}</span>
              ) : null}
            </span>
          );
        })}
      </span>
    </h1>
  );
}
