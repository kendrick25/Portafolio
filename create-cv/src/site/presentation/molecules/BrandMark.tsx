import { useContent } from "../../../cms/application";
import type { MouseEvent } from "react";
import { goHome } from "../navigate";

/** Marca del sitio (prefijo + medio + sufijo + tag) enlazada al inicio; usada en header y footer */
export const BrandMark = ({
  onClick = goHome,
  className = "",
}: {
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}) => {
  const { content, theme } = useContent();
  const brand = content.brand;
  const b = theme.brand;
  return (
    <a
      href="#home"
      onClick={onClick}
      aria-label="Ir al inicio"
      className={`font-mono text-xl font-bold rounded focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ color: theme.page.text }}
    >
      {brand.prefix}
      <span style={{ color: b.middle }}>{brand.middle}</span>
      <span style={{ color: b.suffix }}>{brand.suffix}</span>
      <span style={{ color: b.tag }}>{brand.tag}</span>
    </a>
  );
};
