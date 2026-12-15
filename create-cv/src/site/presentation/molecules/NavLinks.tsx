import type { MouseEvent } from "react";
import { useContent } from "../../../cms/application";
import { AccentWipe } from "../../../shared/presentation/ui/AccentWipe";
import { accentGradient } from "../../../shared/presentation/ui/accentPaint";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { CtaLink } from "./CtaLink";

/**
 * Enlaces de la navegación. Los marcados como botón en el panel (`button`) se pintan
 * como los CTA del hero, con los colores del CTA secundario del tema.
 * `buttonSize`: tamaño de esos botones (header: sm; menú móvil: lg).
 */
export const NavLinks = ({
  onNavigate,
  className = "",
  itemClassName = "",
  getStaggerClass,
  wipe = false,
  buttonSize = "sm",
}: {
  onNavigate?: (e: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  itemClassName?: string;
  getStaggerClass?: () => string;
  wipe?: boolean;
  buttonSize?: "sm" | "lg";
}) => {
  const { content, colorMode, theme } = useContent();
  const isLight = colorMode === "light";
  const accent = accentGradient(theme);

  // «Inicio» ya se filtra en ContentProvider (normalizeNav): la marca lleva al home.
  const links = content.nav || [];

  return (
    <>
      {links.map(({ href, label, color, hoverColor, button, icon }) => {
        if (button) {
          const Icon = getIcon(icon);
          return (
            <CtaLink
              key={`${href}-${label}`}
              href={href}
              onClick={onNavigate}
              tokens={theme.home.ctaSecondary}
              size={buttonSize}
              className={getStaggerClass ? getStaggerClass() : ""}
            >
              {Icon ? <Icon aria-hidden="true" className={buttonSize === "sm" ? "size-4" : "size-5"} /> : null}
              {label}
            </CtaLink>
          );
        }
        // Los colores por ítem del panel están pensados para fondo oscuro;
        // en modo claro se usan los del tema para mantener contraste.
        const base = (!isLight && color) || theme.nav.base;
        const hover =
          (!isLight && hoverColor) || (isLight ? theme.page.text : base);
        return (
          <a
            key={`${href}-${label}`}
            href={href}
            onClick={onNavigate}
            className={`${className} ${itemClassName} ${
              wipe
                ? "group [color:var(--c)]"
                : "[color:var(--c)] hover:[color:var(--ch)] focus-visible:[color:var(--ch)]"
            } ${getStaggerClass ? getStaggerClass() : ""}`.trim()}
            style={{ "--c": base, "--ch": hover }}
          >
            {wipe ? <AccentWipe label={label} bar={accent} /> : label}
          </a>
        );
      })}
    </>
  );
};
