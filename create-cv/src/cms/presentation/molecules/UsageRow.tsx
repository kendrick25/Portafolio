import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { btnNeutral } from "../libraryUi";

export function UsageRow({
  label,
  detail,
  onOpen,
  children,
}: {
  label: string;
  detail?: string | null;
  onOpen?: (() => void) | null;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-gray-100">{label}</p>
        {detail ? <p className="truncate text-[11px] text-gray-500">{detail}</p> : null}
      </div>
      {onOpen ? (
        <button type="button" onClick={onOpen} className={btnNeutral} title="Abrir la pestaña donde se edita">
          <ExternalLink aria-hidden="true" className="size-3.5" />
          Abrir
        </button>
      ) : null}
      {children}
    </li>
  );
}
