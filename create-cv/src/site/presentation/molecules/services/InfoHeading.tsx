import type { ReactNode } from "react";
import type { IconComponent } from "../../../../shared/presentation/icons/IconRegistry";
import type { Theme } from "../../../../shared/application/theme/defaultTheme";

/** Encabezado de un grupo de Información: icono + título */
export function InfoHeading({
  icon: Icon,
  iconColor,
  theme,
  children,
}: {
  icon: IconComponent;
  iconColor: string;
  theme: Theme;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon aria-hidden="true" className="size-4 shrink-0" style={{ color: iconColor }} />
      <h4 className="font-bold" style={{ color: theme.projects.title }}>
        {children}
      </h4>
    </div>
  );
}
