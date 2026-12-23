import type { ContactFormState } from "../domain/contactFormState";

/** Envía el formulario al Worker /api/contact (las claves de EmailJS solo viven en el servidor) */
export async function sendContact(formData: ContactFormState): Promise<void> {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || `http_${res.status}`);
}
