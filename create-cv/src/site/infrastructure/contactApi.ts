import { CONTACT_CAPTCHA } from "../domain/contactForm";
import type { ContactFormState } from "../domain/contactFormState";

/**
 * Envía el formulario al Worker /api/contact (las claves de EmailJS solo viven en el servidor).
 * `captcha`: token de Turnstile; vacío si no está configurado o no se pudo obtener.
 */
export async function sendContact(formData: ContactFormState, captcha = ""): Promise<void> {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(captcha ? { ...formData, [CONTACT_CAPTCHA]: captcha } : formData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || `http_${res.status}`);
}
