import { useSiteContent, brandPaint } from "../../../cms/application";
import type { MouseEvent } from "react";
import { goHome } from "../navigate";

/** Marca del sitio (texto pintado por trozos) enlazada al inicio; usada en header y footer */
export const BrandMark = ({
  onClick = goHome,
  className = "",
}: {
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}) => {
  const { content, theme, colorMode } = useSiteContent();
  return (
    <a
      href="#home"
      onClick={onClick}
      aria-label="Ir al inicio"
      className={`inline-flex min-h-11 items-center whitespace-pre font-mono text-xl font-bold rounded focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ color: theme.page.text }}
    >
      {content.brand.parts.map(({ text, color }, i) => (
        <span key={i} style={{ color: brandPaint(color, theme, colorMode).from }}>
          {text}
        </span>
      ))}
    </a>
  );
};
