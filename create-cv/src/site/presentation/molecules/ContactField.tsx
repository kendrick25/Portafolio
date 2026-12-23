import type { CSSProperties, ReactNode } from "react";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { IconComponent } from "../../../shared/presentation/icons/IconRegistry";

/** Campo del formulario: etiqueta encima e icono dentro, a la izquierda del control */
export function ContactField({
  id,
  label,
  icon: Icon,
  theme,
  multiline = false,
  error,
  children,
}: {
  /** id del control; la etiqueta es `${id}-label` */
  id: string;
  label: string;
  icon: IconComponent | null | undefined;
  theme: Theme;
  /** Icono arriba en lugar de centrado */
  multiline?: boolean;
  /** Qué corregir; su id es `${id}-error` */
  error?: string;
  children: ReactNode;
}) {
  const iconStyle: CSSProperties = {
    color: theme.contact.icon,
    position: "absolute",
    left: "1rem",
    top: multiline ? "1.1rem" : "50%",
    transform: multiline ? "none" : "translateY(-50%)",
    width: "1.25rem",
    height: "1.25rem",
    pointerEvents: "none",
  };
  return (
    <div>
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-2 block text-sm font-medium"
        style={{ color: theme.projects.title }}
      >
        {label}
      </label>
      <div className="relative">
        {Icon ? <Icon aria-hidden="true" style={iconStyle} /> : null}
        {children}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium" style={{ color: theme.contact.error }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
