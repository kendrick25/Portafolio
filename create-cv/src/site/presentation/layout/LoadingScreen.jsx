import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useContent } from "../../../cms/application";
import { prefersReducedMotion } from "../../../shared/presentation/hooks/motion";

const styleSegments = (text, theme) => {
  const segments = [];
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

const SPLASH_KEY = "portafolio-splash-seen";
const TYPE_MS = 45;
const HOLD_MS = 300;

/** El splash se muestra una vez por sesión y nunca con «reducir movimiento» */
export function shouldShowSplash() {
  if (prefersReducedMotion()) return false;
  try {
    return sessionStorage.getItem(SPLASH_KEY) !== "1";
  } catch {
    return true;
  }
}

export const LoadingScreen = ({ onComplete }) => {
  const { content, theme } = useContent();
  const fullText = content.loading?.fullText || "<MailTo.Code/>";
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(0);

  const done = useRef(onComplete);
  useLayoutEffect(() => {
    done.current = onComplete;
  });

  useEffect(() => {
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
        holdTimer = setTimeout(() => {
          try {
            sessionStorage.setItem(SPLASH_KEY, "1");
          } catch {
            /* ignore */
          }
          done.current();
        }, HOLD_MS);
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ backgroundColor: theme.loading.bg, color: theme.loading.text }}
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
