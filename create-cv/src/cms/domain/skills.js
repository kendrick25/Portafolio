// Grupos de skills de «Acerca de mí»: lista ordenada de { id, label, icon, items }.
// Antes era un objeto fijo { frontend, backend }; se sigue aceptando al leer.

/** Iconos que usaba la versión con dos grupos fijos */
const LEGACY_ICONS = { frontend: "Monitor", backend: "Server" };

const isGroup = (g) => g && typeof g === "object" && ("label" in g || "items" in g);

const normalizeGroup = (group, fallbackId) => ({
  id: String(group.id || fallbackId),
  label: typeof group.label === "string" ? group.label : "",
  icon: typeof group.icon === "string" ? group.icon : LEGACY_ICONS[fallbackId] || "",
  items: Array.isArray(group.items) ? group.items : [],
});

/**
 * Lista de grupos a partir del formato actual (array) o del antiguo ({ frontend, backend }).
 * @returns {{ id: string, label: string, icon: string, items: (string | { name: string, icon?: string })[] }[]}
 */
export function toSkillGroups(skills) {
  if (Array.isArray(skills)) {
    return skills.filter(isGroup).map((g, i) => normalizeGroup(g, `skill-${i + 1}`));
  }
  if (skills && typeof skills === "object") {
    return Object.entries(skills)
      .filter(([, g]) => isGroup(g))
      .map(([key, g]) => normalizeGroup({ ...g, id: g.id || key, label: g.label ?? key }, key));
  }
  return [];
}

/** Grupo vacío con id único (estable para el orden y la clave de React) */
export const newSkillGroup = (label = "Nuevo grupo") => ({
  id: `skill-${Date.now().toString(36)}`,
  label,
  icon: "",
  items: [],
});
