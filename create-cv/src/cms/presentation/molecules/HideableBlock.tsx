import type { ReactNode } from "react";
import { EyeButton } from "../../../shared/presentation/ui/EyeButton";
import { isBlockHidden, type BlockId } from "../../domain/visibility";
import type { PanelProps } from "../contentProps";
import { setBlockHidden } from "../visibility";

/** Un campo (o un texto) con su ojo a la derecha */
export function HideableBlock({
  id,
  name,
  content,
  set,
  children,
}: PanelProps & { id: BlockId; name: string; children: ReactNode }) {
  const hidden = isBlockHidden(content, id);
  return (
    <div className="flex items-end gap-1.5">
      <div className={`min-w-0 flex-1 ${hidden ? "opacity-55" : ""}`}>{children}</div>
      <EyeButton
        name={name}
        hidden={hidden}
        onToggle={(next) => setBlockHidden(content, set, id, next)}
        className="size-9"
      />
    </div>
  );
}
