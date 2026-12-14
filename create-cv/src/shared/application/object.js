/**
 * Fusión profunda defensiva: los objetos se combinan clave a clave,
 * los arrays y primitivos del parche reemplazan al base, `undefined` conserva el base.
 * Si uno es array y el otro no (cambio de formato), gana el parche tal cual.
 * @template T
 * @param {T} base
 * @param {unknown} patch
 * @returns {T}
 */
export function deepMerge(base, patch) {
  if (Array.isArray(base) || Array.isArray(patch)) return patch === undefined ? base : patch;
  if (base && patch && typeof base === "object" && typeof patch === "object") {
    const out = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in base ? deepMerge(base[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch === undefined ? base : patch;
}
