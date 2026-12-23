import { useSiteContent } from "../../../cms/application";
import { AccentWipe } from "../../../shared/presentation/ui/AccentWipe";
import { accentGradient } from "../../../shared/presentation/ui/accentPaint";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { CtaLink } from "./CtaLink";
import { useActiveSection } from "../useActiveSection";
import { onSectionLinkClick } from "../navigate";
import { visibleNav } from "../../domain/sectionOrder";

/**
 * Enlaces de la barra superior (el menú móvil tiene los suyos). Los marcados como botón en
 * el panel (`button`) se pintan como los CTA del hero, con los colores del CTA secundario.
 */
export const NavLinks = ({ className = "" }: { className?: string }) => {
  const { content, colorMode, theme } = useSiteContent();
  const isLight = colorMode === "light";
  const accent = accentGradient(theme);

  // «Inicio» ya se filtra en ContentProvider (normalizeNav): la marca lleva al home.
  const links = visibleNav(content);
  const active = useActiveSection(links.map((l) => l.href).filter((href) => href.startsWith("#")));

  return (
    <>
      {links.map(({ href, label, color, hoverColor, button, icon }) => {
        if (button) {
          const Icon = getIcon(icon);
          return (
            <CtaLink
              key={`${href}-${label}`}
              href={href}
              onClick={onSectionLinkClick}
              tokens={theme.home.ctaSecondary}
              size="sm"
            >
              {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
              {label}
            </CtaLink>
          );
        }
        // Los colores por ítem del panel están pensados para fondo oscuro;
        // en modo claro se usan los del tema para mantener contraste.
        const base = (!isLight && color) || theme.nav.base;
        const hover =
          (!isLight && hoverColor) || theme.page.text;
        const isActive = active === href;
        return (
          <a
            key={`${href}-${label}`}
            href={href}
            onClick={onSectionLinkClick}
            aria-current={isActive ? "true" : undefined}
            className={`group [color:var(--c)] ${className}`}
            style={{ "--c": isActive ? theme.page.text : base, "--ch": hover }}
          >
            <AccentWipe label={label} bar={accent} />
          </a>
        );
      })}
    </>
  );
};
