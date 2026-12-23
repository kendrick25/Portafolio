/**
 * Techs: string | { name, icon }.
 * Normaliza y resuelve icono (explícito o por nombre conocido).
 */
import type { Tech } from "../../../cms/domain/types";

/** Tech como puede venir del contenido (texto, objeto o vacío; `label` en datos antiguos) */
export type TechInput = Tech | { name?: string; label?: string; icon?: string } | null | undefined;

/** Nombre tech → icono del registry (fallback si no se eligió uno) */
export const TECH_ICON_HINTS: Record<string, string> = {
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
  "cloudflare pages": "Cloudflare",
  "cloudflare workers": "Cloudflare",
  "cloudflare pages functions": "Cloudflare",
  emailjs: "EmailJS",
  "email js": "EmailJS",
  "email.js": "EmailJS",
  "next.js": "Nextjs",
  nextjs: "Nextjs",
  next: "Nextjs",
  "drizzle orm": "Drizzle",
  drizzle: "Drizzle",
  "drizzle-orm": "Drizzle",
  docker: "Docker",
  plotly: "Plotly",
  tensorflow: "Tensorflow",
  n8n: "N8n",
  "power automate": "PowerAutomate",
  powerautomate: "PowerAutomate",
  "microsoft power automate": "PowerAutomate",
  opencv: "Opencv",
  "open cv": "Opencv",
  pandas: "Pandas",
  mariadb: "Sql",
  "maria db": "Sql",
  "cloudflare d1": "Cloudflare",
  "cloudflare r2": "Cloudflare",
  whatsapp: "WhatsApp",
  linkedin: "Linkedin",
  flutter: "Flutter",
  "google colab": "GoogleColab",
  "google colaboratory": "GoogleColab",
  colab: "GoogleColab",
  sharepoint: "SharePoint",
  "sharepoint online": "SharePoint",
  "microsoft sharepoint": "SharePoint",
};

export function normalizeTech(tech: TechInput): { name: string; icon: string } {
  if (tech == null) return { name: "", icon: "" };
  if (typeof tech === "string") {
    const name = tech.trim();
    const hint = TECH_ICON_HINTS[name.toLowerCase()] || "";
    return { name, icon: hint };
  }
  const name = String(tech.name ?? ("label" in tech ? tech.label : "") ?? "").trim();
  const icon =
    tech.icon ||
    TECH_ICON_HINTS[name.toLowerCase()] ||
    "";
  return { name, icon };
}

export function techIconName(tech: TechInput): string {
  return normalizeTech(tech).icon;
}
