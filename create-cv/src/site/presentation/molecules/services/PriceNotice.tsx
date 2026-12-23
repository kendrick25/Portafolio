import type { Theme } from "../../../../shared/application/theme/defaultTheme";

/** Aclaración de precios: la misma en planes, paquetes y desarrollo a medida */
export function PriceNotice({ text, theme, className = "" }: { text?: string; theme: Theme; className?: string }) {
  if (!text?.trim()) return null;
  return (
    <p className={`text-[13px] leading-snug text-pretty ${className}`} style={{ color: theme.projects.body }}>
      {text}
    </p>
  );
}
