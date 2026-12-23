// Deja el contenido listo para usar, venga del disco, de un borrador o de un JSON importado.
import { toBrand } from "./brand";
import defaultContent from "./defaultContent";
import { withHeroTitle } from "./heroTitle";
import { linkedSection } from "./pageSections";
import { toSkillGroups } from "./skills";
import type { Content, NavLink } from "./types";

function stripInicioNav(nav: NavLink[]): NavLink[] {
  if (!Array.isArray(nav)) return nav;
  return nav.filter(
    ({ href, label }) => href !== "#home" && label !== "Inicio"
  );
}

/** El menú siempre tiene un enlace por sección (en el panel se ocultan, no se borran) */
function ensureSectionLinks(nav: NavLink[]): NavLink[] {
  if (!Array.isArray(nav)) return nav;
  const missing = defaultContent.nav.filter(
    (link) => linkedSection(link.href) && !nav.some(({ href }) => href === link.href)
  );
  if (!missing.length) return nav;
  const contactIdx = nav.findIndex(({ href }) => href === "#contact");
  const at = contactIdx >= 0 ? contactIdx : nav.length;
  return [...nav.slice(0, at), ...missing, ...nav.slice(at)];
}

export function normalizeNav(nav: NavLink[]): NavLink[] {
  return ensureSectionLinks(stripInicioNav(nav));
}

/** El contenido no guarda preferencias del visitante (versiones antiguas sí lo hacían) */
export function withoutColorMode<T>(data: T): T {
  if (!data || typeof data !== "object" || !("colorMode" in data)) return data;
  const { colorMode: _legacy, ...rest } = data;
  return rest as T;
}

export function normalizeContent(data: Content): Content {
  const out = withoutColorMode(data);
  if (out.nav) out.nav = normalizeNav(out.nav);
  if (out.brand) out.brand = toBrand(out.brand, out.theme?.brand);
  if (out.home) out.home = withHeroTitle(out.home);
  // Formato antiguo { frontend, backend } → lista de grupos
  if (out.about) out.about = { ...out.about, skills: toSkillGroups(out.about.skills) };
  return out;
}
