/**
 * Paleta base del sitio (editable en el panel local). Define también la forma del tema:
 * `Theme` se deriva de aquí, así que un color nuevo se añade solo en este objeto.
 */
export const defaultTheme = {
  page: {
    background: "#0a0a0a",
    text: "#f3f4f6",
  },
  brand: {
    prefix: "#ffffff",
    middle: "#3b82f6",
    suffix: "#22c55e",
    tag: "#22c55e",
  },
  nav: {
    base: "#d1d5db",
    barBg: "rgba(10, 10, 10, 0.8)",
    barBorder: "rgba(255, 255, 255, 0.1)",
    menuBg: "rgba(10, 10, 10, 0.92)",
  },
  sectionTitle: {
    from: "#2563eb",
    to: "#22d3ee",
  },
  home: {
    greetingFrom: "#16a34a",
    greetingTo: "#4ade80",
    nameFrom: "#9ca3af",
    nameTo: "#f3f4f6",
    paragraph: "#9ca3af",
    ctaPrimary: {
      bg: "#3b82f6",
      text: "#ffffff",
      border: "rgba(59, 130, 246, 0.5)",
      hoverBg: "rgba(59, 130, 246, 0.1)",
      hoverText: "#ffffff",
    },
    ctaSecondary: {
      bg: "#22c55e",
      text: "#ffffff",
      border: "rgba(34, 197, 94, 0.5)",
      hoverBg: "rgba(34, 197, 94, 0.1)",
      hoverText: "#ffffff",
    },
  },
  about: {
    bodyText: "#d1d5db",
    muted: "#9ca3af",
    strong: "#ffffff",
    eduIcon: "#3b82f6",
    expIcon: "#22c55e",
    panelBorder: "rgba(255, 255, 255, 0.1)",
    panelBg: "rgba(255, 255, 255, 0.02)",
  },
  badge: {
    blue: {
      bg: "rgba(59, 130, 246, 0.1)",
      text: "#3b82f6",
      hoverBg: "rgba(59, 130, 246, 0.2)",
    },
    green: {
      bg: "rgba(34, 197, 94, 0.1)",
      text: "#22c55e",
      hoverBg: "rgba(34, 197, 94, 0.2)",
    },
  },
  projects: {
    cardBorder: "rgba(255, 255, 255, 0.1)",
    cardBg: "rgba(255, 255, 255, 0.02)",
    hoverBorder: "rgba(59, 130, 246, 0.3)",
    title: "#ffffff",
    body: "#9ca3af",
    link: "#9ca3af",
    linkHover: "#ffffff",
  },
  certificates: {
    cardBorder: "rgba(255, 255, 255, 0.1)",
    cardBg: "rgba(255, 255, 255, 0.02)",
    hoverBorder: "rgba(16, 185, 129, 0.3)",
    iconBg: "rgba(16, 185, 129, 0.1)",
    icon: "#34d399",
    title: "#ffffff",
    body: "#9ca3af",
    link: "#9ca3af",
    linkHover: "#ffffff",
  },
  contact: {
    inputBg: "rgba(255, 255, 255, 0.05)",
    inputBorder: "rgba(255, 255, 255, 0.1)",
    inputText: "#ffffff",
    placeholder: "#6b7280",
    focusBorder: "rgba(59, 130, 246, 0.5)",
    focusRing: "rgba(59, 130, 246, 0.4)",
    icon: "#6b7280",
    buttonBg: "#3b82f6",
    buttonText: "#ffffff",
    success: "#22c55e",
    error: "#f87171",
  },
  footer: {
    bg: "rgba(10, 10, 10, 0.92)",
    border: "rgba(255, 255, 255, 0.1)",
    brand: "#ffffff",
    brandMiddle: "#3b82f6",
    brandSuffix: "#22c55e",
    muted: "#6b7280",
    link: "#9ca3af",
    linkHover: "#ffffff",
    socialBorder: "rgba(255, 255, 255, 0.1)",
    socialText: "#d1d5db",
    socialHover: "#ffffff",
    socialHoverBorder: "rgba(59, 130, 246, 0.4)",
    socialHoverBg: "rgba(59, 130, 246, 0.1)",
  },
  loading: {
    bg: "#000000",
    text: "#f3f4f6",
    accent: "#3b82f6",
    accent2: "#22c55e",
    bar: "#3b82f6",
    track: "#1f2937",
  },
  widget: {
    accent: "#22d3ee",
    progressFrom: "#2563eb",
    progressTo: "#22d3ee",
    topBg: "rgba(10, 10, 10, 0.92)",
    label: "#f3f4f6",
    dotIdle: "rgba(255, 255, 255, 0.35)",
  },
};

/** Tema completo ya resuelto (lo que reciben los componentes con useContent().theme) */
export type Theme = typeof defaultTheme;

/** Parcial a cualquier profundidad: lo que se guarda en el contenido o en un preset */
export type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

/** Tema tal como se guarda en el contenido: solo lo que difiere del de por defecto */
export type ThemeInput = DeepPartial<Theme>;
