/**
 * Paletas predefinidas (parciales). Se fusionan sobre defaultTheme.
 * «Default» = defaultTheme (el actual del sitio).
 */
import { defaultTheme } from "./defaultTheme";
import { withAlpha } from "./colorUtils";
import { deepMerge } from "../utils/object";

export function applyThemePreset(preset) {
  if (!preset) return structuredClone(defaultTheme);
  const partial = preset.theme || preset;
  return deepMerge(structuredClone(defaultTheme), partial);
}

/** Acentos compartidos para no repetir toda la estructura en cada preset */
function accents({
  mid,
  soft,
  bright,
  greetA,
  greetB,
  cert,
  certIcon,
  widget,
  cta2,
  cta2Border,
  cta2Hover,
}) {
  return {
    brand: {
      middle: mid,
      suffix: soft,
      tag: soft,
    },
    sectionTitle: {
      from: mid,
      to: bright,
      icon: bright,
    },
    home: {
      greetingFrom: greetA,
      greetingTo: greetB,
      nameFrom: "#9ca3af",
      nameTo: "#f3f4f6",
      paragraph: "#9ca3af",
      ctaPrimary: {
        bg: mid,
        text: "#ffffff",
        border: withAlpha(mid, 0.5),
        hoverBg: withAlpha(mid, 0.1),
      },
      ctaSecondary: {
        bg: cta2,
        text: "#ffffff",
        border: cta2Border || withAlpha(cta2, 0.5),
        hoverBg: cta2Hover || withAlpha(cta2, 0.1),
      },
    },
    about: {
      eduIcon: mid,
      expIcon: soft,
    },
    badge: {
      blue: {
        bg: withAlpha(mid, 0.1),
        text: mid,
        hoverBg: withAlpha(mid, 0.2),
      },
      green: {
        bg: withAlpha(soft, 0.1),
        text: soft,
        hoverBg: withAlpha(soft, 0.2),
      },
    },
    projects: {
      hoverBorder: withAlpha(mid, 0.3),
      link: "#9ca3af",
      linkHover: "#ffffff",
    },
    certificates: {
      hoverBorder: withAlpha(cert, 0.3),
      iconBg: withAlpha(cert, 0.1),
      icon: certIcon || cert,
      link: "#9ca3af",
      linkHover: "#ffffff",
    },
    contact: {
      focusBorder: withAlpha(mid, 0.5),
      focusRing: withAlpha(mid, 0.4),
      buttonBg: mid,
      success: soft,
      error: "#f87171",
    },
    footer: {
      brandMiddle: mid,
      brandSuffix: soft,
      socialHoverBorder: withAlpha(mid, 0.4),
      socialHoverBg: withAlpha(mid, 0.1),
    },
    loading: {
      accent: mid,
      accent2: soft,
      bar: mid,
    },
    widget: {
      accent: widget || bright,
      progressFrom: mid,
      progressTo: widget || bright,
    },
  };
}

export const THEME_PRESETS = [
  {
    id: "default",
    name: "Default (actual base)",
    hint: "Paleta original del sitio",
    theme: null, // null → solo defaultTheme
  },
  {
    id: "primavera",
    name: "Primavera",
    hint: "Verde menta · rosa suave",
    theme: accents({
      mid: "#10b981",
      soft: "#f472b6",
      bright: "#6ee7b7",
      greetA: "#34d399",
      greetB: "#a7f3d0",
      cert: "#34d399",
      certIcon: "#6ee7b7",
      widget: "#a7f3d0",
      cta2: "#f472b6",
      cta2Border: "rgba(244, 114, 182, 0.5)",
      cta2Hover: "rgba(244, 114, 182, 0.12)",
    }),
  },
  {
    id: "verano",
    name: "Verano",
    hint: "Cian · ámbar",
    theme: accents({
      mid: "#06b6d4",
      soft: "#f59e0b",
      bright: "#67e8f9",
      greetA: "#fbbf24",
      greetB: "#fde68a",
      cert: "#f59e0b",
      certIcon: "#fbbf24",
      widget: "#fbbf24",
      cta2: "#f59e0b",
      cta2Border: "rgba(245, 158, 11, 0.5)",
      cta2Hover: "rgba(245, 158, 11, 0.12)",
    }),
  },
  {
    id: "otono",
    name: "Otoño",
    hint: "Naranja · cobre",
    theme: accents({
      mid: "#f97316",
      soft: "#a3e635",
      bright: "#fdba74",
      greetA: "#fb923c",
      greetB: "#fed7aa",
      cert: "#f97316",
      certIcon: "#fdba74",
      widget: "#fb923c",
      cta2: "#a3e635",
      cta2Border: "rgba(163, 230, 53, 0.45)",
      cta2Hover: "rgba(163, 230, 53, 0.12)",
    }),
  },
  {
    id: "invierno",
    name: "Invierno",
    hint: "Azul hielo · violeta",
    theme: accents({
      mid: "#38bdf8",
      soft: "#a78bfa",
      bright: "#e0f2fe",
      greetA: "#7dd3fc",
      greetB: "#e0f2fe",
      cert: "#818cf8",
      certIcon: "#a5b4fc",
      widget: "#c4b5fd",
      cta2: "#a78bfa",
      cta2Border: "rgba(167, 139, 250, 0.5)",
      cta2Hover: "rgba(167, 139, 250, 0.12)",
    }),
  },
];

/** Clave localStorage de temas guardados por el usuario */
export const SAVED_THEMES_KEY = "portafolio-saved-themes-v1";

export function loadSavedThemes() {
  try {
    const raw = localStorage.getItem(SAVED_THEMES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveSavedThemes(list) {
  try {
    localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
