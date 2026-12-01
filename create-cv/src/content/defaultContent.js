/** Fuente única de contenido del sitio (editable en el panel local). */
import { defaultTheme } from "./defaultTheme";
import { defaultServices } from "./defaultServices";

export const defaultContent = {
  meta: {
    title: "Portafolio | MailTo.Code",
    description:
      "Portafolio de Kendrick Alejandro Sánchez Beitia — desarrollo web y de escritorio con React, Node.js y stack moderno.",
  },
  theme: defaultTheme,
  services: defaultServices,
  brand: {
    prefix: "Mail",
    middle: "To",
    suffix: ".Code",
    tag: "</>",
  },
  nav: [
    {
      href: "#home",
      label: "Inicio",
      color: "#d1d5db",
      hoverColor: "#3b82f6",
    },
    {
      href: "#about",
      label: "Acerca de mí",
      color: "#d1d5db",
      hoverColor: "#ffffff",
    },
    {
      href: "#projects",
      label: "Proyectos",
      color: "#d1d5db",
      hoverColor: "#3b82f6",
    },
    {
      href: "#certificates",
      label: "Certificados",
      color: "#d1d5db",
      hoverColor: "#10b981",
    },
    {
      href: "#services",
      label: "Servicios",
      color: "#d1d5db",
      hoverColor: "#22d3ee",
    },
    {
      href: "#contact",
      label: "Contáctame",
      color: "#d1d5db",
      hoverColor: "#22c55e",
    },
  ],
  loading: {
    fullText: "<MailTo.Code/>",
  },
  home: {
    greeting: "Hola",
    greetingSuffix: ",",
    name: "soy Kendrick Alejandro Sánchez Beitia",
    paragraph:
      "Soy un desarrollador que disfruta creando aplicaciones de escritorio y web, de forma que sean limpias y escalables. Mi objetivo es crear soluciones que ofrezcan un rendimiento óptimo y una experiencia de usuario excepcional.",
    ctaPrimary: {
      label: "Ver proyectos",
      href: "#projects",
      icon: "FolderOpen",
      endIcon: "ArrowRight",
    },
    ctaSecondary: {
      label: "Contáctame",
      href: "#contact",
      icon: "Mail",
    },
    backgroundImages: [],
  },
  about: {
    title: "Acerca de mí",
    titleIcon: "User",
    paragraph:
      "Disfruto construir interfaces limpias y backend escalable. Me interesa el detalle visual, el rendimiento y que cada proyecto sea fácil de mantener a largo plazo.",
    skills: {
      frontend: { label: "Frontend", items: ["React", "Tailwind", "TypeScript"] },
      backend: {
        label: "Backend",
        items: ["Node.js", "Django", "Python", "MongoDB"],
      },
    },
    education: {
      title: "Educación",
      icon: "GraduationCap",
      items: [
        { strong: "Bachiller especializado", detail: "Cursowork relevante pendiente" },
      ],
    },
    experience: {
      title: "Experiencia",
      icon: "Briefcase",
      items: [
        {
          id: "exp-1",
          heading: "Experiencia laboral",
          description: "Detalle de puestos pendiente de completar.",
        },
      ],
    },
    images: [],
  },
  projects: {
    title: "Proyectos realizados",
    titleIcon: "FolderOpen",
    items: [
      {
        id: "dfacescan-1",
        title: "dfacescan",
        description:
          "Reconocimiento de estudiantes para asistencia autónoma. En cada carpeta se probaron distintos enfoques; el uso de los códigos se documenta en cada README.",
        techs: ["Python"],
        images: [],
        href: "https://github.com/kendrick25/dfacescan",
        repo: true,
      },
      {
        id: "dfacescan-2",
        title: "dfacescan (web)",
        description:
          "Variante con interfaz React para explorar resultados del reconocimiento y acompañar el flujo de asistencia.",
        techs: ["React", "Python"],
        images: [],
        href: "https://github.com/kendrick25/dfacescan",
        repo: true,
      },
      {
        id: "dfacescan-3",
        title: "dfacescan (experimentos)",
        description:
          "Pruebas de modelos y preprocesamiento; cada iteración queda aislada para comparar resultados.",
        techs: ["Python"],
        images: [],
        href: "https://github.com/kendrick25/dfacescan",
        repo: true,
      },
      {
        id: "dfacescan-4",
        title: "dfacescan (docs)",
        description:
          "Documentación y scripts de apoyo del proyecto de asistencia autónoma.",
        techs: ["Python"],
        images: [],
        href: "https://github.com/kendrick25/dfacescan",
        repo: true,
      },
    ],
  },
  certificates: {
    title: "Certificados",
    titleIcon: "Award",
    description:
      "Añade aquí tus certificados con imagen y, si aplica, enlace al documento. Sustituye las tarjetas de ejemplo por las tuyas.",
    items: [
      {
        id: "cert-placeholder-1",
        title: "Certificado pendiente",
        issuer: "Emisor por definir",
        date: "",
        techs: ["React", "Node.js"],
        images: [],
        href: "",
        icon: "Award",
      },
      {
        id: "cert-placeholder-2",
        title: "Certificado pendiente",
        issuer: "Emisor por definir",
        date: "",
        techs: ["Python"],
        images: [],
        href: "",
        icon: "Award",
      },
    ],
  },
  contact: {
    title: "Contáctame",
    titleIcon: "Mail",
    fields: {
      nameIcon: "User",
      emailIcon: "Mail",
      messageIcon: "MessageSquare",
      namePlaceholder: "Nombre…",
      emailPlaceholder: "ejemplo@gmail.com",
      messagePlaceholder: "Mensaje…",
      submitLabel: "Enviar mensaje",
      submitIcon: "Send",
    },
    successMessage: "Mensaje enviado.",
    errorMessage: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
    sendingLabel: "Enviando…",
  },
  footer: {
    copyrightName: "Kendrick Alejandro Sánchez Beitia",
    linksLabel: "Enlaces del pie",
    socials: [
      { href: "https://github.com/kendrick25", label: "GitHub", icon: "Code2" },
      { href: "mailto:kendrick@example.com", label: "Correo", icon: "Mail" },
      {
        href: "https://www.linkedin.com/",
        label: "LinkedIn",
        icon: "Link2",
      },
    ],
  },
};

export default defaultContent;
