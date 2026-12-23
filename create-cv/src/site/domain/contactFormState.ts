import {
  CONTACT_GENERAL_SUBJECT,
  CONTACT_HONEYPOT,
  type ContactConsent,
  type ContactError,
} from "./contactForm";

/** Datos del formulario; la casilla trampa (honeypot) viaja vacía */
export type ContactFormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  plan: string;
  message: string;
} & Record<ContactConsent, boolean> &
  Record<typeof CONTACT_HONEYPOT, string>;

export const INITIAL_FORM: ContactFormState = {
  name: "",
  email: "",
  phone: "",
  subject: CONTACT_GENERAL_SUBJECT,
  plan: "",
  message: "",
  acceptTerms: false,
  acceptPrivacy: false,
  [CONTACT_HONEYPOT]: "",
};

/**
 * Errores del Worker que el visitante puede corregir: se muestran tal cual.
 * El resto (EmailJS caído o sin configurar, red…) usa el mensaje genérico del panel.
 */
export const FIXABLE_ERRORS: Record<string, string> = {
  missing_fields: "Completa tu nombre, correo y mensaje.",
  invalid_name: "El nombre es demasiado largo (máximo 100 caracteres).",
  invalid_email: "Revisa tu correo electrónico: no parece válido.",
  invalid_phone: "Revisa el teléfono: usa solo números, espacios, +, - o paréntesis (7 a 20 caracteres).",
  invalid_subject: "Ese servicio ya no está disponible: elige otro de la lista.",
  invalid_plan: "Ese plan ya no está disponible: elige otro de la lista.",
  invalid_message: "El mensaje es demasiado largo (máximo 5000 caracteres).",
  payload_too_large: "El mensaje es demasiado largo.",
  captcha_required:
    "No se pudo comprobar que no eres un robot. Desactiva el bloqueador de anuncios y recarga la página, o escríbeme al correo.",
  captcha_failed: "La comprobación de seguridad caducó. Vuelve a enviar el mensaje.",
};

/** Cloudflare pide marcar la casilla del captcha, que está justo encima del botón */
export const CAPTCHA_CLICK = "Marca la casilla de verificación y vuelve a enviar.";

/** Campo al que se lleva el foco según el error (con «faltan campos», el primero vacío) */
export function fieldForError(code: ContactError, data: ContactFormState): string | null {
  switch (code) {
    case "missing_fields":
      return (["name", "email", "message"] as const).find((k) => !data[k].trim()) ?? null;
    case "invalid_name":
      return "name";
    case "invalid_email":
      return "email";
    case "invalid_phone":
      return "phone";
    case "invalid_subject":
      return "subject";
    case "invalid_plan":
      return "plan";
    case "invalid_message":
      return "message";
    default:
      return null;
  }
}
