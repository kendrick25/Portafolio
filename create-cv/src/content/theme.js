import { defaultTheme } from "./defaultTheme";

/** Fusión defensiva: defaults del tema + theme del JSON de contenido. */
export function resolveTheme(contentTheme) {
  if (!contentTheme || typeof contentTheme !== "object") return defaultTheme;
  return deepMerge(defaultTheme, contentTheme);
}

function deepMerge(base, patch) {
  if (Array.isArray(base) && Array.isArray(patch)) return patch;
  if (base && patch && typeof base === "object" && typeof patch === "object") {
    const out = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in base ? deepMerge(base[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch === undefined ? base : patch;
}
