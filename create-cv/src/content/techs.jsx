/**
 * Techs: string | { name, icon }.
 * Normaliza y resuelve icono (explícito o por nombre conocido).
 */
import { getIcon } from "./IconRegistry";

/** Nombre tech → icono del registry (fallback si no se eligió uno) */
export const TECH_ICON_HINTS = {
  react: "React",
  javascript: "Javascript",
  js: "Javascript",
  typescript: "Typescript",
  ts: "Typescript",
  "tailwind": "Tailwind",
  "tailwindcss": "Tailwind",
  python: "Python",
  github: "Github",
  git: "GitBranch",
  "node.js": "Nodejs",
  node: "Nodejs",
  nodejs: "Nodejs",
  mongodb: "Mongodb",
  mongo: "Mongodb",
  "mongo db": "Mongodb",
  sql: "Sql",
  mysql: "Sql",
  postgres: "Sql",
  postgresql: "Sql",
  django: "Django",
  cloudflare: "Cloudflare",
  whatsapp: "WhatsApp",
  linkedin: "Linkedin",
};

/** @param {string | { name?: string, icon?: string }} tech */
export function normalizeTech(tech) {
  if (tech == null) return { name: "", icon: "" };
  if (typeof tech === "string") {
    const name = tech.trim();
    const hint = TECH_ICON_HINTS[name.toLowerCase()] || "";
    return { name, icon: hint };
  }
  const name = String(tech.name ?? tech.label ?? "").trim();
  const icon =
    tech.icon ||
    TECH_ICON_HINTS[name.toLowerCase()] ||
    "";
  return { name, icon };
}

export function techIconName(tech) {
  return normalizeTech(tech).icon;
}

export function TechIcon({ tech, className = "size-3.5", ...rest }) {
  const { icon } = normalizeTech(tech);
  const Icon = icon ? getIcon(icon) : null;
  if (!Icon) return null;
  return <Icon aria-hidden="true" className={className} {...rest} />;
}
