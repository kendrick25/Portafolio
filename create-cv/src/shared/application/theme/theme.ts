import { defaultTheme, type Theme, type ThemeInput } from "./defaultTheme";
import { contrastRatio, isNeutral, parseColor, readableOn, withAlpha } from "./colorUtils";
import { deepMerge } from "../object";

export type ColorMode = "light" | "dark";

/** Neutros cálidos del modo claro */
const PAPER = "#faf9f6";
const INK = "#17181a";
const BODY = "#4b4a46";
const MUTED = "#66645f";
const LINE = "rgba(23, 24, 26, 0.12)";
const LINE_STRONG = "rgba(23, 24, 26, 0.24)";

/** Acento del tema con contraste AA sobre el fondo claro */
const onPaper = (color: string) => readableOn(color, PAPER, "#000000");

/** Color elegido para fondo oscuro, llevado al claro: los grises pasan a tinta */
export const accentOnPaper = (color: string) => (isNeutral(color) ? INK : onPaper(color));

/**
 * CTA sobre fondo claro: los translúcidos (contorno) pasan a tinta; los de color
 * se oscurecen lo justo para que el texto blanco se lea.
 */
function lightCta(cta: Theme["home"]["ctaPrimary"]): Theme["home"]["ctaPrimary"] {
  if (parseColor(cta.bg).a < 0.5) {
    return {
      bg: "rgba(255, 255, 255, 0.7)",
      text: INK,
      border: LINE_STRONG,
      hoverBg: "rgba(23, 24, 26, 0.07)",
      hoverText: INK,
    };
  }
  const bg = readableOn(cta.bg, "#ffffff", INK);
  const solidHover = parseColor(cta.hoverBg).a >= 0.5;
  return {
    ...cta,
    bg,
    text: "#ffffff",
    border: bg,
    hoverText: solidHover ? "#ffffff" : bg,
  };
}

/** Badge claro: gris si el del tema lo es; si no, el acento legible */
function lightBadge(badge: Theme["badge"]["blue"]): Theme["badge"]["blue"] {
  return isNeutral(badge.text)
    ? { bg: "rgba(23, 24, 26, 0.06)", text: "#3b3a37", hoverBg: "rgba(23, 24, 26, 0.11)" }
    : { bg: withAlpha(badge.text, 0.12), text: readableOn(badge.text, "#e9eef5", INK), hoverBg: withAlpha(badge.text, 0.2) };
}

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
 * Superficies claras (neutros cálidos) conservando los acentos del tema, oscurecidos
 * solo lo necesario para que se lean
 * (brand, gradientes, CTAs, badges, iconos de certificados…).
 */
export function toLightTheme(dark: ThemeInput | null | undefined): Theme {
  const d = deepMerge(defaultTheme, dark || {});
  const mid = onPaper(d.brand.middle);
  const soft = onPaper(d.brand.suffix);
  const progressTo = d.widget.progressTo;
  const sectionFrom = onPaper(d.sectionTitle.from);
  // El extremo oscuro del acento, si ya se lee, es más vivo que oscurecer el claro
  const sectionTo =
    contrastRatio(d.sectionTitle.from, PAPER) >= 4.5 ? d.sectionTitle.from : onPaper(d.sectionTitle.to);
  const accent = (color: string) => (color === d.sectionTitle.to ? sectionTo : onPaper(color));
  const cert = accent(d.certificates.icon);
  const widgetAccent = accent(d.widget.accent);

  return {
    ...d,
    page: {
      background: PAPER,
      text: INK,
    },
    brand: {
      middle: mid,
      suffix: soft,
    },
    nav: {
      ...d.nav,
      base: BODY,
      barBg: "rgba(250, 249, 246, 0.85)",
      barBorder: LINE,
      menuBg: PAPER,
    },
    sectionTitle: {
      from: sectionFrom,
      to: sectionTo,
    },
    home: {
      ...d.home,
      greetingFrom: onPaper(d.home.greetingFrom),
      greetingTo: onPaper(d.home.greetingTo),
      nameFrom: isNeutral(d.home.nameFrom) ? INK : onPaper(d.home.nameFrom),
      nameTo: isNeutral(d.home.nameTo) ? INK : onPaper(d.home.nameTo),
      paragraph: BODY,
      ctaPrimary: lightCta(d.home.ctaPrimary),
      ctaSecondary: lightCta(d.home.ctaSecondary),
    },
    about: {
      ...d.about,
      eduIcon: accent(d.about.eduIcon),
      expIcon: accent(d.about.expIcon),
      bodyText: BODY,
      muted: MUTED,
      strong: INK,
      panelBorder: LINE,
      panelBg: "rgba(255, 255, 255, 0.7)",
    },
    badge: {
      blue: lightBadge(d.badge.blue),
      green: lightBadge(d.badge.green),
    },
    projects: {
      ...d.projects,
      cardBorder: LINE,
      cardBg: "#ffffff",
      hoverBorder: LINE_STRONG,
      title: INK,
      body: BODY,
      link: "#3b3a37",
      linkHover: sectionTo,
    },
    certificates: {
      ...d.certificates,
      cardBorder: LINE,
      cardBg: "#ffffff",
      hoverBorder: LINE_STRONG,
      iconBg: withAlpha(cert, 0.14),
      icon: cert,
      title: INK,
      body: BODY,
      link: "#3b3a37",
      linkHover: sectionTo,
    },
    contact: {
      ...d.contact,
      inputBg: "rgba(255, 255, 255, 0.9)",
      inputBorder: LINE_STRONG,
      inputText: INK,
      placeholder: "#75736d",
      focusBorder: sectionTo,
      focusRing: withAlpha(sectionTo, 0.25),
      icon: MUTED,
      buttonBg: readableOn(d.contact.buttonBg, "#ffffff", INK),
      buttonText: "#ffffff",
      success: soft,
      error: "#dc2626",
    },
    footer: {
      ...d.footer,
      bg: "rgba(241, 239, 233, 0.92)",
      border: LINE,
      brand: INK,
      brandMiddle: mid,
      brandSuffix: soft,
      muted: MUTED,
      link: BODY,
      linkHover: INK,
      socialBorder: LINE_STRONG,
      socialText: BODY,
      socialHover: INK,
      socialHoverBorder: "rgba(23, 24, 26, 0.4)",
      socialHoverBg: "rgba(23, 24, 26, 0.06)",
    },
    loading: {
      ...d.loading,
      bg: PAPER,
      text: INK,
      accent: mid,
      accent2: soft,
      bar: mid,
      track: "#e4e2db",
    },
    widget: {
      ...d.widget,
      accent: widgetAccent,
      progressFrom: sectionFrom,
      progressTo: progressTo,
      topBg: "rgba(255, 255, 255, 0.92)",
      label: INK,
      dotIdle: "rgba(23, 24, 26, 0.25)",
    },
  };
}
