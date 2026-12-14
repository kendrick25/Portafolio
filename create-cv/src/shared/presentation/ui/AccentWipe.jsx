// Barrido de acento para enlaces (patrón del header de MILORD)

// Ritmo común de la barra y del texto
const WIPE = "duration-800 ease-[cubic-bezier(0.16,1,0.3,1)]";

/** Degradado del acento del tema (títulos de sección) */
export const accentGradient = (theme) =>
  `linear-gradient(90deg, ${theme.sectionTitle.from}, ${theme.sectionTitle.to})`;

/**
 * Etiqueta con barrido: al hover/foco del ancestro `group`, una barra crece bajo
 * el texto de izquierda a derecha y el texto se pinta al mismo ritmo (una copia
 * encima recortada con clip-path).
 * @param {string} bar   imagen CSS de la barra (`linear-gradient(…)`)
 * @param {string} [paint] imagen CSS con la que se pinta el texto (no `background`:
 *   el shorthand anularía `background-clip: text`); por defecto `bar`
 */
export function AccentWipe({ label, bar, paint = bar }) {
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
        style={{ backgroundImage: paint }}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-full mt-1 h-0.75 rounded-full origin-left [transform:scaleX(0)] transition-transform ${WIPE} group-hover:[transform:scaleX(1)] group-focus-visible:[transform:scaleX(1)]`}
        style={{ backgroundImage: bar }}
      />
    </span>
  );
}

/** Color sólido como imagen CSS, para `paint`/`bar` */
export const solidPaint = (color) => `linear-gradient(${color}, ${color})`;
