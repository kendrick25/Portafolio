import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { Check, Mail, MapPin, MessageCircle, Minus, Phone } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { glowShadow } from "../../../shared/application/theme/styleHelpers";
import {
  CONTACT_CONSENTS,
  CONTACT_GENERAL_SUBJECT,
  CONTACT_HONEYPOT,
  CONTACT_LIMITS,
  contactPlans,
  contactSubjects,
  validateContact,
  type ContactConsent,
  type ContactError,
} from "../../domain/contactForm";
import type { LegalContent } from "../../../cms/domain/types";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { LegalModal } from "../../../shared/presentation/ui/LegalModal";
import { CONTACT_PLAN_EVENT, type ContactPlanDetail } from "../navigate";
import { Toast } from "../../../shared/presentation/ui/Toast";
import { useToast } from "../../../shared/presentation/ui/useToast";

/** Datos del formulario; la casilla trampa (honeypot) viaja vacía */
type ContactFormState = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  plan: string;
  message: string;
} & Record<ContactConsent, boolean> &
  Record<typeof CONTACT_HONEYPOT, string>;

type TextField = "name" | "email" | "phone" | "plan" | "message" | typeof CONTACT_HONEYPOT;
type LegalKey = "terms" | "privacy";
type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const INITIAL_FORM: ContactFormState = {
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
 * Casilla circular. `mixed` = estado intermedio (solo «Acepto todo» con una de las dos marcada).
 * El input nativo se mantiene (teclado, lectores de pantalla); solo cambia su aspecto.
 */
function RoundCheck({
  id,
  checked,
  mixed = false,
  onChange,
  accent,
  border,
  mark,
  label,
  children,
}: {
  id: string;
  checked: boolean;
  mixed?: boolean;
  onChange: (checked: boolean) => void;
  accent: string;
  border: string;
  mark: string;
  /** Nombre accesible si el texto visible no basta (p. ej. el enlace va fuera del label) */
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  const filled = checked || mixed;
  const Mark = mixed ? Minus : Check;
  return (
    <div className="flex items-start gap-3">
      <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-label={label}
          className="peer size-5 cursor-pointer appearance-none rounded-full border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ borderColor: filled ? accent : border, backgroundColor: filled ? accent : "transparent", outlineColor: accent }}
        />
        <Mark
          aria-hidden="true"
          strokeWidth={3.5}
          className={`pointer-events-none absolute size-3 transition-opacity ${filled ? "opacity-100" : "opacity-0"}`}
          style={{ color: mark }}
        />
      </span>
      <div className="text-sm leading-snug">{children}</div>
    </div>
  );
}

/**
 * Errores del Worker que el visitante puede corregir: se muestran tal cual.
 * El resto (EmailJS caído o sin configurar, red…) usa el mensaje genérico del panel.
 */
const FIXABLE_ERRORS: Record<string, string> = {
  missing_fields: "Completa tu nombre, correo y mensaje.",
  invalid_name: "El nombre es demasiado largo (máximo 100 caracteres).",
  invalid_email: "Revisa tu correo electrónico: no parece válido.",
  invalid_phone: "Revisa el teléfono: usa solo números, espacios, +, - o paréntesis (7 a 20 caracteres).",
  invalid_subject: "Ese servicio ya no está disponible: elige otro de la lista.",
  invalid_plan: "Ese plan ya no está disponible: elige otro de la lista.",
  invalid_message: "El mensaje es demasiado largo (máximo 5000 caracteres).",
  payload_too_large: "El mensaje es demasiado largo.",
};

/** Campo al que se lleva el foco según el error (con «faltan campos», el primero vacío) */
function fieldForError(code: ContactError, data: ContactFormState): string | null {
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

/** Envía el formulario al Worker /api/contact (las claves de EmailJS solo viven en el servidor) */
async function sendContact(formData: ContactFormState): Promise<void> {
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
  const PlanIcon = getIcon(fields.planIcon);
  const subjects = useMemo(
    () => contactSubjects(content.services),
    [content.services]
  );
  const plansBySubject = useMemo(
    () => contactPlans(content.services),
    [content.services]
  );
  const legal: Partial<LegalContent> = content.legal || {};
  const [legalOpen, setLegalOpen] = useState<LegalKey | null>(null);
  const SubmitIcon = getIcon(fields.submitIcon);
  const SideTitleIcon = getIcon(services?.titleIcon || "Mail") || Mail;
  const SideEmailIcon = getIcon(services?.emailIcon || "Mail") || Mail;
  const SidePhoneIcon =
    getIcon(services?.phoneIcon || "MessageCircle") || MessageCircle;
  const SideLocIcon = getIcon(services?.locationIcon || "MapPin") || MapPin;
  const phoneDigits = services?.phone?.replace(/\D/g, "") || "";

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [sending, setSending] = useState(false);
  const { toast, show: showToast, hide: hideToast } = useToast();

  const handleChange = (field: TextField) => (e: ChangeEvent<FieldElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  // Al cambiar de servicio el plan anterior deja de tener sentido
  const handleSubjectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const subject = e.target.value;
    setFormData((prev) => ({ ...prev, subject, plan: "" }));
  };

  // «Cotizar este plan» en Servicios: precarga asunto + plan y el scroll lo lanza quien dispara
  useEffect(() => {
    const onPick = (event: Event) => {
      const detail = (event as CustomEvent<ContactPlanDetail>).detail || {};
      const subject = detail.subject?.trim();
      const plan = detail.plan?.trim();
      if (!subject && !plan) return;
      hideToast();
      setFormData((prev) => ({
        ...prev,
        ...(subject && subjects.includes(subject) ? { subject } : {}),
        plan: plan || "",
      }));
    };
    window.addEventListener(CONTACT_PLAN_EVENT, onPick);
    return () => window.removeEventListener(CONTACT_PLAN_EVENT, onPick);
    // `subjects` es estable (mismo contenido); solo re-registrar si cambia la lista
  }, [subjects, hideToast]);

  const plans = plansBySubject[formData.subject] || [];
  const accepted = CONTACT_CONSENTS.filter((key) => formData[key]).length;
  const setConsent = (keys: readonly ContactConsent[], value: boolean) =>
    setFormData((prev) => ({ ...prev, ...Object.fromEntries(keys.map((k) => [k, value])) }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Mismas reglas que el servidor, antes de enviar: el aviso flotante sustituye a las
    // burbujas del navegador (el form es noValidate). El consentimiento se revisa después.
    const check = validateContact(
      { ...formData, acceptTerms: true, acceptPrivacy: true },
      { subjects, plans: plansBySubject }
    );
    if (!check.ok) {
      showToast(FIXABLE_ERRORS[check.error] || contact.errorMessage, "err");
      const field = fieldForError(check.error, formData);
      if (field) document.getElementById(field)?.focus();
      return;
    }
    if (accepted < CONTACT_CONSENTS.length) {
      showToast(fields.consentError, "err");
      return;
    }
    setSending(true);
    // Sigue en pantalla hasta que llega la respuesta
    showToast(contact.sendingLabel, "info", { duration: 0 });

    try {
      await sendContact(formData);
      showToast(contact.successMessage, "ok", { duration: 5000 });
      setFormData(INITIAL_FORM);
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      showToast(
        code === "consent_required"
          ? fields.consentError
          : FIXABLE_ERRORS[code] || contact.errorMessage,
        "err"
      );
      // El motivo exacto queda en la consola (el servidor lo registra con más detalle)
      console.warn("[contacto] envío rechazado:", code);
    } finally {
      setSending(false);
    }
  };

  const inputStyle: CSSProperties = {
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

  const iconStyle: CSSProperties = {
    color: t.icon,
    position: "absolute",
    left: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    width: "1.25rem",
    height: "1.25rem",
    pointerEvents: "none",
  };

  const focusIn = (e: FocusEvent<FieldElement>) => {
    e.currentTarget.style.borderColor = t.focusBorder;
    e.currentTarget.style.boxShadow = `0 0 0 2px ${t.focusRing}`;
  };
  const focusOut = (e: FocusEvent<FieldElement>) => {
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
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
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
                      // Misma regla que el servidor (PHONE_RE): el navegador avisa antes de enviar
                      pattern="[0-9+\s\(\)\.\-]{7,20}"
                      title="De 7 a 20 caracteres: números, espacios, +, - o paréntesis"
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
                      onChange={handleSubjectChange}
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

                {plans.length ? (
                  <div className="relative">
                    <label htmlFor="plan" className="sr-only">
                      {fields.planLabel}
                    </label>
                    {PlanIcon ? <PlanIcon aria-hidden="true" style={iconStyle} /> : null}
                    <select
                      id="plan"
                      name="plan"
                      title={fields.planLabel}
                      value={formData.plan}
                      style={{ ...inputStyle, appearance: "auto" }}
                      onChange={handleChange("plan")}
                      onFocus={focusIn}
                      onBlur={focusOut}
                    >
                      <option value="">
                        {fields.planLabel}: {fields.planNone}
                      </option>
                      {plans.map((plan) => (
                        <option key={plan.name} value={plan.name}>
                          {plan.price ? `${plan.name} · ${plan.price}` : plan.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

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

                <fieldset className="space-y-3">
                  <legend className="sr-only">{fields.acceptAllLabel}</legend>
                  <RoundCheck
                    id="accept-all"
                    checked={accepted === CONTACT_CONSENTS.length}
                    mixed={accepted > 0 && accepted < CONTACT_CONSENTS.length}
                    onChange={(value) => setConsent(CONTACT_CONSENTS, value)}
                    accent={t.buttonBg}
                    border={t.inputBorder}
                    mark={t.buttonText}
                  >
                    <label htmlFor="accept-all" className="cursor-pointer font-semibold" style={{ color: t.inputText }}>
                      {fields.acceptAllLabel}
                    </label>
                  </RoundCheck>
                  <div className="space-y-2.5 pl-8">
                    {(
                      [
                        ["acceptTerms", "terms", fields.acceptTermsPrefix, legal.termsLabel || "Términos y Condiciones"],
                        ["acceptPrivacy", "privacy", fields.acceptPrivacyPrefix, legal.privacyLabel || "Política de Privacidad"],
                      ] as const
                    ).map(([key, doc, prefix, docLabel]) => (
                      <RoundCheck
                        key={key}
                        id={key}
                        checked={formData[key]}
                        onChange={(value) => setConsent([key], value)}
                        label={`${prefix} ${docLabel}`}
                        accent={t.buttonBg}
                        border={t.inputBorder}
                        mark={t.buttonText}
                      >
                        <label htmlFor={key} className="cursor-pointer" style={{ color: t.inputText }}>
                          {prefix}
                        </label>{" "}
                        {/* Fuera del <label>: un botón dentro de un label no es válido */}
                        {legal[doc]?.sections?.length ? (
                          <button
                            type="button"
                            onClick={() => setLegalOpen(doc)}
                            className="rounded font-medium underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2"
                            style={{ color: t.buttonBg }}
                          >
                            {docLabel}
                          </button>
                        ) : (
                          <span style={{ color: t.inputText }}>{docLabel}</span>
                        )}
                      </RoundCheck>
                    ))}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  disabled={sending}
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
                  {sending ? contact.sendingLabel : fields.submitLabel}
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
      <LegalModal
        doc={(legalOpen && legal[legalOpen]) || null}
        onClose={() => setLegalOpen(null)}
        closeLabel={legal.closeLabel || "Cerrar"}
      />
      {/* Avisos del formulario (enviando, enviado, errores), como los del panel */}
      <Toast toast={toast} onClose={hideToast} colors={{ ok: t.success, err: t.error }} />
    </section>
  );
};
