// Fechas del contenido: se guardan como "AAAA-MM-DD" (lo que da <input type="date">).

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** ¿Es una fecha "AAAA-MM-DD" válida? */
export function isIsoDate(value) {
  const m = typeof value === "string" ? ISO_DATE.exec(value) : null;
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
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
export function formatDate(value) {
  if (!value) return "";
  if (!isIsoDate(value)) return String(value);
  const [y, m, d] = value.split("-").map(Number);
  return FORMAT.format(new Date(Date.UTC(y, m - 1, d))).replace(/\./g, "");
}
