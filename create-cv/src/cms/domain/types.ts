// Modelo del contenido del sitio (siteContent.json, defaultContent y el panel local).
// El contenido guardado puede venir de versiones antiguas: los campos que no siempre
// existen son opcionales y quien los lee aplica su valor por defecto.
import type { MediaItem, MediaOptions } from "../../shared/application/media";
import type { ThemeInput } from "../../shared/application/theme/defaultTheme";
import type { AvailabilityConfig } from "../../shared/application/availability";
import type { ThemePaintConfig } from "../../shared/application/theme/themePaint";
import type { TypingConfig } from "../../shared/application/typing";

/** Nombre de un icono del registro (IconRegistry: Lucide o marca); "" = sin icono */
export type IconName = string;

/** Tecnología: texto suelto (icono por nombre conocido) o con icono elegido */
export type Tech = string | { name: string; icon?: IconName };

/** Título de sección con icono (Acerca, Proyectos, Certificados…) */
export interface SectionHeading {
  title: string;
  titleIcon: IconName;
}

export interface SiteMeta {
  title: string;
  description: string;
  /** Icono de la pestaña (ruta pública o URL) */
  favicon: string;
  /** meta author y JSON-LD Person */
  author: string;
  /** URL pública (https://…); activa og:url, canonical y sitemap.xml */
  siteUrl: string;
  /** Imagen para compartir (ruta pública o URL; ideal 1200×630) */
  image: string;
}

/** Trozo de un texto pintado; `color`: CSS o un color del tema (ver textParts.ts) */
export interface TextPart {
  text: string;
  color?: string;
}

/** Marca del header y el footer: un texto pintado por trozos */
export interface Brand {
  parts: TextPart[];
}

export interface NavLink {
  /** Clave estable en el panel (los enlaces antiguos no la tienen) */
  id?: string;
  href: string;
  label: string;
  color: string;
  hoverColor: string;
  /** Con el estilo de los CTA del hero */
  button?: boolean;
  icon?: IconName;
  /** No sale en el menú (la sección sigue en la página) */
  hidden?: boolean;
}

export interface HomeCta {
  label: string;
  /** Vacío = botón oculto (CV) */
  href: string;
  icon: IconName;
  endIcon?: IconName;
}

export interface InkReveal {
  enabled: boolean;
  /** "watermark": patrón con la marca · "image": la imagen o el vídeo de `image` */
  layer: "watermark" | "image";
  /** Imagen o vídeo de fondo (ruta o URL) */
  image: string;
  /** Encuadre y, si es vídeo, reproducción y recorte */
  imageOptions?: MediaOptions;
  /** px */
  brushSize: number;
  /** ms */
  duration: number;
}

export interface HomeContent {
  /** Saludo y nombre: el título, pintado por trozos */
  title: TextPart[];
  paragraph: string;
  /** Disponibilidad y cargo actual, bajo el nombre */
  availability?: AvailabilityConfig;
  typing?: TypingConfig;
  ctaPrimary: HomeCta;
  ctaSecondary: HomeCta;
  inkReveal?: InkReveal;
}

/** Grupo de skills de «Acerca de mí» (lista ordenada; ver domain/skills) */
export interface SkillGroup {
  id: string;
  label: string;
  icon: IconName;
  items: Tech[];
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface EducationItem {
  id?: string;
  strong: string;
  detail: string;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface ExperienceItem {
  id: string;
  heading: string;
  description: string;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface AboutContent extends SectionHeading {
  paragraph: string;
  skills: SkillGroup[];
  education: { title: string; icon: IconName; items: EducationItem[] };
  experience: {
    title: string;
    icon: IconName;
    items: ExperienceItem[];
    /** Formato antiguo (una sola entrada): se muestra si no hay `items` */
    heading?: string;
    description?: string;
  };
  images: MediaItem[];
}

/** Punto de una lista de textos; con `hidden`, no sale en la web */
export type Point = string | { text: string; hidden?: boolean };

/** Dato de la ficha del modal («Tipo: sitio web y portal») */
export interface ProjectFact {
  label: string;
  value: string;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

/** Apartado del modal: título y sus puntos */
export interface ProjectSection {
  title: string;
  items: string[];
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  techs: Tech[];
  images: MediaItem[];
  /** «Ver proyecto»: vacío = sin enlace */
  href: string;
  /** Icono de enlace externo (↗) en «Ver proyecto» */
  repo?: boolean;
  /** Repositorio de GitHub: vacío = sin botón */
  github?: string;
  /** false = botón de GitHub oculto aunque haya URL */
  showGithub?: boolean;
  /** Puntos clave del modal «Leer más» (detalle ampliado; ver sitio/repositorio) */
  details?: string[];
  /** Presentación del modal, un párrafo por línea; vacía = la descripción */
  overview?: string;
  /** Ficha del modal (tipo, estado…) */
  facts?: ProjectFact[];
  /** Apartados del modal, tras los puntos clave */
  sections?: ProjectSection[];
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  /** "AAAA-MM-DD" (textos antiguos escritos a mano se muestran tal cual) */
  date: string;
  techs: Tech[];
  images: MediaItem[];
  href: string;
  icon: IconName;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface ContactFields {
  nameIcon: IconName;
  emailIcon: IconName;
  messageIcon: IconName;
  namePlaceholder: string;
  emailPlaceholder: string;
  phoneIcon: IconName;
  phonePlaceholder: string;
  subjectIcon: IconName;
  subjectLabel: string;
  planIcon: IconName;
  planLabel: string;
  planNone: string;
  acceptAllLabel: string;
  acceptTermsPrefix: string;
  acceptPrivacyPrefix: string;
  consentError: string;
  /** Casilla de la verificación (solo con la clave del captcha puesta) */
  captchaLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  submitIcon: IconName;
}

export interface ContactContent extends SectionHeading {
  fields: ContactFields;
  /** Título de la confirmación que sustituye al formulario */
  successMessage: string;
  /** Texto de la confirmación; detrás va el correo del visitante */
  sentBody: string;
  sendAnother: string;
  errorMessage: string;
  sendingLabel: string;
  /** Clave del sitio de Turnstile (pública); vacía = formulario sin captcha */
  captchaSiteKey: string;
}

export interface SocialLink {
  href: string;
  label: string;
  icon: IconName;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalDocument {
  title: string;
  sections: LegalSection[];
}

export interface LegalContent {
  termsLabel: string;
  privacyLabel: string;
  closeLabel: string;
  terms: LegalDocument;
  privacy: LegalDocument;
}

/* ── Servicios digitales ── */

export interface ServiceSummary {
  id: string;
  title: string;
  description: string;
  icon: IconName;
}

export interface ServiceLevel {
  id: string;
  title: string;
  description: string;
}

export interface PlanFeature {
  label: string;
  value: string;
}

export interface ServicePlan {
  id: string;
  name: string;
  price: string;
  priceNote: string;
  ideal: string;
  features: PlanFeature[];
  /** Plan destacado de su servicio (como mucho uno) */
  featured?: boolean;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface ServiceExtra {
  name: string;
  price: string;
  description: string;
}

/** Sección de un servicio con su tabla de planes; ETL, extras y a medida son opcionales */
export interface ServiceSection {
  id: string;
  title: string;
  icon: IconName;
  description: string;
  tableTitle: string;
  plans: ServicePlan[];
  etlTitle?: string;
  etlIntro?: string;
  etlSteps?: { plan: string; text: string }[];
  extrasTitle?: string;
  extras?: ServiceExtra[];
  customTitle?: string;
  custom?: { price: string; time: string; points: string[] };
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface ServiceCombo {
  id: string;
  name: string;
  level: string;
  ideal: string;
  includes: string;
  timeline: string;
  price: string;
  priceNote: string;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

export interface ServicesContent extends SectionHeading {
  /** `priceNotice`: aclaración de precios en cada plan (vacía = no se muestra) */
  labels: { ideal: string; info: string; infoEmpty: string; priceNotice: string };
  intro: {
    heading: string;
    paragraph: string;
    services: ServiceSummary[];
    levels?: ServiceLevel[];
  };
  sections: ServiceSection[];
  combos: {
    title: string;
    description: string;
    tabTitle?: string;
    tabIcon?: IconName;
    items: ServiceCombo[];
  };
  notIncluded: { title: string; description: string; items: Point[] };
  process: { title: string; steps: { n: number; title: string; text: string; hidden?: boolean }[] };
  conditions: {
    title: string;
    general: Point[];
    byService: { service: string; text: string; hidden?: boolean }[];
  };
  contact: {
    title: string;
    titleIcon: IconName;
    email: string;
    emailIcon: IconName;
    phone: string;
    phoneIcon: IconName;
    locationIcon: IconName;
    validity: string;
    person?: string;
  };
}

/** Contenido completo del sitio (defaultContent fusionado con lo guardado) */
export interface Content {
  meta: SiteMeta;
  theme: ThemeInput;
  /** Pintado al cambiar claro ↔ oscuro (no es parte de la paleta: aplicar un tema no lo toca) */
  themePaint?: ThemePaintConfig;
  services: ServicesContent;
  brand: Brand;
  nav: NavLink[];
  /** Orden y secciones ocultas de la página (ver pageSections.ts); sin esto, el orden del menú */
  sections?: { order?: string[]; hidden?: string[] };
  /** Bloques fijos que no salen en la web (ver visibility.ts) */
  hiddenBlocks?: string[];
  loading: { fullText: string };
  home: HomeContent;
  about: AboutContent;
  projects: SectionHeading & { items: Project[] };
  certificates: SectionHeading & { description: string; items: Certificate[] };
  contact: ContactContent;
  footer: { copyrightName: string; linksLabel: string; socials: SocialLink[] };
  legal: LegalContent;
}
