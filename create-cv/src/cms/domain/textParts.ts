// Textos de una línea pintados por trozos: la marca (header y footer) y el título del hero.
import { accentOnPaper, type ColorMode } from "../../shared/application/theme/theme";
import type { Theme } from "../../shared/application/theme/defaultTheme";
import type { TextPart } from "./types";

/** Colores que siguen al tema (cambian con la paleta); cualquier otro valor es un color CSS */
export const ACCENT = "accent";
export const ACCENT_2 = "accent2";

/** Color de un trozo: degradado de `from` a `to`, iguales si es liso */
export interface Paint {
  from: string;
  to: string;
}

/** Cómo se pinta un trozo según su `color`, en el tema ya resuelto */
export type PartPaint = (color: string | undefined, theme: Theme, mode: ColorMode) => Paint;

export const solid = (color: string): Paint => ({ from: color, to: color });

/** Acentos del tema y colores propios; estos se oscurecen si hace falta en modo claro */
export function colorPaint(color: string, theme: Theme, mode: ColorMode): Paint {
  if (color === ACCENT) return solid(theme.brand.middle);
  if (color === ACCENT_2) return solid(theme.brand.suffix);
  return solid(mode === "light" ? accentOnPaper(color) : color);
}

export const partsText = (parts: TextPart[]): string => parts.map(({ text }) => text).join("");

/** Une los trozos seguidos del mismo color y quita los vacíos */
export function joinParts(parts: TextPart[]): TextPart[] {
  const out: TextPart[] = [];
  for (const { text, color } of parts) {
    if (!text) continue;
    const last = out.at(-1);
    if (last && last.color === color) last.text += text;
    else out.push(color ? { text, color } : { text });
  }
  return out;
}
