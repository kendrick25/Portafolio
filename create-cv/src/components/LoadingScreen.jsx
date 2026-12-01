import { useEffect, useState } from "react";
import { useContent } from "../content/ContentContext";
import { resolveTheme } from "../content/theme";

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

export const LoadingScreen = ({ onComplete }) => {
  const { content } = useContent();
  const theme = resolveTheme(content.theme);
  const fullText = content.loading?.fullText || "<MailTo.Code/>";
  const [text, setText] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let index = 0;
    const total = fullText.length || 1;
    const interval = setInterval(() => {
      index += 1;
      const current = fullText.slice(0, index);
      setText(current);
      setProgress(Math.min(100, (index / total) * 100));

      if (index >= fullText.length) {
        clearInterval(interval);
        setProgress(100);
        const timeout = setTimeout(() => onComplete(), 600);
        return () => clearTimeout(timeout);
      }
    }, 70);

    return () => clearInterval(interval);
  }, [fullText, onComplete]);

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
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-[width] duration-150 ease-out"
          style={{
            width: `${progress}%`,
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
