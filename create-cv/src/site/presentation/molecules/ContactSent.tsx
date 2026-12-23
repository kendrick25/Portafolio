import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import type { ContactContent } from "../../../cms/application";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

/** Confirmación que ocupa el lugar del formulario una vez enviado el mensaje */
export function ContactSent({
  contact,
  email,
  theme,
  onReset,
}: {
  contact: Pick<ContactContent, "successMessage" | "sentBody" | "sendAnother">;
  /** Correo del visitante, al que se responderá */
  email: string;
  theme: Theme;
  onReset: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // El botón pulsado ya no existe: el foco pasa al título (y lo anuncia el lector de pantalla).
  // El formulario es más alto que esta tarjeta, así que además hay que traerla a la vista.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div className="flex flex-col items-center px-6 py-14 text-center sm:px-8 sm:py-20">
      <CheckCircle2 aria-hidden="true" className="size-12" style={{ color: theme.contact.success }} />
      <h3
        ref={titleRef}
        tabIndex={-1}
        className="mt-5 text-2xl font-semibold outline-none"
        style={{ color: theme.projects.title }}
      >
        {contact.successMessage}
      </h3>
      <p className="mt-3 max-w-md leading-relaxed" style={{ color: theme.projects.body }}>
        {contact.sentBody}{" "}
        <strong className="font-semibold [overflow-wrap:anywhere]" style={{ color: theme.projects.title }}>
          {email}
        </strong>
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full border px-6 font-medium transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ borderColor: theme.contact.inputBorder, color: theme.projects.title }}
      >
        {contact.sendAnother}
      </button>
    </div>
  );
}
