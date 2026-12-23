import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
} from "react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { isBlockHidden, useSiteContent, type LegalContent } from "../../../cms/application";
import {
  CONTACT_CONSENTS,
  CONTACT_HONEYPOT,
  CONTACT_LIMITS,
  contactPlans,
  contactSubjects,
  validateContact,
  type ContactConsent,
} from "../../domain/contactForm";
import { mixColors, withAlpha } from "../../../shared/application/theme/colorUtils";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { LegalModal } from "../../../shared/presentation/ui/LegalModal";
import { CONTACT_PLAN_EVENT, type ContactPlanDetail } from "../navigate";
import { Select, type SelectPalette } from "../../../shared/presentation/ui/Select";
import { CAPTCHA_ERRORS, INITIAL_FORM, FIXABLE_ERRORS, fieldForError } from "../../domain/contactFormState";
import { CaptchaBox, type CaptchaHandle } from "../molecules/CaptchaBox";
import { ContactField } from "../molecules/ContactField";
import { ContactSent } from "../molecules/ContactSent";
import { ContactAside } from "../organisms/ContactAside";
import { RoundCheck } from "../molecules/RoundCheck";
import { sendContact } from "../../infrastructure/contactApi";

type TextField = "name" | "email" | "phone" | "message" | typeof CONTACT_HONEYPOT;

type LegalKey = "terms" | "privacy";

/** `field`: control al que se refiere el error; sin él se muestra junto al botón de enviar */
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; email: string }
  | { kind: "error"; message: string; field: string | null };

/** Casilla «No soy un robot» y, por tanto, el campo de sus errores */
const CAPTCHA_ID = "captcha-check";

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export const Contact = () => {
  const { content, theme, colorMode } = useSiteContent();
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
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const sending = status.kind === "sending";
  const captchaKey = contact.captchaSiteKey?.trim();
  const captchaRef = useRef<CaptchaHandle>(null);
  const errorOf = (field: string | null) =>
    status.kind === "error" && status.field === field ? status.message : undefined;
  /** Enlaza el control con su error para lectores de pantalla */
  const errorProps = (field: string) =>
    errorOf(field) ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {};

  const showError = (message: string, field: string | null = null) => {
    setStatus({ kind: "error", message, field });
    if (field) document.getElementById(field)?.focus();
  };

  const handleChange = (field: TextField) => (e: ChangeEvent<FieldElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errorOf(field)) setStatus({ kind: "idle" });
  };

  // Al cambiar de servicio el plan anterior deja de tener sentido
  const handleSubjectChange = (subject: string) => {
    setFormData((prev) => ({ ...prev, subject, plan: "" }));
  };

  // «Cotizar este plan» en Servicios: precarga asunto + plan y el scroll lo lanza quien dispara
  useEffect(() => {
    const onPick = (event: Event) => {
      const detail = (event as CustomEvent<ContactPlanDetail>).detail || {};
      const subject = detail.subject?.trim();
      const plan = detail.plan?.trim();
      if (!subject && !plan) return;
      setStatus((prev) => (prev.kind === "sending" ? prev : { kind: "idle" }));
      setFormData((prev) => ({
        ...prev,
        ...(subject && subjects.includes(subject) ? { subject } : {}),
        plan: plan || "",
      }));
    };
    window.addEventListener(CONTACT_PLAN_EVENT, onPick);
    return () => window.removeEventListener(CONTACT_PLAN_EVENT, onPick);
    // `subjects` es estable (mismo contenido); solo re-registrar si cambia la lista
  }, [subjects]);

  const showForm = !isBlockHidden(content, "contact.form");
  const showAside = !isBlockHidden(content, "contact.aside");
  const showPhone = !isBlockHidden(content, "contact.phoneField");
  const showSubject = !isBlockHidden(content, "contact.subjectField");
  const plans = (showSubject && plansBySubject[formData.subject]) || [];
  const accepted = CONTACT_CONSENTS.filter((key) => formData[key]).length;
  const setConsent = (keys: readonly ContactConsent[], value: boolean) =>
    setFormData((prev) => ({ ...prev, ...Object.fromEntries(keys.map((k) => [k, value])) }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Mismas reglas que el servidor, antes de enviar: el error bajo el campo sustituye a
    // las burbujas del navegador (el form es noValidate). El consentimiento se revisa después.
    const check = validateContact(
      { ...formData, acceptTerms: true, acceptPrivacy: true },
      { subjects, plans: plansBySubject }
    );
    if (!check.ok) {
      showError(FIXABLE_ERRORS[check.error] || contact.errorMessage, fieldForError(check.error, formData));
      return;
    }
    if (accepted < CONTACT_CONSENTS.length) {
      showError(fields.consentError);
      return;
    }
    setStatus({ kind: "sending" });

    let captcha = "";
    if (captchaKey) {
      const result = (await captchaRef.current?.getToken()) ?? { kind: "unavailable" };
      if (result.kind === "unavailable") {
        captchaRef.current?.reset();
        showError(CAPTCHA_ERRORS.unavailable);
        return;
      }
      if (result.kind !== "token") {
        showError(CAPTCHA_ERRORS[result.kind], CAPTCHA_ID);
        return;
      }
      captcha = result.token;
    }

    try {
      await sendContact(formData, captcha);
      setStatus({ kind: "sent", email: formData.email.trim() });
      setFormData(INITIAL_FORM);
    } catch (err) {
      captchaRef.current?.reset();
      const code = err instanceof Error ? err.message : "";
      showError(
        code === "consent_required"
          ? fields.consentError
          : FIXABLE_ERRORS[code] || contact.errorMessage
      );
      // El motivo exacto queda en la consola (el servidor lo registra con más detalle)
      console.warn("[contacto] envío rechazado:", code);
    }
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    backgroundColor: t.inputBg,
    border: `1px solid ${t.inputBorder}`,
    borderRadius: "0.5rem",
    minHeight: "3rem",
    padding: "0.625rem 1rem",
    paddingLeft: "3rem",
    color: t.inputText,
    fontSize: "1rem",
    outline: "none",
    transition: "border-color 150ms, box-shadow 150ms",
  };

  const focusIn = (e: FocusEvent<HTMLElement>) => {
    e.currentTarget.style.borderColor = t.focusBorder;
    e.currentTarget.style.boxShadow = `0 0 0 3px ${t.focusRing}`;
  };
  const focusOut = (e: FocusEvent<HTMLElement>) => {
    e.currentTarget.style.borderColor = t.inputBorder;
    e.currentTarget.style.boxShadow = "none";
  };

  const selectPalette: SelectPalette = {
    background: theme.page.background,
    border: t.inputBorder,
    text: t.inputText,
    muted: theme.projects.body,
    accent: theme.sectionTitle.to,
    highlight: withAlpha(theme.sectionTitle.to, 0.12),
  };

  const infoCard = {
    borderColor: theme.projects.cardBorder,
    backgroundColor: theme.projects.cardBg,
  };

  return (
    <section
      id="contact"
      className="py-24"
    >
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={contact.titleIcon} theme={theme}>
            {contact.title}
          </SectionTitle>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Formulario — ancho principal */}
            {showForm ? (
              <div
                className={`rounded-xl border ${showAside ? "lg:col-span-7" : "lg:col-span-12"}`}
                style={infoCard}
              >
                {/* Cabecera de correo (la marca es «MailTo»): dice a quién llega el mensaje */}
                {services?.email ? (
                  <p
                    className="flex flex-wrap gap-x-4 border-b px-6 py-4 font-mono text-[13px] sm:px-8"
                    style={{ borderColor: theme.projects.cardBorder, color: theme.projects.body }}
                  >
                    Para
                    <a
                      href={`mailto:${services.email}`}
                      className="break-all underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4"
                      style={{ color: theme.projects.title }}
                    >
                      {services.email}
                    </a>
                  </p>
                ) : null}
                {status.kind === "sent" ? (
                  <ContactSent
                    contact={contact}
                    email={status.email}
                    theme={theme}
                    onReset={() => setStatus({ kind: "idle" })}
                  />
                ) : (
                  <form className="space-y-5 p-6 sm:p-8" onSubmit={handleSubmit} noValidate aria-busy={sending}>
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
                      <ContactField id="name" label="Nombre" icon={NameIcon} theme={theme} error={errorOf("name")}>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          {...errorProps("name")}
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
                      </ContactField>

                      <ContactField id="email" label="Correo electrónico" icon={EmailIcon} theme={theme} error={errorOf("email")}>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          {...errorProps("email")}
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
                      </ContactField>
                    </div>

                    {showPhone || showSubject ? (
                      <div className={`grid grid-cols-1 gap-5 ${showPhone && showSubject ? "sm:grid-cols-2" : ""}`}>
                        {showPhone ? (
                          <ContactField id="phone" label="Teléfono" icon={PhoneIcon} theme={theme} error={errorOf("phone")}>
                            <input
                              type="tel"
                              id="phone"
                              name="phone"
                              {...errorProps("phone")}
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
                          </ContactField>
                        ) : null}

                        {showSubject ? (
                          <ContactField id="subject" label={fields.subjectLabel} icon={SubjectIcon} theme={theme}>
                            <Select
                              id="subject"
                              name="subject"
                              labelledBy="subject-label"
                              value={formData.subject}
                              options={subjects.map((s) => ({ value: s, label: s }))}
                              palette={selectPalette}
                              style={inputStyle}
                              onChange={handleSubjectChange}
                              onFocus={focusIn}
                              onBlur={focusOut}
                            />
                          </ContactField>
                        ) : null}
                      </div>
                    ) : null}

                    {plans.length ? (
                      <ContactField id="plan" label={fields.planLabel} icon={PlanIcon} theme={theme}>
                        <Select
                          id="plan"
                          name="plan"
                          labelledBy="plan-label"
                          value={formData.plan}
                          options={[
                            { value: "", label: fields.planNone },
                            ...plans.map((plan) => ({ value: plan.name, label: plan.name, meta: plan.price })),
                          ]}
                          palette={selectPalette}
                          style={inputStyle}
                          onChange={(plan) => setFormData((prev) => ({ ...prev, plan }))}
                          onFocus={focusIn}
                          onBlur={focusOut}
                        />
                      </ContactField>
                    ) : null}

                    <ContactField id="message" label="Mensaje" icon={MessageIcon} theme={theme} multiline error={errorOf("message")}>
                      <textarea
                        id="message"
                        name="message"
                        {...errorProps("message")}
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
                    </ContactField>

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
                        <label htmlFor="accept-all" className="cursor-pointer font-medium" style={{ color: t.inputText }}>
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
                                style={{ color: theme.sectionTitle.to }}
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

                    {captchaKey ? (
                      <CaptchaBox
                        ref={captchaRef}
                        id={CAPTCHA_ID}
                        label={fields.captchaLabel}
                        siteKey={captchaKey}
                        colorMode={colorMode}
                        theme={theme}
                        error={errorOf(CAPTCHA_ID)}
                        onProgress={() =>
                          setStatus((prev) =>
                            prev.kind === "error" && prev.field === CAPTCHA_ID ? { kind: "idle" } : prev
                          )
                        }
                        onBlocked={() => showError(CAPTCHA_ERRORS.blocked, CAPTCHA_ID)}
                      />
                    ) : null}

                    {errorOf(null) ? (
                      <p
                        role="alert"
                        className="rounded-lg border px-4 py-3 text-sm font-medium"
                        style={{ borderColor: withAlpha(t.error, 0.5), backgroundColor: withAlpha(t.error, 0.1), color: t.error }}
                      >
                        {errorOf(null)}
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 rounded-full font-medium transition-[background-color,transform,opacity] duration-150 [background-color:var(--b)] hover:[background-color:var(--bh)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed min-h-12"
                      style={{
                        "--b": t.buttonBg,
                        "--bh": mixColors(t.buttonBg, "#000000", 0.15),
                        color: t.buttonText,
                      }}
                    >
                      {SubmitIcon ? (
                        <SubmitIcon aria-hidden="true" className="size-5" />
                      ) : null}
                      {sending ? contact.sendingLabel : fields.submitLabel}
                    </button>
                  </form>
                )}
              </div>
            ) : null}

            {showAside ? (
              <ContactAside
                contact={services}
                theme={theme}
                card={infoCard}
                quickReply={!isBlockHidden(content, "contact.quickReply")}
              />
            ) : null}
          </div>
        </div>
      </RevealOnScroll>
      <LegalModal
        doc={(legalOpen && legal[legalOpen]) || null}
        onClose={() => setLegalOpen(null)}
        closeLabel={legal.closeLabel || "Cerrar"}
      />
    </section>
  );
};
