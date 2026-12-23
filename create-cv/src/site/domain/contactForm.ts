/**
 * Reglas del formulario de contacto: compartidas por el formulario (navegador)
 * y el Worker /api/contact (servidor). Sin dependencias.
 */

/** Lo que el formulario necesita de content.services (puede venir incompleto) */
export interface ContactServicesInput {
  sections?: ({ title?: string; plans?: ({ name?: string; price?: string } | null)[] } | null)[];
  combos?: { title?: string; items?: ({ name?: string; price?: string } | null)[] };
}

export interface ContactPlan {
  name: string;
  price: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  subject: string;
  plan: string;
  message: string;
}

export type ContactError =
  | "invalid_body"
  | "missing_fields"
  | "invalid_name"
  | "invalid_email"
  | "invalid_phone"
  | "invalid_subject"
  | "invalid_plan"
  | "invalid_message"
  | "consent_required";

export type ContactValidation = { ok: true; value: ContactMessage } | { ok: false; error: ContactError };

export const CONTACT_LIMITS = Object.freeze({
  name: 100,
  email: 254,
  phone: 20,
  subject: 120,
  plan: 120,
  message: 5000,
});

/**
 * Campo oculto anti-bots: una persona nunca lo rellena. El nombre no debe parecerse a un dato
 * personal (empresa, web…): el autocompletado del navegador lo rellenaría y el mensaje se perdería.
 */
export const CONTACT_HONEYPOT = "hp_check";

/** Clave del envío que lleva el token del captcha (Turnstile) */
export const CONTACT_CAPTCHA = "captcha";

/** Tope de un envío: el mensaje más largo con acentos o emojis, más el token del captcha */
export const CONTACT_MAX_BYTES = 24 * 1024;

/** Casillas obligatorias: aceptar Términos y Condiciones y Política de Privacidad */
export const CONTACT_CONSENTS = Object.freeze(["acceptTerms", "acceptPrivacy"] as const);

export type ContactConsent = (typeof CONTACT_CONSENTS)[number];

/** Asunto cuando el visitante no elige un servicio concreto */
export const CONTACT_GENERAL_SUBJECT = "Consulta general";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Teléfono libre pero acotado: dígitos, espacios, +, -, paréntesis y puntos (7–20) */
const PHONE_RE = /^[+\d\s().-]{7,20}$/;

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * Asuntos permitidos («Servicio de interés»): servicios publicados, paquetes y consulta general.
 * Navegador y servidor lo calculan desde el mismo contenido (siteContent.json).
 */
export function contactSubjects(services: ContactServicesInput | null | undefined): string[] {
  const titles = [
    ...(services?.sections || []).map((s) => text(s?.title)),
    text(services?.combos?.title),
    CONTACT_GENERAL_SUBJECT,
  ].filter((t) => t && t.length <= CONTACT_LIMITS.subject);
  return [...new Set(titles)];
}

/**
 * Planes de cada asunto: los planes de cada servicio y los paquetes de combos.
 * Un asunto sin planes (p. ej. «Consulta general») no aparece.
 */
export function contactPlans(
  services: ContactServicesInput | null | undefined
): Record<string, ContactPlan[]> {
  const plans: Record<string, ContactPlan[]> = {};
  const add = (title: unknown, list: ({ name?: string; price?: string } | null)[] | undefined) => {
    const subject = text(title);
    const items = (list || [])
      .map((p) => ({ name: text(p?.name), price: text(p?.price) }))
      .filter((p) => p.name && p.name.length <= CONTACT_LIMITS.plan);
    if (subject && items.length) plans[subject] = items;
  };
  for (const section of services?.sections || []) add(section?.title, section?.plans);
  add(services?.combos?.title, services?.combos?.items);
  return plans;
}

/**
 * Valida y normaliza los datos del formulario.
 * `subjects`: asuntos permitidos (si se omite, solo «Consulta general»); `plans`: planes por asunto.
 */
export function validateContact(
  input: unknown,
  {
    subjects = [CONTACT_GENERAL_SUBJECT],
    plans = {},
  }: { subjects?: string[]; plans?: Record<string, { name: string }[]> } = {}
): ContactValidation {
  if (!input || typeof input !== "object") return { ok: false, error: "invalid_body" };
  const data = input as Record<string, unknown>;
  const name = text(data.name);
  const email = text(data.email);
  const phone = text(data.phone);
  const subject = text(data.subject) || CONTACT_GENERAL_SUBJECT;
  const plan = text(data.plan); // vacío = «Aún no lo sé»
  const message = text(data.message);

  if (!name || !email || !message) return { ok: false, error: "missing_fields" };
  if (name.length > CONTACT_LIMITS.name) return { ok: false, error: "invalid_name" };
  if (email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "invalid_email" };
  }
  if (phone && !PHONE_RE.test(phone)) return { ok: false, error: "invalid_phone" };
  if (!subjects.includes(subject)) return { ok: false, error: "invalid_subject" };
  if (plan && !(plans[subject] || []).some((p) => p.name === plan)) {
    return { ok: false, error: "invalid_plan" };
  }
  if (message.length > CONTACT_LIMITS.message) return { ok: false, error: "invalid_message" };
  // Solo vale `true` (no "true" ni 1): el formulario envía booleanos
  if (!CONTACT_CONSENTS.every((key) => data[key] === true)) {
    return { ok: false, error: "consent_required" };
  }

  return { ok: true, value: { name, email, phone, subject, plan, message } };
}
