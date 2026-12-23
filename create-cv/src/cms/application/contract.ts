// Lo que otros contextos pueden usar del contenido sin React: tipos y lecturas puras.
export type {
  Brand,
  Certificate,
  Content,
  ContactContent,
  LegalContent,
  NavLink,
  Point,
  Project,
  ServiceCombo,
  ServicePlan,
  ServiceSection,
  ServicesContent,
} from "../domain/types";
export { brandPaint } from "../domain/brand";
export { heroPaint } from "../domain/heroTitle";
export { isSectionHidden, linkedSection, sectionOrder, type PageSectionId } from "../domain/pageSections";
export { SERVICE_INFO_GROUPS } from "../domain/servicesInfo";
export { toSkillGroups } from "../domain/skills";
export { partsText } from "../domain/textParts";
export { isBlockHidden, pointText, publicContent, type BlockId } from "../domain/visibility";
