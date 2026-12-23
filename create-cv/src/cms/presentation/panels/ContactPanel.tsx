// Tab Contacto: grupos fijos (cabecera, datos de contacto y campos del formulario)
import { Mail } from "lucide-react";
import { MasterDetailList, type ListHeader } from "../../../shared/presentation/ui/MasterDetailList";
import type { PanelProps } from "../contentProps";
import { isBlockHidden, type BlockId } from "../../domain/visibility";
import { blockVisibility, setBlockHidden } from "../visibility";
import { CheckField } from "../molecules/CheckField";
import { HideableBlock } from "../molecules/HideableBlock";
import { Field } from "../molecules/Field";
import { IconField } from "../organisms/IconField";

interface Group {
  id: string;
  label: string;
  block?: BlockId;
}

const GROUPS: Group[] = [
  { id: "cabecera", label: "Cabecera" },
  { id: "datos", label: "Datos de contacto", block: "contact.aside" },
  { id: "formulario", label: "Formulario", block: "contact.form" },
];

function GroupFields({ id, content, set }: PanelProps & { id: string }) {
  switch (id) {
    case "cabecera":
      return (
        <div className="grid gap-3">
          <IconField
            label="Título"
            value={content.contact.title}
            onChange={(v) => set(["contact", "title"], v)}
            icon={content.contact.titleIcon}
            onIconChange={(v) => set(["contact", "titleIcon"], v)}
          />
        </div>
      );
    case "datos":
      // Mismo bloque que Servicios → Contacto comercial (services.contact)
      return (
        <div className="grid gap-3">
          <IconField
            label="Título del panel lateral"
            value={content.services?.contact?.title || ""}
            onChange={(v) => set(["services", "contact", "title"], v)}
            icon={content.services?.contact?.titleIcon || "Mail"}
            onIconChange={(v) =>
              set(["services", "contact", "titleIcon"], v)
            }
          />
          <HideableBlock id="services.contact.email" name="el correo" content={content} set={set}>
            <IconField
              label="Correo"
              value={content.services?.contact?.email || ""}
              onChange={(v) => set(["services", "contact", "email"], v)}
              icon={content.services?.contact?.emailIcon || "Mail"}
              onIconChange={(v) =>
                set(["services", "contact", "emailIcon"], v)
              }
            />
          </HideableBlock>
          <HideableBlock id="services.contact.phone" name="el teléfono" content={content} set={set}>
            <IconField
              label="Teléfono / WhatsApp"
              value={content.services?.contact?.phone || ""}
              onChange={(v) => set(["services", "contact", "phone"], v)}
              icon={content.services?.contact?.phoneIcon || "MessageCircle"}
              onIconChange={(v) =>
                set(["services", "contact", "phoneIcon"], v)
              }
            />
          </HideableBlock>
          <HideableBlock id="services.contact.validity" name="la vigencia" content={content} set={set}>
            <IconField
              label="Vigencia (bajo la ubicación)"
              value={content.services?.contact?.validity || ""}
              onChange={(v) =>
                set(["services", "contact", "validity"], v)
              }
              icon={content.services?.contact?.locationIcon || "MapPin"}
              onIconChange={(v) => set(["services", "contact", "locationIcon"], v)}
            />
          </HideableBlock>
          <CheckField
            label="Mostrar «Respuesta rápida»"
            hint="Tarjeta con el texto de atención, bajo los datos."
            checked={!isBlockHidden(content, "contact.quickReply")}
            onChange={(shown) => setBlockHidden(content, set, "contact.quickReply", !shown)}
          />
        </div>
      );
    case "formulario":
      return (
        <div className="grid gap-3">
          <IconField
            label="Placeholder nombre"
            value={content.contact.fields.namePlaceholder}
            onChange={(v) =>
              set(["contact", "fields", "namePlaceholder"], v)
            }
            icon={content.contact.fields.nameIcon}
            onIconChange={(v) => set(["contact", "fields", "nameIcon"], v)}
          />
          <IconField
            label="Placeholder email"
            value={content.contact.fields.emailPlaceholder}
            onChange={(v) =>
              set(["contact", "fields", "emailPlaceholder"], v)
            }
            icon={content.contact.fields.emailIcon}
            onIconChange={(v) => set(["contact", "fields", "emailIcon"], v)}
          />
          <HideableBlock id="contact.phoneField" name="el campo de teléfono" content={content} set={set}>
            <IconField
              label="Placeholder teléfono"
              value={content.contact.fields.phonePlaceholder}
              onChange={(v) =>
                set(["contact", "fields", "phonePlaceholder"], v)
              }
              icon={content.contact.fields.phoneIcon}
              onIconChange={(v) => set(["contact", "fields", "phoneIcon"], v)}
            />
          </HideableBlock>
          <HideableBlock id="contact.subjectField" name="el servicio de interés y su plan" content={content} set={set}>
            <IconField
              label="Etiqueta servicio de interés (asunto del correo)"
              value={content.contact.fields.subjectLabel}
              onChange={(v) =>
                set(["contact", "fields", "subjectLabel"], v)
              }
              icon={content.contact.fields.subjectIcon}
              onIconChange={(v) =>
                set(["contact", "fields", "subjectIcon"], v)
              }
            />
          </HideableBlock>
          <IconField
            label="Etiqueta plan (solo si el servicio tiene planes)"
            value={content.contact.fields.planLabel}
            onChange={(v) => set(["contact", "fields", "planLabel"], v)}
            icon={content.contact.fields.planIcon}
            onIconChange={(v) => set(["contact", "fields", "planIcon"], v)}
          />
          {(
            [
              ["planNone", "Opción «sin plan decidido»"],
              ["acceptAllLabel", "Casilla «aceptar todo»"],
              ["acceptTermsPrefix", "Texto antes de «Términos y Condiciones»"],
              ["acceptPrivacyPrefix", "Texto antes de «Política de Privacidad»"],
              ["consentError", "Aviso si falta aceptar"],
              ["captchaLabel", "Casilla de verificación (captcha)"],
            ] as const
          ).map(([key, label]) => (
            <Field
              key={key}
              label={label}
              value={content.contact.fields[key]}
              onChange={(v) => set(["contact", "fields", key], v)}
            />
          ))}
          <IconField
            label="Placeholder mensaje"
            value={content.contact.fields.messagePlaceholder}
            onChange={(v) =>
              set(["contact", "fields", "messagePlaceholder"], v)
            }
            icon={content.contact.fields.messageIcon}
            onIconChange={(v) =>
              set(["contact", "fields", "messageIcon"], v)
            }
          />
          <IconField
            label="Botón enviar"
            value={content.contact.fields.submitLabel}
            onChange={(v) =>
              set(["contact", "fields", "submitLabel"], v)
            }
            icon={content.contact.fields.submitIcon}
            onIconChange={(v) =>
              set(["contact", "fields", "submitIcon"], v)
            }
          />
          <Field
            label="Título al enviarse"
            value={content.contact.successMessage}
            onChange={(v) => set(["contact", "successMessage"], v)}
          />
          <Field
            label="Texto al enviarse (detrás va el correo del visitante)"
            value={content.contact.sentBody}
            onChange={(v) => set(["contact", "sentBody"], v)}
          />
          <Field
            label="Botón para escribir otro"
            value={content.contact.sendAnother}
            onChange={(v) => set(["contact", "sendAnother"], v)}
          />
          <Field
            label="Error"
            value={content.contact.errorMessage}
            onChange={(v) => set(["contact", "errorMessage"], v)}
          />
          <Field
            label="Enviando…"
            value={content.contact.sendingLabel}
            onChange={(v) => set(["contact", "sendingLabel"], v)}
          />
          <div className="space-y-1.5">
            <Field
              label="Captcha de Cloudflare (Turnstile): clave del sitio"
              value={content.contact.captchaSiteKey}
              onChange={(v) => set(["contact", "captchaSiteKey"], v.trim())}
              placeholder="0x4AAAA…"
              spellCheck={false}
              autoComplete="off"
            />
            <p className="text-[11px] text-gray-500">
              Esta clave es pública. La secreta no va aquí: se guarda en Cloudflare, en el Worker, como
              TURNSTILE_SECRET_KEY. El captcha se exige cuando están las dos; vacía, el formulario va sin captcha.
            </p>
          </div>
        </div>
      );
    default:
      return null;
  }
}

export function ContactPanel({ content, set, header }: PanelProps & { header?: ListHeader }) {
  return (
    <MasterDetailList
      title="Contacto"
      memoryKey="admin-contact"
      header={header}
      icon={Mail}
      items={GROUPS}
      onChange={() => {}}
      selectOnly
      visibility={blockVisibility(content, set, (group: Group) => group.block)}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos en Contacto."
      renderItem={(group) => <GroupFields id={group.id} content={content} set={set} />}
    />
  );
}
