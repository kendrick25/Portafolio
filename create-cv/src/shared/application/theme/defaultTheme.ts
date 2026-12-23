/**
 * Paleta base del sitio (editable en el panel local). Define también la forma del tema:
 * `Theme` se deriva de aquí, así que un color nuevo se añade solo en este objeto.
 */
export const defaultTheme = {
  page: {
    background: "#0a0a0a",
    text: "#ededed",
  },
  brand: {
    middle: "#3b82f6",
    suffix: "#22c55e",
  },
  nav: {
    base: "#c4c4c4",
    barBg: "rgba(10, 10, 10, 0.8)",
    barBorder: "rgba(255, 255, 255, 0.1)",
    menuBg: "#0a0a0a",
  },
  /** `to` es también el acento de la interfaz (iconos, pestañas, enlaces) */
  sectionTitle: {
    from: "#2563eb",
    to: "#60a5fa",
  },
  home: {
    greetingFrom: "#a1a1a1",
    greetingTo: "#a1a1a1",
    nameFrom: "#ffffff",
    nameTo: "#ffffff",
    paragraph: "#b4b4b4",
    ctaPrimary: {
      bg: "#2563eb",
      text: "#ffffff",
      border: "#2563eb",
      hoverBg: "#1d4ed8",
      hoverText: "#ffffff",
    },
    ctaSecondary: {
      bg: "rgba(255, 255, 255, 0.04)",
      text: "#ededed",
      border: "rgba(255, 255, 255, 0.2)",
      hoverBg: "rgba(255, 255, 255, 0.1)",
      hoverText: "#ffffff",
    },
  },
  about: {
    bodyText: "#d4d4d4",
    muted: "#a1a1a1",
    strong: "#ffffff",
    eduIcon: "#60a5fa",
    expIcon: "#60a5fa",
    panelBorder: "rgba(255, 255, 255, 0.12)",
    panelBg: "rgba(255, 255, 255, 0.03)",
  },
  badge: {
    blue: {
      bg: "rgba(255, 255, 255, 0.06)",
      text: "#d4d4d4",
      hoverBg: "rgba(255, 255, 255, 0.12)",
    },
    green: {
      bg: "rgba(255, 255, 255, 0.06)",
      text: "#d4d4d4",
      hoverBg: "rgba(255, 255, 255, 0.12)",
    },
  },
  projects: {
    cardBorder: "rgba(255, 255, 255, 0.12)",
    cardBg: "rgba(255, 255, 255, 0.03)",
    hoverBorder: "rgba(255, 255, 255, 0.28)",
    title: "#ffffff",
    body: "#a8a8a8",
    link: "#d4d4d4",
    linkHover: "#60a5fa",
  },
  certificates: {
    cardBorder: "rgba(255, 255, 255, 0.12)",
    cardBg: "rgba(255, 255, 255, 0.03)",
    hoverBorder: "rgba(255, 255, 255, 0.28)",
    iconBg: "rgba(96, 165, 250, 0.12)",
    icon: "#60a5fa",
    title: "#ffffff",
    body: "#a8a8a8",
    link: "#d4d4d4",
    linkHover: "#60a5fa",
  },
  contact: {
    inputBg: "rgba(255, 255, 255, 0.05)",
    inputBorder: "rgba(255, 255, 255, 0.16)",
    inputText: "#ffffff",
    placeholder: "#8c8c8c",
    focusBorder: "#60a5fa",
    focusRing: "rgba(96, 165, 250, 0.3)",
    icon: "#8c8c8c",
    buttonBg: "#2563eb",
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
    muted: "#8c8c8c",
    link: "#a8a8a8",
    linkHover: "#ffffff",
    socialBorder: "rgba(255, 255, 255, 0.14)",
    socialText: "#d4d4d4",
    socialHover: "#ffffff",
    socialHoverBorder: "rgba(255, 255, 255, 0.35)",
    socialHoverBg: "rgba(255, 255, 255, 0.08)",
  },
  loading: {
    bg: "#0a0a0a",
    text: "#ededed",
    accent: "#3b82f6",
    accent2: "#22c55e",
    bar: "#3b82f6",
    track: "#1f2937",
  },
  widget: {
    accent: "#60a5fa",
    progressFrom: "#2563eb",
    progressTo: "#60a5fa",
    topBg: "rgba(10, 10, 10, 0.92)",
    label: "#ededed",
    dotIdle: "rgba(255, 255, 255, 0.35)",
  },
};

/** Tema completo ya resuelto (lo que reciben los componentes con useContent().theme) */
export type Theme = typeof defaultTheme;

/** Parcial a cualquier profundidad: lo que se guarda en el contenido o en un preset */
export type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

/** Tema tal como se guarda en el contenido: solo lo que difiere del de por defecto */
export type ThemeInput = DeepPartial<Theme>;
