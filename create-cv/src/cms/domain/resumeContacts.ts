// Datos de contacto del currículum: qué icono llevan y a dónde enlazan.
import { BRAND_PATHS } from "../../shared/application/brandPaths.ts";

export const CONTACT_KINDS = [
  { value: "auto", label: "Automático" },
  { value: "place", label: "Ubicación" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "phone", label: "Teléfono" },
  { value: "email", label: "Correo" },
  { value: "web", label: "Sitio web" },
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "plain", label: "Sin icono" },
] as const;

export type ContactKind = (typeof CONTACT_KINDS)[number]["value"];

export interface ResumeContact {
  text: string;
  /** Vacío = se deduce del texto */
  href?: string;
  kind?: ContactKind;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s().-]{7,}$/;
const DOMAIN = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;

/** Tipo elegido en el panel o, en automático, el que indican el enlace y el texto */
export function contactKind({ text, href, kind }: ResumeContact): ContactKind {
  if (kind && kind !== "auto") return kind;
  const target = (href?.trim() || text.trim()).toLowerCase();
  if (/(^|\/\/|\.)(wa\.me|whatsapp\.com)(\/|$)/.test(target)) return "whatsapp";
  if (/(^|\/\/|\.)github\.com(\/|$)/.test(target)) return "github";
  if (/(^|\/\/|\.)linkedin\.com(\/|$)/.test(target)) return "linkedin";
  if (/(maps\.app\.goo\.gl|google\.[a-z.]+\/maps|maps\.google\.)/.test(target)) return "place";
  if (target.startsWith("mailto:") || EMAIL.test(target)) return "email";
  if (target.startsWith("tel:")) return "phone";
  if (PHONE.test(target)) return "whatsapp";
  if (DOMAIN.test(target) || /^https?:/.test(target)) return "web";
  // «David, Chiriquí, Panamá»
  return /^[^\d]+,[^\d]+$/.test(target) ? "place" : "plain";
}

/** Enlace escrito en el panel o, si falta, el que corresponde al tipo; "" = sin enlace */
export function contactHref(contact: ResumeContact): string {
  const href = contact.href?.trim();
  if (href) return href;
  const text = contact.text.trim();
  const digits = text.replace(/\D/g, "");
  switch (contactKind(contact)) {
    case "place":
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
    case "whatsapp":
      return digits ? `https://wa.me/${digits}` : "";
    case "phone":
      return digits ? `tel:${text.startsWith("+") ? "+" : ""}${digits}` : "";
    case "email":
      return EMAIL.test(text) ? `mailto:${text}` : "";
    case "web":
    case "github":
    case "linkedin":
      if (!DOMAIN.test(text)) return "";
      return /^https?:/i.test(text) ? text : `https://${text}`;
    default:
      return "";
  }
}

const brand = (d: string) => `<path fill="currentColor" d="${d}"/>`;
const stroke = (shapes: string) =>
  `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</g>`;

const SHAPES: Partial<Record<ContactKind, string>> = {
  place: stroke('<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
  phone: stroke('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2"/>'),
  email: stroke('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-9 5.7a2 2 0 0 1-2 0L2 7"/>'),
  web: stroke('<circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 0 0 20 15 15 0 0 0 0-20M2 12h20"/>'),
  whatsapp: brand(BRAND_PATHS.whatsapp),
  github: brand(BRAND_PATHS.github),
  linkedin: brand(BRAND_PATHS.linkedin),
};

/** SVG del tipo de contacto; "" si no lleva icono */
export function contactIcon(contact: ResumeContact): string {
  const shape = SHAPES[contactKind(contact)];
  return shape ? `<svg viewBox="0 0 24 24" aria-hidden="true">${shape}</svg>` : "";
}
