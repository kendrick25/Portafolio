import { defaultTheme } from "./defaultTheme";

/**
 * Fusión defensiva + modo claro/oscuro.
 * Acepta el tema completo (content.theme) o el objeto content
 * ({ theme, colorMode }) para que resolveTheme(content) funcione en todos lados.
 */
export function resolveTheme(themeOrContent, maybeMode) {
  let raw = themeOrContent;
  let mode = maybeMode;

  if (
    themeOrContent &&
    typeof themeOrContent === "object" &&
    themeOrContent.theme &&
    "colorMode" in themeOrContent
  ) {
    raw = themeOrContent.theme;
    mode = themeOrContent.colorMode;
  }

  const normalizedMode = mode === "light" ? "light" : "dark";
  const base =
    !raw || typeof raw !== "object"
      ? structuredClone(defaultTheme)
      : deepMerge(defaultTheme, raw);

  return normalizedMode === "light" ? toLightTheme(base) : base;
}

/**
 * Superficies claras conservando acentos del tema actual
 * (brand, gradientes, CTAs, badges, iconos de certificados…).
 */
export function toLightTheme(dark) {
  const d = deepMerge(defaultTheme, dark || {});
  const mid = d.brand.middle;
  const soft = d.brand.suffix;
  const cert = d.certificates.icon;
  const widgetAccent = d.widget.accent;
  const progressTo = d.widget.progressTo;
  const sectionTo = d.sectionTitle.to;
  const sectionFrom = d.sectionTitle.from;

  const rgba = (hex, a) => {
    if (!hex) return `rgba(15, 23, 42, ${a})`;
    if (hex.startsWith("rgba") || hex.startsWith("rgb")) return hex;
    const h = hex.replace("#", "");
    const full =
      h.length === 3
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h.slice(0, 6);
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return `rgba(15, 23, 42, ${a})`;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  };

  return {
    ...d,
    page: {
      background: "#f4f5f7",
      text: "#0f172a",
    },
    brand: {
      ...d.brand,
      prefix: "#0f172a",
      // middle / suffix / tag se mantienen (acentos)
      middle: mid,
      suffix: soft,
      tag: d.brand.tag,
    },
    nav: {
      ...d.nav,
      base: "#374151",
      barBg: "rgba(255, 255, 255, 0.85)",
      barBorder: "rgba(15, 23, 42, 0.08)",
      menuBg: "rgba(255, 255, 255, 0.96)",
    },
    sectionTitle: {
      from: sectionFrom,
      to: sectionTo,
      icon: d.sectionTitle.icon,
    },
    home: {
      ...d.home,
      nameFrom: "#64748b",
      nameTo: "#0f172a",
      paragraph: "#475569",
      ctaPrimary: {
        ...d.home.ctaPrimary,
        text: "#ffffff",
      },
      ctaSecondary: {
        ...d.home.ctaSecondary,
        text: "#ffffff",
      },
    },
    about: {
      ...d.about,
      bodyText: "#334155",
      muted: "#64748b",
      strong: "#0f172a",
      panelBorder: "rgba(15, 23, 42, 0.08)",
      panelBg: "rgba(255, 255, 255, 0.7)",
    },
    badge: {
      blue: {
        bg: rgba(mid, 0.12),
        text: mid,
        hoverBg: rgba(mid, 0.2),
      },
      green: {
        bg: rgba(soft, 0.12),
        text: soft,
        hoverBg: rgba(soft, 0.2),
      },
    },
    projects: {
      ...d.projects,
      cardBorder: "rgba(15, 23, 42, 0.08)",
      cardBg: "rgba(255, 255, 255, 0.85)",
      hoverBorder: rgba(mid, 0.4),
      title: "#0f172a",
      body: "#475569",
      link: "#64748b",
      linkHover: "#0f172a",
    },
    certificates: {
      ...d.certificates,
      cardBorder: "rgba(15, 23, 42, 0.08)",
      cardBg: "rgba(255, 255, 255, 0.85)",
      hoverBorder: rgba(cert, 0.45),
      iconBg: rgba(cert, 0.14),
      icon: cert,
      title: "#0f172a",
      body: "#475569",
      link: "#64748b",
      linkHover: "#0f172a",
    },
    contact: {
      ...d.contact,
      inputBg: "rgba(255, 255, 255, 0.9)",
      inputBorder: "rgba(15, 23, 42, 0.12)",
      inputText: "#0f172a",
      placeholder: "#94a3b8",
      focusBorder: rgba(mid, 0.55),
      focusRing: rgba(mid, 0.35),
      icon: "#64748b",
      buttonBg: mid,
      buttonText: "#ffffff",
      success: soft,
      error: "#dc2626",
    },
    footer: {
      ...d.footer,
      bg: "rgba(255, 255, 255, 0.92)",
      border: "rgba(15, 23, 42, 0.08)",
      brand: "#0f172a",
      brandMiddle: mid,
      brandSuffix: soft,
      muted: "#64748b",
      link: "#475569",
      linkHover: "#0f172a",
      socialBorder: "rgba(15, 23, 42, 0.12)",
      socialText: "#334155",
      socialHover: "#0f172a",
      socialHoverBorder: rgba(mid, 0.45),
      socialHoverBg: rgba(mid, 0.1),
    },
    loading: {
      ...d.loading,
      bg: "#ffffff",
      text: "#0f172a",
      accent: mid,
      accent2: soft,
      bar: mid,
      track: "#e2e8f0",
    },
    widget: {
      ...d.widget,
      accent: widgetAccent,
      progressFrom: sectionFrom,
      progressTo: progressTo,
      topBg: "rgba(255, 255, 255, 0.92)",
      label: "#0f172a",
      dotIdle: "rgba(15, 23, 42, 0.25)",
    },
  };
}

function deepMerge(base, patch) {
  if (Array.isArray(base) && Array.isArray(patch)) return patch;
  if (base && patch && typeof base === "object" && typeof patch === "object") {
    const out = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] = key in base ? deepMerge(base[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch === undefined ? base : patch;
}
