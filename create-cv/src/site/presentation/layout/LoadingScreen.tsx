import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useSiteContent } from "../../../cms/application";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

const styleSegments = (text: string, theme: Theme) => {
  const segments: ReactNode[] = [];
  let i = 0;
  const accent = theme.loading.accent;
  const accent2 = theme.loading.accent2;
  const main = theme.loading.text;

  while (i < text.length) {
    if (text.startsWith("Mail", i)) {
      segments.push(
        <span key={i} style={{ color: main }}>
          Mail
        </span>
      );
      i += 4;
    } else if (text.startsWith("To", i)) {
      segments.push(
        <span key={i} style={{ color: accent }}>
          To
        </span>
      );
      i += 2;
    } else if (text.startsWith(".Code", i)) {
      segments.push(
        <span key={i} style={{ color: accent2 }}>
          .Code
        </span>
      );
      i += 5;
    } else if (text[i] === "<" || text[i] === "/" || text[i] === ">") {
      segments.push(
        <span key={i} style={{ color: accent2 }}>
          {text[i]}
        </span>
      );
      i += 1;
    } else {
      segments.push(
        <span key={i} style={{ color: main }}>
          {text[i]}
        </span>
      );
      i += 1;
    }
  }

  return segments;
};

/** Ritmo de escritura del splash y espera con el texto completo (~1,6 s en total) */
const TYPE_MS = 70;
const HOLD_MS = 600;

/*
 * El splash se muestra en cada carga, siempre animado (también con «reducir
 * movimiento»: su CSS lo exime con data-motion="always", ver index.css).
 */

export const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const { content, theme } = useSiteContent();
  const fullText = content.loading?.fullText || "<MailTo.Code/>";
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(0);

  const done = useRef(onComplete);
  useLayoutEffect(() => {
    done.current = onComplete;
  });

  useEffect(() => {
    const finish = () => done.current();

    let index = 0;
    let holdTimer = 0;
    const total = fullText.length || 1;
    const interval = setInterval(() => {
      index += 1;
      const current = fullText.slice(0, index);
      setText(current);
      setProgress(Math.min(100, (index / total) * 100));

      if (index >= fullText.length) {
        clearInterval(interval);
        setProgress(100);
        holdTimer = setTimeout(finish, HOLD_MS);
      }
    }, TYPE_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(holdTimer);
    };
  }, [fullText]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando portafolio"
      data-motion="always"
      // Posición en línea (no Tailwind): tapa la página desde el primer fotograma,
      // aunque el CSS aún no haya cargado
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.loading.bg,
        color: theme.loading.text,
      }}
    >
      <div className="mb-4 text-4xl font-mono font-bold" aria-hidden="true">
        {styleSegments(text, theme)}
        <span className="animate-blink ml-1" style={{ color: theme.loading.bar }}>
          |
        </span>
      </div>

      <div
        className="w-[220px] h-1.5 rounded-full overflow-hidden"
        aria-hidden="true"
        style={{ backgroundColor: theme.loading.track }}
      >
        <div
          className="h-full w-full origin-left rounded-full transition-transform duration-150 ease-out"
          style={{
            transform: `scaleX(${progress / 100})`,
            backgroundColor: theme.loading.bar,
            boxShadow: `0 0 12px ${theme.loading.bar}`,
          }}
        />
      </div>
      <p
        className="mt-3 text-xs tabular-nums font-mono"
        style={{ color: theme.loading.track === "#1f2937" ? "#9ca3af" : theme.loading.text, opacity: 0.7 }}
      >
        {Math.round(progress)}%
      </p>
    </div>
  );
};
