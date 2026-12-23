/** Planes de servicios digitales (catálogo comercial). */
import type { ServicesContent } from "./types";

export const defaultServices: ServicesContent = {
  title: "Servicios digitales",
  /** Textos de interfaz de la sección (editables en el panel) */
  labels: {
    ideal: "Ideal",
    info: "Información",
    infoEmpty: "Sin información.",
    priceNotice: "Los precios son negociables y están sujetos a una evaluación previa.",
  },
  titleIcon: "Rocket",
  intro: {
    heading: "¿Cómo puedo ayudar a tu negocio a crecer?",
    paragraph:
      "Puedes contratar cada servicio por separado o combinarlos, según lo que tu empresa necesite hoy. Elige un servicio para ver sus planes.",
    services: [
      {
        id: "consultoria",
        title: "Consultoría estratégica",
        description:
          "Te ayudo a ordenar tu negocio, definir metas claras y corregir lo que hoy te hace perder tiempo o dinero.",
        icon: "Target",
      },
      {
        id: "bi",
        title: "Análisis de datos (BI)",
        description:
          "Convierto tus archivos de Excel y registros dispersos en gráficos claros que se actualizan solos, para que sepas cómo va tu negocio.",
        icon: "ChartColumn",
      },
      {
        id: "web",
        title: "Desarrollo web",
        description:
          "Creo tu página web, tienda en línea o sistema a medida para que atraigas clientes, transmitas confianza y vendas por internet.",
        icon: "Globe",
      },
      {
        id: "plataformas",
        title: "Plataformas web integrales",
        description:
          "Una plataforma completa para impulsar, administrar y controlar tu operación desde un solo lugar.",
        icon: "Boxes",
      },
      {
        id: "combos",
        title: "Paquetes 360°",
        description:
          "Combos de estrategia, web y datos en un solo plan, con mejor precio que contratarlos por separado.",
        icon: "Rocket",
      },
    ],
  },
  sections: [
    {
      id: "consultoria",
      title: "Consultoría estratégica",
      icon: "Target",
      description:
        "Te ayudo a decidir qué hacer, en qué orden y cómo medir si tu negocio está avanzando.",
      tableTitle: "Comparativa de planes de consultoría",
      plans: [
        {
          id: "c-estandar",
          name: "Estándar — Diagnóstico",
          price: "$500",
          priceNote: "pago único",
          ideal:
            "Negocios con un problema puntual que necesitan una revisión experta y un plan claro para actuar ya.",
          features: [
            { label: "Reuniones", value: "2 sesiones de trabajo" },
            {
              label: "Qué recibes",
              value:
                "Revisión completa + documento con pasos a seguir en 90 días y metas clave.",
            },
            {
              label: "Soporte",
              value: "7 días de soporte por correo tras la entrega.",
            },
            {
              label: "Modalidad",
              value: "Pago único · entrega en 2 semanas.",
            },
          ],
        },
        {
          id: "c-profesional",
          name: "Profesional — Operativo",
          price: "$1,200",
          priceNote: "+ $12/mes tablero · IA opcional +$5/mes",
          ideal:
            "Empresas en crecimiento que quieren mejorar sus resultados mes a mes con guía constante.",
          features: [
            { label: "Reuniones", value: "4 al mes (1 semanal de seguimiento)" },
            {
              label: "Qué recibes",
              value:
                "Tablero OKR/KPI, mejora de 1–2 procesos/mes y resumen escrito por reunión.",
            },
            {
              label: "Soporte",
              value: "WhatsApp/correo en horario laboral (≤24 h hábiles).",
            },
            {
              label: "Modalidad",
              value: "Implementación + uso mensual · seguimiento ≥3 meses.",
            },
          ],
        },
        {
          id: "c-premium",
          name: "Premium — Transformación",
          price: "$4,500 – $9,500",
          priceNote: "+ $12/mes tablero",
          ideal:
            "Empresas que buscan reorganizar áreas, mejorar procesos internos o abrir nuevas líneas de negocio.",
          features: [
            {
              label: "Reuniones",
              value: "Semanales con gerencia + talleres con el equipo.",
            },
            {
              label: "Qué recibes",
              value:
                "Diagnóstico integral, rediseño de procesos, manuales y capacitación.",
            },
            {
              label: "Soporte",
              value: "Atención prioritaria y acompañamiento en decisiones.",
            },
            {
              label: "Modalidad",
              value: "Proyecto de 2–4 meses o acompañamiento continuo.",
            },
          ],
        },
      ],
    },
    {
      id: "bi",
      title: "Análisis de datos e inteligencia de negocios",
      icon: "ChartColumn",
      description:
        "Ordeno la información de tu empresa para que dejes de armar reportes a mano y veas ventas, gastos y operaciones en pantallas claras.",
      tableTitle: "Comparativa de planes (BI)",
      plans: [
        {
          id: "b-estandar",
          name: "Estándar",
          price: "$550 – $950",
          priceNote: "pago único",
          ideal:
            "Negocios con información en Excel que les cuesta entender qué está pasando.",
          features: [
            { label: "Fuentes", value: "1 fuente (Excel, Sheets o reporte)." },
            {
              label: "Qué recibes",
              value:
                "Base limpia + reporte visual con hasta 8 indicadores y recomendaciones.",
            },
            {
              label: "Capacitación",
              value: "1 reunión para explicar hallazgos y decisiones.",
            },
            { label: "Plazo", value: "1 a 2 semanas · pago único." },
          ],
        },
        {
          id: "b-profesional",
          name: "Profesional",
          price: "$1,500 – $2,800",
          priceNote: "pago único · mantenimiento opcional",
          ideal:
            "Empresas que quieren ver ventas, finanzas u operaciones en un tablero visual.",
          features: [
            {
              label: "Fuentes",
              value: "Hasta 3 fuentes conectadas (ventas, contabilidad, marketing).",
            },
            {
              label: "Qué recibes",
              value:
                "1 tablero Power BI / Looker Studio con hasta 4 pantallas y actualización programada.",
            },
            {
              label: "Capacitación",
              value: "1 sesión práctica + 15 días de ajustes menores.",
            },
            { label: "Plazo", value: "3 a 4 semanas · pago único." },
          ],
        },
        {
          id: "b-premium",
          name: "Premium",
          price: "$4,200 – $8,500",
          priceNote: "+ $100–150/mes soporte",
          ideal:
            "Empresas consolidadas con mucha información en varias áreas que quieren todo conectado.",
          features: [
            {
              label: "Fuentes",
              value: "Múltiples fuentes sin límite, conectadas a sistemas y BD.",
            },
            {
              label: "Qué recibes",
              value:
                "Hasta 3 tableros por área, alertas, proyecciones y documentación técnica.",
            },
            {
              label: "Capacitación",
              value: "Por área + 1 reunión mensual con gerencia.",
            },
            {
              label: "Plazo",
              value: "4–8 semanas + mensualidad de soporte y mejoras.",
            },
          ],
        },
      ],
      etlTitle: "¿Cómo preparo tus datos? (Proceso ETL)",
      etlIntro:
        "Todos los planes incluyen ETL: reunir tus datos, limpiar errores o duplicados y dejarlos listos para que los reportes sean 100% confiables.",
      etlSteps: [
        {
          plan: "Estándar",
          text: "Preparación puntual: limpio tus archivos de Excel o Sheets y dejo una base lista para analizar.",
        },
        {
          plan: "Profesional",
          text: "Actualización semiautomática: Power Query y conexiones reutilizables en el tablero.",
        },
        {
          plan: "Premium",
          text: "Automatización total: procesos automáticos, repositorio central y avisos de error.",
        },
      ],
    },
    {
      id: "web",
      title: "Desarrollo web",
      icon: "Globe",
      description:
        "Creo sitios rápidos, claros y adaptados a celulares para que tus clientes te encuentren, confíen en ti y te contacten o compren con facilidad.",
      tableTitle: "Comparativa de planes web",
      plans: [
        {
          id: "w-estandar",
          name: "Estándar",
          price: "$400 – $600",
          priceNote: "pago único",
          ideal:
            "Captar clientes, promocionar un servicio o lanzar una oferta rápida.",
          features: [
            {
              label: "Estructura",
              value: "1 página (hasta 6 secciones) orientada a contacto.",
            },
            {
              label: "Funciones",
              value:
                "Responsive, formulario, WhatsApp, SSL y redes sociales.",
            },
            {
              label: "Google",
              value: "Configuración básica + GA4.",
            },
            { label: "Revisiones", value: "2 rondas · 1 a 2 semanas." },
          ],
        },
        {
          id: "w-profesional",
          name: "Profesional",
          price: "$1,200 – $2,200",
          priceNote: "Corporativo · Tienda $1,800 – $3,800",
          ideal:
            "Mostrar tu empresa profesionalmente o vender por internet 24/7.",
          features: [
            {
              label: "Estructura",
              value:
                "Corporativo: hasta 6 páginas con blog/portafolio · Tienda: hasta 40 productos.",
            },
            {
              label: "Funciones",
              value:
                "Panel editable, formularios, mapa · o carrito, pagos, envíos e inventario.",
            },
            {
              label: "Google",
              value: "SEO inicial + medición de contactos/ventas.",
            },
            { label: "Revisiones", value: "3 rondas · 3 a 5 semanas." },
          ],
        },
      ],
      extrasTitle: "Mantenimiento y servicios adicionales",
      extras: [
        {
          name: "Mantenimiento Esencial",
          price: "desde $65 – $95 / mes",
          description:
            "Copias semanales, actualizaciones de seguridad, SSL, vigilancia 24/7 y soporte ante emergencias.",
        },
        {
          name: "Mantenimiento Premium",
          price: "desde $150 – $250 / mes",
          description:
            "Todo lo esencial + copias diarias, hasta 4 h/mes de cambios y reporte mensual de visitas y velocidad.",
        },
        {
          name: "Copywriting",
          price: "desde $180 – $400 / proyecto",
          description: "Textos claros y persuasivos para tu página.",
        },
        {
          name: "Idioma adicional",
          price: "desde $250 – $500 / idioma",
          description: "ES/EN con cambio de idioma para visitantes.",
        },
        {
          name: "Correos corporativos",
          price: "desde $90 – $150 (configuración)",
          description: "Google Workspace o Microsoft 365 (licencias aparte).",
        },
        {
          name: "Carga de catálogo",
          price: "$150 / 25 productos",
          description: "Bloques adicionales tras los 40 iniciales.",
        },
      ],
    },
    {
      id: "plataformas",
      title: "Plataformas web integrales",
      icon: "Boxes",
      description:
        "Más que una página: una plataforma para impulsar, administrar y controlar tu operación desde un solo lugar (servicios, construcción, ingeniería, proyectos y clientes).",
      tableTitle: "Comparativa de planes de plataforma",
      plans: [
        {
          id: "p-estandar",
          name: "Estándar",
          price: "$79 / mes",
          priceNote: "config. inicial $100 – $200",
          ideal:
            "Presencia profesional y solicitudes organizadas sin complicaciones técnicas.",
          features: [
            {
              label: "Sitio y panel",
              value:
                "Web corporativa, servicios, portafolio, noticias, formularios y bandeja de solicitudes.",
            },
            {
              label: "Clientes",
              value: "Recepción básica de solicitudes y cotizaciones.",
            },
            {
              label: "Infraestructura",
              value: "Hosting y mantenimiento incluidos.",
            },
          ],
        },
        {
          id: "p-profesional",
          name: "Profesional",
          price: "$169 / mes",
          priceNote: "config. inicial $200 – $400",
          ideal:
            "Negocios activos que quieren control de clientes, cotizaciones y proyectos.",
          features: [
            {
              label: "Sitio y panel",
              value: "Todo lo Estándar + portal privado de clientes.",
            },
            {
              label: "Clientes",
              value: "CRM, cotizaciones, seguimiento comercial y proyectos.",
            },
            {
              label: "Infraestructura",
              value: "Reportes comerciales + hosting y mantenimiento.",
            },
          ],
        },
        {
          id: "p-empresarial",
          name: "Empresarial",
          price: "$299 / mes",
          priceNote: "config. inicial $400 – $600",
          ideal:
            "Varios equipos: control de avances, documentos, permisos y auditoría.",
          features: [
            {
              label: "Sitio y panel",
              value: "Todo lo Profesional + roles, permisos e historial.",
            },
            {
              label: "Clientes",
              value:
                "CRM completo, trazabilidad, evidencias fotográficas y gestión documental.",
            },
            {
              label: "Infraestructura",
              value: "Reportes avanzados + hosting y mantenimiento.",
            },
          ],
        },
        {
          id: "p-adquisicion",
          name: "Adquisición completa",
          price: "$8,500 – $12,000",
          priceNote: "pago único",
          ideal:
            "Ser dueños absolutos de la plataforma, con BD propia y diseño a medida.",
          features: [
            {
              label: "Sitio y panel",
              value: "100% personalizado, panel admin y portal de clientes.",
            },
            {
              label: "Clientes",
              value:
                "CRM empresarial, cotizaciones, trazabilidad y documental integral.",
            },
            {
              label: "Infraestructura",
              value:
                "BD independiente, despliegue, capacitación, docs y garantía 90 días.",
            },
          ],
        },
      ],
      customTitle: "Desarrollo 100% a medida",
      custom: {
        points: [
          "Módulos especiales, integraciones con facturación/inventarios, cotizadores, multi-idioma, SEO avanzado y seguridad reforzada.",
          "Diseño y programación a medida, acceso por usuarios y aprobación por etapas (diseño, desarrollo y pruebas).",
        ],
        time: "Tiempo estimado: 6 a 12 semanas según complejidad.",
        price: "Desde $5,000 USD (pago por etapas, según alcance).",
      },
    },
  ],
  combos: {
    /** Pestaña de los combos junto a las de cada servicio */
    tabTitle: "Paquetes 360°",
    tabIcon: "Rocket",
    title: "Paquetes integrales (combos 360°)",
    description:
      "Soluciones completas que combinan estrategia, web y datos en un solo plan, con mejor precio que contratarlos por separado.",
    items: [
      {
        id: "despegue",
        name: "Combo Despegue Digital",
        level: "Estándar",
        ideal: "Emprendedores y negocios en su primer paso digital.",
        includes:
          "1 sesión de consultoría + Landing Page (Web Estándar) + contador de visitas con reporte al primer mes.",
        timeline: "2 a 3 semanas",
        price: "$950 – $1,350",
        priceNote: "pago único",
      },
      {
        id: "aceleracion",
        name: "Combo Aceleración Comercial",
        level: "Profesional",
        ideal: "Pymes activas que quieren vender más y medir resultados.",
        includes:
          "Sitio Corporativo o Tienda (Web Profesional) + Tablero BI que cruza visitas y ventas + 1 sesión mensual de consultoría por 3 meses.",
        timeline: "5 a 6 semanas + 3 meses",
        price: "$3,800 – $5,800",
        priceNote: "implementación + 3 meses",
      },
      {
        id: "transformacion",
        name: "Combo Transformación 360°",
        level: "Premium",
        ideal: "Empresas consolidadas que integran procesos, web y datos.",
        includes:
          "Consultoría Premium + Plataforma a medida + suite de tableros automatizados + Mantenimiento Web Premium.",
        timeline: "8 a 12 semanas + acompañamiento mensual",
        price: "Desde $11,500",
        priceNote: "+ $850 – $1,400 / mes",
      },
    ],
  },
  notIncluded: {
    title: "¿Qué no está incluido por defecto?",
    description:
      "Para evitar sorpresas, estos costos externos no forman parte de los planes base. Puedo asesorarte o añadirlos como servicio adicional:",
    items: [
      "Dominio (.com), hosting —excepto planes mensuales de Plataforma—, servidores en la nube y licencias de terceros (Power BI Pro, Google Workspace, pasarelas o CRM).",
      "Anuncios en Google/Instagram/Facebook y manejo diario de redes sociales.",
      "Fotografía, video o logotipo desde cero.",
      "Funciones extra o cambios grandes tras aprobar el plan inicial.",
    ],
  },
  process: {
    title: "¿Cómo trabajo?",
    steps: [
      {
        n: 1,
        title: "Conozco tu negocio",
        text: "Me cuentas tus metas, quiénes son tus clientes y qué necesitas resolver.",
      },
      {
        n: 2,
        title: "Propuesta clara",
        text: "Recibes por escrito el alcance, las fechas, las revisiones y la inversión exacta.",
      },
      {
        n: 3,
        title: "Desarrollo con avances",
        text: "Avanzo por etapas y espero tu aprobación antes de seguir con la siguiente.",
      },
      {
        n: 4,
        title: "Entrega y capacitación",
        text: "Publico tu sitio o entrego tus tableros, y enseño a tu equipo a usarlos.",
      },
      {
        n: 5,
        title: "Acompañamiento opcional",
        text: "Si lo necesitas, reviso los resultados y me encargo del mantenimiento o del seguimiento mensual.",
      },
    ],
  },
  conditions: {
    title: "Condiciones comerciales clave",
    general: [
      "Precios en USD; no incluyen 7% de ITBMS (cuando aplique). Los rangos se ajustan según tamaño, urgencia e integraciones locales.",
      "Estándar/Profesional: 33% para iniciar + 67% contra entrega. Premium/a medida: 33% + 17% avance + 50% final. Mensualidades: pago por adelantado.",
      "Anticipo no reembolsable una vez iniciado. Cancelación de mensualidades con 15 días de aviso.",
      "Los plazos inician con el pago inicial y los materiales/accesos. Pausa tras 30 días de inactividad por el cliente.",
      "Cambios fuera de alcance se cotizan y aprueban por escrito. Confidencialidad y Ley 81 de 2019 (datos personales).",
      "Dominios, servidores y licencias a nombre del cliente.",
    ],
    byService: [
      {
        service: "Consultoría",
        text: "Sesiones mensuales no acumulables; reprogramar con 24 h. Tablero $12/mes e IA +$5/mes mientras la suscripción esté al día.",
      },
      {
        service: "BI",
        text: "La precisión depende de la calidad y entrega de fuentes. Cambios de estructura tras el ETL se cotizan aparte. Licencias de terceros por cuenta del cliente.",
      },
      {
        service: "Desarrollo web",
        text: "Precio según alcance. Textos/imágenes del cliente. Dominio y servicios de terceros aparte. 2 rondas (Estándar) o 3 (Profesional). Soporte 15 días por defectos de alcance. Derechos al 100% de pago.",
      },
      {
        service: "Plataformas",
        text: "Mensual: licencia, hosting y mantenimiento vigentes. Adquisición/a medida: propiedad al 100% de pago + garantía 90 días de defectos en alcance.",
      },
    ],
  },
  contact: {
    title: "Datos de contacto",
    titleIcon: "Mail",
    email: "mailtocode3@gmail.com",
    emailIcon: "Mail",
    phone: "+507 6592-1274",
    phoneIcon: "MessageCircle",
    locationIcon: "MapPin",
    validity: "Vigencia de la propuesta: 15 días calendario",
  },
};
