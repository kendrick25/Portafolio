// Lo que se oculta desde el panel sin borrarlo. Los elementos de una lista llevan su propia
// marca `hidden`; los bloques fijos se apuntan en `content.hiddenBlocks`. Las secciones
// enteras van aparte (ver pageSections.ts).
import type { Content, Point } from "./types";

/** Bloques que son un valor del contenido: su id es la ruta y, ocultos, la web los recibe vacíos */
const CONTENT_BLOCKS = [
  "home.paragraph",
  "home.ctaPrimary",
  "home.ctaSecondary",
  "about.paragraph",
  "about.skills",
  "about.education",
  "about.experience",
  "about.images",
  "certificates.description",
  "services.intro.paragraph",
  "services.labels.priceNotice",
  "services.combos",
  "services.notIncluded",
  "services.process",
  "services.conditions",
  "services.contact.email",
  "services.contact.phone",
  "services.contact.validity",
] as const;

/** Partes de la página sin un valor propio: las consulta quien las pinta */
type ViewBlock =
  | "home.showcase"
  | "contact.form"
  | "contact.phoneField"
  | "contact.subjectField"
  | "contact.aside"
  | "contact.quickReply"
  | `services.${string}.${"etl" | "extras" | "custom"}`;

export type BlockId = (typeof CONTENT_BLOCKS)[number] | ViewBlock;

type BlocksSource = Pick<Content, "hiddenBlocks">;

export const isBlockHidden = ({ hiddenBlocks }: BlocksSource, id: BlockId): boolean =>
  Boolean(hiddenBlocks?.includes(id));

export function withBlockHidden(content: Content, id: BlockId, hidden: boolean): Content {
  const others = (content.hiddenBlocks ?? []).filter((other) => other !== id);
  return { ...content, hiddenBlocks: hidden ? [...others, id] : others };
}

type Dict = Record<string, unknown>;
const isDict = (value: unknown): value is Dict =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

export const isItemHidden = (item: unknown): boolean => isDict(item) && item.hidden === true;

/** Elemento con su marca puesta o quitada (visible = sin la clave) */
export function withItemHidden<T extends object>(item: T, hidden: boolean): T {
  const { hidden: _hidden, ...rest } = item as T & { hidden?: boolean };
  return (hidden ? { ...rest, hidden: true } : rest) as T;
}

/** Los puntos son textos sueltos; solo el que se oculta pasa a objeto */
export const pointText = (point: Point): string => (typeof point === "string" ? point : point.text);

export const withPointText = (point: Point, text: string): Point =>
  typeof point === "string" ? text : { ...point, text };

export const withPointHidden = (point: Point, hidden: boolean): Point =>
  hidden ? { text: pointText(point), hidden: true } : pointText(point);

/** Sin los elementos ocultos, a cualquier nivel. Lo que no cambia conserva su referencia */
function withoutHidden<T>(value: T): T {
  if (Array.isArray(value)) {
    const next = value.filter((item) => !isItemHidden(item)).map(withoutHidden);
    return next.length === value.length && next.every((item, i) => item === value[i]) ? value : (next as T);
  }
  if (!isDict(value)) return value;
  let next: Dict = value;
  for (const [key, child] of Object.entries(value)) {
    const clean = withoutHidden(child);
    if (clean === child) continue;
    if (next === value) next = { ...value };
    next[key] = clean;
  }
  return next as T;
}

/** El mismo valor sin contenido: textos y listas vacíos */
export function emptied<T>(value: T): T;
export function emptied(value: unknown): unknown {
  if (typeof value === "string") return "";
  if (Array.isArray(value)) return [];
  if (isDict(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, emptied(v)]));
  return value;
}

function emptyAt(node: unknown, [key, ...rest]: string[]): unknown {
  if (key === undefined) return emptied(node);
  return isDict(node) && key in node ? { ...node, [key]: emptyAt(node[key], rest) } : node;
}

/** Contenido tal como lo ve el visitante: sin los elementos ni los bloques ocultos */
export function publicContent(content: Content): Content {
  // El menú tiene sus propias reglas (visibleNav) y el tema no lleva listas que ocultar
  const { nav, theme, ...rest } = content;
  const visible = { ...withoutHidden(rest), nav, theme };
  return CONTENT_BLOCKS.filter((id) => isBlockHidden(content, id)).reduce<Content>(
    (acc, id) => emptyAt(acc, id.split(".")) as Content,
    visible
  );
}
