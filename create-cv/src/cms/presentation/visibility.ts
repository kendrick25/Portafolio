// Conecta los ojos del panel con las reglas de domain/visibility.
import { isBlockHidden, isItemHidden, withBlockHidden, withItemHidden, type BlockId } from "../domain/visibility";
import type { Content } from "../domain/types";
import type { ListVisibility } from "../../shared/presentation/ui/MasterDetailList";
import type { SetPath } from "./contentProps";

/** Ojo por elemento: la marca va en el propio elemento */
export const itemVisibility = <T extends object>(items: T[], onChange: (next: T[]) => void): ListVisibility<T> => ({
  isHidden: isItemHidden,
  setHidden: (item, hidden) => onChange(items.map((it) => (it === item ? withItemHidden(it, hidden) : it))),
});

export const setBlockHidden = (content: Content, set: SetPath, id: BlockId, hidden: boolean) =>
  set(["hiddenBlocks"], withBlockHidden(content, id, hidden).hiddenBlocks);

/** Ojo por grupo fijo del panel: `blockOf` da su bloque, o null si no se puede ocultar */
export const blockVisibility = <T>(
  content: Content,
  set: SetPath,
  blockOf: (item: T) => BlockId | null | undefined
): ListVisibility<T> => ({
  canHide: (item) => Boolean(blockOf(item)),
  isHidden: (item) => {
    const id = blockOf(item);
    return id ? isBlockHidden(content, id) : false;
  },
  setHidden: (item, hidden) => {
    const id = blockOf(item);
    if (id) setBlockHidden(content, set, id, hidden);
  },
});
