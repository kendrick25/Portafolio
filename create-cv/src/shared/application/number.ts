/**
 * Número dentro de [min, max]; si no es un número finito, `fallback`.
 * Para valores que vienen del contenido editable (pueden faltar o ser texto).
 */
export const clampNumber = <F>(value: unknown, min: number, max: number, fallback: F): number | F => {
  const n = Number(value);
  return Number.isFinite(n) && value !== "" && value !== null ? Math.min(max, Math.max(min, n)) : fallback;
};
