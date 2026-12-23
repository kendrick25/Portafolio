// Currículum: datos que edita el panel y la página HTML de la que sale el PDF.
// Funciones puras: las usan la vista previa (navegador) y el servidor local (server/resumeApi.ts).
// No forma parte de siteContent.json: el sitio público nunca carga estos datos, solo el PDF elegido.

import { contactHref, contactIcon, type ResumeContact } from "./resumeContacts.ts";

export interface ResumeEntry {
  id: string;
  title: string;
  /** Empresa, centro de estudios… va tras el título */
  place?: string;
  /** Texto libre («2016 – 2018», «Marzo de 2025»); vacío = no se imprime */
  date?: string;
  link?: string;
  text?: string;
  points?: string[];
}

export const RESUME_LAYOUTS = [
  { value: "text", label: "Párrafo" },
  { value: "detail", label: "Elementos con detalle" },
  { value: "lines", label: "Una línea por elemento, con fecha" },
  { value: "table", label: "Etiqueta y valor" },
] as const;

export type ResumeLayout = (typeof RESUME_LAYOUTS)[number]["value"];

export interface ResumeSection {
  id: string;
  title: string;
  layout: ResumeLayout;
  hidden?: boolean;
  /** Solo en `text` */
  text?: string;
  /** Resto de diseños; en `table`, título = etiqueta y texto = valor */
  items?: ResumeEntry[];
}

export interface Resume {
  name: string;
  role: string;
  /** Foto como data URL: así no se publica suelta en la web */
  photo?: string;
  showPhoto?: boolean;
  /** Tamaño del texto en puntos */
  fontSize?: number;
  contacts: ResumeContact[];
  sections: ResumeSection[];
}

export const RESUME_FONT = { min: 8.5, max: 11.5, default: 10 };

export const emptyResume: Resume = { name: "", role: "", contacts: [], sections: [] };

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value: unknown): string => String(value ?? "").trim().replace(/[&<>"']/g, (c) => ESCAPES[c]!);

const link = (href: string | undefined, html: string): string =>
  href && /^(https?:|mailto:|tel:)/i.test(href.trim()) ? `<a href="${esc(href)}">${html}</a>` : html;

/** Texto con sus direcciones https://… convertidas en enlaces, impresas sin el protocolo */
const rich = (text: string | undefined): string =>
  (text ?? "")
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/)
    .map((part, i) => (i % 2 ? link(part, esc(part.replace(/^https?:\/\/(www\.)?|\/$/g, ""))) : escKeepSpaces(part)))
    .join("");
const escKeepSpaces = (text: string): string => text.replace(/[&<>"']/g, (c) => ESCAPES[c]!);

const filled = (value: string | undefined): boolean => Boolean(value?.trim());
const lines = (list: string[] | undefined): string[] => (list ?? []).filter(filled);

const date = (item: ResumeEntry): string => (filled(item.date) ? `<span class="date">${esc(item.date)}</span>` : "");
const joinPlace = (title: string, item: ResumeEntry): string =>
  [title, esc(item.place)].filter(Boolean).join(", ");

function itemHtml(item: ResumeEntry, layout: ResumeLayout): string {
  if (![item.title, item.place, item.text, ...lines(item.points)].some(filled)) return "";
  const title = filled(item.title) ? link(item.link, esc(item.title)) : "";
  if (layout === "table") return `<dt>${title}</dt><dd>${rich(item.text)}</dd>`;
  if (layout === "lines") {
    return `<div class="row"><p>${joinPlace(title && `<b>${title}</b>`, item)}</p>${date(item)}</div>`;
  }
  const points = lines(item.points).map((p) => `<li>${rich(p)}</li>`).join("");
  return `<div class="item"><div class="row"><h3>${joinPlace(title, item)}</h3>${date(item)}</div>${
    filled(item.text) ? `<p>${rich(item.text)}</p>` : ""
  }${points ? `<ul>${points}</ul>` : ""}</div>`;
}

function sectionHtml(section: ResumeSection): string {
  if (section.hidden) return "";
  const body =
    section.layout === "text"
      ? (section.text ?? "").split("\n").filter(filled).map((p) => `<p>${rich(p)}</p>`).join("")
      : (section.items ?? []).map((item) => itemHtml(item, section.layout)).join("");
  if (!body) return "";
  const title = filled(section.title) ? `<h2>${esc(section.title)}</h2>` : "";
  return `<section>${title}${section.layout === "table" ? `<dl>${body}</dl>` : body}</section>`;
}

/** Alto útil de una página carta con sus márgenes, en px CSS (para estimar páginas en la vista previa) */
export const RESUME_PAGE = { width: 816, height: 1056, marginY: 90 };

/** `fontCss`: reglas @font-face de Carlito (cada entorno la carga a su manera) */
export function buildResumeHtml(resume: Resume, fontCss: string): string {
  const size = Math.min(RESUME_FONT.max, Math.max(RESUME_FONT.min, Number(resume.fontSize) || RESUME_FONT.default));
  const photo =
    resume.showPhoto !== false && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(resume.photo ?? "")
      ? `<img src="${resume.photo}" alt="">`
      : "";
  const contacts = (resume.contacts ?? [])
    .filter((c) => filled(c.text))
    .map((c) => `<p>${link(contactHref(c), `${contactIcon(c)}<span>${esc(c.text)}</span>`)}</p>`)
    .join("");

  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(resume.name)} - Currículum</title><meta name="author" content="${esc(resume.name)}">
<style>${fontCss}
@page{size:Letter;margin:.48in .62in .46in}
*{box-sizing:border-box;margin:0;padding:0}
html{font-size:${size}pt;background:#fff}
body{font-family:Carlito,Calibri,sans-serif;line-height:1.22;color:#23272f;overflow-wrap:break-word}
@media screen{body{width:8.5in;padding:.48in .62in .46in}}
a{color:inherit;text-decoration:none}
header{display:flex;gap:.28in;align-items:center;margin-bottom:.8rem}
img{width:1.12in;height:1.344in;object-fit:cover;border-radius:4px;flex:none}
h1{font-size:2.5rem;line-height:1.1;color:#1b2a4a;letter-spacing:-.01em}
.role{font-size:1.25rem;color:#3a4a6b;margin:.3rem 0 .8rem}
.contacts{display:grid;grid-template-columns:auto auto;justify-content:start;column-gap:.35in;row-gap:.25rem}
.contacts svg{width:1.05em;height:1.05em;margin-right:.4em;vertical-align:-.16em;color:#3a4a6b}
.contacts a span{text-decoration:underline;text-decoration-thickness:.6pt;text-underline-offset:.14em}
section+section{margin-top:.75rem}
h2{font-size:1.2rem;color:#1b2a4a;border-bottom:.75pt solid #b9c1d0;padding-bottom:.25rem;margin-bottom:.4rem;break-after:avoid}
h3{font-size:1.06rem;color:#14181f}
.row{display:flex;justify-content:space-between;gap:.2in;align-items:baseline;break-after:avoid}
section>.row{break-after:auto}
.date{color:#555e6e;white-space:nowrap}
.item{break-inside:avoid}.item+.item{margin-top:.6rem}
ul{padding-left:1.1rem;margin-top:.15rem}li::marker{color:#7b88a3}
dl{display:grid;grid-template-columns:auto 1fr;column-gap:.25in;row-gap:.2rem}dt{font-weight:700;color:#14181f}
</style></head><body>
<header>${photo}<div><h1>${esc(resume.name)}</h1>${filled(resume.role) ? `<p class="role">${esc(resume.role)}</p>` : ""}<div class="contacts">${contacts}</div></div></header>
${(resume.sections ?? []).map(sectionHtml).join("\n")}
</body></html>`;
}
