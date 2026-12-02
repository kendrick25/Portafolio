/**
 * Paletas predefinidas (parciales). Se fusionan sobre defaultTheme.
 * «Default» = defaultTheme (el actual del sitio).
 */
import { defaultTheme } from "./defaultTheme";

/** Deep merge defensivo (mismo criterio que theme.js) */
function merge(base, patch) {
  if (Array.isArray(base) && Array.isArray(patch)) return patch;
  if (base && patch && typeof base === "object" && typeof patch === "object") {
    const out = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in base ? merge(base[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch === undefined ? base : patch;
}

export function applyThemePreset(preset) {
  if (!preset) return structuredClone(defaultTheme);
  const partial = preset.theme || preset;
  return merge(structuredClone(defaultTheme), partial);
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
  greetText,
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
        border: `${mid}80`,
        hoverBg: `${mid}1a`,
      },
      ctaSecondary: {
        bg: cta2,
        text: "#ffffff",
        border: cta2Border || `${cta2}80`,
        hoverBg: cta2Hover || `${cta2}1a`,
      },
    },
    about: {
      eduIcon: mid,
      expIcon: soft,
    },
    badge: {
      blue: {
        bg: `${mid}1a`,
        text: mid,
        hoverBg: `${mid}33`,
      },
      green: {
        bg: `${soft}1a`,
        text: soft,
        hoverBg: `${soft}33`,
      },
    },
    projects: {
      hoverBorder: `${mid}4d`,
      link: "#9ca3af",
      linkHover: "#ffffff",
    },
    certificates: {
      hoverBorder: `${cert}4d`,
      iconBg: `${cert}1a`,
      icon: certIcon || cert,
      link: "#9ca3af",
      linkHover: "#ffffff",
    },
    contact: {
      focusBorder: `${mid}80`,
      focusRing: `${mid}66`,
      buttonBg: mid,
      success: soft,
      error: "#f87171",
    },
    footer: {
      brandMiddle: mid,
      brandSuffix: soft,
      socialHoverBorder: `${mid}66`,
      socialHoverBg: `${mid}1a`,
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
    // saludo extra si se pasa
    ...(greetText ? { home: { greetingFrom: greetText } } : {}),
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
