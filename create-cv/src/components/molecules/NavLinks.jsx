import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const NavLinks = ({
  onNavigate,
  className = "",
  itemClassName = "",
  getStaggerClass,
}) => {
  const { content } = useContent();
  const theme = resolveTheme(content);

  // «Inicio» no va en el menú: la marca del header lleva al home.
  // Se filtra aquí por si el nav en localStorage aún lo trae.
  const links = (content.nav || []).filter(
    ({ href, label }) => href !== "#home" && label !== "Inicio"
  );

  return (
    <>
      {links.map(({ href, label, color, hoverColor }) => {
        const base = color || theme.nav.base;
        const hover = hoverColor || base;
        return (
          <a
            key={`${href}-${label}`}
            href={href}
            onClick={onNavigate}
            className={`${className} ${itemClassName} ${
              getStaggerClass ? getStaggerClass() : ""
            }`.trim()}
            style={{ "--c": base, "--ch": hover }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = hover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = base;
            }}
          >
            {label}
          </a>
        );
      })}
    </>
  );
};
