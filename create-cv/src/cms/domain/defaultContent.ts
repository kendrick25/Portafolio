/** Fuente única de contenido del sitio (editable en el panel local). */
import { HERO_GREETING } from "./heroTitle";
import { ACCENT, ACCENT_2 } from "./textParts";
import { defaultTheme } from "../../shared/application/theme/defaultTheme";
import { defaultServices } from "./defaultServices";
import type { Content } from "./types";

export const defaultContent: Content = {
  meta: {
    title: "Portafolio | MailTo.Code",
    description:
      "Portafolio de Kendrick Alejandro Sánchez Beitia — desarrollo web y de escritorio con React, Node.js y stack moderno.",
    /** Icono de la pestaña del navegador (ruta pública o URL) */
    favicon: "/favicon.ico",
    /** Nombre del autor (meta author y JSON-LD Person) */
    author: "Kendrick Alejandro Sánchez Beitia",
    /** URL pública del sitio (https://…); activa og:url, canonical y sitemap.xml */
    siteUrl: "",
    /** Imagen para compartir en redes (ruta pública o URL; ideal 1200×630) */
    image: "/images/favicon/og.png",
  },
  theme: defaultTheme,
  /** Pintado al cambiar claro ↔ oscuro: `duration` en ms (200–2000) */
  themePaint: { enabled: true, duration: 1100, effect: "melt", edge: false, toDark: "right", toLight: "left" },
  services: defaultServices,
  brand: {
    parts: [
      { text: "Mail" },
      { text: "To", color: ACCENT },
      { text: ".Code </>", color: ACCENT_2 },
    ],
  },
  nav: [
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
      /** Botón con el estilo de los CTA del hero */
      button: true,
      icon: "Mail",
    },
  ],
  loading: {
    fullText: "<MailTo.Code/>",
  },
  home: {
    title: [{ text: "Hola, ", color: HERO_GREETING }, { text: "soy Kendrick Alejandro Sánchez Beitia" }],
    paragraph:
      "Soy un desarrollador que disfruta creando aplicaciones de escritorio y web, de forma que sean limpias y escalables. Mi objetivo es crear soluciones que ofrezcan un rendimiento óptimo y una experiencia de usuario excepcional.",
    availability: { enabled: true, status: "available", text: "", working: false, role: "", company: "" },
    /** Animación de escritura del saludo: `speed` = ms por letra (20–200) */
    typing: {
      enabled: true,
      speed: 70,
    },
    ctaPrimary: {
      label: "Ver proyectos",
      href: "#projects",
      icon: "FolderOpen",
      endIcon: "ArrowRight",
    },
    /** Botón «Descargar CV»: `href` = PDF/imagen de la biblioteca o URL; vacío = oculto */
    ctaSecondary: {
      label: "Descargar CV",
      href: "",
      icon: "Download",
    },
    /** Fondo del hero que se revela a tinta con el cursor */
    inkReveal: {
      enabled: true,
      /** "watermark": patrón con la marca · "image": la imagen de `image` */
      layer: "watermark",
      /** Imagen o vídeo de fondo (ruta o URL) */
      image: "",
      /** Encuadre ({ frame }) y, si es vídeo, recorte ({ video: { start, end } }) */
      imageOptions: {},
      brushSize: 90,
      duration: 560,
    },
  },
  about: {
    title: "Acerca de mí",
    titleIcon: "User",
    paragraph:
      "Disfruto construir interfaces limpias y backend escalable. Me interesa el detalle visual, el rendimiento y que cada proyecto sea fácil de mantener a largo plazo.",
    /** Grupos de skills (cuantos se quieran, en este orden); ver domain/skills.ts */
    skills: [
      { id: "frontend", label: "Frontend", icon: "Monitor", items: ["React", "Tailwind", "TypeScript"] },
      { id: "backend", label: "Backend", icon: "Server", items: ["Node.js", "Django", "Python", "MongoDB"] },
    ],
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
      phoneIcon: "Phone",
      phonePlaceholder: "Teléfono (opcional)",
      subjectIcon: "Briefcase",
      subjectLabel: "Servicio de interés",
      /** Solo se muestra si el servicio elegido tiene planes */
      planIcon: "Layers",
      planLabel: "Plan",
      planNone: "Aún no lo sé (recomiéndame uno)",
      acceptAllLabel: "Acepto todo",
      acceptTermsPrefix: "He leído y acepto los",
      acceptPrivacyPrefix: "He leído y acepto la",
      consentError:
        "Para enviar el mensaje debes aceptar los Términos y Condiciones y la Política de Privacidad.",
      captchaLabel: "No soy un robot",
      messagePlaceholder: "Mensaje…",
      submitLabel: "Enviar mensaje",
      submitIcon: "Send",
    },
    successMessage: "Mensaje enviado",
    sentBody: "Gracias por escribirme. Te responderé a",
    sendAnother: "Enviar otro mensaje",
    errorMessage: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
    sendingLabel: "Enviando…",
    captchaSiteKey: "",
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
  /** Textos legales (modales desde el footer). Secciones = bloques h2 + párrafos/listas. */
  legal: {
    termsLabel: "Términos y Condiciones",
    privacyLabel: "Política de Privacidad",
    closeLabel: "Cerrar",
    terms: {
      title: "Términos y Condiciones",
      sections: [
        {
          heading: "1. Objeto",
          paragraphs: [
            "Estos términos regulan el uso del sitio web MailTo.Code (el «Sitio»), operado por Kendrick Alejandro Sánchez Beitia. El Sitio es un portafolio profesional y un escaparate de servicios digitales; al navegarlo o enviar una consulta aceptas estas condiciones.",
          ],
        },
        {
          heading: "2. Servicios digitales",
          paragraphs: [
            "El Sitio ofrece información sobre servicios de consultoría estratégica, análisis de datos (BI), desarrollo web, plataformas web integrales y paquetes 360°. Los precios, planes y características publicados son informativos y pueden cambiar sin previo aviso; no constituyen una oferta vinculante hasta que se acuerden por escrito (correo u otro medio de contacto del Sitio).",
            "La contratación, alcance, plazos y formas de pago de cada servicio se definen en una cotización o acuerdo específico entre las partes.",
          ],
        },
        {
          heading: "3. Uso del Sitio",
          paragraphs: [
            "Te comprometes a utilizar el Sitio de forma lícita y respetuosa. No está permitido: intentar acceder a áreas restringidas, interferir con su funcionamiento, introducir malware, suplantar identidades en formularios ni usar el contenido con fines ilícitos o que infrinjan derechos de terceros.",
          ],
        },
        {
          heading: "4. Propiedad intelectual",
          paragraphs: [
            "Los proyectos, certificados, textos, diseños, código de demostración, logotipo MailTo.Code y demás contenidos del Sitio pertenecen a Kendrick Alejandro Sánchez Beitia o se usan con autorización de sus titulares.",
            "Los certificados emitidos por terceros (instituciones, plataformas de formación) se muestran como constancia de formación; sus marcas, logotipos y textos originales pertenecen a sus respectivos emisores.",
            "No se permite copiar, reproducir, distribuir, modificar o explotar comercialmente el contenido del Sitio sin autorización previa y por escrito, salvo el derecho personal e intransferible a consultarlo para fines informativos.",
          ],
        },
        {
          heading: "5. Enlaces a sitios de terceros",
          paragraphs: [
            "El Sitio puede incluir enlaces a repositorios, redes profesionales u otros sitios externos. Esos enlaces se ofrecen por conveniencia; no controlo su contenido ni sus políticas y no me hago responsable de ellos.",
          ],
        },
        {
          heading: "6. Limitación de responsabilidad",
          paragraphs: [
            "El contenido del Sitio se ofrece «tal cual», sin garantías de exactitud permanente ni de idoneidad para un fin concreto. En la máxima medida permitida por la ley, Kendrick Alejandro Sánchez Beitia no será responsable por daños indirectos, lucro cesante o pérdida de datos derivados del uso (o imposibilidad de uso) del Sitio o de decisiones tomadas únicamente a partir de su información.",
          ],
        },
        {
          heading: "7. Modificaciones",
          paragraphs: [
            "Puedo actualizar estos términos en cualquier momento. La versión vigente será siempre la publicada en el Sitio. Si no estás de acuerdo con algún cambio, deja de usar el Sitio.",
          ],
        },
        {
          heading: "8. Contacto",
          paragraphs: [
            "Para dudas sobre estos términos usa la sección Contáctame del Sitio o escribe a los canales de contacto indicados en el pie de página.",
          ],
        },
      ],
    },
    privacy: {
      title: "Política de Privacidad",
      sections: [
        {
          heading: "1. Responsable del tratamiento",
          paragraphs: [
            "Kendrick Alejandro Sánchez Beitia es responsable de los datos personales que se recaban a través de este Sitio (portafolio MailTo.Code).",
          ],
        },
        {
          heading: "2. Datos que trato",
          paragraphs: [
            "Solo solicito los datos necesarios para responderte cuando usas el formulario de contacto o escribes por los canales del Sitio, por ejemplo:",
          ],
          list: [
            "Nombre",
            "Correo electrónico",
            "Contenido del mensaje (y datos opcionales que incluyas).",
          ],
        },
        {
          heading: "3. Finalidad y base legal",
          paragraphs: [
            "Trato tus datos para atender consultas, preparar cotizaciones de servicios digitales y mantener la comunicación profesional contigo. La base es tu consentimiento al contactarme y, en su caso, la aplicación de medidas precontractuales a petición tuya.",
          ],
        },
        {
          heading: "4. Conservación",
          paragraphs: [
            "Los datos de contacto se conservan solo mientras sea necesario para gestionar la consulta o la relación profesional, y luego se eliminan o anonimizan, salvo obligación legal de conservarlos.",
          ],
        },
        {
          heading: "5. Destinatarios",
          paragraphs: [
            "No vendo ni cedo tus datos a terceros. Solo accedo a ellos para responder tu solicitud. Si uso proveedores técnicos (por ejemplo, hosting o correo), ellos tratan los datos por mi cuenta con las garantías correspondientes.",
          ],
        },
        {
          heading: "6. Tus derechos",
          paragraphs: [
            "Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiéndome por los canales del Sitio, acreditando tu identidad cuando sea necesario.",
          ],
        },
        {
          heading: "7. Cookies y almacenamiento local",
          paragraphs: [
            "El Sitio no usa cookies de publicidad ni de seguimiento de terceros. Puede emplear almacenamiento local del navegador para recordar preferencias técnicas de la interfaz (por ejemplo, contenido del panel local en desarrollo). Puedes borrarlo desde la configuración de tu navegador.",
          ],
        },
        {
          heading: "8. Contenido de terceros (certificados y proyectos)",
          paragraphs: [
            "Las imágenes de certificados y proyectos se publican como parte del portafolio profesional. Los certificados pueden incluir el nombre del titular y el logo del emisor; los derechos de emisión y de las marcas citadas pertenecen a sus titulares. No trato esos documentos como base de datos de usuarios finales.",
          ],
        },
        {
          heading: "9. Cambios en esta política",
          paragraphs: [
            "Puedo actualizar esta política para reflejar cambios legales o del Sitio. La versión vigente es la publicada aquí.",
          ],
        },
        {
          heading: "10. Contacto",
          paragraphs: [
            "Si tienes preguntas sobre privacidad o sobre el uso de tus datos, usa la sección Contáctame del Sitio.",
          ],
        },
      ],
    },
  },
};

export default defaultContent;
