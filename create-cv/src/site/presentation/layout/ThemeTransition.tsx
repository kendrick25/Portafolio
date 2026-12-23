import { useEffect, useRef, useState } from "react";
import { useContent } from "../../../cms/application";
import type { ColorMode } from "../../../shared/application/theme/theme";

/**
 * Transición de tema claro ↔ oscuro: overlay con barra de progreso
 * (misma estética que LoadingScreen, más corta).
 */
export function ThemeTransition({ mode }: { mode: ColorMode }) {
  const { content, theme } = useContent();
  const brand = content.brand;
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;
    let raf = 0;
    const start = performance.now();
    const duration = 360;

    const tick = (now: number) => {
      if (doneRef.current) return;
      const t = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      doneRef.current = true;
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  const label =
    mode === "light" ? "Cargando modo claro…" : "Cargando modo oscuro…";
  const t = theme.loading;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center pointer-events-none"
      style={{
        backgroundColor: t.bg,
        color: t.text,
        animation: "themeWipeIn 0.2s ease forwards",
      }}
    >
      <div
        className="mb-4 text-3xl font-mono font-bold tracking-tight"
        aria-hidden="true"
      >
        <span style={{ color: t.text }}>{brand.prefix}</span>
        <span style={{ color: t.accent }}>{brand.middle}</span>
        <span style={{ color: t.accent2 }}>{brand.suffix}</span>
        <span className="animate-blink ml-1" style={{ color: t.bar }}>
          |
        </span>
      </div>

      <div
        className="w-[220px] h-1.5 rounded-full overflow-hidden"
        aria-hidden="true"
        style={{ backgroundColor: t.track }}
      >
        <div
          className="h-full w-full origin-left rounded-full transition-transform duration-75 ease-out"
          style={{
            transform: `scaleX(${progress / 100})`,
            backgroundColor: t.bar,
            boxShadow: `0 0 12px ${t.bar}`,
          }}
        />
      </div>
      <p
        className="mt-3 text-xs tabular-nums font-mono opacity-70"
        aria-hidden="true"
      >
        {progress}%
      </p>
      <p className="mt-1 text-[11px] opacity-60">{label}</p>
    </div>
  );
}
