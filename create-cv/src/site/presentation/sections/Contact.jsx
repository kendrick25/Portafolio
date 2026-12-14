import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { glowShadow } from "../../../shared/application/theme/styleHelpers";
import {
  CONTACT_GENERAL_SUBJECT,
  CONTACT_HONEYPOT,
  CONTACT_LIMITS,
  contactSubjects,
} from "../../domain/contactForm";
import { CONTAINER } from "../../../shared/presentation/ui/layout";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: CONTACT_GENERAL_SUBJECT,
  message: "",
  [CONTACT_HONEYPOT]: "",
};

/** Envía el formulario a la Pages Function (las claves de EmailJS solo viven en el servidor) */
async function sendContact(formData) {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || `http_${res.status}`);
}

export const Contact = () => {
  const { content, theme } = useContent();
  const contact = content.contact;
  const t = theme.contact;
  const fields = contact.fields;
  const services = content.services?.contact;
  const NameIcon = getIcon(fields.nameIcon);
  const EmailIcon = getIcon(fields.emailIcon);
  const MessageIcon = getIcon(fields.messageIcon);
  const PhoneIcon = getIcon(fields.phoneIcon);
  const SubjectIcon = getIcon(fields.subjectIcon);
  const subjects = contactSubjects(content.services);
  const SubmitIcon = getIcon(fields.submitIcon);
  const SideTitleIcon = getIcon(services?.titleIcon || "Mail") || Mail;
  const SideEmailIcon = getIcon(services?.emailIcon || "Mail") || Mail;
  const SidePhoneIcon =
    getIcon(services?.phoneIcon || "MessageCircle") || MessageCircle;
  const SideLocIcon = getIcon(services?.locationIcon || "MapPin") || MapPin;
  const phoneDigits = services?.phone?.replace(/\D/g, "") || "";

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setError("");

    try {
      await sendContact(formData);
      setStatus("success");
      setFormData(INITIAL_FORM);
    } catch {
      setStatus("error");
      setError(contact.errorMessage);
    }
  };

  const inputStyle = {
    width: "100%",
    backgroundColor: t.inputBg,
    border: `1px solid ${t.inputBorder}`,
    borderRadius: "0.375rem",
    padding: "0.75rem 1rem",
    paddingLeft: "3rem",
    color: t.inputText,
    fontSize: "1rem",
    outline: "none",
  };

  const iconStyle = {
    color: t.icon,
    position: "absolute",
    left: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    width: "1.25rem",
    height: "1.25rem",
    pointerEvents: "none",
  };

  const focusIn = (e) => {
    e.currentTarget.style.borderColor = t.focusBorder;
    e.currentTarget.style.boxShadow = `0 0 0 2px ${t.focusRing}`;
  };
  const focusOut = (e) => {
    e.currentTarget.style.borderColor = t.inputBorder;
    e.currentTarget.style.boxShadow = "none";
  };

  const infoCard = {
    borderColor: theme.projects.cardBorder,
    backgroundColor: theme.projects.cardBg,
  };

  return (
    <section
      id="contact"
      className="min-h-screen flex items-center justify-center py-24"
    >
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={contact.titleIcon} theme={theme}>
            {contact.title}
          </SectionTitle>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Formulario — ancho principal */}
            <div
              className="lg:col-span-7 rounded-xl border p-6 sm:p-8"
              style={infoCard}
            >
              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* Honeypot anti-bots: invisible y fuera del orden de tabulación */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor={CONTACT_HONEYPOT}>No rellenar</label>
                  <input
                    type="text"
                    id={CONTACT_HONEYPOT}
                    name={CONTACT_HONEYPOT}
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData[CONTACT_HONEYPOT]}
                    onChange={handleChange(CONTACT_HONEYPOT)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative">
                    <label htmlFor="name" className="sr-only">
                      Nombre
                    </label>
                    {NameIcon ? (
                      <NameIcon aria-hidden="true" style={iconStyle} />
                    ) : null}
                    <input
                      type="text"
                      id="name"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={CONTACT_LIMITS.name}
                      value={formData.name}
                      style={inputStyle}
                      placeholder={fields.namePlaceholder}
                      onChange={handleChange("name")}
                      onFocus={focusIn}
                      onBlur={focusOut}
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor="email" className="sr-only">
                      Correo electrónico
                    </label>
                    {EmailIcon ? (
                      <EmailIcon aria-hidden="true" style={iconStyle} />
                    ) : null}
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      required
                      maxLength={CONTACT_LIMITS.email}
                      value={formData.email}
                      style={inputStyle}
                      placeholder={fields.emailPlaceholder}
                      onChange={handleChange("email")}
                      onFocus={focusIn}
                      onBlur={focusOut}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative">
                    <label htmlFor="phone" className="sr-only">
                      Teléfono
                    </label>
                    {PhoneIcon ? (
                      <PhoneIcon aria-hidden="true" style={iconStyle} />
                    ) : null}
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      autoComplete="tel"
                      maxLength={CONTACT_LIMITS.phone}
                      value={formData.phone}
                      style={inputStyle}
                      placeholder={fields.phonePlaceholder}
                      onChange={handleChange("phone")}
                      onFocus={focusIn}
                      onBlur={focusOut}
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor="subject" className="sr-only">
                      {fields.subjectLabel}
                    </label>
                    {SubjectIcon ? (
                      <SubjectIcon aria-hidden="true" style={iconStyle} />
                    ) : null}
                    <select
                      id="subject"
                      name="subject"
                      title={fields.subjectLabel}
                      value={formData.subject}
                      style={{ ...inputStyle, appearance: "auto" }}
                      onChange={handleChange("subject")}
                      onFocus={focusIn}
                      onBlur={focusOut}
                    >
                      {subjects.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor="message" className="sr-only">
                    Mensaje
                  </label>
                  {MessageIcon ? (
                    <MessageIcon
                      aria-hidden="true"
                      style={{ ...iconStyle, top: "1.1rem", transform: "none" }}
                    />
                  ) : null}
                  <textarea
                    id="message"
                    name="message"
                    required
                    maxLength={CONTACT_LIMITS.message}
                    value={formData.message}
                    rows={7}
                    style={{
                      ...inputStyle,
                      minHeight: "10rem",
                      resize: "vertical",
                      paddingTop: "1rem",
                    }}
                    placeholder={fields.messagePlaceholder}
                    onChange={handleChange("message")}
                    onFocus={focusIn}
                    onBlur={focusOut}
                  />
                </div>

                <p
                  aria-live="polite"
                  className="text-sm min-h-5"
                  style={{
                    color:
                      status === "success"
                        ? t.success
                        : status === "error"
                          ? t.error
                          : "transparent",
                  }}
                >
                  {status === "success"
                    ? contact.successMessage
                    : status === "error"
                      ? error
                      : "·"}
                </p>

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded font-medium transition-[transform,box-shadow,opacity] duration-150 relative overflow-hidden hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed min-h-12"
                  style={{
                    backgroundColor: t.buttonBg,
                    color: t.buttonText,
                  }}
                  onMouseEnter={(e) => {
                    if (e.currentTarget.disabled) return;
                    Object.assign(e.currentTarget.style, glowShadow(t.buttonBg));
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {SubmitIcon ? (
                    <SubmitIcon aria-hidden="true" className="size-5" />
                  ) : null}
                  {status === "sending"
                    ? contact.sendingLabel
                    : fields.submitLabel}
                </button>
              </form>
            </div>

            {/* Panel lateral de contacto */}
            <aside className="lg:col-span-5 space-y-4">
              <div
                className="rounded-xl border p-6"
                style={infoCard}
              >
                <h3
                  className="font-bold mb-4 flex items-center gap-2"
                  style={{ color: theme.projects.title }}
                >
                  <SideTitleIcon
                    aria-hidden="true"
                    className="size-4"
                    style={{ color: theme.sectionTitle.to }}
                  />
                  {services?.title || "Contacto directo"}
                </h3>
                <ul className="space-y-4 text-sm">
                  {services?.email && (
                    <li>
                      <a
                        href={`mailto:${services.email}`}
                        className="inline-flex items-center gap-2 min-h-11"
                        style={{ color: theme.sectionTitle.to }}
                      >
                        <SideEmailIcon aria-hidden="true" className="size-4" />
                        {services.email}
                      </a>
                    </li>
                  )}
                  {services?.phone && (
                    <li>
                      <a
                        href={`https://wa.me/${phoneDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 min-h-11"
                        style={{ color: theme.sectionTitle.to }}
                      >
                        <SidePhoneIcon aria-hidden="true" className="size-4" />
                        {services.phone}
                      </a>
                      <br />
                      <a
                        href={`tel:${phoneDigits}`}
                        className="inline-flex items-center gap-2 min-h-11"
                        style={{ color: theme.sectionTitle.to }}
                      >
                        <Phone aria-hidden="true" className="size-4" />
                        Llamar
                      </a>
                    </li>
                  )}
                  <li
                    className="inline-flex items-start gap-2"
                    style={{ color: theme.projects.body }}
                  >
                    <SideLocIcon
                      aria-hidden="true"
                      className="size-4 mt-0.5 shrink-0"
                      style={{ color: theme.sectionTitle.to }}
                    />
                    <span>
                      Atención remota · Panamá
                      {services?.validity ? (
                        <>
                          <br />
                          <span className="text-xs opacity-70">
                            {services.validity}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </li>
                </ul>
              </div>

              <div
                className="rounded-xl border p-6"
                style={infoCard}
              >
                <h3
                  className="font-bold mb-2 flex items-center gap-2"
                  style={{ color: theme.projects.title }}
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="size-4"
                    style={{ color: theme.sectionTitle.to }}
                  />
                  Respuesta rápida
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: theme.projects.body }}
                >
                  Escríbenos por el formulario o por WhatsApp. Respondemos en
                  horario laboral con una propuesta clara de alcance, plazos e
                  inversión.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
