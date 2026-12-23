import { useEffect, useState, type CSSProperties } from "react";
import type { TypingConfig } from "../../../shared/application/typing";

/** Trozo del título con su degradado (`from` y `to` iguales = color liso) */
export interface HeadingSegment {
  text: string;
  from: string;
  to: string;
}
import { useTypewriter } from "../../../shared/presentation/hooks/typewriter";

/** Tras escribir, el cursor parpadea este tiempo y desaparece */
const CARET_LINGER_MS = 2400;

/**
 * Un solo color va como color de texto y no como degradado recortado: el modo oscuro forzado de
 * algunos navegadores (Samsung Internet) oscurece los fondos y dejaría el título casi invisible.
 */
const textPaint = (from: string, to: string): CSSProperties =>
  from === to
    ? { color: from }
    : {
        backgroundImage: `linear-gradient(to right, ${from}, ${to})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      };

/**
 * Cursor fuera del flujo, apoyado en la línea base. Su ancla es un `inline` vacío y no un
 * `inline-block`: este permitiría cortar la palabra por el cursor y el título cambiaría de líneas.
 */
const Caret = ({ color, blink }: { color: string; blink: boolean }) => (
  <span aria-hidden="true" className="relative">
    <span
      className={`absolute bottom-[0.18em] left-[0.04em] h-[0.95em] w-[0.07em] rounded-full ${blink ? "animate-blink" : ""}`}
      style={{ backgroundColor: color }}
    />
  </span>
);

/**
 * Título con trozos de color o degradado que se escribe letra a letra. Las letras pendientes
 * ocupan ya su sitio (invisibles): el título no salta ni cambia de líneas al escribirse.
 * Los lectores de pantalla leen el texto completo desde el principio.
 */
export function TypedHeading({
  segments,
  typing,
  active,
  className,
  style,
}: {
  segments: HeadingSegment[];
  typing: Required<TypingConfig>;
  active: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const text = segments.map((s) => s.text).join("");
  const { count, done, runKey } = useTypewriter(text, { ...typing, active });

  const [caretOff, setCaretOff] = useState<string | null>(null);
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
    end += segments[s]!.text.length;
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
            <span key={s} style={textPaint(seg.from, seg.to)}>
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
