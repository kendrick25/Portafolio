/**
 * Reglas del formulario de contacto: compartidas por el formulario (navegador)
 * y la Pages Function /api/contact (servidor). Sin dependencias.
 */

export const CONTACT_LIMITS = Object.freeze({
  name: 100,
  email: 254,
  phone: 20,
  subject: 120,
  message: 5000,
});

/** Campo oculto anti-bots: una persona nunca lo rellena */
export const CONTACT_HONEYPOT = "company";

/** Asunto cuando el visitante no elige un servicio concreto */
export const CONTACT_GENERAL_SUBJECT = "Consulta general";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Teléfono libre pero acotado: dígitos, espacios, +, -, paréntesis y puntos (7–20) */
const PHONE_RE = /^[+\d\s().-]{7,20}$/;

const text = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Asuntos permitidos («Servicio de interés»): servicios publicados, paquetes y consulta general.
 * Navegador y servidor lo calculan desde el mismo contenido (siteContent.json).
 * @param {{ sections?: { title?: string }[], combos?: { title?: string } } | undefined} services
 * @returns {string[]}
 */
export function contactSubjects(services) {
  const titles = [
    ...(services?.sections || []).map((s) => text(s?.title)),
    text(services?.combos?.title),
    CONTACT_GENERAL_SUBJECT,
  ].filter((t) => t && t.length <= CONTACT_LIMITS.subject);
  return [...new Set(titles)];
}

/**
 * Valida y normaliza los datos del formulario.
 * @param {unknown} data
 * @param {{ subjects?: string[] }} [options] asuntos permitidos (si se omite, solo «Consulta general»)
 * @returns {{ ok: true, value: { name: string, email: string, phone: string, subject: string, message: string } }
 *   | { ok: false, error: "invalid_body" | "missing_fields" | "invalid_name" | "invalid_email" | "invalid_phone" | "invalid_subject" | "invalid_message" }}
 */
export function validateContact(data, { subjects = [CONTACT_GENERAL_SUBJECT] } = {}) {
  if (!data || typeof data !== "object") return { ok: false, error: "invalid_body" };
  const name = text(data.name);
  const email = text(data.email);
  const phone = text(data.phone);
  const subject = text(data.subject) || CONTACT_GENERAL_SUBJECT;
  const message = text(data.message);

  if (!name || !email || !message) return { ok: false, error: "missing_fields" };
  if (name.length > CONTACT_LIMITS.name) return { ok: false, error: "invalid_name" };
  if (email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "invalid_email" };
  }
  if (phone && !PHONE_RE.test(phone)) return { ok: false, error: "invalid_phone" };
  if (!subjects.includes(subject)) return { ok: false, error: "invalid_subject" };
  if (message.length > CONTACT_LIMITS.message) return { ok: false, error: "invalid_message" };

  return { ok: true, value: { name, email, phone, subject, message } };
}
