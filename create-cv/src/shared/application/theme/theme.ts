import { defaultTheme, type Theme, type ThemeInput } from "./defaultTheme";
import { mixColors, withAlpha } from "./colorUtils";
import { deepMerge } from "../object";

export type ColorMode = "light" | "dark";

/** Texto del hover de un CTA sobre fondo claro: su color oscurecido (contraste AA) */
const INK = "#0f172a";
const ctaHoverInk = (cta: { bg: string }) => mixColors(withAlpha(cta.bg, 1), INK, 0.5);

/**
 * Fusión defensiva sobre defaultTheme + modo claro/oscuro.
 * Se resuelve una vez en ContentProvider y se consume con useContent().theme.
 */
export function resolveTheme(raw: ThemeInput | null | undefined, mode: ColorMode | string): Theme {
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
export function toLightTheme(dark: ThemeInput | null | undefined): Theme {
  const d = deepMerge(defaultTheme, dark || {});
  const mid = d.brand.middle;
  const soft = d.brand.suffix;
  const cert = d.certificates.icon;
  const widgetAccent = d.widget.accent;
  const progressTo = d.widget.progressTo;
  const sectionTo = d.sectionTitle.to;
  const sectionFrom = d.sectionTitle.from;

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
    },
    home: {
      ...d.home,
      nameFrom: "#64748b",
      nameTo: "#0f172a",
      paragraph: "#475569",
      ctaPrimary: {
        ...d.home.ctaPrimary,
        text: "#ffffff",
        hoverText: ctaHoverInk(d.home.ctaPrimary),
      },
      ctaSecondary: {
        ...d.home.ctaSecondary,
        text: "#ffffff",
        hoverText: ctaHoverInk(d.home.ctaSecondary),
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
        bg: withAlpha(mid, 0.12),
        text: mid,
        hoverBg: withAlpha(mid, 0.2),
      },
      green: {
        bg: withAlpha(soft, 0.12),
        text: soft,
        hoverBg: withAlpha(soft, 0.2),
      },
    },
    projects: {
      ...d.projects,
      cardBorder: "rgba(15, 23, 42, 0.08)",
      cardBg: "rgba(255, 255, 255, 0.85)",
      hoverBorder: withAlpha(mid, 0.4),
      title: "#0f172a",
      body: "#475569",
      link: "#64748b",
      linkHover: "#0f172a",
    },
    certificates: {
      ...d.certificates,
      cardBorder: "rgba(15, 23, 42, 0.08)",
      cardBg: "rgba(255, 255, 255, 0.85)",
      hoverBorder: withAlpha(cert, 0.45),
      iconBg: withAlpha(cert, 0.14),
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
      focusBorder: withAlpha(mid, 0.55),
      focusRing: withAlpha(mid, 0.35),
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
      socialHoverBorder: withAlpha(mid, 0.45),
      socialHoverBg: withAlpha(mid, 0.1),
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
