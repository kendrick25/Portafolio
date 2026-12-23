import { rgbaParts } from "./colorUtils";

/** Sombra suave a partir de un color (acepta hex o rgba con alfa). */
export function glowShadow(color: string, blur = 15, y = 0): { boxShadow: string } {
  const parts = rgbaParts(color);
  // rgbaParts → "r, g, b, a"
  if (parts.includes(",")) {
    const [r, g, b, a] = parts.split(",").map((s) => s.trim());
    return { boxShadow: `0 ${y}px ${blur}px rgba(${r}, ${g}, ${b}, ${a})` };
  }
  return { boxShadow: `0 ${y}px ${blur}px ${color}` };
}
