import type { CSSProperties } from "react";
import { pointText, type Point } from "../../../../cms/application/contract";
import type { Theme } from "../../../../shared/application/theme/defaultTheme";

// Sección Servicios digitales: tabs por servicio + MasterDetailList final

/** Sub-tarjeta legible en claro y oscuro: superficie de página */
export const subCardClass = "rounded-lg border p-4";

export const subCardStyle = (theme: Theme): CSSProperties => ({
  borderColor: theme.projects.cardBorder,
  backgroundColor: theme.page.background,
});

/** Puntos sin título (los textos sueltos del panel) */
export const asPoints = (points: Point[] = []) => points.map((point) => ({ text: pointText(point) }));
