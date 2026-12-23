import { Eye, EyeOff } from "lucide-react";

/** Ojo del panel: muestra u oculta en la web lo que tiene al lado, sin borrarlo */
export function EyeButton({
  name,
  hidden,
  onToggle,
  className = "size-7",
}: {
  /** Qué se oculta (nombre accesible) */
  name: string;
  hidden: boolean;
  onToggle: (hidden: boolean) => void;
  className?: string;
}) {
  const Icon = hidden ? EyeOff : Eye;
  return (
    <button
      type="button"
      onClick={(e) => {
        // En una fila seleccionable, el ojo no cambia la selección
        e.stopPropagation();
        onToggle(!hidden);
      }}
      title={hidden ? "Oculto en la web. Clic para mostrarlo" : "Visible en la web. Clic para ocultarlo"}
      aria-label={`${hidden ? "Mostrar" : "Ocultar"} ${name}`}
      className={`grid shrink-0 place-items-center rounded hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500 ${
        hidden ? "text-gray-400 hover:text-white" : "text-emerald-400 hover:text-emerald-300"
      } ${className}`}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
