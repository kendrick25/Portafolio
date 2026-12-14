import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const NavLinks = ({
  onNavigate,
  className = "",
  itemClassName = "",
  getStaggerClass,
}) => {
  const { content, colorMode } = useContent();
  const theme = resolveTheme(content);
  const isLight = colorMode === "light";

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
            className={`${className} ${itemClassName} [color:var(--c)] hover:[color:var(--ch)] focus-visible:[color:var(--ch)] ${
              getStaggerClass ? getStaggerClass() : ""
            }`.trim()}
            style={{ "--c": base, "--ch": hover }}
          >
            {label}
          </a>
        );
      })}
    </>
  );
};
