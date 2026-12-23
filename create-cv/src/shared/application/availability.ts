// Disponibilidad y cargo actual del hero (contenido: home.availability).

/** Estados: el texto propio es opcional; el color acompaña siempre a un texto */
export const AVAILABILITY_STATUS = [
  { value: "available", label: "Disponible", text: "Disponible para nuevos proyectos", color: "#22c55e" },
  { value: "limited", label: "Disponibilidad limitada", text: "Disponibilidad limitada", color: "#f59e0b" },
  { value: "busy", label: "No disponible", text: "No disponible por ahora", color: "#ef4444" },
] as const;

export type AvailabilityStatus = (typeof AVAILABILITY_STATUS)[number]["value"];

export interface AvailabilityConfig {
  enabled?: boolean;
  status?: AvailabilityStatus;
  /** Sustituye al texto del estado; vacío = el del estado */
  text?: string;
  /** Trabajando ahora: muestra el cargo */
  working?: boolean;
  role?: string;
  company?: string;
}

/** Lo que se muestra en el hero; `job` vacío = sin cargo, null = no se muestra nada */
export function readAvailability(
  cfg: AvailabilityConfig | undefined
): { text: string; color: string; job: string } | null {
  const status = AVAILABILITY_STATUS.find((s) => s.value === cfg?.status) ?? AVAILABILITY_STATUS[0];
  const role = cfg?.role?.trim();
  const company = cfg?.company?.trim();
  if (cfg?.enabled === false) return null;
  return {
    text: cfg?.text?.trim() || status.text,
    color: status.color,
    // Sin cargo no se muestra: la empresa sola no lo explica
    job: cfg?.working && role ? (company ? `${role} en ${company}` : role) : "",
  };
}
