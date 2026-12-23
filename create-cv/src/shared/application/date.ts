// Fechas del contenido: se guardan como "AAAA-MM-DD" (lo que da <input type="date">).

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** ¿Es una fecha "AAAA-MM-DD" válida? */
export function isIsoDate(value: unknown): value is string {
  const m = typeof value === "string" ? ISO_DATE.exec(value) : null;
  if (!m) return false;
  const [, y, mo, da] = m.map(Number) as [number, number, number, number];
  const d = new Date(Date.UTC(y, mo - 1, da));
  return d.getUTCMonth() === mo - 1 && d.getUTCDate() === da;
}

const FORMAT = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * "2026-12-14" → "14 dic 2026". Un texto que no es fecha (contenido antiguo
 * escrito a mano, p. ej. "Marzo 2024") se devuelve tal cual.
 */
export function formatDate(value: unknown): string {
  if (!value) return "";
  if (!isIsoDate(value)) return String(value);
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  return FORMAT.format(new Date(Date.UTC(y, m - 1, d))).replace(/\./g, "");
}
