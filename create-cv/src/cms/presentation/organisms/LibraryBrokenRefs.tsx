import { AlertTriangle, Replace, Unlink } from "lucide-react";
import { describeRef, refTab, type ImageRef } from "../../domain/mediaLibrary";
import type { Content } from "../../domain/types";
import { btnDanger, btnNeutral } from "../libraryUi";
import { AdminSection } from "../molecules/AdminSection";
import { UsageRow } from "../molecules/UsageRow";

/** Referencias del contenido a archivos que ya no existen */
export function LibraryBrokenRefs({
  refs,
  content,
  onOpenTab,
  onReplace,
  onRemove,
}: {
  refs: ImageRef[];
  content: Content;
  onOpenTab: (tab: string) => void;
  onReplace: (ref: ImageRef) => void;
  onRemove: (ref: ImageRef) => void;
}) {
  return (
    <AdminSection title={`Referencias rotas (${refs.length})`}>
      <p className="flex items-start gap-2 text-xs text-amber-300/90">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Apuntan a archivos que no existen: en la web se verían vacías. Reemplázalas o quítalas.
      </p>
      <ul className="space-y-1.5">
        {refs.map((ref) => {
          const tab = refTab(ref);
          return (
            <UsageRow
              key={ref.path.join(".")}
              label={describeRef(content, ref)}
              detail={ref.src}
              onOpen={tab ? () => onOpenTab(tab) : null}
            >
              <button type="button" onClick={() => onReplace(ref)} className={btnNeutral}>
                <Replace aria-hidden="true" className="size-3.5 text-cyan-400" />
                Reemplazar
              </button>
              <button
                type="button"
                onClick={() => onRemove(ref)}
                className={btnDanger}
              >
                <Unlink aria-hidden="true" className="size-3.5" />
                Quitar
              </button>
            </UsageRow>
          );
        })}
      </ul>
    </AdminSection>
  );
}
