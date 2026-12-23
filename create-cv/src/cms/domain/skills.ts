// Grupos de skills de «Acerca de mí»: lista ordenada de { id, label, icon, items }.
// Antes era un objeto fijo { frontend, backend }; se sigue aceptando al leer.

import { newId } from "../../shared/application/id";
import type { SkillGroup } from "./types";

/** Iconos que usaba la versión con dos grupos fijos */
const LEGACY_ICONS: Record<string, string> = { frontend: "Monitor", backend: "Server" };

/** Grupo tal como puede venir guardado (formato actual o antiguo) */
type RawGroup = Partial<Record<keyof SkillGroup, unknown>>;

const isGroup = (g: unknown): g is RawGroup =>
  Boolean(g) && typeof g === "object" && ("label" in (g as object) || "items" in (g as object));

const normalizeGroup = (group: RawGroup, fallbackId: string): SkillGroup => ({
  id: String(group.id || fallbackId),
  label: typeof group.label === "string" ? group.label : "",
  icon: typeof group.icon === "string" ? group.icon : LEGACY_ICONS[fallbackId] || "",
  items: Array.isArray(group.items) ? group.items : [],
  ...(group.hidden === true ? { hidden: true } : {}),
});

/** Lista de grupos a partir del formato actual (array) o del antiguo ({ frontend, backend }). */
export function toSkillGroups(skills: unknown): SkillGroup[] {
  if (Array.isArray(skills)) {
    return skills.filter(isGroup).map((g, i) => normalizeGroup(g, `skill-${i + 1}`));
  }
  if (skills && typeof skills === "object") {
    return Object.entries(skills)
      .filter(([, g]) => isGroup(g))
      .map(([key, g]) => normalizeGroup({ ...(g as RawGroup), id: (g as RawGroup).id || key, label: (g as RawGroup).label ?? key }, key));
  }
  return [];
}

/** Grupo vacío con id único (estable para el orden y la clave de React) */
export const newSkillGroup = (label = "Nuevo grupo"): SkillGroup => ({
  id: newId("skill"),
  label,
  icon: "",
  items: [],
});
