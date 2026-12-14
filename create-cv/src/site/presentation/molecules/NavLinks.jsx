import { useContent } from "../../../cms/application";

// Ritmo común de la barra y del barrido del texto (mismo que el header de MILORD)
const WIPE = "duration-800 ease-[cubic-bezier(0.16,1,0.3,1)]";

/**
 * Etiqueta con barrido de acento: al hover/foco una barra crece bajo el texto de
 * izquierda a derecha y el texto se pinta del mismo degradado al mismo ritmo
 * (una copia en acento encima, recortada con clip-path).
 */
function WipeLabel({ label, accent }) {
  return (
    <span className="relative inline-block">
      {/* Base: se recorta a la par que avanza la copia (si quedara debajo, su borde asomaría) */}
      <span
        className={`block [clip-path:inset(0_0_0_0)] transition-[clip-path] ${WIPE} group-hover:[clip-path:inset(0_0_0_100%)] group-focus-visible:[clip-path:inset(0_0_0_100%)]`}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-clip-text text-transparent [clip-path:inset(0_100%_0_0)] transition-[clip-path] ${WIPE} group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:[clip-path:inset(0_0_0_0)]`}
        style={{ backgroundImage: accent }}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-full mt-1 h-0.75 rounded-full origin-left [transform:scaleX(0)] transition-transform ${WIPE} group-hover:[transform:scaleX(1)] group-focus-visible:[transform:scaleX(1)]`}
        style={{ backgroundImage: accent }}
      />
    </span>
  );
}

export const NavLinks = ({
  onNavigate,
  className = "",
  itemClassName = "",
  getStaggerClass,
  wipe = false,
}) => {
  const { content, colorMode, theme } = useContent();
  const isLight = colorMode === "light";
  const accent = `linear-gradient(90deg, ${theme.sectionTitle.from}, ${theme.sectionTitle.to})`;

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
            {wipe ? <WipeLabel label={label} accent={accent} /> : label}
          </a>
        );
      })}
    </>
  );
};
