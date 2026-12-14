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
  "github desktop": "Github",
  "github actions": "GithubActions",
  git: "Git",
  gitkraken: "Gitkraken",
  html: "Html",
  html5: "Html",
  css: "Css",
  css3: "Css",
  vue: "Vue",
  "vue.js": "Vue",
  vuejs: "Vue",
  kotlin: "Kotlin",
  "c++": "Cpp",
  "c/c++": "Cpp",
  cpp: "Cpp",
  java: "Java",
  "visual studio code": "Vscode",
  vscode: "Vscode",
  "vs code": "Vscode",
  "visual studio": "VisualStudio",
  claude: "Claude",
  "claude code": "Claude",
  gemini: "Gemini",
  "xiaomi mimo": "Xiaomi",
  mimo: "Xiaomi",
  "power bi": "PowerBi",
  powerbi: "PowerBi",
  firebase: "Firebase",
  cisco: "Cisco",
  "cisco networking academy": "Cisco",
  aws: "Aws",
  "amazon web services": "Aws",
  "aws academy": "Aws",
  "eon reality": "Glasses",
  "eon-xr": "Glasses",
  "cloudflare d1/r2": "Cloudflare",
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
