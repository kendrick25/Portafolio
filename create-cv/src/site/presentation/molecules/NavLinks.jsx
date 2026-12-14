import { useContent } from "../../../cms/application";
import { AccentWipe, accentGradient } from "../../../shared/presentation/ui/AccentWipe";

export const NavLinks = ({
  onNavigate,
  className = "",
  itemClassName = "",
  getStaggerClass,
  wipe = false,
}) => {
  const { content, colorMode, theme } = useContent();
  const isLight = colorMode === "light";
  const accent = accentGradient(theme);

  // «Inicio» ya se filtra en ContentContext (normalizeNav): la marca lleva al home.
  const links = content.nav || [];

  return (
    <>
      {links.map(({ href, label, color, hoverColor }) => {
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
