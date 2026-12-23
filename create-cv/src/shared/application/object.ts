/**
 * Fusión profunda defensiva: los objetos se combinan clave a clave,
 * los arrays y primitivos del parche reemplazan al base, `undefined` conserva el base.
 * Si uno es array y el otro no (cambio de formato), gana el parche tal cual.
 * El resultado se tipa como la base: el parche es contenido guardado (parcial o antiguo).
 */
export function deepMerge<T>(base: T, patch: unknown): T {
  if (Array.isArray(base) || Array.isArray(patch)) return (patch === undefined ? base : patch) as T;
  if (isRecord(base) && isRecord(patch)) {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in base ? deepMerge(base[key], patch[key]) : patch[key];
    }
    return out as T;
  }
  return (patch === undefined ? base : patch) as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
