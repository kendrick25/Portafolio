import type { CSSProperties } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { ServicesContent } from "../../../cms/application";

/** Datos de contacto directo, junto al formulario */
export function ContactAside({
  contact,
  theme,
  card,
  quickReply,
}: {
  contact: ServicesContent["contact"] | undefined;
  theme: Theme;
  card: CSSProperties;
  /** Tarjeta «Respuesta rápida» */
  quickReply: boolean;
}) {
  const SideTitleIcon = getIcon(contact?.titleIcon || "Mail") || Mail;
  const SideEmailIcon = getIcon(contact?.emailIcon || "Mail") || Mail;
  const SidePhoneIcon =
    getIcon(contact?.phoneIcon || "MessageCircle") || MessageCircle;
  const SideLocIcon = getIcon(contact?.locationIcon || "MapPin") || MapPin;
  const phoneDigits = contact?.phone?.replace(/\D/g, "") || "";

  return (
    <aside className="lg:col-span-5 space-y-4">
      <div
        className="rounded-xl border p-6"
        style={card}
      >
        <h3
          className="font-semibold mb-3 flex items-center gap-2"
          style={{ color: theme.projects.title }}
        >
          <SideTitleIcon
            aria-hidden="true"
            className="size-4"
            style={{ color: theme.sectionTitle.to }}
          />
          {contact?.title || "Contacto directo"}
        </h3>
        <ul className="space-y-1 text-[15px]">
          {contact?.email && (
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex min-h-11 items-center gap-3 rounded transition-colors duration-150 [color:var(--c)] hover:[color:var(--ch)]"
                style={{ "--c": theme.projects.title, "--ch": theme.sectionTitle.to }}
              >
                <SideEmailIcon aria-hidden="true" className="size-4" />
                {contact.email}
              </a>
            </li>
          )}
          {contact?.phone && (
            <li>
              <a
                href={`https://wa.me/${phoneDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-3 rounded transition-colors duration-150 [color:var(--c)] hover:[color:var(--ch)]"
                style={{ "--c": theme.projects.title, "--ch": theme.sectionTitle.to }}
              >
                <SidePhoneIcon aria-hidden="true" className="size-4" />
                {contact.phone}
              </a>
            </li>
          )}
          {contact?.phone && (
            <li>
              <a
                href={`tel:${phoneDigits}`}
                className="inline-flex min-h-11 items-center gap-3 rounded transition-colors duration-150 [color:var(--c)] hover:[color:var(--ch)]"
                style={{ "--c": theme.projects.title, "--ch": theme.sectionTitle.to }}
              >
                <Phone aria-hidden="true" className="size-4" />
                Llamar
              </a>
            </li>
          )}
          <li
            className="flex items-start gap-3 pt-2.5"
            style={{ color: theme.projects.body }}
          >
            <SideLocIcon
              aria-hidden="true"
              className="size-4 mt-0.5 shrink-0"
              style={{ color: theme.sectionTitle.to }}
            />
            <span>
              Atención remota · Panamá
              {contact?.validity ? (
                <>
                  <br />
                  <span className="text-sm" style={{ color: theme.projects.body }}>
                    {contact.validity}
                  </span>
                </>
              ) : null}
            </span>
          </li>
        </ul>
      </div>

      {quickReply ? (
        <div
          className="rounded-xl border p-6"
          style={card}
        >
          <h3
            className="font-semibold mb-2 flex items-center gap-2"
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
            className="text-[15px] leading-relaxed"
            style={{ color: theme.projects.body }}
          >
            Escríbeme por el formulario o por WhatsApp. Respondo en
            horario laboral con una propuesta clara de alcance, plazos e
            inversión.
          </p>
        </div>
      ) : null}
    </aside>
  );
}
