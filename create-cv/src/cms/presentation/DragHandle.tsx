// Asa para reordenar (ver useReorder): arrastrar o, con el foco, flechas del teclado.
import type { ButtonHTMLAttributes } from "react";
import { GripVertical } from "lucide-react";

export function DragHandle({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: (el: HTMLButtonElement | null) => void }) {
  return (
    <button
      type="button"
      title="Arrastra o usa las flechas para reordenar"
      className={`grid min-h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded text-gray-500 hover:bg-white/10 hover:text-gray-200 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${className}`}
      {...props}
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  );
}
