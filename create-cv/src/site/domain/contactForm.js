/**
 * Reglas del formulario de contacto: compartidas por el formulario (navegador)
 * y la Pages Function /api/contact (servidor). Sin dependencias.
 */

export const CONTACT_LIMITS = Object.freeze({
  name: 100,
  email: 254,
  message: 5000,
});

/** Campo oculto anti-bots: una persona nunca lo rellena */
export const CONTACT_HONEYPOT = "company";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Valida y normaliza los datos del formulario.
 * @param {unknown} data
 * @returns {{ ok: true, value: { name: string, email: string, message: string } }
 *   | { ok: false, error: "invalid_body" | "missing_fields" | "invalid_name" | "invalid_email" | "invalid_message" }}
 */
export function validateContact(data) {
  if (!data || typeof data !== "object") return { ok: false, error: "invalid_body" };
  const name = text(data.name);
  const email = text(data.email);
  const message = text(data.message);

  if (!name || !email || !message) return { ok: false, error: "missing_fields" };
  if (name.length > CONTACT_LIMITS.name) return { ok: false, error: "invalid_name" };
  if (email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "invalid_email" };
  }
  if (message.length > CONTACT_LIMITS.message) return { ok: false, error: "invalid_message" };

  return { ok: true, value: { name, email, message } };
}
