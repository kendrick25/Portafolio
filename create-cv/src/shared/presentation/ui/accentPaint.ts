// Imágenes CSS para AccentWipe (`bar` / `paint`).
import type { Theme } from "../../application/theme/defaultTheme";

/** Degradado del acento del tema (títulos de sección) */
export const accentGradient = (theme: Theme) =>
  `linear-gradient(90deg, ${theme.sectionTitle.from}, ${theme.sectionTitle.to})`;

/** Color sólido como imagen CSS, para `paint`/`bar` */
export const solidPaint = (color: string) => `linear-gradient(${color}, ${color})`;
