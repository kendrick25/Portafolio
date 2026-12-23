/** Parse/format de colores CSS con alfa (hex / rgb / rgba). */

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseColor(input: unknown): Rgba & { hex: string } {
  const raw = String(input ?? "").trim() || "#ffffff";

  const rgba = raw.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i
  );
  if (rgba) {
    const r = clamp(Number(rgba[1]), 0, 255);
    const g = clamp(Number(rgba[2]), 0, 255);
    const b = clamp(Number(rgba[3]), 0, 255);
    const a = rgba[4] !== undefined ? clamp(Number(rgba[4]), 0, 1) : 1;
    return { r, g, b, a, hex: rgbToHex(r, g, b) };
  }

  const hex = raw.replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    const [x, y, z] = hex as unknown as [string, string, string];
    const r = parseInt(x + x, 16);
    const g = parseInt(y + y, 16);
    const b = parseInt(z + z, 16);
    return { r, g, b, a: 1, hex: rgbToHex(r, g, b) };
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return { r, g, b, a: 1, hex: rgbToHex(r, g, b) };
  }
  if (/^[0-9a-f]{8}$/i.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = parseInt(hex.slice(6, 8), 16) / 255;
    return { r, g, b, a, hex: rgbToHex(r, g, b) };
  }

  return { r: 255, g: 255, b: 255, a: 1, hex: "#ffffff" };
}

export function formatColor({ r, g, b, a }: Rgba): string {
  const rr = Math.round(clamp(r, 0, 255));
  const gg = Math.round(clamp(g, 0, 255));
  const bb = Math.round(clamp(b, 0, 255));
  const aa = Math.round(clamp(a, 0, 1) * 1000) / 1000;
  if (aa >= 1) return rgbToHex(rr, gg, bb);
  return `rgba(${rr}, ${gg}, ${bb}, ${aa})`;
}

export function withAlpha(input: unknown, alpha: number): string {
  const c = parseColor(input);
  return formatColor({ ...c, a: clamp(alpha, 0, 1) });
}

/** Mezcla RGB de dos colores; weight = proporción de `other` (0…1). Conserva el alfa de `input`. */
export function mixColors(input: unknown, other: unknown, weight: number): string {
  const a = parseColor(input);
  const b = parseColor(other);
  const w = clamp(weight, 0, 1);
  const mix = (x: number, y: number) => x + (y - x) * w;
  return formatColor({ r: mix(a.r, b.r), g: mix(a.g, b.g), b: mix(a.b, b.b), a: a.a });
}

/** Luminancia relativa WCAG (ignora el alfa) */
function luminance(input: unknown): number {
  const { r, g, b } = parseColor(input);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Contraste WCAG entre dos colores opacos (1…21) */
export function contrastRatio(a: unknown, b: unknown): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * Acerca `color` a `ink` lo justo para llegar a `ratio` sobre `background`
 * (AA de texto normal: 4.5). Si ya cumple, no cambia.
 */
export function readableOn(color: unknown, background: unknown, ink: unknown, ratio = 4.5): string {
  const solid = withAlpha(color, 1);
  for (let w = 0; w < 1; w += 0.05) {
    const candidate = mixColors(solid, ink, w);
    if (contrastRatio(candidate, background) >= ratio) return candidate;
  }
  return withAlpha(ink, 1);
}

/** ¿Es un gris (sin tono apreciable)? */
export function isNeutral(input: unknown): boolean {
  const { r, g, b } = parseColor(input);
  return Math.max(r, g, b) - Math.min(r, g, b) < 20;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((n) =>
        Math.round(clamp(n, 0, 255))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

function clamp(n: unknown, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number(n) || 0));
}
