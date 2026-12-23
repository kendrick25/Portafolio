// Contenido que se publica: el build no lleva lo que está oculto en el panel. Lo guardado en
// siteContent.json no cambia, así que al volver a mostrar algo entra en el build siguiente.
import defaultContent from "./defaultContent";
import { normalizeContent } from "./normalizeContent";
import { isSectionHidden, linkedSection, sectionOrder, type PageSectionId } from "./pageSections";
import type { Content, HomeContent, Project, ServicesContent, ServiceSection } from "./types";
import { emptied, isBlockHidden, publicContent } from "./visibility";
import { deepMerge } from "../../shared/application/object";

function deployHome(home: HomeContent): HomeContent {
  const { availability, inkReveal } = home;
  return {
    ...home,
    availability: availability?.enabled === false ? { enabled: false } : availability,
    // Un fondo oculto, o elegido y no usado («Marca de agua»), no se descarga
    inkReveal:
      inkReveal && (!inkReveal.enabled || inkReveal.layer !== "image")
        ? { ...inkReveal, image: "", imageOptions: undefined }
        : inkReveal,
  };
}

/** De un proyecto que solo sale en las portadas del hero: nombre, enlace y portada */
const coverOnly = ({ id, title, href, images }: Project): Project => ({
  id,
  title,
  description: "",
  techs: [],
  href,
  images: images.slice(0, 1),
});

function deployService(content: Content, section: ServiceSection): ServiceSection {
  const hides = (part: "etl" | "extras" | "custom") => isBlockHidden(content, `services.${section.id}.${part}`);
  const next = { ...section };
  if (hides("etl")) {
    delete next.etlTitle;
    delete next.etlIntro;
    delete next.etlSteps;
  }
  if (hides("extras")) {
    delete next.extrasTitle;
    delete next.extras;
  }
  if (hides("custom")) {
    delete next.customTitle;
    delete next.custom;
  }
  return next;
}

/** De unos servicios ocultos, lo que ofrece el formulario de contacto: títulos, planes y precios */
function contactOptions(services: ServicesContent): ServicesContent {
  return {
    ...emptied(services),
    contact: services.contact,
    sections: services.sections.map((section) => ({
      ...emptied(section),
      id: section.id,
      title: section.title,
      plans: section.plans.map((plan) => ({ ...emptied(plan), id: plan.id, name: plan.name, price: plan.price })),
    })),
    combos: {
      ...emptied(services.combos),
      title: services.combos.title,
      items: services.combos.items.map((c) => ({ ...emptied(c), id: c.id, name: c.name, price: c.price })),
    },
  };
}

/** `saved`: siteContent.json. Devuelve el contenido completo (con los valores por defecto) y sin lo oculto */
export function deployContent(saved: unknown): Content {
  const full = normalizeContent(deepMerge(defaultContent, saved));
  const visible = publicContent(full);
  const off = (id: PageSectionId) => isSectionHidden(full, id);

  const contactShown = !off("contact");
  const formShown = contactShown && !isBlockHidden(full, "contact.form");
  const asideShown = contactShown && !isBlockHidden(full, "contact.aside");

  const { services, projects, contact } = visible;
  const contactData = asideShown
    ? services.contact
    : // Sin el panel lateral, el formulario aún dice a qué correo llega
      { ...emptied(services.contact), email: formShown ? services.contact.email : "" };
  const coversShown = !isBlockHidden(full, "home.showcase");

  let deployedServices: ServicesContent;
  if (!off("services")) {
    deployedServices = { ...services, sections: services.sections.map((s) => deployService(full, s)) };
  } else deployedServices = formShown ? contactOptions(services) : emptied(services);

  return {
    ...visible,
    // El orden queda escrito: sin los enlaces ocultos ya no se podría deducir del menú
    sections: { ...full.sections, order: sectionOrder(full) },
    nav: full.nav.filter((link) => {
      const target = linkedSection(link.href);
      return !link.hidden && !(target && off(target));
    }),
    home: deployHome(visible.home),
    about: off("about") ? emptied(visible.about) : visible.about,
    certificates: off("certificates") ? emptied(visible.certificates) : visible.certificates,
    projects: off("projects")
      ? { ...emptied(projects), items: coversShown ? projects.items.filter((p) => p.images[0]).map(coverOnly) : [] }
      : {
          ...projects,
          items: projects.items.map((p) => (p.showGithub === false ? { ...p, github: "" } : p)),
        },
    contact: formShown ? contact : { ...emptied(contact), ...(contactShown ? { title: contact.title, titleIcon: contact.titleIcon } : {}) },
    services: { ...deployedServices, contact: contactData },
  };
}
